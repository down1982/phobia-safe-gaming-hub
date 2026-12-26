// Each profile is a row of height samples from left to right. The open
// center leaves room for the light and its reflection at any aspect ratio.
const ridges = [
  ['far',   182,[92, 106,122,111,119,131,149,145,156,151,163,173,184,178,171,158,155,144,135,128,136,113,98,112,108]],
  ['ridge', 192,[117,124,134,146,139,130,137,158,163,177,175,194,201,195,182,171,166,158,172,154,140,133,122,112,91]],
  ['slope', 206,[91, 99,131,143,145,159,167,181,187,193,196,216,228,215,201,192,183,178,161,158,149,161,151,136,128]],
  ['base',  226,[121,138,149,173,176,185,181,196,205,224,231,246,249,243,235,217,213,202,193,189,172,164,167,153,133]],
  ['shade', 258,[162,169,177,186,203,210,213,224,238,250,267,271,280,276,266,259,243,236,225,213,201,187,183,180,158]],
];

const height = 256, water = 182;
const svgNS = 'http://www.w3.org/2000/svg';

function shape(tag, attrs, parent) {
  const el = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  parent.append(el);
  return el;
}

function paint(svg, width) {
  const scene = document.createDocumentFragment();
  let seed = 1409;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const center = width / 2;
  const pixel = width < 810 ? 3 : 4;
  const block = (x, y, w, h) => 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z';
  const path = (d, fill, opacity = 1, parent = scene) => shape('path',{d,fill,opacity},parent);
  const defs = shape('defs',{},scene);

  // Each band is one path with an independent phase. No per-pixel timers.
  function stagger(d, fill, opacity, name, delay) {
    const band = path(d,fill,opacity);
    band.setAttribute('class',name);
    band.style.setProperty('--delay',-delay + 's');
  }

  function gradient(id, attrs, stops, radial = false) {
    const g = shape(radial ? 'radialGradient' : 'linearGradient',{id,...attrs},defs);
    for (const [offset, color, alpha = 1] of stops) {
      shape('stop',{offset,'stop-color':'var(--'+color+')','stop-opacity':alpha},g);
    }
    return 'url(#'+id+')';
  }

  const halo = gradient('halo',{},[[0,'sun',.74],[.34,'halo',.42],[1,'halo',0]],true);
  shape('ellipse',{cx:center,cy:168,rx:224,ry:126,fill:halo,class:'halo'},scene);

  const glints = ['', '', ''];
  for (let i=0;i<Math.floor(width / 26);i++) {
    const x = Math.floor(random()*width), y = Math.floor(22+random()*132);
    const size = random() < .86 ? 1.4 : 2;
    glints[i%3] += block(x,y,size,size);
  }
  glints.forEach((d,i) => stagger(d,'var(--star)',.4,'glint',i*2.6));

  const sunlight = shape('clipPath',{id:'sunlight'},defs);
  let slits = block(0,0,width,157);
  for (let i=0;i<5;i++) slits += block(0,158+6*i,width,5-i*.68);
  path(slits,'white',1,sunlight);
  const disc = gradient('sun',{x2:0,y2:1},[[0,'sun'],[.82,'sunset']]);
  shape('circle',{cx:center,cy:154,r:40,fill:disc,class:'disc','clip-path':'url(#sunlight)'},scene);

  const lake = gradient('lake',{},[[.28,'lake-edge'],[.5,'lake-core'],[.72,'lake-edge']]);
  path(block(0,water,width,height-water),lake);
  const light = Array(6).fill(''), ripples = Array(4).fill('');
  for (let y=water;y<height;y+=4) {
    const row = (y-water)/4;
    const w = Math.round(7 + 58 / (1 + row*.25) + random()*12);
    light[row%6] += block(Math.round(center - w/2 + (random()-.5)*21),y,w,row<6?2:1.5);
    for (let j=0;j<5;j++) {
      const x = Math.round(center + (random()-.5)*width*.5);
      ripples[(row+j)%4] += block(x,y,Math.floor(random()*32+4),1);
    }
  }
  ripples.forEach((d,i) => stagger(d,'var(--ripple)',.27,'ripple',i*2));
  light.forEach((d,i) => stagger(d,'var(--sun)',.71,'reflection',6-i));

  // The stepped edges are stationary. A narrow fringe catches light only
  // where a ridge faces the center, leaving the far edges in shadow.
  for (const [index,[color,bottom,levels]] of ridges.entries()) {
    const depth = index / (ridges.length-1);
    const fill = gradient('layer-'+color,{},[[0,'shade'],[.5,color],[1,'shade']]);
    let d = 'M0 ' + bottom, edge = '', prev = bottom;
    for (let x=0;x<width;x+=pixel) {
      const u = x/width * (levels.length-1), k = Math.floor(u);
      const base = levels[k] + (levels[k+1]-levels[k]) * (u-k);
      const detail = Math.sin(x*.057+index)*2 + Math.sin(x*.032+index*5)*3 + (random()-.5)*3;
      const y = Math.min(bottom,2*Math.round((base + detail * Math.min(1,Math.abs(bottom-base)/14))/2));
      if (y !== prev) {
        d += 'H' + x + 'V' + y;
        if ((x-center)*(y-prev)<0 && y<bottom) edge += block(x,y,pixel,1);
      }
      prev = y;
    }
    d += 'H' + width + 'V' + bottom + 'Z';
    path(d,fill);
    if (depth<1) path(edge,'var(--ripple)',.13*(1-depth));
  }
  svg.setAttribute('viewBox','0 0 ' + width + ' ' + height);
  svg.setAttribute('preserveAspectRatio','none');
  svg.replaceChildren(scene);
}

function wireMotion(scene, button, translate) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false, visible = false, manualPlay = false;
  try { paused = localStorage.getItem('psgh-motion') === 'paused'; } catch {}

  function sync() {
    const enabled = !paused && (!reduced.matches || manualPlay);
    const playing = enabled && visible && !document.hidden;
    // Do not instantiate animations for a static first visit. A user pause
    // retains the exact frame so that resuming never restarts the scene.
    if (playing || scene.hasAttribute('data-motion')) scene.dataset.motion = playing ? 'playing' : 'paused';
    button.dataset.label = enabled ? 'pauseMotion' : 'playMotion';
    button.title = translate(button.dataset.label);
    button.setAttribute('aria-label',button.title);
    button.querySelector('use').setAttribute('href',enabled ? '#pause' : '#play');
  }
  button.onclick = () => {
    paused = button.dataset.label === 'pauseMotion';
    manualPlay = !paused;
    try {
      if (paused) localStorage.setItem('psgh-motion','paused');
      else localStorage.removeItem('psgh-motion');
    } catch { /* Pause still works for this visit. */ }
    sync();
  };
  reduced.addEventListener('change', () => { manualPlay = false; sync(); });
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(scene);
  sync();
  button.hidden = false;
}

export function drawHorizon(svg, button, translate) {
  let frame, lastWidth;
  const update = () => {
    const {width,height:displayHeight} = svg.getBoundingClientRect();
    if (!displayHeight) return;
    const artWidth = Math.min(3200, Math.round(width * height / displayHeight));
    if (artWidth > 0 && lastWidth !== artWidth) {
      paint(svg,artWidth);
      lastWidth = artWidth;
    }
  };
  update();
  wireMotion(svg.parentElement,button,translate);
  new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }).observe(svg);
}

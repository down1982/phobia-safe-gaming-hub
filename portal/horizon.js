// Decorative pixel landscape. The hills use normalized ridgelines so that the
// valley stays open around the sun, even on very narrow and very wide screens.
const ridges = [
  ['far',   [100,117,101,119,108,137,116,149,143,170,185,168,154,160,132,122,132,103,123,104,93]],
  ['rose',  [94,110,136,127,153,145,162,159,183,188,196,190,174,161,166,149,138,147,116,128,109]],
  ['blush', [76,107,93,119,135,158,174,178,194,199,209,201,188,176,152,140,141,121,102,116,85]],
  ['slope', [105,122,152,143,171,181,190,202,213,225,239,217,207,194,187,173,170,147,136,123,127]],
  ['base',  [132,157,171,190,183,198,209,219,230,246,258,244,228,219,210,191,194,172,158,163,143]],
  ['shade', [171,184,190,217,213,228,233,254,265,278,290,276,269,249,232,223,219,203,199,176,159]],
];

const height = 256, water = 180;
const svgNS = 'http://www.w3.org/2000/svg';

function shape(tag, attrs, parent) {
  const el = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  parent.append(el);
  return el;
}

function paint(svg, width) {
  const scene = document.createDocumentFragment();
  // A consistent sky across theme changes, screen resizing and repeat visits.
  let seed = 1409;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const center = width / 2;
  const pixel = width < 810 ? 3 : 4;
  const round = n => Math.round(n / pixel) * pixel;
  const block = (x, y, w, h) => 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z';
  const path = (d, fill, opacity = 1, parent = scene) => shape('path',{d,fill,opacity},parent);
  const defs = shape('defs',{},scene);
  const dots = shape('pattern',{id:'dots',width:6,height:6,patternUnits:'userSpaceOnUse'},defs);
  path('M0 0h1.5v1.5H0z M3 3h1.5v1.5H3z','currentColor',.45,dots);
  const glow = shape('radialGradient',{id:'halo'},defs);
  shape('stop',{'stop-color':'var(--sun)'},glow);
  shape('stop',{offset:.46,'stop-color':'var(--halo)','stop-opacity':.48},glow);
  shape('stop',{offset:1,'stop-color':'var(--halo)','stop-opacity':0},glow);
  shape('ellipse',{cx:center,cy:155,rx:258,ry:155,fill:'url(#halo)',class:'halo'},scene);

  // Stagger a few paths instead of scheduling a timer for every pixel.
  function stagger(d, fill, opacity, name, delay) {
    const band = path(d,fill,opacity);
    band.setAttribute('class',name);
    band.style.setProperty('--delay',-delay + 's');
  }

  // A sparse field of marks derived from the directional cross in the logo.
  let points = '';
  const glints = ['', '', ''];
  for (let i=0;i<Math.floor(width / 4);i++) {
    const x = Math.floor(random()*width), y = Math.floor(166*Math.sqrt(random()));
    const size = random() < .9 ? 1.5 : 3;
    points += block(x,y,size,size);
  }
  const stars = [[.045,45,2],[.15,85,1.5],[.25,20,2],[.29,108,2.5],[.39,59,1.5],
    [.45,98,1],[.57,39,2],[.655,88,1.5],[.72,64,2.5],[.856,21,1.5],[.91,81,2]];
  stars.forEach(([u,y,p],i) => {
    const x = Math.floor(u*width);
    glints[i%3] += block(x-2*p,y,5*p,p) + block(x,y-2*p,p,5*p);
  });
  path(points,'var(--star)',.55);
  glints.forEach((d,i) => stagger(d,'var(--star)',.7,'glint',i*2.6));

  const sunlight = shape('clipPath',{id:'sunlight'},defs);
  let slits = block(0,0,width,133);
  for (let i=0;i<6;i++) slits += block(0,135+8*i,width,7-i);
  path(slits,'white',1,sunlight);
  const disc = shape('linearGradient',{id:'sun',x2:0,y2:1},defs);
  shape('stop',{'stop-color':'var(--sun)'},disc);
  shape('stop',{offset:.82,'stop-color':'var(--sunset)'},disc);
  shape('circle',{cx:center,cy:146,r:57,fill:'url(#sun)',class:'disc','clip-path':'url(#sunlight)'},scene);

  const lake = shape('linearGradient',{id:'lake'},defs);
  for (const [offset,color] of [[.26,'lake-edge'],[.5,'lake-core'],[.74,'lake-edge']]) {
    shape('stop',{offset,'stop-color':'var(--' + color + ')'},lake);
  }
  path(block(0,water,width,height-water),'url(#lake)');
  const light = Array(6).fill(''), ripples = Array(4).fill('');
  for (let y=water;y<height;y+=4) {
    const row = (y-water)/4;
    const w = Math.round(27 + 74 / (1 + (y-water)*.09) + random()*28);
    light[row%6] += block(Math.round(center - w/2 + (random()-.5)*32),y,w,random()>.6?3:2);
    for (let j=0;j<8;j++) {
      const x = Math.round(center + (random()-.5)*width*.69);
      ripples[(row+j)%4] += block(x,y,Math.floor(random()*47+6),random()>.6?2:1);
    }
  }
  ripples.forEach((d,i) => stagger(d,'var(--ripple)',.4,'ripple',i*2));
  light.forEach((d,i) => stagger(d,'var(--sun)',.81,'reflection',6-i));

  // Pixel steps follow the profile of each layer. One path per surface keeps
  // the drawing compact, without a separate DOM node for every small square.
  for (const [index,[color,levels]] of ridges.entries()) {
    const depth = index / (ridges.length-1);
    const bottom = round(water + depth*depth*86 + index*2);
    let d = 'M0 ' + bottom, top = '', shadow = '', prev = bottom;
    for (let x=0;x<width;x+=pixel) {
      const u = x/width * (levels.length-1), k = Math.floor(u);
      const base = levels[k] + (levels[k+1]-levels[k]) * (u-k);
      const detail = Math.sin(x*.071+index)*3 + Math.sin(x*.029+index*5)*5 + (random()-.5)*6;
      const y = Math.min(bottom,round(base + detail * Math.min(1,Math.abs(bottom-base)/14)));
      if (y !== prev) d += 'H' + x + 'V' + y;
      prev = y;
      if (y>=bottom) continue;
      if (random()<.5) top += block(x,y,pixel,pixel);
      if (random()<.25 && y+pixel*3<bottom) shadow += block(x,y+pixel*2,pixel,pixel);
    }
    d += 'H' + width + 'V' + bottom + 'Z';
    path(d,'var(--' + color + ')');
    path(d,'url(#dots)',.13 + depth*.25);
    path(top,'var(--ripple)',.24 - depth*.12);
    path(shadow,'var(--shade)',.17);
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

// Each pair of profiles defines the edges of one continuous ribbon.
// Interpolating their tangents keeps the threads smooth through a crossing.
const profiles = [
  { id:'azure',
    front:[295,330,302,259,220,248,177,79,110,219,194],
    back: [228,272,245,277,299,226,159,184,253,245,165] },
  { id:'mint',
    front:[85,179,128,138,234,300,308,257,222,156,126],
    back: [91,75,206,261,268,238,174,184,240,291,337] }
];

function curve({front,back}, t, phase) {
  const y = front.map((v,i) => {
    const bend = Math.sin(Math.PI*t) * Math.cos(i*1.64) * 53;
    const drift = phase * (18 + t*7) * Math.sin(i*1.21 + t*1.8);
    return v+(back[i]-v)*t+bend+drift;
  });
  const points = y.map((v,i) => [
    (i-1)*200 + Math.sin(Math.PI*t)*70*Math.sin(i*.89) + phase*22*Math.cos(i*.81+t),
    v
  ]);
  const pair = p => p.map(x => Math.round(x*10)/10).join(' ');
  const handle = (i,sign) => points[i].map((v,k) => {
    const next = points[Math.min(i+1,points.length-1)][k];
    const prev = points[Math.max(i-1,0)][k];
    return v+sign*(next-prev)/6;
  });
  let d = 'M'+pair(points[0]);
  for (let i=1;i<points.length;i++) {
    d += 'C'+pair(handle(i-1,1))+' '+pair(handle(i,-1))+' '+pair(points[i]);
  }
  return d;
}

function paint(svg, compact) {
  svg.querySelectorAll('g').forEach(layer => layer.remove());
  const make = name => document.createElementNS(svg.namespaceURI,name);
  const steps = compact ? 15 : 26;
  for (const profile of profiles) {
    const group = make('g');
    group.setAttribute('class','ribbon '+profile.id+'-band');
    group.setAttribute('stroke','url(#'+profile.id+')');
    group.setAttribute('fill','none');
    for (let i=steps;i>=0;i--) {
      const u = i/steps;
      const strand = make('path');
      strand.setAttribute('d',curve(profile,u,0));
      strand.style.setProperty('--from','path("'+curve(profile,u,-1)+'")');
      strand.style.setProperty('--to','path("'+curve(profile,u,1)+'")');
      strand.setAttribute('class','thread');
      strand.setAttribute('stroke-opacity',i===0 ? .82 : .12+.34*(1-u)**2);
      strand.setAttribute('stroke-width',i===0 ? 1.4 : .82);
      group.append(strand);
      if (i===0) {
        const pulse = strand.cloneNode();
        pulse.classList.add('pulse');
        pulse.setAttribute('pathLength','1000');
        pulse.setAttribute('stroke','var(--highlight)');
        pulse.setAttribute('stroke-linecap','round');
        group.append(pulse);
      }
    }
    svg.append(group);
  }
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
  // At #mods the last strip of the artwork sits behind the sticky header.
  // Exclude that strip as well as everything outside the viewport.
  const header = document.querySelector('header');
  let observer;
  new ResizeObserver(() => {
    observer?.disconnect();
    const inset = Math.ceil(header.getBoundingClientRect().height) + 1;
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {rootMargin:'-' + inset + 'px 0px 0px'});
    observer.observe(scene);
  }).observe(header);
  sync();
  button.hidden = false;
}

export function drawHorizon(svg, button, translate) {
  const compact = matchMedia('(max-width: 720px)');
  const update = () => paint(svg, compact.matches);
  update();
  compact.addEventListener('change',update);
  wireMotion(svg.parentElement, button, translate);
}

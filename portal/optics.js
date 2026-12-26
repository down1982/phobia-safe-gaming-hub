// Orthographic projection of three glass planes. Every path is computed once.
// Only two short highlights move. The planes and the light field stay still.
const slope = .245;
const spacing = 76;
const origin = 490;
const xFor = layer => origin + layer * spacing;
const yFor = x => 360 - (x - origin) * slope;
const n = v => Number(v.toFixed(2));

const materials = `
  <defs>
    <linearGradient id="inBeam" gradientUnits="userSpaceOnUse" x1="0" x2="440" y1="0" y2="0">
      <stop stop-color="var(--blue)" stop-opacity="0"/>
      <stop offset=".24" stop-color="var(--blue)" stop-opacity=".24"/>
      <stop offset=".78" stop-color="var(--blue)" stop-opacity=".85"/>
      <stop offset="1" stop-color="var(--ice)"/>
    </linearGradient>
    <linearGradient id="outBeam" gradientUnits="userSpaceOnUse" x1="546" x2="1170" y1="0" y2="0">
      <stop stop-color="var(--highlight)"/>
      <stop offset=".28" stop-color="var(--accent)"/>
      <stop offset=".82" stop-color="var(--aqua)" stop-opacity=".55"/>
      <stop offset="1" stop-color="var(--aqua)" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="coreBeam">
      <stop stop-color="var(--ice)"/>
      <stop offset=".45" stop-color="var(--aqua)"/>
      <stop offset="1" stop-color="var(--highlight)"/>
    </linearGradient>
    <linearGradient id="rim" x2=".7" y2="1">
      <stop stop-color="var(--highlight)" stop-opacity=".87"/>
      <stop offset=".12" stop-color="var(--ice)" stop-opacity=".6"/>
      <stop offset=".28" stop-color="var(--blue)" stop-opacity=".22"/>
      <stop offset=".5" stop-color="var(--ice)" stop-opacity=".63"/>
      <stop offset=".69" stop-color="var(--accent)" stop-opacity=".21"/>
      <stop offset=".95" stop-color="var(--ice)" stop-opacity=".59"/>
      <stop offset="1" stop-color="var(--highlight)" stop-opacity=".9"/>
    </linearGradient>
    <linearGradient id="edges" x1=".43" x2=".5" y2="1">
      <stop stop-color="var(--highlight)" stop-opacity=".44"/>
      <stop offset=".034" stop-color="var(--ice)" stop-opacity=".32"/>
      <stop offset=".046" stop-color="var(--highlight)" stop-opacity=".72"/>
      <stop offset=".08" stop-color="var(--edge-ink)" stop-opacity=".12"/>
      <stop offset=".23" stop-color="var(--edge-ink)" stop-opacity=".55"/>
      <stop offset=".32" stop-color="var(--aqua)" stop-opacity=".09"/>
      <stop offset=".53" stop-color="var(--ice)" stop-opacity=".46"/>
      <stop offset=".63" stop-color="var(--blue)" stop-opacity=".08"/>
      <stop offset=".82" stop-color="var(--aqua)" stop-opacity=".26"/>
      <stop offset=".93" stop-color="var(--edge-ink)" stop-opacity=".55"/>
      <stop offset="1" stop-color="var(--ice)" stop-opacity=".55"/>
    </linearGradient>
    <linearGradient id="cut" x2=".9" y2="0">
      <stop stop-color="var(--highlight)" stop-opacity=".8"/>
      <stop offset=".1" stop-color="var(--blue)" stop-opacity=".04"/>
      <stop offset=".72" stop-color="var(--edge-ink)" stop-opacity=".5"/>
      <stop offset="1" stop-color="var(--ice)" stop-opacity=".7"/>
    </linearGradient>
    <linearGradient id="window" x1=".12" x2=".91" y2="1">
      <stop stop-color="var(--ice)" stop-opacity=".21"/>
      <stop offset=".1" stop-color="var(--blue)" stop-opacity=".085"/>
      <stop offset=".28" stop-color="var(--edge-ink)" stop-opacity=".16"/>
      <stop offset=".6" stop-color="var(--edge-ink)" stop-opacity=".07"/>
      <stop offset=".93" stop-color="var(--blue)" stop-opacity=".09"/>
      <stop offset="1" stop-color="var(--ice)" stop-opacity=".21"/>
    </linearGradient>
    <linearGradient id="reflect" gradientUnits="userSpaceOnUse" x1="-75" y1="-206" x2="178" y2="37">
      <stop stop-color="var(--ice)" stop-opacity=".1"/>
      <stop offset=".26" stop-color="var(--ice)" stop-opacity=".012"/>
      <stop offset=".41" stop-color="var(--ice)" stop-opacity=".12"/>
      <stop offset=".412" stop-color="var(--ice)" stop-opacity="0"/>
      <stop offset=".69" stop-color="var(--ice)" stop-opacity="0"/>
      <stop offset=".816" stop-color="var(--ice)" stop-opacity=".058"/>
      <stop offset=".817" stop-color="var(--ice)" stop-opacity="0"/>
      <stop offset="1" stop-color="var(--ice)" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="focus">
      <stop stop-color="var(--highlight)" stop-opacity=".64"/>
      <stop offset=".24" stop-color="var(--aqua)" stop-opacity=".36"/>
      <stop offset="1" stop-color="var(--blue)" stop-opacity="0"/>
    </radialGradient>
    <rect id="slab" x="-110" y="-205" width="220" height="410" rx="15"/>
    <filter id="softGlow" x="-30%" y="-50%" width="160%" height="200%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
  </defs>`;

function pane(layer) {
  const x = xFor(layer);
  // A closed narrow bevel around the upper and right edges gives the
  // window depth without darkening each layer of the transmitted light.
  return `<g transform="matrix(1 .48 0 1 ${x} ${n(yFor(x))})">
    <path d="M-105-201q4-4 10-4H95q15 0 15 15v380q0 6-4 10l9-7q5-5 5-11v-380q0-15-15-15H-85q-7 0-12 5Z"
      fill="url(#edges)" stroke="url(#rim)" stroke-width=".85"/>
    <path d="M-97-209H99q15 0 16 15M-102-204H95q10 0 14 8" fill="none" stroke="url(#cut)" stroke-width="2"/>
    <path d="M117-189v368q0 7-4 10" fill="none" stroke="url(#rim)" stroke-width="1.6"/>
    <use href="#slab" fill="url(#window)" stroke="url(#rim)" stroke-width="1.25"/>
    <use href="#slab" fill="url(#reflect)" opacity="${layer === -1 ? 1 : .58}"/>
    <rect x="-106" y="-201" width="212" height="402" rx="12"
      fill="none" stroke="url(#rim)" opacity=".26" stroke-width=".94"/>
    <path d="M-110-164v-26q0-15 15-15h28M54 205h41q15 0 15-15v-35"
      fill="none" stroke="var(--highlight)" opacity=".64" stroke-width="1.4"/>
    ${layer === -1 ? `<g transform="translate(-89 -182)"><use class="engraving" href="#logo" width="25" height="26" color="var(--ice)" opacity=".72"/></g>` : ''}
  </g>`;
}

function lightField() {
  let incoming = '', through = '', outgoing = '', glints = '', haze = '', flecks = '';
  const ray = (d, hue, width, alpha) =>
    `<path d="${d}" stroke="url(#${hue}Beam)" stroke-width="${width}" opacity="${n(alpha)}"/>`;
  const pulse = (d, delay) =>
    `<path class="glint" pathLength="1000" d="${d}" style="--delay:${delay}s"/>`;

  // Five rays per group enter the stack. Only one in each group crosses
  // the last surface. Slight variations in depth avoid a flat ruled grid.
  for (let i = -4; i <= 4; i++) {
    const depth = Math.sin(i * 3.83) * 34;
    const x = xFor(-1) + depth;
    const y = yFor(x) + depth * .73 + i * 28;
    const outX = xFor(1) + depth;
    const outY = yFor(outX) + i * 19;
    for (let j = -2; j <= 2; j++) {
      const seed = i * 5 + j;
      const u = x + j * 9;
      const v = y + j * 6;
      const bend = Math.cos(seed * 1.7) * 32;
      const entrance = `M-20 ${n(v+112+bend*2)}C135 ${n(v+71+bend)} ${n(u-94)} ${n(v+23)} ${n(u)} ${n(v)}`;
      const main = j === 0;
      incoming += ray(entrance, 'in', main ? 1.6 : 1, main ? .96 : .17 + Math.abs(bend)*.009);
      if (main) haze += ray(entrance, 'in', 8, .25);
      if (seed === 5) glints += pulse(entrance,-3);
      if (main) continue;
      const end = u + 43 + 22*Math.sin(seed);
      through += ray(`M${n(u)} ${n(v)}L${n(end)} ${n(v-(end-u)*slope)}`, 'core', .84, .35);
      for (let k = 0; k < 4; k++) {
        const dx = 34 * Math.cos(seed * 31 + k * 7);
        const dy = 16 * Math.sin(k * 13 + i) - dx * slope;
        flecks += `<circle cx="${n(end+dx)}" cy="${n(v-12+dy)}" r="${n(.58+k*.22)}" opacity="${n(.2+k*.14)}"/>`;
      }
    }
    const link = `M${n(x)} ${n(y)}C${n(x+62)} ${n(y-15)} ${n(outX-62)} ${n(outY+15)} ${n(outX)} ${n(outY)}`;
    const exit = `M${n(outX)} ${n(outY)}l660 ${-660*slope}`;
    const strength = 1-Math.abs(i)*.09;
    through += ray(link, 'core', 1.7, strength);
    outgoing += ray(exit, 'out', 1.55, strength);
    haze += ray(link, 'core', 11, .58) + ray(exit, 'out', 6, .24);
    through += `<ellipse cx="${n(outX)}" cy="${n(outY)}" rx="29" ry="6.6" fill="url(#focus)" transform="rotate(-14 ${n(outX)} ${n(outY)})"/>`;
    if (i === -1) glints += pulse(exit,-14);
  }
  return `<g fill="none" stroke-linecap="round">
    <g filter="url(#softGlow)">${haze}</g>
    ${outgoing}${pane(1)}${pane(0)}${through}
    <g fill="var(--ice)">${flecks}</g>
    ${pane(-1)}${incoming}${glints}
  </g>`;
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

export function drawOptics(svg, button, translate) {
  // Geometry and materials are generated exclusively from constants above.
  svg.innerHTML = materials + lightField();
  wireMotion(svg.parentElement, button, translate);
}

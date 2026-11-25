(() => {
  'use strict';
  const sections = [...document.querySelectorAll('main [data-label]')];
  const links = [...document.querySelectorAll('.section-nav a')];
  const command = document.getElementById('terminal-command');
  const message = document.getElementById('terminal-message');
  const caption = document.getElementById('instrument-caption');
  const instrument = document.getElementById('instrument');
  const svg = document.getElementById('instrument-svg');
  const readout = document.getElementById('instrument-readout');
  const progress = document.getElementById('reading-progress');
  const progressText = document.getElementById('progress-text');
  const terminal = document.getElementById('terminal');
  const openButton = document.getElementById('open-terminal');
  const closeButton = document.getElementById('close-terminal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 980px)');
  const motion = () => !reducedMotion.matches;

  // ---- Instrument graphics: one live chart per section (viewBox 300 x 110) ----
  const CX = 150, CY = 56;
  const polar = (r, deg) => [CX + r * Math.cos(deg * Math.PI / 180), CY + r * Math.sin(deg * Math.PI / 180)];
  const pts = list => list.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const graphics = {
    signal: () => {
      // Heartbeat trace: a nod to the post-cardiac-surgery monitoring project.
      let d = 'M0 70';
      for (let o = 0; o < 450; o += 150) d += `H${o + 40}L${o + 48} 66L${o + 56} 70H${o + 70}L${o + 76} 78L${o + 84} 22L${o + 92} 92L${o + 98} 70H${o + 150}`;
      return `<path class="ig-soft" d="M0 92H300M0 48H300"/><g class="ig-scroll"><path class="ig-line" d="${d}"/></g>
        <text class="ig-text-hot" x="10" y="20"><tspan class="ig-beat">♥</tspan> 72 BPM</text><text class="ig-text" x="10" y="31">HR · MOVESENSE · BLE</text>`;
    },
    education: () => {
      const bars = [[2019, 22, ''], [2020, 34, 'SASKY'], [2022, 48, ''], [2024, 64, 'TAMK'], [2026, 80, 'B.ENG']];
      const xs = bars.map((_, i) => 34 + i * 54);
      return `<path class="ig-soft" d="M14 96H290"/>` +
        bars.map(([year, h, label], i) => `<rect class="ig-bar ig-grow" style="--i:${i}" x="${xs[i] - 13}" y="${96 - h}" width="26" height="${h}"/>
          <text class="ig-text" x="${xs[i] - 12}" y="106">${label || year}</text>`).join('') +
        `<path class="ig-blue ig-draw" d="M${bars.map(([, h], i) => `${xs[i]} ${90 - h}`).join('L')}"/>
         <text class="ig-text-hot" x="12" y="18">GPA 4.51</text>`;
    },
    work: () => {
      const x = year => 14 + (year - 2004) / 22 * 272;
      const jobs = [[2004, 52], [2020, 22], [2021, 32], [2024, 40], [2025, 58]];
      return `<path class="ig-soft" d="M14 82H286"/>` +
        jobs.map(([year, h], i) => `<path class="ig-line ig-draw" d="M${x(year)} 82V${82 - h}"/><circle class="ig-dot ig-pop" style="--i:${i}" cx="${x(year)}" cy="${82 - h}" r="3.6"/>`).join('') +
        `<circle class="ig-dot-blue ig-travel" style="--dx:272px" cx="14" cy="82" r="3"/>
         <text class="ig-text" x="10" y="98">2004 · FINDACO</text><text class="ig-text" x="214" y="98">2026 · NOW</text>
         <text class="ig-text-hot" x="10" y="18">22 YRS IN OPERATION</text>`;
    },
    skills: () => {
      const axes = [['PROG', .95], ['WEB', .8], ['ANDROID', .86], ['DATA', .7], ['AI/TOOLS', .92]];
      const angle = i => -90 + i * 72;
      const ring = k => pts(axes.map((_, i) => polar(44 * k, angle(i))));
      const shape = axes.map(([, v], i) => polar(44 * v, angle(i)));
      return [1 / 3, 2 / 3, 1].map(k => `<polygon class="ig-soft" points="${ring(k)}"/>`).join('') +
        axes.map((_, i) => `<path class="ig-soft" d="M${CX} ${CY}L${pts([polar(44, angle(i))])}"/>`).join('') +
        `<g class="ig-spin"><path class="ig-blue" d="M${CX} ${CY}H${CX + 46}" opacity=".7"/></g>
         <polygon class="ig-area ig-scale" points="${pts(shape)}"/>` +
        shape.map(([px, py], i) => `<circle class="ig-dot ig-pop" style="--i:${i}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.6"/>`).join('') +
        axes.map(([name], i) => { const [lx, ly] = polar(53, angle(i)); return `<text class="ig-text" x="${(lx - name.length * 2.2).toFixed(1)}" y="${(ly + 2.5).toFixed(1)}">${name}</text>`; }).join('');
    },
    projects: () => {
      // Radar scope: 11 contacts, each flashing as the sweep passes over it.
      const blips = Array.from({ length: 11 }, (_, k) => { const a = (k * 360 / 11 + (k * 37) % 19) % 360; return [a, 14 + (k * 13) % 31]; });
      return [16, 32, 48].map(r => `<circle class="ig-soft" cx="${CX}" cy="${CY}" r="${r}"/>`).join('') +
        `<path class="ig-soft" d="M${CX - 50} ${CY}H${CX + 50}M${CX} ${CY - 50}V${CY + 50}"/>
         <g class="ig-spin"><path d="M${CX} ${CY}L${CX + 48} ${CY}A48 48 0 0 0 ${pts([polar(48, -35)])}Z" fill="#d977571f"/><path class="ig-line" d="M${CX} ${CY}H${CX + 48}"/></g>` +
        blips.map(([a, r], k) => { const [bx, by] = polar(r, a); return `<circle class="${k ? 'ig-dot' : 'ig-dot-blue'} ig-blip" style="--d:${(a / 360 * 3.2).toFixed(2)}s" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${k ? 2.4 : 3.6}"/>`; }).join('') +
        `<text class="ig-text-hot" x="10" y="18">11 CONTACTS</text><text class="ig-text" x="10" y="29">PRIORITY: HEALTH TECH</text>`;
    },
    outside: () => {
      const route = 'M0 92C40 70 70 58 100 72S160 96 200 70S262 42 300 58';
      const rider = motion() ? `<circle class="ig-dot-blue" r="3.2"><animateMotion dur="7s" repeatCount="indefinite" path="${route}"/></circle>` : '<circle class="ig-dot-blue" cx="100" cy="72" r="3.2"/>';
      return `<path class="ig-soft" d="M0 100C60 86 110 96 160 84S250 78 300 86"/><path class="ig-line ig-draw" d="${route}"/>
        <circle class="ig-soft" cx="252" cy="24" r="9"/><circle class="ig-line ig-pulse" cx="252" cy="24" r="12"/>${rider}
        <text class="ig-text-hot" x="10" y="18">ROUTE: CURIOSITY</text><text class="ig-text" x="10" y="29">BIKE · TRAVEL · ANIME</text>`;
    },
    contact: () => [0, 1, 2].map(i => `<circle class="ig-line ig-pulse" style="--i:${i}" cx="${CX}" cy="${CY}" r="30"/>`).join('') +
      `<rect class="ig-line ig-draw" x="${CX - 24}" y="${CY - 15}" width="48" height="30" rx="2"/><path class="ig-line ig-draw" d="M${CX - 24} ${CY - 15}L${CX} ${CY + 3}L${CX + 24} ${CY - 15}"/>
       <text class="ig-text-hot" x="10" y="18">TX READY</text><text class="ig-text" x="10" y="29">CHANNEL OPEN</text>`,
  };
  const codes = { signal: 'INTRO', education: 'EDU', work: 'OPS', skills: 'SYS', projects: 'RDR', outside: 'OFF', contact: 'COM' };

  // ---- Chat-style typing for the reading companion ----
  let typeToken = 0;
  function typeMessage(text) {
    const token = ++typeToken;
    message.classList.remove('typing');
    if (!motion()) { message.textContent = text; return; }
    message.textContent = '';
    message.classList.add('typing');
    let i = 0;
    const step = () => {
      if (token !== typeToken) return;
      i = Math.min(text.length, i + 2);
      message.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(step, 18);
      else message.classList.remove('typing');
    };
    setTimeout(step, 220);
  }

  let active = null;
  let frame = null;
  function setActive(section) {
    if (active === section) return;
    active = section;
    const graphic = section.dataset.graphic in graphics ? section.dataset.graphic : 'signal';
    command.textContent = `> reading / ${section.dataset.label}`;
    typeMessage(section.dataset.message);
    caption.textContent = section.dataset.caption;
    instrument.dataset.graphic = graphic;
    svg.innerHTML = graphics[graphic]();
    readout.textContent = `${String(sections.indexOf(section) + 1).padStart(2, '0')}/${String(sections.length).padStart(2, '0')} · ${codes[graphic]}`;
    instrument.classList.remove('changed');
    if (motion()) {
      void instrument.offsetWidth;
      instrument.classList.add('changed');
    }
    for (const link of links) {
      if (link.hash === `#${section.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function updateReading() {
    frame = null;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    const readingLine = Math.min(window.innerHeight * .32, 240);
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= readingLine) current = section;
    }
    if (maxScroll > 0 && window.scrollY >= maxScroll - 3) current = sections.at(-1);
    setActive(current);
    // Cursor inside the instrument follows the reader's position within the section.
    const box = current.getBoundingClientRect();
    const within = box.height > 0 ? Math.min(1, Math.max(0, (readingLine - box.top) / box.height)) : 0;
    instrument.style.setProperty('--sp', within.toFixed(3));
    const percent = Math.round(ratio * 100);
    progress.value = percent;
    progress.textContent = `${percent}%`;
    progressText.textContent = `${percent}%`;
    document.documentElement.style.setProperty('--parallax', motion() ? `${-(window.scrollY * .035 % 64)}px` : '0px');
  }
  function scheduleUpdate() {
    if (frame === null) frame = window.requestAnimationFrame(updateReading);
  }
  function showCompanion(show, focus = false) {
    terminal.hidden = !show;
    openButton.hidden = show;
    document.body.classList.toggle('companion-closed', !show);
    if (focus) (show ? closeButton : openButton).focus({ preventScroll: true });
    scheduleUpdate();
  }
  closeButton.addEventListener('click', () => showCompanion(false, true));
  openButton.addEventListener('click', () => showCompanion(true, mobile.matches));
  mobile.addEventListener('change', () => {
    if (!mobile.matches) showCompanion(true);
    scheduleUpdate();
  });
  reducedMotion.addEventListener('change', scheduleUpdate);
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  // Native disclosures work with the keyboard and without JavaScript.
  document.querySelectorAll('details.project').forEach(project => {
    project.addEventListener('toggle', () => {
      if (!project.open) project.querySelectorAll('video').forEach(video => video.pause());
      scheduleUpdate();
    });
  });
  if ('IntersectionObserver' in window && motion()) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08 });
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

    // Section HUDs: stay in standby until their section arrives, then boot and type line by line.
    // A hidden copy of each line keeps the window at its final size, so nothing jumps while typing.
    const bootHud = hud => {
      hud.classList.remove('standby');
      hud.classList.add('online');
      const lines = [...hud.querySelectorAll('.hud-live')];
      let n = 0;
      const next = () => {
        const live = lines[n++];
        if (!live) return;
        const text = live.dataset.text;
        let i = 0;
        live.classList.add('typing');
        const step = () => {
          live.textContent = text.slice(0, ++i);
          if (i < text.length) setTimeout(step, 16);
          else { live.classList.remove('typing'); setTimeout(next, 160); }
        };
        step();
      };
      setTimeout(next, 650);
    };
    const hudObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          hudObserver.unobserve(entry.target);
          bootHud(entry.target);
        }
      });
    }, { threshold: .35 });
    document.querySelectorAll('.hud').forEach(hud => {
      hud.querySelectorAll('.hud-body p').forEach(p => {
        const text = p.textContent;
        const ghost = document.createElement('span');
        ghost.className = 'hud-ghost';
        ghost.textContent = text;
        const live = document.createElement('span');
        live.className = 'hud-live';
        live.dataset.text = text;
        p.replaceChildren(ghost, live);
      });
      hud.classList.add('standby');
      hudObserver.observe(hud);
    });
  }
  if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(document.querySelector('main'));
  updateReading();

  // Typing line under the name: type, pause, erase, next line. Odd lines playful, even lines technical.
  const typed = document.getElementById('typed-text');
  if (typed && motion()) {
    const lines = [
      'Born in the land of cherry blossoms and ramen — now debugging in the land of saunas and reindeer.',
      'Exploring new possibilities in an AI-powered world — always pursuing the latest in IT.',
      'Entrepreneur in Finland for over 20 years — I handle customer problems and null pointers with the same smile.',
      'From post-cardiac-surgery patient monitoring to sensor firmware — I build software real people rely on.',
      'Balancing code with cooking and travel — my best algorithms come with a side of ramen.',
    ];
    let line = 0;
    let chars = 0;
    let erasing = false;
    typed.textContent = '';
    const tick = () => {
      const text = lines[line];
      chars += erasing ? -1 : 1;
      typed.textContent = text.slice(0, chars);
      let delay = erasing ? 22 : 45;
      if (!erasing && chars === text.length) { erasing = true; delay = 1800; }
      else if (erasing && chars === 0) { erasing = false; line = (line + 1) % lines.length; delay = 500; }
      setTimeout(tick, delay);
    };
    setTimeout(tick, 500);
  }
})();

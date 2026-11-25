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

  // ---- Instrument graphics: one live chart per section (viewBox 300 x 150) ----
  const CX = 150, CY = 80;
  const polar = (r, deg, cx = CX, cy = CY) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)];
  const pts = list => list.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const label = (x, y, text, cls = 'ig-text') => `<text class="${cls}" x="${x.toFixed ? x.toFixed(1) : x}" y="${y.toFixed ? y.toFixed(1) : y}">${text}</text>`;
  const centred = (x, y, text, cls = 'ig-text') => `<text class="${cls}" text-anchor="middle" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${text}</text>`;
  const graphics = {
    signal: () => {
      // Heartbeat trace: a nod to the post-cardiac-surgery monitoring project.
      let d = 'M0 95';
      for (let o = 0; o < 450; o += 150) d += `H${o + 40}L${o + 48} 90L${o + 56} 95H${o + 70}L${o + 76} 104L${o + 84} 40L${o + 92} 128L${o + 98} 95H${o + 150}`;
      return `<path class="ig-soft" d="M0 125H300M0 65H300"/><g class="ig-scroll"><path class="ig-line" d="${d}"/></g>
        ${label(10, 22, '<tspan class="ig-beat">♥</tspan> 72 BPM', 'ig-text-hot')}${label(10, 34, 'HR · MOVESENSE · BLE')}`;
    },
    education: () => {
      // One bar per year. Blue: SASKY ICT training. Orange: TAMK Bachelor of Engineering.
      const years = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
      const w = 26, gap = 9, x0 = 12, base = 128;
      const bars = years.map((year, i) => {
        const x = x0 + i * (w + gap), h = 18 + i * 11, tamk = year >= 2022;
        return `<rect class="${tamk ? 'ig-bar' : 'ig-bar-blue'} ig-grow" style="--i:${i}" x="${x}" y="${base - h}" width="${w}" height="${h}"/>${centred(x + w / 2, base + 11, String(year).slice(2).padStart(3, "'"))}`;
      }).join('');
      return `<path class="ig-soft" d="M8 ${base}H292"/>${bars}
        <rect class="ig-bar-blue" x="10" y="12" width="8" height="8"/>${label(22, 19, 'SASKY · ICT TRAINING')}
        <rect class="ig-bar" x="10" y="26" width="8" height="8"/>${label(22, 33, 'TAMK · BACHELOR OF ENGINEERING')}
        ${label(210, 33, 'GPA 4.51', 'ig-text-hot')}`;
    },
    work: () => {
      // 2004 to now with no empty years: the company runs the whole time, 15 years of service
      // sector work, then studies and software jobs, with other businesses alongside.
      const x = year => 14 + (year - 2004) / 22.5 * 274;
      const end = x(2026.9);
      const lanes = { findaco: 34, service: 56, studies: 78, software: 100, other: 121 };
      const studies = [[2019.6, 2022.05, 'SASKY'], [2022.6, 2026.45, 'TAMK']];
      const software = [[2020.8, 2021.1], [2021.2, 2022], [2024.4, 2024.8], [2025.8, 2026.4], [2026.8, 2026.95]];
      return `${label(10, 14, 'FINDACO LTD · CEO &amp; OWNER · 2004 → NOW', 'ig-text-hot')}
        <path class="ig-line ig-thick ig-draw" d="M${x(2004)} ${lanes.findaco}H${end}"/>${label(10, lanes.findaco - 6, 'COMPANY')}
        <circle class="ig-dot ig-pop" style="--i:2" cx="${x(2018.5)}" cy="${lanes.findaco}" r="3.6"/>${label(x(2018.5) + 6, lanes.findaco - 6, 'REVENUE €708K (2018)', 'ig-text-hot')}
        <path class="ig-blue ig-band ig-draw" d="M${x(2004)} ${lanes.service}H${x(2019)}"/>
        ${label(10, lanes.service - 7, 'SERVICE SECTOR · 15 YRS · UP TO 27 STAFF', 'ig-text-blue')}
        ${studies.map(([a, b, name], i) => `<path class="ig-blue ig-thick" d="M${x(a)} ${lanes.studies}H${x(b)}"/>${centred((x(a) + x(b)) / 2, lanes.studies + 11, name)}<circle class="ig-dot-blue ig-pop" style="--i:${i + 1}" cx="${x(b)}" cy="${lanes.studies}" r="2.6"/>`).join('')}
        ${label(10, lanes.studies - 5, 'STUDIES')}
        ${software.map(([a, b], i) => `<path class="ig-line ig-thick" d="M${x(a)} ${lanes.software}H${x(b)}"/><circle class="ig-dot ig-pop" style="--i:${i}" cx="${x(b)}" cy="${lanes.software}" r="2.6"/>`).join('')}
        ${label(10, lanes.software - 5, 'SOFTWARE JOBS')}
        <path class="ig-soft ig-dash" d="M${x(2004)} ${lanes.other}H${end}"/>${label(10, lanes.other - 5, 'TRANSLATION · IMPORT · EXPORT · CAR RENTAL')}
        <circle class="ig-dot ig-travel" style="--dx:${(end - x(2004)).toFixed(0)}px" cx="${x(2004)}" cy="${lanes.findaco}" r="3"/>
        ${label(x(2004), 144, '2004')}${label(x(2010) - 8, 144, '2010')}${label(x(2015) - 8, 144, '2015')}${label(x(2020) - 8, 144, '2020')}${label(end - 16, 144, 'NOW')}`;
    },
    skills: () => {
      // Radar: nothing at the maximum, there is always more to learn.
      const axes = [['AI/TOOLS', .86], ['CLOUD', .62], ['MOBILE', .76], ['DATA', .64], ['PROGRAMMING', .82], ['EMBEDDED', .7]];
      const R = 52, step = 360 / axes.length;
      const angle = i => -90 + i * step;
      const ring = k => pts(axes.map((_, i) => polar(R * k, angle(i))));
      const shape = axes.map(([, v], i) => polar(R * v, angle(i)));
      return [.25, .5, .75, 1].map(k => `<polygon class="ig-soft" points="${ring(k)}"/>`).join('') +
        axes.map((_, i) => `<path class="ig-soft" d="M${CX} ${CY}L${pts([polar(R, angle(i))])}"/>`).join('') +
        `<g class="ig-spin" style="transform-origin:${CX}px ${CY}px"><path class="ig-blue" d="M${CX} ${CY}H${CX + R + 2}" opacity=".7"/></g>
         <polygon class="ig-area ig-scale" points="${pts(shape)}"/>` +
        shape.map(([px, py], i) => `<circle class="ig-dot ig-pop" style="--i:${i}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.8"/>`).join('') +
        axes.map(([name], i) => { const [lx, ly] = polar(R + 11, angle(i)); return centred(lx, ly + 3, name); }).join('') +
        label(10, 18, 'SELF-SCAN', 'ig-text-hot') + label(10, 30, 'ALWAYS LEARNING');
    },
    projects: () => {
      // Radar scope on the right, colour-coded list of project areas on the left.
      // Each area has its own colour; its blips are scattered inside its sector.
      const areas = [
        ['Frontend', '#d97757', 4], ['Backend', '#4d9fff', 3], ['Mobile', '#5fd39a', 4],
        ['Embedded &amp; IoT', '#f2c94c', 3], ['Data / ML', '#b58cff', 3], ['AI &amp; automation', '#ff7aa8', 4],
      ];
      const cx = 214, cy = 80, R = 60, step = 360 / areas.length;
      let seed = 7;
      const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      let blips = '';
      areas.forEach(([, color, n], a) => {
        for (let k = 0; k < n; k++) {
          const deg = -90 + a * step + 6 + rand() * (step - 12);
          const r = 12 + rand() * (R - 18);
          const [bx, by] = polar(r, deg, cx, cy);
          const delay = (((deg + 360) % 360) / 360 * 3.2).toFixed(2);
          blips += `<circle class="ig-blip" style="--d:${delay}s;fill:${color}" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.6"/>`;
        }
      });
      const legend = areas.map(([name, color], i) => {
        const y = 40 + i * 17;
        return `<rect x="10" y="${y - 7}" width="8" height="8" rx="1.5" style="fill:${color}"/><text class="ig-text ig-legend" x="24" y="${y}" style="fill:${color}">${name.toUpperCase()}</text>`;
      }).join('');
      return [R / 3, 2 * R / 3, R].map(r => `<circle class="ig-soft" cx="${cx}" cy="${cy}" r="${r.toFixed(1)}"/>`).join('') +
        areas.map((_, i) => `<path class="ig-soft" d="M${cx} ${cy}L${pts([polar(R, -90 + i * step, cx, cy)])}"/>`).join('') +
        `<g class="ig-spin" style="transform-origin:${cx}px ${cy}px"><path d="M${cx} ${cy}L${cx + R} ${cy}A${R} ${R} 0 0 0 ${pts([polar(R, -35, cx, cy)])}Z" fill="#d977571f"/><path class="ig-line" d="M${cx} ${cy}H${cx + R}"/></g>` +
        blips + legend + label(10, 18, 'PROJECT AREAS', 'ig-text-hot');
    },
    outside: () => {
      // A bike ride past everything that happens away from the keyboard.
      const route = 'M0 118C40 90 70 76 100 92S160 124 200 92S262 58 300 76';
      const stops = ["COOK", "TRAVEL", "FIX", "CYCLE", "HOST", "ANIME"];
      const rider = motion() ? `<circle class="ig-dot-blue" r="3.4"><animateMotion dur="8s" repeatCount="indefinite" path="${route}"/></circle>` : '<circle class="ig-dot-blue" cx="100" cy="92" r="3.4"/>';
      return `<path class="ig-soft" d="M0 135C60 120 110 130 160 118S250 112 300 120"/><path class="ig-line ig-draw" d="${route}"/>
        <circle class="ig-soft" cx="262" cy="30" r="10"/><circle class="ig-line ig-pulse" cx="262" cy="30" r="13"/>${rider}
        <g class="ig-stops">${stops.map((name, i) => `<circle class="ig-dot ig-pop" style="--i:${i}" r="2.6"/><text class="ig-text" text-anchor="middle">${name}</text>`).join('')}</g>
        ${label(10, 18, 'LEISURE MODE', 'ig-text-hot')}${label(10, 30, 'SUMMER ROUTE · TAMPERE')}`;
    },
    contact: () => [0, 1, 2].map(i => `<circle class="ig-line ig-pulse" style="--i:${i}" cx="${CX}" cy="${CY}" r="38"/>`).join('') +
      `<rect class="ig-line ig-draw" x="${CX - 28}" y="${CY - 18}" width="56" height="36" rx="2"/><path class="ig-line ig-draw" d="M${CX - 28} ${CY - 18}L${CX} ${CY + 4}L${CX + 28} ${CY - 18}"/>
       ${label(10, 18, 'TX READY', 'ig-text-hot')}${label(10, 30, 'CHANNEL OPEN')}`,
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
  let syncHuds = () => {};
  function setActive(section) {
    if (active === section) return;
    active = section;
    const graphic = section.dataset.graphic in graphics ? section.dataset.graphic : 'signal';
    command.textContent = `> reading / ${section.dataset.label}`;
    typeMessage(section.dataset.message);
    caption.textContent = section.dataset.caption;
    instrument.dataset.graphic = graphic;
    svg.innerHTML = graphics[graphic]();
    // Pin the hobby stops exactly onto the bike route.
    const stops = svg.querySelector('.ig-stops');
    const route = svg.querySelector('.ig-draw');
    if (stops && route && route.getTotalLength) {
      const dots = stops.querySelectorAll('circle');
      const names = stops.querySelectorAll('text');
      const length = route.getTotalLength();
      dots.forEach((dot, i) => {
        const point = route.getPointAtLength(length * (0.07 + i * 0.172));
        const above = i % 2 === 0;
        dot.setAttribute('cx', point.x.toFixed(1));
        dot.setAttribute('cy', point.y.toFixed(1));
        names[i].setAttribute('x', point.x.toFixed(1));
        names[i].setAttribute('y', (point.y + (above ? -8 : 15)).toFixed(1));
      });
    }
    readout.textContent = codes[graphic];
    instrument.classList.remove('changed');
    if (motion()) {
      void instrument.offsetWidth;
      instrument.classList.add('changed');
    }
    for (const link of links) {
      if (link.hash === `#${section.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    syncHuds();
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

    // Section HUDs: boot and type line by line while their section is the active one and the
    // window is on screen; close again when the reader moves to another section, so they
    // reboot on return. A hidden copy of each line keeps the window at its final size.
    const huds = [...document.querySelectorAll('.hud')];
    const visible = new Set();
    const bootHud = hud => {
      const token = (hud.token = (hud.token || 0) + 1);
      hud.classList.remove('standby');
      hud.classList.add('online');
      const lines = [...hud.querySelectorAll('.hud-live')];
      let n = 0;
      const next = () => {
        if (hud.token !== token) return;
        const live = lines[n++];
        if (!live) return;
        const text = live.dataset.text;
        let i = 0;
        live.classList.add('typing');
        const step = () => {
          if (hud.token !== token) return;
          live.textContent = text.slice(0, ++i);
          if (i < text.length) setTimeout(step, 16);
          else { live.classList.remove('typing'); setTimeout(next, 160); }
        };
        step();
      };
      setTimeout(next, 650);
    };
    const closeHud = hud => {
      hud.token = (hud.token || 0) + 1;
      hud.classList.remove('online');
      hud.classList.add('standby');
      hud.querySelectorAll('.hud-live').forEach(live => { live.textContent = ''; live.classList.remove('typing'); });
    };
    syncHuds = () => {
      for (const hud of huds) {
        const current = hud.closest('[data-label]') === active;
        if (current && visible.has(hud) && !hud.classList.contains('online')) bootHud(hud);
        else if (!current && hud.classList.contains('online')) closeHud(hud);
      }
    };
    const hudObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      syncHuds();
    }, { threshold: .35 });
    huds.forEach(hud => {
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

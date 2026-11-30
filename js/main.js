/* =========================================================
   Britney Petrova — portfolio
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- language: English (default) or Bulgarian, see js/i18n.js ---------- */
const BG = window.BG || null;
let LANG = BG && document.documentElement.lang === 'bg' ? 'bg' : 'en';
const isBG = () => LANG === 'bg';
const LANG_HOOKS = [];                                   // each part of the page registers a function that re-draws it
const onLang = fn => LANG_HOOKS.push(fn);
const LOCALE = () => isBG() ? 'bg-BG' : 'en-GB';
const londonMonth = d => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', month: 'numeric' }).format(d);

/* ---------- hero: split the name into letters (for the pop-in) ---------- */
let letterIndex = 0;
$$('[data-split]').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-hidden', 'true'); // the h1 has an aria-label instead
    [...text].forEach(ch => {
        const span = document.createElement('span');
        span.className = 'ch';
        span.style.setProperty('--i', letterIndex++);
        span.textContent = ch;
        el.appendChild(span);
    });
});

/* ---------- hero: typewriter ---------- */
const ROLES_EN = ['AI agents that ship', 'automated data pipelines', 'clean, reliable backends', 'LLM workflows', 'things people actually use'];
const roles = () => isBG() && BG ? BG.roles : ROLES_EN;

(function typewriter() {
    const el = $('#typed');

    // Reserve room for the tallest phrase, so a phrase that wraps onto a new line never changes the page height
    // (that was making the page nudge up and down while you read further down, most visibly in Bulgarian on phones)
    const sub = el.closest('.hero-sub');
    let lastWidth = 0;
    function reserve() {
        const keep = el.textContent;
        sub.style.minHeight = '0px';
        let tallest = 0;
        roles().forEach(r => { el.textContent = r; tallest = Math.max(tallest, sub.offsetHeight); });
        el.textContent = keep;
        sub.style.minHeight = tallest + 'px';
        lastWidth = window.innerWidth;
    }
    reserve();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve);
    window.addEventListener('load', reserve);
    let rt; window.addEventListener('resize', () => {                // only when the width changes (phones resize their height while scrolling)
        if (window.innerWidth === lastWidth) return;
        clearTimeout(rt); rt = setTimeout(reserve, 150);
    });
    onLang(reserve);
    if (reduceMotion) { el.textContent = roles()[0]; onLang(() => { el.textContent = roles()[0]; }); return; }
    let role = 0, chars = 0, deleting = false;
    (function tick() {
        const word = roles()[role];
        el.textContent = word.slice(0, chars);
        let delay = deleting ? 35 : 75;
        if (!deleting && chars >= word.length) { deleting = true; delay = 1600; }   // pause on the full word
        else if (deleting && chars <= 0) { deleting = false; role = (role + 1) % roles().length; delay = 350; }
        chars += deleting ? -1 : 1;
        setTimeout(tick, delay);
    })();
})();

/* ---------- hero: drifting petals on a canvas ---------- */
(function petals() {
    if (reduceMotion) return;
    const canvas = $('#petals'), ctx = canvas.getContext('2d');
    const colours = ['#ffb3cf', '#ff8fb8', '#ffd6e5', '#d9c8ff', '#ffe3ee'];
    let w, h, list = [], running = true;

    function resize() {
        const r = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = r.width; h = r.height;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function makePetal(anywhere) {
        return {
            x: Math.random() * w, y: anywhere ? Math.random() * h : -20,
            size: 5 + Math.random() * 8,
            vy: 0.3 + Math.random() * 0.7, vx: -0.2 + Math.random() * 0.5,
            rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.03,
            sway: Math.random() * Math.PI * 2,
            colour: colours[Math.floor(Math.random() * colours.length)]
        };
    }
    function frame() {
        if (!running) return;
        ctx.clearRect(0, 0, w, h);
        list.forEach((p, i) => {
            p.sway += 0.015;
            p.x += p.vx + Math.sin(p.sway) * 0.5;
            p.y += p.vy;
            p.rot += p.vr;
            if (p.y > h + 20) list[i] = makePetal(false);
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.colour;
            ctx.globalAlpha = 0.75;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
        requestAnimationFrame(frame);
    }

    resize();
    list = Array.from({ length: w < 700 ? 14 : 28 }, () => makePetal(true));
    window.addEventListener('resize', resize);

    // pause when the hero scrolls out of view to save battery
    new IntersectionObserver(([entry]) => {
        const wasRunning = running;
        running = entry.isIntersecting;
        if (running && !wasRunning) frame();
    }).observe(canvas);

    frame();
})();

/* ---------- skills marquee ---------- */
const MARQUEE = ['Python', 'Java', 'FastAPI', 'Claude API', 'LLM workflows', 'REST APIs', 'Flask', 'Supabase', 'MySQL', 'GitHub Actions', 'Linux', 'Prompt engineering', 'JUnit 5', 'Git'];

(function marquee() {
    const items = MARQUEE.map(t => `<span>${t}</span><i>✦</i>`).join('');
    $('#marqueeTrack').innerHTML = items + items; // doubled so the loop is seamless
})();

/* ---------- animated stat counters ---------- */
(function counters() {
    const stats = $$('.stat');
    if (reduceMotion) return; // keep the final numbers already in the HTML

    stats.forEach(s => { $('b', s).textContent = '0' + ($('b', s).dataset.suffix || ''); });

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            const el = $('b', entry.target);
            const target = +el.dataset.count, suffix = el.dataset.suffix || '';
            const start = performance.now(), duration = 1400;
            (function step(now) {
                const k = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - k, 3); // ease-out
                el.textContent = Math.round(target * eased).toLocaleString() + suffix;
                if (k < 1) requestAnimationFrame(step);
            })(start);
        });
    }, { threshold: 0.6 });

    stats.forEach(s => observer.observe(s));
})();

/* ---------- journey: a paper plane flies along the path as you scroll ---------- */
// To add or edit a stop, change this list. Oldest first: the plane flies down to "Now".
const JOURNEY = [
    {
        when: '2022 – 2024', icon: '🌍', accent: '#ffc83d',
        title: 'International Baccalaureate',
        place: 'British School of Sofia, Bulgaria',
        points: [
            'Finished school in Sofia, then moved to London to study Computer Science.',
            'Duke of Edinburgh’s Bronze Award (2022).'
        ],
        tags: ['IB Diploma']
    },
    {
        when: '2024 – 2027', icon: '🎓', accent: '#a98bff',
        title: 'BSc Computer Science',
        place: 'City St George’s, University of London',
        points: [
            'First-Class average so far.',
            'Team project: a pharmacy management system built by 7 developers across 3 teams.'
        ],
        tags: ['Algorithms', 'Software engineering', 'Databases']
    },
    {
        when: 'Jan – May 2026', icon: '🤖', accent: '#ff7aa8',
        title: 'Junior Software Engineer',
        place: 'Revenanas',
        points: [
            'Built Revgent, an AI research agent: FastAPI, Claude API and Tavily, with a 5-stage filtering pipeline, 24h caching and exponential backoff.',
            'Contributed to Context OS, an AI-driven go-to-market platform. I built and maintained its GitHub Actions pipelines (RSS ingestion every 6 hours across 15 feeds, a weekly sync) and integrated the HubSpot and Webflow APIs across 1,765 accounts.'
        ],
        tags: ['FastAPI', 'Claude API', 'Supabase', 'GitHub Actions'],
        note: 'Private client work, so no public links.'
    },
    {
        when: 'Jul – Sep 2026', icon: '🧪', accent: '#4fd1a1',
        title: 'Futures Business Intern, Applied AI R&D',
        place: 'Clarivate · London',
        points: [
            'Built a Materials Substitution Intelligence Engine that ranks 6 rare-earth magnet substitutes using Web of Science and Derwent data.',
            '93% of the engine’s scoring rationales were validated, and I prepared it for a live demo with Mercedes-Benz stakeholders.'
        ],
        tags: ['Python', 'Flask', 'Applied AI']
    },
    {
        when: 'Now', icon: '📚', accent: '#ff4f8b', live: true,
        title: 'Harvard CS50AI',
        place: 'Self-study · online',
        points: ['Working through search, knowledge, probability, optimisation, neural networks and NLP.'],
        tags: ['Python', 'AI']
    }
];

const jx = (e, i) => isBG() && BG && BG.journey[i] ? Object.assign({}, e, BG.journey[i]) : e;   // the stop in the current language

(function buildTimeline() {
    const box = $('#timeline');
    const NS = 'http://www.w3.org/2000/svg';

    // 1) the stops (cards alternate left / right, a round marker sits on the path)
    const innerHTML = (e0, i) => {
        const e = jx(e0, i), base = e0, num = String(i + 1).padStart(2, '0');
        const tags = e.tags || base.tags;
        return `
                    <div class="tl-head">
                        <span class="tl-stop">✈ ${isBG() && BG ? BG.ui.stop : 'Stop'} ${num}</span>
                        <span class="tl-when${e.live ? ' live' : ''}">${e.when}</span>
                    </div>
                    <div class="tl-body">
                        <h3>${e.title}</h3>
                        <p class="tl-place">${e.place}</p>
                        <ul>${e.points.map(p => `<li>${p}</li>`).join('')}</ul>
                        ${e.note ? `<p class="tl-note">${e.note}</p>` : ''}
                        <div class="chips">${tags.map(t => `<span class="chip">${t}</span>`).join('')}</div>
                    </div>
                    <span class="tl-ghost" aria-hidden="true">${e.icon}</span>`;
    };
    JOURNEY.forEach((e, i) => {
        const item = document.createElement('article');
        item.className = 'tl-item ' + (i % 2 ? 'right' : 'left');
        item.style.setProperty('--accent', e.accent);
        item.innerHTML = `
            <div class="tl-card reveal" style="--d:.05s">
                <div class="tl-inner">${innerHTML(e, i)}</div>
            </div>
            <span class="tl-node" aria-hidden="true">${e.icon}</span>`;
        box.appendChild(item);
    });
    const nodes = $$('.tl-node', box);

    // 2) the flight path, its pink trail and the paper plane (an SVG laid behind the cards)
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'tl-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `
        <defs><clipPath id="tlClip"><rect id="tlClipRect" x="-400" y="0" width="3000" height="0"/></clipPath></defs>
        <path class="tl-base" id="tlBase"/>
        <path class="tl-trail" id="tlTrail" clip-path="url(#tlClip)"/>`;
    box.prepend(svg);
    // the plane lives on its own layer so it flies above the markers
    const svgTop = document.createElementNS(NS, 'svg');
    svgTop.setAttribute('class', 'tl-svg tl-top');
    svgTop.setAttribute('aria-hidden', 'true');
    svgTop.innerHTML = `
        <g id="tlPlane" class="tl-plane"><g transform="scale(1.45)"><g class="tl-bob">
            <path d="M-15,-10 L17,0 L-15,10 L-8,0 Z" fill="#ff8db3"/>
            <path d="M-8,0 L17,0 L-15,10 Z" fill="#e0336f"/>
            <path d="M-8,0 L-3,7 L-15,10 Z" fill="#ffc2d8"/>
            <path d="M-15,-10 L17,0 L-15,10 L-8,0 Z" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="round"/>
        </g></g></g>`;
    box.appendChild(svgTop);

    // 3) scrapbook decorations: stamps and hand-drawn doodles beside the cards
    const INK = { pink: '#ff6f9f', lilac: '#8f6cf0', gold: '#f0a800', mint: '#25b98a' };
    const DOODLES = {
        heart:    ['M50 86 C8 56 14 18 38 21 C46 22 50 30 50 35 C50 30 54 22 62 21 C86 18 92 56 50 86 Z'],
        star:     ['M50 9 L61 38 L92 40 L68 60 L77 91 L50 74 L23 91 L32 60 L8 40 L39 38 Z'],
        squiggle: ['M4 55 Q14 30 24 55 T44 55 T64 55 T84 55 T98 55'],
        code:     ['M34 24 L12 50 L34 76', 'M60 18 L42 82', 'M66 24 L88 50 L66 76'],
        sparkle:  ['M50 8 C52 38 62 48 92 50 C62 52 52 62 50 92 C48 62 38 52 8 50 C38 48 48 38 50 8 Z'],
        loop:     ['M6 84 C28 84 40 28 62 40 C86 54 54 86 44 58 C36 36 66 12 94 16'],
        spiral:   ['M50 50 C50 43 58 43 58 50 C58 62 40 62 40 48 C40 30 66 30 68 52 C70 74 36 78 30 50 C24 20 64 12 80 36'],
        swirl:    ['M8 62 C8 28 52 28 52 56 C52 78 26 72 31 56 C35 44 58 50 63 63 C68 76 88 70 94 38'],
        moon:     ['M62 14 A38 38 0 1 0 86 66 A30 30 0 1 1 62 14 Z'],
        sun:      ['M50 32 a18 18 0 1 0 0.1 0 Z', 'M50 6 V16', 'M50 84 V94', 'M6 50 H16', 'M84 50 H94', 'M19 19 L26 26', 'M74 74 L81 81', 'M81 19 L74 26', 'M26 74 L19 81'],
        flower:   ['M44 50 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0', 'M39 28 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', 'M60 43 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', 'M52 68 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', 'M26 68 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', 'M18 43 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0'],
        cloud:    ['M26 72 C8 72 8 48 28 48 C30 26 64 26 68 46 C90 44 94 72 72 72 Z'],
        arrow:    ['M10 78 C22 30 60 24 86 54', 'M86 54 L70 52', 'M86 54 L84 38'],
        bolt:     ['M56 8 L28 54 H48 L42 92 L72 44 H52 Z'],
        plane:    ['M8 46 L92 12 L66 88 L48 58 Z', 'M48 58 L92 12', 'M48 58 L46 80 L60 68'],
        dots:     ['M14 50 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0', 'M38 50 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0', 'M62 50 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0', 'M86 50 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0'],
        zigzag:   ['M6 62 L22 38 L38 62 L54 38 L70 62 L86 38 L98 54'],
        cross:    ['M30 30 L70 70', 'M70 30 L30 70'],
        globe:    ['M10 50 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0', 'M10 50 H90', 'M50 10 C24 30 24 70 50 90', 'M50 10 C76 30 76 70 50 90', 'M18 28 H82', 'M18 72 H82'],
        /* things you love */
        coffee:   ['M20 42 H68 V62 C68 76 58 86 44 86 C30 86 20 76 20 62 Z', 'M68 48 C86 48 86 70 68 70', 'M34 32 C28 24 40 20 34 12', 'M52 32 C46 24 58 20 52 12', 'M12 92 H78'],
        dumbbell: ['M24 34 V66', 'M12 42 V58', 'M76 34 V66', 'M88 42 V58', 'M24 50 H76'],
        book:     ['M50 30 C38 22 22 22 10 28 V76 C22 70 38 70 50 78 C62 70 78 70 90 76 V28 C78 22 62 22 50 30 Z', 'M50 30 V78'],
        shuttle:  ['M41 76 A9 9 0 0 0 59 76 Z', 'M43 70 L28 22', 'M57 70 L72 22', 'M50 70 V16', 'M26 20 Q50 6 74 20'],
        paw:      ['M50 80 C34 80 26 68 35 58 C42 50 58 50 65 58 C74 68 66 80 50 80 Z', 'M17 44 a7 8 0 1 0 14 0 a7 8 0 1 0 -14 0', 'M33 24 a7 8 0 1 0 14 0 a7 8 0 1 0 -14 0', 'M53 24 a7 8 0 1 0 14 0 a7 8 0 1 0 -14 0', 'M69 44 a7 8 0 1 0 14 0 a7 8 0 1 0 -14 0']
    };
    const DECO = [   // f = how far from the path (0 to 1), dy = distance below the top of the card (negative = above it)
        [   // stop 1: school in Sofia
            { t: 'stamp',  k: 'sofia',  f: 0.28, dy: 8,    s: 132, r: -9,  c: 'lilac' },
            { t: 'doodle', k: 'heart',  f: 0.8,  dy: 175,  s: 62,  r: 12,  c: 'pink' },
            { t: 'doodle', k: 'globe',  f: 0.6,  dy: -150, s: 84,  r: -8,  c: 'lilac' },
            { t: 'doodle', k: 'sun',    f: 0.96, dy: -130, s: 70,  r: 8,   c: 'gold' },
            { t: 'doodle', k: 'plane',  f: 0.12, dy: 200,  s: 80,  r: -14, c: 'pink' },
            { t: 'doodle', k: 'swirl',  f: 0.52, dy: 235,  s: 80,  r: 6,   c: 'mint' },
            { t: 'doodle', k: 'dots',   f: 0.9,  dy: 70,   s: 66,  r: -10, c: 'gold' }
        ],
        [   // stop 2: university in London
            { t: 'stamp',  k: 'london', f: 0.3,  dy: 14,   s: 132, r: 8,   c: 'pink' },
            { t: 'doodle', k: 'star',   f: 0.82, dy: 190,  s: 58,  r: -10, c: 'gold' },
            { t: 'doodle', k: 'coffee', f: 0.7,  dy: 20,   s: 78,  r: 8,   c: 'pink' },
            { t: 'doodle', k: 'moon',   f: 0.12, dy: 175,  s: 70,  r: -12, c: 'lilac' },
            { t: 'doodle', k: 'spiral', f: 0.5,  dy: 250,  s: 74,  r: 10,  c: 'gold' },
            { t: 'doodle', k: 'bolt',   f: 0.96, dy: 110,  s: 44,  r: 12,  c: 'mint' }
        ],
        [   // stop 3: Revenanas
            { t: 'doodle', k: 'code',   f: 0.3,  dy: 24,   s: 100, r: -6,  c: 'mint' },
            { t: 'doodle', k: 'squiggle', f: 0.7, dy: 205, s: 100, r: 6,   c: 'lilac' },
            { t: 'doodle', k: 'dumbbell', f: 0.8, dy: 30,  s: 90,  r: -8,  c: 'pink' },
            { t: 'doodle', k: 'flower', f: 0.3,  dy: 140,  s: 70,  r: 12,  c: 'gold' },
            { t: 'doodle', k: 'cloud',  f: 0.92, dy: 120,  s: 80,  r: -4,  c: 'mint' },
            { t: 'doodle', k: 'star',   f: 0.5,  dy: 290,  s: 46,  r: 14,  c: 'pink' }
        ],
        [   // stop 4: Clarivate
            { t: 'doodle', k: 'loop',   f: 0.34, dy: 20,   s: 140, r: 4,   c: 'pink', dashed: true },
            { t: 'doodle', k: 'sparkle', f: 0.78, dy: 185, s: 54,  r: 10,  c: 'gold' },
            { t: 'doodle', k: 'book',   f: 0.82, dy: 20,   s: 88,  r: 8,   c: 'mint' },
            { t: 'doodle', k: 'paw',    f: 0.55, dy: 150,  s: 70,  r: -12, c: 'pink' },
            { t: 'doodle', k: 'arrow',  f: 0.14, dy: 235,  s: 80,  r: -6,  c: 'lilac' },
            { t: 'doodle', k: 'cross',  f: 0.96, dy: 140,  s: 34,  r: 0,   c: 'gold' },
            { t: 'doodle', k: 'zigzag', f: 0.5,  dy: 275,  s: 90,  r: 4,   c: 'mint' }
        ],
        [   // stop 5: now
            { t: 'stamp',  k: 'board',  f: 0.3,  dy: 6,    s: 160, r: -6,  c: 'mint' },
            { t: 'doodle', k: 'star',   f: 0.82, dy: 100,  s: 50,  r: 14,  c: 'pink' },
            { t: 'doodle', k: 'shuttle', f: 0.68, dy: 20,  s: 80,  r: 18,  c: 'lilac' },
            { t: 'doodle', k: 'sun',    f: 0.14, dy: 130,  s: 72,  r: 8,   c: 'gold' },
            { t: 'doodle', k: 'swirl',  f: 0.5,  dy: 175,  s: 84,  r: -6,  c: 'pink' },
            { t: 'doodle', k: 'heart',  f: 0.92, dy: 215,  s: 54,  r: -10, c: 'pink' },
            { t: 'doodle', k: 'sparkle', f: 0.3, dy: 235,  s: 44,  r: 10,  c: 'lilac' }
        ]
    ];
    const STAMP_TEXT = () => isBG() && BG
        ? { sofia: [BG.ui.stampSofia, '2022'], london: [BG.ui.stampLondon, '2024'] }
        : { sofia: ['SOFIA · BULGARIA ·', '2022'], london: ['LONDON · UNITED KINGDOM ·', '2024'] };
    function decoHTML(d, uid) {
        const col = INK[d.c];
        if (d.t === 'stamp' && d.k === 'board') {
            return `<svg viewBox="0 0 160 76" style="color:${col}"><g filter="url(#inkRough)" fill="none" stroke="currentColor"><rect x="4" y="4" width="152" height="68" rx="10" stroke-width="3"/><rect x="11" y="11" width="138" height="54" rx="6" stroke-width="1.4"/><text x="80" y="38" text-anchor="middle" font-family="DM Mono, JetBrains Mono, monospace" font-weight="500" font-size="14" letter-spacing="1.5" fill="currentColor" stroke="none">${isBG() && BG ? BG.ui.boarding : 'NOW BOARDING'}</text><text x="80" y="56" text-anchor="middle" font-family="DM Mono, JetBrains Mono, monospace" font-size="10" letter-spacing="3" fill="currentColor" stroke="none">✈  CS50AI  ✈</text></g></svg>`;
        }
        if (d.t === 'stamp') {
            const [ring, year] = STAMP_TEXT()[d.k];
            return `<svg viewBox="0 0 120 120" style="color:${col}"><defs><path id="ring${uid}" d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"/></defs><g filter="url(#inkRough)" fill="none" stroke="currentColor"><circle cx="60" cy="60" r="56" stroke-width="3"/><circle cx="60" cy="60" r="49" stroke-width="1.2"/><circle cx="60" cy="60" r="27" stroke-width="1.2"/><text font-family="DM Mono, JetBrains Mono, monospace" font-size="9.5" letter-spacing="1.6" fill="currentColor" stroke="none"><textPath href="#ring${uid}" startOffset="0">${ring.repeat(1)}</textPath></text><text x="60" y="67" text-anchor="middle" font-family="Fraunces, serif" font-weight="700" font-size="19" fill="currentColor" stroke="none">${year}</text></g></svg>`;
        }
        const paths = DOODLES[d.k].map(p => d.dashed
            ? `<path d="${p}" stroke-dasharray="3 7"/>`
            : `<path d="${p}" pathLength="1"/>`).join('');
        return `<svg viewBox="0 0 100 100" style="color:${col}"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
    }

    // one hidden filter gives the stamps a slightly rough, inky edge
    const defs = document.createElementNS(NS, 'svg');
    defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true');
    defs.style.position = 'absolute';
    defs.innerHTML = '<filter id="inkRough"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter>';
    box.appendChild(defs);

    const deco = document.createElement('div');
    deco.className = 'tl-deco';
    deco.setAttribute('aria-hidden', 'true');
    box.prepend(deco);
    const decoEls = [];
    DECO.forEach((list, i) => list.forEach((d, k) => {
        const el = document.createElement('div');
        el.className = 'deco ' + d.t;
        el.style.setProperty('--r', d.r + 'deg');
        el.style.width = d.s + 'px';
        el.style.transitionDelay = (k * 0.25) + 's';
        el.innerHTML = decoHTML(d, i + '' + k);
        el._d = d; el._i = i; el._u = i + '' + k;
        deco.appendChild(el);
        decoEls.push(el);
    }));
    const drawObserver = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) {
            en.target.classList.add('drawn');
            // start the line-drawing on each stroke (staggered a little)
            $$('path[pathLength]', en.target).forEach((p, n) => {
                if (reduceMotion) p.style.strokeDashoffset = '0';
                else p.style.animation = `doodle-draw 1.6s ${(n * 0.18).toFixed(2)}s ease-in-out forwards`;
            });
            drawObserver.unobserve(en.target);
        }
    }), { threshold: 0.4 });
    decoEls.forEach(el => drawObserver.observe(el));

    // language switch: rewrite the cards and the stamps in place (the path and plane stay as they are)
    onLang(() => {
        $$('.tl-item', box).forEach((item, i) => { $('.tl-inner', item).innerHTML = innerHTML(JOURNEY[i], i); });
        decoEls.forEach(el => { if (el._d.t === 'stamp') el.innerHTML = decoHTML(el._d, el._u); });
        layout();
    });

    function placeDeco(b) {
        const items = $$('.tl-item', box);
        decoEls.forEach(el => {
            const d = el._d, card = $('.tl-card', items[el._i]).getBoundingClientRect();
            const cardLeft = el._i % 2 === 0;
            const cx = b.width / 2, from = cardLeft ? cx + 150 : -40, to = cardLeft ? b.width + 40 : cx - 150;
            const x = (cardLeft ? from + d.f * (to - from) : to - d.f * (to - from)) - d.s / 2;
            el.style.left = x.toFixed(0) + 'px';
            el.style.top = (card.top - b.top + d.dy).toFixed(0) + 'px';
        });
    }
    const base = $('#tlBase'), trail = $('#tlTrail'), plane = $('#tlPlane'), clipRect = $('#tlClipRect');

    let pts = [], samples = [];

    // work out where every marker is, draw a curvy route through them, and sample it
    function layout() {
        const b = box.getBoundingClientRect();
        pts = nodes.map(n => { const r = n.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2 }; });
        placeDeco(b);
        const mobile = innerWidth <= 760, swing = mobile ? 0 : 110;       // phones: a straight line down the left, clear of the tickets
        let d = `M${pts[0].x} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], c = pts[i + 1], h = c.y - a.y;
            const dir = mobile || i % 2 === 0 ? 1 : -1;      // swing into the empty side, away from the card
            d += ` C${a.x + dir * swing} ${a.y + h * 0.25}, ${c.x + dir * swing} ${c.y - h * 0.25}, ${c.x} ${c.y}`;
        }
        [svg, svgTop].forEach(el => {
            el.setAttribute('width', b.width); el.setAttribute('height', b.height);
            el.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
        });
        base.setAttribute('d', d); trail.setAttribute('d', d);
        const len = base.getTotalLength();
        samples = [];
        for (let k = 0; k <= 600; k++) { const p = base.getPointAtLength(len * k / 600); samples.push({ x: p.x, y: p.y }); }
        update();
    }

    // move the plane to wherever the scroll position says it should be
    function update() {
        if (!samples.length) return;
        const r = box.getBoundingClientRect();
        const last = pts[pts.length - 1];
        let ty = innerHeight * 0.6 - r.top;                    // the plane sits at this height of the timeline
        // at the bottom of the page, or near the end of the section: land on the last stop
        if (r.bottom < innerHeight * 0.92 || innerHeight + scrollY >= document.documentElement.scrollHeight - 4) ty = last.y;
        if (reduceMotion) ty = last.y;
        ty = Math.min(last.y, Math.max(pts[0].y, ty));
        let lo = 0, hi = samples.length - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (samples[m].y < ty) lo = m + 1; else hi = m; }
        const p = samples[lo], q = samples[Math.min(samples.length - 1, lo + 3)], o = samples[Math.max(0, lo - 3)];
        const angle = Math.atan2(q.y - o.y, q.x - o.x) * 180 / Math.PI;
        plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${angle})`);
        clipRect.setAttribute('height', p.y);
        nodes.forEach((n, i) => n.classList.toggle('on', pts[i].y <= p.y + 2));
    }

    layout();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
})();

/* ---------- journey: cards tilt toward the pointer, with a moving shine ---------- */
(function cardTilt() {
    if (reduceMotion || !matchMedia('(hover: hover)').matches) return;
    $$('.tl-card').forEach(card => {
        const inner = $('.tl-inner', card);
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
            inner.style.setProperty('--ry', ((x - 0.5) * 8).toFixed(2) + 'deg');
            inner.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
            inner.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
            inner.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        });
        card.addEventListener('pointerleave', () => { inner.style.setProperty('--rx', '0deg'); inner.style.setProperty('--ry', '0deg'); });
    });
})();

/* ---------- journey: scrapbook details on the paper (washi tape + little sparkles) ---------- */
(function buildPaper() {
    const fx = $('#skyFx'), section = $('#journey');
    if (!fx) return;
    const rnd = (a, b) => a + Math.random() * (b - a);
    ['w1', 'w2', 'w3', 'w4'].forEach(c => { const t = document.createElement('i'); t.className = 'washi ' + c; fx.appendChild(t); });
    const COLORS = ['#ffc83d', '#ff7aa8', '#a98bff', '#4fd1a1'];
    const h = section.offsetHeight || 1800;
    // twinkling sparkles
    for (let i = 0; i < Math.round(h / 90); i++) {
        const s = document.createElement('i');
        const size = rnd(10, 22), col = COLORS[Math.floor(Math.random() * COLORS.length)];
        s.className = 'paper-spark';
        s.style.cssText = `left:${rnd(2, 98).toFixed(1)}%;top:${rnd(1, 99).toFixed(1)}%;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;background:${col};animation-duration:${rnd(3, 6).toFixed(1)}s;animation-delay:${(-Math.random() * 5).toFixed(1)}s`;
        fx.appendChild(s);
    }
    // confetti dots, little rings and tiny plus signs sprinkled around
    for (let i = 0; i < Math.round(h / 28); i++) {
        const d = document.createElement('i');
        const kind = ['dot', 'dot', 'ring', 'plus'][Math.floor(Math.random() * 4)];
        const size = kind === 'dot' ? rnd(4, 8) : rnd(9, 15), col = COLORS[Math.floor(Math.random() * COLORS.length)];
        d.className = 'confetti ' + kind;
        d.style.cssText = `left:${rnd(2, 98).toFixed(1)}%;top:${rnd(1, 99).toFixed(1)}%;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;color:${col};animation-duration:${rnd(5, 10).toFixed(1)}s;animation-delay:${(-Math.random() * 8).toFixed(1)}s`;
        fx.appendChild(d);
    }
})();

/* ---------- projects: cards built from data, with category filters ---------- */
// To add or edit a project, change this list. cats: any of 'ai', 'backend', 'web'.
// links: [{ label, href }]. private: text shown instead of links when the code isn't public.
const PROJECTS = [
    {
        icon: '🧲', color: 'c-mint', cats: ['ai', 'web'],
        title: 'Materials Substitution Intelligence Engine', short: 'materials-engine',
        org: 'Clarivate · Applied AI R&D · 2026',
        blurb: 'A full-stack prototype that scores and ranks rare-earth magnet substitutes. Engineers can change the weights live and watch the ranking update.',
        facts: ['6 substitutes ranked', '93% rationale validated', '3 application contexts'],
        stack: ['Python', 'Flask', 'HTML/JS', 'Web of Science API', 'Derwent API'],
        private: 'Internal prototype, no public link'
    },
    {
        icon: '🔎', color: 'c-pink', cats: ['ai', 'backend'],
        title: 'Revgent: AI Research Agent', short: 'revgent',
        org: 'Revenanas · Junior Software Engineer · 2026',
        blurb: 'Give it a company domain and it plans 7–10 searches with Claude, runs the results through a 5-stage filter and returns verified JSON for Clay CRM.',
        facts: ['5-stage filter pipeline', '24h result caching', 'Retry with backoff'],
        stack: ['FastAPI', 'Claude API', 'Tavily', 'Clay CRM', 'Railway'],
        private: 'Private client work'
    },
    {
        icon: '⚙️', color: 'c-lav', cats: ['backend', 'ai'],
        title: 'Context OS: GTM Automation', short: 'context-os',
        org: 'Revenanas · Junior Software Engineer · 2026',
        blurb: 'Contributed to an AI-driven go-to-market platform linking HubSpot, Supabase, Webflow and Slack. I built and maintained its GitHub Actions pipelines.',
        facts: ['1,765 target accounts', '15 RSS feeds every 6h', 'Weekly AI blog drafts'],
        stack: ['GitHub Actions', 'Supabase', 'HubSpot API', 'Webflow CMS', 'Slack'],
        private: 'Private client work'
    },
    {
        icon: '💊', color: 'c-butter', cats: ['backend'],
        title: 'Pharmaceutical Ordering System', short: 'pharma-orders',
        org: 'University team project · 7 developers, 3 teams',
        blurb: 'A Java backend for a fictional pharmacy client. I solely owned the Account Management package: role-based login, a 3-state account lifecycle, payment reminders and tiered discounts.',
        facts: ['31 JUnit 5 tests', '2 partner subsystems', 'Cloud-hosted MySQL'],
        stack: ['Java 23', 'OOP', 'MySQL', 'JUnit 5', 'Git'],
        private: 'Group coursework'
    },
    {
        icon: '🕷️', color: 'c-mint', cats: ['backend'],
        title: 'Job Postings Scraper', short: 'job-scraper',
        org: 'Personal project',
        blurb: 'Collects 40+ full-stack IT jobs a week from We Work Remotely on a schedule and emails me a summary, so I never search by hand.',
        facts: ['40+ jobs a week', '~95% accuracy', 'Scheduled runs'],
        stack: ['Python', 'BeautifulSoup', 'Requests', 'CSV'],
        links: [{ label: 'GitHub', href: 'https://github.com/britney-petrova/job-postings-scraper' }]
    },
    {
        icon: '🎀', color: 'c-pink', cats: ['web'],
        title: 'This Portfolio', short: 'portfolio',
        org: 'Personal project · 2026',
        blurb: 'Hand-coded in vanilla HTML, CSS and JavaScript with no frameworks: scroll animations, a live London sky clock and a paper plane that follows the page.',
        facts: ['No frameworks', 'Fully responsive', 'Live London clock'],
        stack: ['HTML5', 'CSS3', 'JavaScript', 'Canvas', 'SVG'],
        links: [{ label: 'GitHub', href: 'https://github.com/britney-petrova/personal-portfolio' }]
    }
];

(function buildProjects() {
    const deck = $('#deck'), bar = $('#filters'), countEl = $('#filterCount');
    const CATS = [['all', 'All'], ['ai', 'AI'], ['backend', 'Backend'], ['web', 'Web']];
    const label = c => isBG() && BG ? BG.ui.cats[c] : Object.fromEntries(CATS)[c];
    const UI = () => isBG() && BG ? BG.ui : null;
    const lp = p => isBG() && BG && BG.projects[p.short] ? Object.assign({}, p, BG.projects[p.short]) : p;     // the project in the current language

    deck.innerHTML = `
        <div class="laptop" id="laptop">
            <div class="lid">
                <i class="cam"></i>
                <div class="screen" id="screen" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Projects. Use the left and right arrow keys to change project.">
                    <div class="chrome">
                        <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
                        <div class="tabs" id="tabs" role="tablist" aria-label="Projects"></div>
                    </div>
                    <div class="viewport"><div class="track" id="track"></div></div>
                </div>
            </div>
            <div class="base"></div>
        </div>
        <div class="deck-ui">
            <button type="button" class="nav-btn" id="prev" aria-label="Previous project">←</button>
            <div class="deck-dots" id="dots"></div>
            <button type="button" class="nav-btn" id="next" aria-label="Next project">→</button>
        </div>
        <p class="deck-hint" id="deckHint">Swipe the screen to flip through, or drag the tabs to rearrange them</p>
        <div class="deck-caption" id="caption" aria-live="polite"></div>`;
    const laptop = $('#laptop'), screen = $('#screen'), track = $('#track'), tabs = $('#tabs'), dots = $('#dots'), caption = $('#caption');
    const prev = $('#prev'), next = $('#next');

    const footHTML = p0 => { const p = lp(p0); return footHTML0(p); };
    const footHTML0 = p => p.links
        ? p.links.map(l => `<a class="proj-link" href="${l.href}" target="_blank" rel="noopener">${l.label} ↗</a>`).join('')
        : `<span class="proj-lock">🔒 ${p.private}</span>`;
    const chipsHTML = p => `<div class="chips">${p.stack.map(s => `<span class="chip">${s}</span>`).join('')}</div>`;
    const slideHTML = (p0, i, n) => { const p = lp(p0); return slideHTML0(p0, p, i, n); };
    const slideHTML0 = (p0, p, i, n) => `
        <section class="slide ${p.color}" role="group" aria-roledescription="slide" aria-label="${isBG() && BG ? BG.ui.slideOf(i + 1, n, p.title) : `${i + 1} of ${n}: ${p.title}`}">
            <div class="s-main">
                <div class="s-top s-in" style="--k:0"><span class="s-cats">${p.cats.map(c => `<span>${label(c)}</span>`).join('')}</span></div>
                <h3 class="s-in" style="--k:1">${p.title}</h3>
                <p class="s-org s-in" style="--k:2">${p.org}</p>
                <p class="s-blurb s-in" style="--k:3">${p.blurb}</p>
            </div>
            <ul class="s-facts">${p.facts.map((f, k) => `<li class="s-in" style="--k:${k + 3}">${f}</li>`).join('')}</ul>
            <div class="s-foot s-in" style="--k:6">${chipsHTML(p)}<div class="s-link">${footHTML(p)}</div></div>
        </section>`;

    let order = PROJECTS.slice(), cat = 'all', list = order, idx = 0;      // `order` is the tab order she can rearrange

    function go(i) {
        idx = Math.max(0, Math.min(list.length - 1, i));
        track.style.setProperty('--i', idx);
        $$('.slide', track).forEach((s, k) => { s.classList.toggle('active', k === idx); s.setAttribute('aria-hidden', k !== idx); });
        $$('.tab', tabs).forEach((t, k) => { t.classList.toggle('on', k === idx); t.setAttribute('aria-selected', k === idx); });
        $$('.deck-dots button', dots).forEach((d, k) => d.classList.toggle('on', k === idx));
        prev.disabled = idx === 0; next.disabled = idx === list.length - 1;
        const p = lp(list[idx]);     // on small screens the details sit under the laptop
        caption.innerHTML = `<p>${p.blurb}</p>${chipsHTML(p)}<div class="s-link">${footHTML0(p)}</div>`;
    }

    function render(next, keep) {
        list = next.slice();
        track.innerHTML = list.map((p, i) => slideHTML(p, i, list.length)).join('');
        tabs.innerHTML = list.map((p, i) => `<button type="button" role="tab" class="tab" data-i="${i}"><span aria-hidden="true">${p.icon}</span><em>${p.short}</em></button>`).join('');
        dots.innerHTML = list.map((p, i) => `<button type="button" data-i="${i}" aria-label="${isBG() && BG ? BG.ui.showProject(lp(p).title) : 'Show ' + p.title}"></button>`).join('');
        go(keep ? Math.max(0, list.indexOf(keep)) : 0);
    }
    const visible = () => cat === 'all' ? order : order.filter(p => p.cats.includes(cat));

    // ---- interactions: tabs, dots, arrows, keyboard, drag / swipe, trackpad ----
    let tabMoved = false;
    tabs.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t && !tabMoved) go(+t.dataset.i); });

    // drag a tab left or right to change the order of the projects
    tabs.addEventListener('pointerdown', e => {
        const tab = e.target.closest('.tab');
        if (!tab || e.button) return;
        const startX = e.clientX, startLeft = tab.getBoundingClientRect().left;
        let live = false;
        const move = ev => {
            const dx = ev.clientX - startX;
            if (!live && Math.abs(dx) < 6) return;
            if (!live) { live = true; tab.classList.add('lifted'); tabs.classList.add('sorting'); }
            tab.style.transform = '';                       // measure where the tab sits in the row
            const home = tab.getBoundingClientRect().left;
            tab.style.transform = `translateX(${startLeft + dx - home}px)`;
            const mid = tab.getBoundingClientRect().left + tab.offsetWidth / 2;
            for (const other of $$('.tab', tabs)) {
                if (other === tab) continue;
                const r = other.getBoundingClientRect(), c = r.left + r.width / 2;
                const before = other.compareDocumentPosition(tab) & Node.DOCUMENT_POSITION_FOLLOWING;   // other comes before tab
                if (before && mid < c) { tabs.insertBefore(tab, other); break; }
                if (!before && mid > c) { tabs.insertBefore(tab, other.nextSibling); break; }
            }
        };
        const up = () => {
            document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
            if (!live) return;
            tabMoved = true; setTimeout(() => { tabMoved = false; }, 80);
            tab.classList.remove('lifted'); tabs.classList.remove('sorting'); tab.style.transform = '';
            const keep = list[idx];
            const shown = $$('.tab', tabs).map(t => list[+t.dataset.i]);        // the new order of what is on screen
            const slots = [];                                                   // keep hidden projects where they were
            order.forEach((p, k) => { if (list.includes(p)) slots.push(k); });
            shown.forEach((p, n) => { order[slots[n]] = p; });
            render(visible(), keep);
        };
        document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
    });
    dots.addEventListener('click', e => { const d = e.target.closest('button'); if (d) go(+d.dataset.i); });
    prev.addEventListener('click', () => go(idx - 1));
    next.addEventListener('click', () => go(idx + 1));
    screen.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); }
        if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); }
    });

    let dragging = false, startX = 0, dx = 0;
    screen.addEventListener('pointerdown', e => {
        if (e.target.closest('a, button')) return;
        dragging = true; startX = e.clientX; dx = 0;
        track.classList.add('drag'); screen.setPointerCapture(e.pointerId);
    });
    screen.addEventListener('pointermove', e => {
        if (!dragging) return;
        dx = e.clientX - startX;
        if ((idx === 0 && dx > 0) || (idx === list.length - 1 && dx < 0)) dx *= 0.3;     // resist at either end
        track.style.setProperty('--dx', dx + 'px');
    });
    const endDrag = () => {
        if (!dragging) return;
        dragging = false; track.classList.remove('drag');
        const w = screen.getBoundingClientRect().width;
        track.style.setProperty('--dx', '0px');
        go(Math.abs(dx) > w * 0.15 ? idx + (dx < 0 ? 1 : -1) : idx);
    };
    screen.addEventListener('pointerup', endDrag);
    screen.addEventListener('pointercancel', endDrag);

    let wheelLock = false;      // two-finger sideways swipe on a trackpad
    screen.addEventListener('wheel', e => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 25) {
            e.preventDefault();
            if (!wheelLock) { go(idx + (e.deltaX > 0 ? 1 : -1)); wheelLock = true; setTimeout(() => { wheelLock = false; }, 650); }
        }
    }, { passive: false });

    // ---- filters (same pills as before): they decide which projects are on the laptop ----
    const buildFilters = () => {
        bar.innerHTML = CATS.map(([k]) => {
            const n = k === 'all' ? PROJECTS.length : PROJECTS.filter(p => p.cats.includes(k)).length;
            return `<button type="button" class="filter${k === cat ? ' on' : ''}" data-k="${k}" aria-pressed="${k === cat}">${label(k)}<b>${n}</b></button>`;
        }).join('');
    };
    buildFilters();
    bar.addEventListener('click', e => {
        const btn = e.target.closest('.filter');
        if (!btn) return;
        const k = btn.dataset.k;
        $$('.filter', bar).forEach(b => { const on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        cat = k;
        const picked = visible();
        render(picked);
        countEl.textContent = countText(picked.length);
        screen.classList.remove('flash'); void screen.offsetWidth; screen.classList.add('flash');   // a little screen flicker
    });

    const countText = n => cat === 'all' ? '' : isBG() && BG ? BG.ui.showing(n, PROJECTS.length) : `Showing ${n} of ${PROJECTS.length} projects`;
    render(order);

    // language switch: redraw the slides, tabs, filters and the small interface texts (the open project stays open)
    onLang(() => {
        const u = UI(), keep = list[idx];
        screen.setAttribute('aria-label', u ? u.screenLabel : 'Projects. Use the left and right arrow keys to change project.');
        tabs.setAttribute('aria-label', u ? u.tabsLabel : 'Projects');
        prev.setAttribute('aria-label', u ? u.prev : 'Previous project');
        next.setAttribute('aria-label', u ? u.next : 'Next project');
        $('#deckHint').textContent = u ? u.deckHint : 'Swipe the screen to flip through, or drag the tabs to rearrange them';
        buildFilters();
        render(list, keep);
        countEl.textContent = countText(list.length);
    });
    if (isBG() && BG) {                         // first load in Bulgarian: the fixed texts of the deck
        const u = BG.ui;
        screen.setAttribute('aria-label', u.screenLabel); tabs.setAttribute('aria-label', u.tabsLabel);
        prev.setAttribute('aria-label', u.prev); next.setAttribute('aria-label', u.next); $('#deckHint').textContent = u.deckHint;
    }

    // the lid opens when the laptop scrolls into view
    if (reduceMotion) laptop.classList.add('open');
    else new IntersectionObserver((es, ob) => es.forEach(en => { if (en.isIntersecting) { laptop.classList.add('open'); ob.disconnect(); } }), { threshold: 0.3 }).observe(laptop);
})();

/* ---------- skills: a pegboard, skills hang on it as swinging tags ---------- */
(function buildSkills() {
    const SKILLS = [
        { icon: '🐍', name: 'Languages & web', short: 'Languages', color: 'c-mint', blurb: 'What I write most of my code in.', items: [
            ['Python', 'Revgent, Context OS, the job scraper, Clarivate'],
            ['Java 23', 'Pharmaceutical ordering system'],
            ['HTML5', 'This portfolio, the Clarivate prototype UI'],
            ['CSS3', 'This portfolio']] },
        { icon: '🔌', name: 'Frameworks & APIs', short: 'APIs', color: 'c-pink', blurb: 'Building services and wiring them to other people\'s.', items: [
            ['FastAPI', 'Revgent research agent, in production'],
            ['Flask', 'Materials substitution engine'],
            ['Claude API', 'Query planning and relevance scoring'],
            ['HubSpot API', 'Batch-fetched 1,765 accounts'],
            ['Webflow API', 'Automated CMS publishing'],
            ['Tavily', 'Search results for Revgent'],
            ['Slack API', 'Pipeline notifications']] },
        { icon: '🗄️', name: 'Databases & cloud', short: 'Cloud', color: 'c-lav', blurb: 'Where the data lives and where things run.', items: [
            ['Supabase (PostgreSQL)', 'Context OS'],
            ['MySQL', 'Pharmacy system, Databases module'],
            ['Railway', 'Deployed the Revgent agent']] },
        { icon: '⚙️', name: 'DevOps', short: 'DevOps', color: 'c-butter', blurb: 'Making things run on their own.', items: [
            ['GitHub Actions', 'RSS every 6 hours, weekly blog drafts'],
            ['CI/CD pipelines', 'Context OS'],
            ['Unix / Linux', 'Day-to-day environment']] },
        { icon: '✨', name: 'AI & LLMs', short: 'AI', color: 'c-pink', blurb: 'Putting language models to work in real systems.', items: [
            ['Claude API', 'Revgent, Context OS'],
            ['Prompt engineering', 'Search planning, relevance scoring'],
            ['Parallel LLM workflows', 'Validation and summaries run concurrently']] },
        { icon: '🧰', name: 'Tools', short: 'Tools', color: 'c-mint', blurb: 'What I build with.', items: [
            ['Git', ''], ['IntelliJ IDEA', ''], ['Cursor', ''], ['VS Code', ''], ['Visual Paradigm', 'UML and system modelling'], ['Office 365', '']] },
        { icon: '🧠', name: 'Concepts', short: 'Concepts', color: 'c-lav', blurb: 'The computer science underneath.', items: [
            ['OOP', 'Pharmacy system'],
            ['Algorithms', 'Degree modules'],
            ['Data structures', 'Degree modules'],
            ['Async programming', 'Revgent'],
            ['Web scraping', 'Job postings scraper'],
            ['Caching & retry patterns', '24h cache, exponential backoff'],
            ['Unit testing (JUnit 5)', '31 tests'],
            ['Layered architecture', 'Pharmacy system']] },
        { icon: '💬', name: 'Soft skills', short: 'Soft skills', color: 'c-butter', blurb: 'The bit that makes the code useful to people.', items: [
            ['Problem-solving', ''],
            ['Communication', 'Stakeholder and client demos'],
            ['Teamwork', '7 developers, 3 teams'],
            ['Project management', 'Coordinated three teams'],
            ['Business strategy', 'Competitive landscape brief'],
            ['Time management', 'Degree plus work'],
            ['Adaptability', ''], ['Curiosity', 'CS50AI in progress']] }
    ];

    const tabs = $('#skTabs'), stage = $('#skPanel'), sign = $('#skSign');
    let cur = -1, token = 0;
    const ls = (s, i) => isBG() && BG && BG.skills[i] ? Object.assign({}, s, BG.skills[i]) : s;      // the shelf in the current language

    tabs.innerHTML = SKILLS.map((s, i) =>
        `<button type="button" role="tab" class="sk-tab" id="skt${i}" data-i="${i}" aria-controls="skPanel"><span class="sk-ico" aria-hidden="true">${s.icon}</span><span class="sk-name">${ls(s, i).short}</span></button>`).join('');
    const tabEls = $$('.sk-tab', tabs);

    function paint(i) {
        const s = ls(SKILLS[i], i);
        sign.innerHTML = `<div><h3>${s.name}</h3><p>${s.blurb}</p></div>`;
        sign.classList.remove('swing'); void sign.offsetWidth; sign.classList.add('swing');
        stage.innerHTML = `<ul class="sk-grid">${s.items.map(([n, note], k) =>
            `<li class="sk" style="--k:${k}"><div class="sk-sway"><div class="sk-tag"><strong>${n}</strong>${note ? `<span>${note}</span>` : ''}</div></div></li>`).join('')}</ul>
            ${i === 4 ? `<p class="sk-now">${isBG() && BG ? BG.ui.nowLearning : '<b>Now learning</b> Harvard CS50AI: search, probabilistic reasoning, neural networks and NLP, in Python.'}</p>` : ''}`;
    }

    function show(i, focus) {
        if (i === cur) { if (focus) tabEls[i].focus(); return; }
        const first = cur < 0, my = ++token;
        cur = i;
        tabEls.forEach((t, k) => { const on = k === i; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
        stage.setAttribute('aria-labelledby', 'skt' + i);
        const old = $$('.sk', stage);
        if (first || reduceMotion || !old.length) paint(i);
        else {                                        // the old tags drop off their pegs, then the new ones swing in
            old.forEach(el => el.classList.add('drop'));
            setTimeout(() => { if (my === token) paint(i); }, 520);
        }
        const t = tabEls[i];
        if (tabs.scrollWidth > tabs.clientWidth)      // phone: keep the chosen label in view
            tabs.scrollTo({ left: t.offsetLeft - tabs.clientWidth / 2 + t.offsetWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
        if (focus) t.focus();
    }

    tabs.addEventListener('click', e => { const t = e.target.closest('.sk-tab'); if (t) show(+t.dataset.i); });
    tabs.addEventListener('keydown', e => {
        const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (e.key in keys) { show((cur + keys[e.key] + SKILLS.length) % SKILLS.length, true); e.preventDefault(); }
        if (e.key === 'Home') { show(0, true); e.preventDefault(); }
        if (e.key === 'End') { show(SKILLS.length - 1, true); e.preventDefault(); }
    });
    show(0);
    onLang(() => {                                   // language switch: new shelf labels, repaint the open shelf without the drop animation
        tabEls.forEach((t, k) => { $('.sk-name', t).textContent = ls(SKILLS[k], k).short; });
        token++; paint(cur);
    });
})();

/* ---------- contact: postmark with today's date, copy-email button, footer ---------- */
(function contact() {
    const now = new Date();
    const paintDate = () => {
        const mon = (isBG() && BG ? BG.months[+londonMonth(now) - 1] : now.toLocaleString('en-GB', { month: 'short', timeZone: 'Europe/London' })).toUpperCase();
        const day = now.toLocaleString('en-GB', { day: '2-digit', timeZone: 'Europe/London' });
        const year = now.toLocaleString('en-GB', { year: 'numeric', timeZone: 'Europe/London' });
        $('#pmDate').textContent = `${day} ${mon}`; $('#pmYear').textContent = year; $('#year').textContent = year;
    };
    paintDate();

    const tick = () => { $('#footTime').textContent = now.constructor === Date ? new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' }) : ''; };
    tick(); setInterval(tick, 30000);

    const btn = $('#copyEmail'), label = $('.copy-label', btn), status = $('#copyStatus');
    const txt = () => isBG() && BG ? BG.ui : { copy: 'Copy my email', copied: 'Copied ✓', copyManual: 'Press Ctrl/Cmd+C', copiedStatus: e => e + ' copied to your clipboard' };
    let timer;
    btn.addEventListener('click', async () => {
        const email = btn.dataset.email;
        let ok = false;
        try { await navigator.clipboard.writeText(email); ok = true; }
        catch (e) {
            const ta = document.createElement('textarea');     // fallback for older browsers and file:// previews
            ta.value = email; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
            try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
            ta.remove();
        }
        clearTimeout(timer);
        btn.classList.toggle('done', ok);
        label.textContent = ok ? txt().copied : txt().copyManual;
        status.textContent = ok ? txt().copiedStatus(email) : email;
        timer = setTimeout(() => { btn.classList.remove('done'); label.textContent = txt().copy; status.textContent = ''; }, 2400);
    });
    onLang(() => { paintDate(); if (!btn.classList.contains('done')) label.textContent = txt().copy; });
    label.textContent = txt().copy;
})();

/* ---------- scroll reveal ---------- */
const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); revealObserver.unobserve(entry.target); }
    });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- about: live London clock + greeting ---------- */
/* ---------- sky: sun and moon follow real London daylight ---------- */
function sunTimesUTC(date) {
    // solar calculation for London (51.51 N, 0.13 W) using Spencer's series; results are UTC hours
    const rad = Math.PI / 180, lat = 51.5074 * rad, lon = -0.1278;
    const N = Math.floor((date - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86400000);          // day of year
    const g = 2 * Math.PI * (N - 1) / 365;
    const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
               - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
               - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);                       // sun's declination (radians)
    const eot = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
              - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));                      // equation of time (minutes)
    const cosH = (Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl));
    const half = Math.acos(Math.min(1, Math.max(-1, cosH))) / rad / 15;                        // half the daylight, in hours
    const noon = 12 - lon / 15 - eot / 60;
    return { rise: noon - half, set: noon + half };
}

function updateSky(now) {
    const t = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    const { rise, set } = sunTimesUTC(now);
    const isDay = t >= rise && t <= set;
    let p; // how far across the sky the sun (or moon) has travelled, 0 to 1
    if (isDay) p = (t - rise) / (set - rise);
    else p = ((t >= set ? t - set : t + 24 - set)) / (24 - (set - rise));
    const tile = $('.t-time');
    tile.style.setProperty('--bx', (10 + p * 80).toFixed(2) + '%');
    tile.style.setProperty('--by', (84 - 66 * Math.sin(Math.PI * p)).toFixed(2) + '%');
    tile.dataset.sky = Math.abs(t - rise) < 0.75 ? 'dawn' : Math.abs(t - set) < 0.75 ? 'dusk' : isDay ? 'day' : 'night';
    tile.classList.toggle('is-day', isDay);
    return { rise, set };
}

const fmtHM = h => {
    const m = Math.round((((h % 24) + 24) % 24) * 60);
    return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};

// scatter some stars for the night sky
(function makeStars() {
    const box = $('.stars');
    for (let i = 0; i < 22; i++) {
        const star = document.createElement('i');
        const size = 1.5 + Math.random() * 2;
        star.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 72).toFixed(1)}%;width:${size}px;height:${size}px;animation-delay:${(-Math.random() * 4).toFixed(2)}s`;
        box.appendChild(star);
    }
})();

function tickClock() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat(LOCALE(), {
        timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        weekday: 'short', day: 'numeric', month: 'short'
    }).formatToParts(now);
    const get = type => (parts.find(p => p.type === type) || {}).value;
    const hh = get('hour'), mm = get('minute');
    // GMT or BST, always in English letters so it reads the same in both languages
    const zone = (new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', timeZoneName: 'short' }).formatToParts(now).find(p => p.type === 'timeZoneName') || {}).value;

    $('#clock').textContent = `${hh}:${mm}`;
    const monthName = isBG() && BG ? BG.months[+londonMonth(now) - 1] : get('month');   // Bulgarian short months come out as numbers, so they are spelled out
    $('#dateline').textContent = `${get('weekday')} ${get('day')} ${monthName} · ${zone}`;

    const hour = +hh;
    const greets = isBG() && BG ? BG.ui.greet : ['Probably asleep (or debugging) 🌙', 'Good morning! ☕', 'Good afternoon! 🌸', 'Good evening! ✨', 'Winding down 🌙'];
    $('#greeting').textContent = hour < 6 ? greets[0] : hour < 12 ? greets[1] : hour < 18 ? greets[2] : hour < 22 ? greets[3] : greets[4];

    // sky + sunrise / sunset times (converted from UTC to London time)
    const sky = updateSky(now);
    let offset = hour + (+mm) / 60 - (now.getUTCHours() + now.getUTCMinutes() / 60);
    if (offset > 12) offset -= 24;
    if (offset < -12) offset += 24;
    $('#suntimes').textContent = `☀ ${fmtHM(sky.rise + offset)} → ${fmtHM(sky.set + offset)}`;

    // analog clock hands. Seconds and minutes come from the raw timestamp, so the
    // angle only ever increases and the hand never spins backwards at 12.
    const secs = now.getTime() / 1000;
    $('#handS').style.transform = `rotate(${Math.floor(secs) * 6}deg)`;
    $('#handM').style.transform = `rotate(${secs * 0.1}deg)`;
    $('#handH').style.transform = `rotate(${((hour % 12) + (+mm) / 60) * 30}deg)`;
}
tickClock();
setInterval(tickClock, 1000);
onLang(tickClock);
// switch the hand animations on only after the first position is set (no spin on load)
requestAnimationFrame(() => requestAnimationFrame(() => { $('.analog').classList.add('ready'); $('.t-time').classList.add('ready'); }));

/* ---------- about: random fact shuffle ---------- */
const FACTS = [
    'My Clarivate prototype ranked 6 rare-earth magnet substitutes for EV motors and defence.',
    'I love exploring London, especially its cafes, when I\'m not at the gym or on the badminton court.',
    'I\'m working through Harvard\'s CS50AI right now.',
    'I completed the Duke of Edinburgh\'s Bronze Award in 2022.',
    'I did my IB at the British School of Sofia in Bulgaria.',
    'One of my pipelines wakes up every 6 hours to read 15 RSS feeds.',
    'I\'d recommend Dexter, and the Ted Bundy documentary on Netflix.',
    'I\'m a dog person over a cat person, but an animal lover overall.',
    'I moved from Bulgaria to study in London.',
    'I\'m an ambivert.',
    'My favourite music genres are pop and R&B.',
    'Summer over winter, every time. I love tanning.',
    'I\'m a chronic overthinker and a perfectionist.'
];
let lastFact = -1;
const factText = n => isBG() && BG && BG.facts[n] ? BG.facts[n] : FACTS[n];
onLang(() => { $('#fact').textContent = lastFact >= 0 ? factText(lastFact) : (isBG() && BG ? BG.ui.factDefault : EN_FACT_DEFAULT); });
const EN_FACT_DEFAULT = $('#fact').textContent;
$('#shuffle').addEventListener('click', () => {
    const dice = $('#shuffle');
    dice.classList.remove('roll'); void dice.offsetWidth; dice.classList.add('roll'); // restart the roll animation
    let n;
    do { n = Math.floor(Math.random() * FACTS.length); } while (n === lastFact);
    lastFact = n;
    const el = $('#fact');
    el.style.opacity = 0;
    setTimeout(() => { el.textContent = factText(n); el.style.opacity = 1; }, 160);
});


/* ---------- language switch (EN / БГ) ---------- */
(function languageSwitch() {
    if (!BG) { const b = $('#langBtn'); if (b) b.remove(); return; }
    const btn = $('#langBtn');
    const metaDesc = $('meta[name="description"]'), enTitle = document.title, enDesc = metaDesc ? metaDesc.content : '';

    // text and attributes that live in index.html: remember the English, swap in the Bulgarian
    function applyStatic() {
        BG.STATIC.forEach(([sel, html]) => $$(sel).forEach(el => {
            if (el._en === undefined) el._en = el.innerHTML;
            el.innerHTML = isBG() ? html : el._en;
        }));
        BG.ATTRS.forEach(([sel, attr, val]) => $$(sel).forEach(el => {
            el._enAttr = el._enAttr || {};
            if (!(attr in el._enAttr)) el._enAttr[attr] = el.getAttribute(attr);
            el.setAttribute(attr, isBG() ? val : el._enAttr[attr]);
        }));
        document.title = isBG() ? BG.title : enTitle;
        if (metaDesc) metaDesc.content = isBG() ? BG.description : enDesc;
        document.documentElement.lang = LANG;
        btn.setAttribute('aria-label', isBG() ? BG.ui.langLabel : 'Switch language to Bulgarian');
        $$('span', btn).forEach(s => s.classList.toggle('on', s.lang === LANG));
    }

    function setLang(l, save) {
        if (l === LANG && !save) return;
        LANG = l;
        if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
        applyStatic();
        LANG_HOOKS.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
    }

    btn.addEventListener('click', () => setLang(isBG() ? 'en' : 'bg', true));
    if (isBG()) { applyStatic(); LANG_HOOKS.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); }
    else applyStatic();
})();
/* =========================================================
   Britney Petrova — portfolio
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
const ROLES = ['AI agents that ship', 'automated data pipelines', 'clean, reliable backends', 'LLM workflows', 'things people actually use'];

(function typewriter() {
    const el = $('#typed');
    if (reduceMotion) { el.textContent = ROLES[0]; return; }
    let role = 0, chars = 0, deleting = false;
    (function tick() {
        const word = ROLES[role];
        el.textContent = word.slice(0, chars);
        let delay = deleting ? 35 : 75;
        if (!deleting && chars === word.length) { deleting = true; delay = 1600; }   // pause on the full word
        else if (deleting && chars === 0) { deleting = false; role = (role + 1) % ROLES.length; delay = 350; }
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
            'Built Context OS, a go-to-market data platform running across 1,765 accounts. It reads 15 RSS feeds every 6 hours via GitHub Actions and syncs to Supabase, HubSpot and Webflow.'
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

(function buildTimeline() {
    const box = $('#timeline');
    const NS = 'http://www.w3.org/2000/svg';

    // 1) the stops (cards alternate left / right, a round marker sits on the path)
    JOURNEY.forEach((e, i) => {
        const item = document.createElement('article');
        item.className = 'tl-item ' + (i % 2 ? 'right' : 'left');
        item.style.setProperty('--accent', e.accent);
        const num = String(i + 1).padStart(2, '0');
        item.innerHTML = `
            <div class="tl-card reveal" style="--d:.05s">
                <div class="tl-inner">
                    <div class="tl-head">
                        <span class="tl-stop">✈ Stop ${num}</span>
                        <span class="tl-when${e.live ? ' live' : ''}">${e.when}</span>
                    </div>
                    <div class="tl-body">
                        <h3>${e.title}</h3>
                        <p class="tl-place">${e.place}</p>
                        <ul>${e.points.map(p => `<li>${p}</li>`).join('')}</ul>
                        ${e.note ? `<p class="tl-note">${e.note}</p>` : ''}
                        <div class="chips">${e.tags.map(t => `<span class="chip">${t}</span>`).join('')}</div>
                    </div>
                    <span class="tl-ghost" aria-hidden="true">${e.icon}</span>
                </div>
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
        heart:  ['M50 86 C8 56 14 18 38 21 C46 22 50 30 50 35 C50 30 54 22 62 21 C86 18 92 56 50 86 Z'],
        star:   ['M50 9 L61 38 L92 40 L68 60 L77 91 L50 74 L23 91 L32 60 L8 40 L39 38 Z'],
        squiggle: ['M4 55 Q14 30 24 55 T44 55 T64 55 T84 55 T98 55'],
        code:   ['M34 24 L12 50 L34 76', 'M60 18 L42 82', 'M66 24 L88 50 L66 76'],
        sparkle: ['M50 8 C52 38 62 48 92 50 C62 52 52 62 50 92 C48 62 38 52 8 50 C38 48 48 38 50 8 Z'],
        loop:   ['M6 84 C28 84 40 28 62 40 C86 54 54 86 44 58 C36 36 66 12 94 16']
    };
    const DECO = [   // f = how far from the path (0 to 1), dy = distance below the top of the card
        [{ t: 'stamp', k: 'sofia',  f: 0.28, dy: 8,   s: 132, r: -9,  c: 'lilac' }, { t: 'doodle', k: 'heart',  f: 0.78, dy: 175, s: 64, r: 12,  c: 'pink' }],
        [{ t: 'stamp', k: 'london', f: 0.3,  dy: 14,  s: 132, r: 8,   c: 'pink'  }, { t: 'doodle', k: 'star',   f: 0.8,  dy: 190, s: 60, r: -10, c: 'gold' }],
        [{ t: 'doodle', k: 'code',  f: 0.3,  dy: 24,  s: 100, r: -6,  c: 'mint'  }, { t: 'doodle', k: 'squiggle', f: 0.7, dy: 200, s: 100, r: 6, c: 'lilac' }],
        [{ t: 'doodle', k: 'loop',  f: 0.32, dy: 20,  s: 140, r: 4,   c: 'pink', dashed: true }, { t: 'doodle', k: 'sparkle', f: 0.78, dy: 180, s: 56, r: 10, c: 'gold' }],
        [{ t: 'stamp', k: 'board',  f: 0.3,  dy: 6,   s: 160, r: -6,  c: 'mint'  }, { t: 'doodle', k: 'star',   f: 0.8,  dy: 120, s: 52, r: 14,  c: 'pink' }]
    ];
    const STAMP_TEXT = { sofia: ['SOFIA · BULGARIA ·', '2022'], london: ['LONDON · UNITED KINGDOM ·', '2024'] };
    function decoHTML(d, uid) {
        const col = INK[d.c];
        if (d.t === 'stamp' && d.k === 'board') {
            return `<svg viewBox="0 0 160 76" style="color:${col}"><g filter="url(#inkRough)" fill="none" stroke="currentColor"><rect x="4" y="4" width="152" height="68" rx="10" stroke-width="3"/><rect x="11" y="11" width="138" height="54" rx="6" stroke-width="1.4"/><text x="80" y="38" text-anchor="middle" font-family="DM Mono, monospace" font-weight="500" font-size="14" letter-spacing="1.5" fill="currentColor" stroke="none">NOW BOARDING</text><text x="80" y="56" text-anchor="middle" font-family="DM Mono, monospace" font-size="10" letter-spacing="3" fill="currentColor" stroke="none">✈  CS50AI  ✈</text></g></svg>`;
        }
        if (d.t === 'stamp') {
            const [ring, year] = STAMP_TEXT[d.k];
            return `<svg viewBox="0 0 120 120" style="color:${col}"><defs><path id="ring${uid}" d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"/></defs><g filter="url(#inkRough)" fill="none" stroke="currentColor"><circle cx="60" cy="60" r="56" stroke-width="3"/><circle cx="60" cy="60" r="49" stroke-width="1.2"/><circle cx="60" cy="60" r="27" stroke-width="1.2"/><text font-family="DM Mono, monospace" font-size="9.5" letter-spacing="1.6" fill="currentColor" stroke="none"><textPath href="#ring${uid}" startOffset="0">${ring.repeat(1)}</textPath></text><text x="60" y="67" text-anchor="middle" font-family="Fraunces, serif" font-weight="700" font-size="19" fill="currentColor" stroke="none">${year}</text></g></svg>`;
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
        el._d = d; el._i = i;
        deco.appendChild(el);
        decoEls.push(el);
    }));
    const drawObserver = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('drawn'); drawObserver.unobserve(en.target); }
    }), { threshold: 0.4 });
    decoEls.forEach(el => drawObserver.observe(el));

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
        const mobile = innerWidth <= 760, swing = mobile ? 14 : 110;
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
    ['w1', 'w2'].forEach(c => { const t = document.createElement('i'); t.className = 'washi ' + c; fx.appendChild(t); });
    const COLORS = ['#ffc83d', '#ff7aa8', '#a98bff', '#4fd1a1'];
    const n = Math.round((section.offsetHeight || 1800) / 150);
    for (let i = 0; i < n; i++) {
        const s = document.createElement('i');
        const size = rnd(10, 20), col = COLORS[Math.floor(Math.random() * COLORS.length)];
        s.className = 'paper-spark';
        s.style.cssText = `left:${rnd(2, 98).toFixed(1)}%;top:${rnd(1, 99).toFixed(1)}%;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;background:${col};animation-duration:${rnd(3, 6).toFixed(1)}s;animation-delay:${(-Math.random() * 5).toFixed(1)}s`;
        fx.appendChild(s);
    }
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
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        weekday: 'short', day: 'numeric', month: 'short', timeZoneName: 'short'
    }).formatToParts(now);
    const get = type => (parts.find(p => p.type === type) || {}).value;
    const hh = get('hour'), mm = get('minute');

    $('#clock').textContent = `${hh}:${mm}`;
    $('#dateline').textContent = `${get('weekday')} ${get('day')} ${get('month')} · ${get('timeZoneName')}`;

    const hour = +hh;
    $('#greeting').textContent =
        hour < 6  ? 'Probably asleep (or debugging) 🌙' :
        hour < 12 ? 'Good morning! ☕' :
        hour < 18 ? 'Good afternoon! 🌸' :
        hour < 22 ? 'Good evening! ✨' : 'Winding down 🌙';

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
$('#shuffle').addEventListener('click', () => {
    const dice = $('#shuffle');
    dice.classList.remove('roll'); void dice.offsetWidth; dice.classList.add('roll'); // restart the roll animation
    let n;
    do { n = Math.floor(Math.random() * FACTS.length); } while (n === lastFact);
    lastFact = n;
    const el = $('#fact');
    el.style.opacity = 0;
    setTimeout(() => { el.textContent = FACTS[n]; el.style.opacity = 1; }, 160);
});
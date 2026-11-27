/* =========================================================
   Britney Petrova — portfolio
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- theme toggle ---------- */
$('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    $('meta[name="theme-color"]').setAttribute('content', next === 'dark' ? '#170f1d' : '#fff7f2');
});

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
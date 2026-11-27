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
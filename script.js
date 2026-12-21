// ------------------------------------------------------------
// Set your email here to turn on the contact form.
// Leave it empty and the form stays hidden (links still show).
// Example: const CONTACT_EMAIL = 'monika@example.com';
// ------------------------------------------------------------
const CONTACT_EMAIL = 'mvermaa1029@gmail.com';

(() => {
    'use strict';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    /* ---------- Header background + mobile menu ---------- */
    const header = $('#site-header');
    const sentinel = $('#top-sentinel');
    if (header && sentinel && 'IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            header.classList.toggle('is-scrolled', !entry.isIntersecting);
        }).observe(sentinel);
    }

    const toggle = $('.menu-toggle');
    const nav = $('#site-nav');
    const setMenu = (open) => {
        if (!nav || !toggle) return;
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        const icon = toggle.querySelector('i');
        if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    };
    toggle?.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', (e) => {
        if (nav?.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });

    /* ---------- Active nav link ---------- */
    const navLinks = $$('#site-nav a');
    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = '#' + entry.target.id;
                navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === id));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        $$('main > section[id]').forEach((s) => spy.observe(s));
    }

    /* ---------- Typing role line ---------- */
    const roleEl = $('#role');
    const roles = [
        'developer who loves to build',
        'frontend developer',
        'backend enthusiast',
        'creative problem solver',
        'student exploring AI & ML'
    ];
    if (roleEl && !reduceMotion) {
        let r = 0, i = roles[0].length, deleting = true;
        const tick = () => {
            const word = roles[r];
            if (deleting) {
                i--;
                if (i <= 0) { deleting = false; r = (r + 1) % roles.length; }
            } else {
                i++;
                if (i >= roles[r].length) { deleting = true; roleEl.textContent = roles[r]; return setTimeout(tick, 2200); }
            }
            roleEl.textContent = (deleting ? word : roles[r]).slice(0, Math.max(i, 0));
            setTimeout(tick, deleting ? 35 : 70);
        };
        setTimeout(tick, 2600);
    }

    /* ---------- Photo slots: show placeholder if the image file is missing ---------- */
    $$('.slot-img').forEach((img) => {
        const ok = () => img.classList.add('is-loaded');
        const fail = () => img.remove();
        if (img.complete) {
            img.naturalWidth > 0 ? ok() : fail();
        } else {
            img.addEventListener('load', ok, { once: true });
            img.addEventListener('error', fail, { once: true });
        }
    });

    /* ---------- Moments carousel ---------- */
    const slides = $$('#moments-carousel .slide');
    const current = $('#moment-current');
    const total = $('#moment-total');
    let active = 0;
    const show = (n) => {
        if (!slides.length) return;
        active = (n + slides.length) % slides.length;
        slides.forEach((s, idx) => {
            const on = idx === active;
            s.classList.toggle('is-active', on);
            s.setAttribute('aria-hidden', String(!on));
            s.setAttribute('aria-label', `${idx + 1} of ${slides.length}`);
        });
        if (current) current.textContent = String(active + 1);
        if (total) total.textContent = String(slides.length);
    };
    $('#moment-prev')?.addEventListener('click', () => show(active - 1));
    $('#moment-next')?.addEventListener('click', () => show(active + 1));
    // swipe on touch screens
    const track = $('#moments-carousel .carousel-track');
    let startX = null;
    track?.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    track?.addEventListener('touchend', (e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45) show(active + (dx < 0 ? 1 : -1));
        startX = null;
    }, { passive: true });
    show(0);

    /* ---------- Reveal on scroll (only for things below the fold) ---------- */
    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        $$('.reveal').forEach((el) => {
            if (el.getBoundingClientRect().top < window.innerHeight) return;
            el.classList.add('reveal-ready');
            io.observe(el);
        });
    }


    /* ---------- Skills arc: place tiles on a half circle ---------- */
    const arc = $('#skill-arc');
    if (arc) {
        const tiles = $$('.arc-tile', arc);
        const desc = $('#arc-desc');
        const baseDesc = desc ? desc.innerHTML : '';
        tiles.forEach((t, i) => {
            t.style.setProperty('--c', t.dataset.c || '#c9575e');
            t.style.setProperty('--d', (i * 0.06).toFixed(2) + 's');
            const on = () => { if (desc) desc.innerHTML = '<b>' + t.dataset.name + '</b> is part of my everyday toolbox.'; };
            const off = () => { if (desc) desc.innerHTML = baseDesc; };
            t.addEventListener('mouseenter', on); t.addEventListener('focus', on);
            t.addEventListener('mouseleave', off); t.addEventListener('blur', off);
        });
        const layout = () => {
            const w = arc.clientWidth;
            const flat = w < 640;
            arc.classList.toggle('arc-flat', flat);
            if (flat) { arc.style.removeProperty('--arc-h'); return; }
            const r = Math.min(w / 2 - 50, 440);
            const n = tiles.length;
            const cy = r + 50;
            arc.style.setProperty('--arc-h', (cy + 40) + 'px');
            tiles.forEach((t, i) => {
                const a = Math.PI - (i / (n - 1)) * Math.PI;
                t.style.setProperty('--x', (w / 2 + r * Math.cos(a)) + 'px');
                t.style.setProperty('--y', (cy - r * Math.sin(a)) + 'px');
            });
        };
        layout();
        window.addEventListener('resize', layout);
        if ('IntersectionObserver' in window && !reduceMotion) {
            arc.classList.add('is-ready');
            new IntersectionObserver(([e], o) => {
                if (e.isIntersecting) { arc.classList.add('is-in'); o.disconnect(); }
            }, { threshold: 0.25 }).observe(arc);
        }
    }

    /* ---------- Story dial timeline ---------- */
    const story = $('#journey');
    const steps = $$('#story-steps li');
    if (story && steps.length) {
        const STEP_DEG = 14;
        const ring = $('#story-ring'), labels = $('#ring-labels');
        const yearEl = $('#story-year'), titleEl = $('#story-title'), textEl = $('#story-text');
        const tagEl = $('#story-tag'), curEl = $('#story-cur'), hint = $('.story-hint', story);
        const copy = $('.story-copy', story);
        const pad = (n) => String(n).padStart(2, '0');
        story.style.setProperty('--n', steps.length);
        $('#story-total').textContent = pad(steps.length);
        const marks = steps.map((li, i) => {
            const s = document.createElement('span');
            s.textContent = li.dataset.year;
            s.style.setProperty('--a', (i * STEP_DEG) + 'deg');
            labels.appendChild(s);
            return s;
        });
        let cur = -1;
        const setStep = (i, instant) => {
            if (i === cur) return;
            cur = i;
            const li = steps[i];
            ring.style.setProperty('--rot', (-i * STEP_DEG) + 'deg');
            marks.forEach((m, k) => m.classList.toggle('on', k === i));
            curEl.textContent = pad(i + 1);
            tagEl.textContent = li.dataset.tag || '';
            const fill = () => {
                yearEl.textContent = li.dataset.year;
                titleEl.textContent = $('h3', li).textContent;
                textEl.textContent = $('p', li).textContent;
            };
            if (instant || reduceMotion) return fill();
            [yearEl, copy].forEach((el) => el.classList.add('swap', 'out'));
            setTimeout(() => { fill(); [yearEl, copy].forEach((el) => el.classList.remove('out')); }, 330);
        };
        const onStoryScroll = () => {
            const r = story.getBoundingClientRect();
            const total = r.height - window.innerHeight;
            const p = Math.min(Math.max(-r.top / total, 0), 0.999);
            setStep(Math.floor(p * steps.length));
            hint?.classList.toggle('gone', p > 0.05);
        };
        setStep(0, true);
        window.addEventListener('scroll', onStoryScroll, { passive: true });
        onStoryScroll();
    }

    /* ---------- Jet flying down the page on scroll ---------- */
    const sky = $('#sky'), route = $('#sky-route'), trail = $('#sky-trail'), con = $('#sky-contrail');
    const plane = $('#sky-plane'), jet = $('#sky-jet'), alt = $('#sky-alt');
    if (sky && trail && plane && jet) {
        // Points in % of the screen; the jet follows this curve from top to bottom of the page.
        const PTS = [[92, 16], [64, 20], [22, 24], [10, 42], [32, 56], [86, 50], [92, 72], [60, 86], [14, 80], [8, 94], [44, 104]];
        let len = 0, target = 0, pos = 0, lastAng = null, bank = 0, running = false;
        const build = () => {
            const W = window.innerWidth, H = window.innerHeight;
            const P = PTS.map(([x, y]) => [x * W / 100, y * H / 100]);
            let d = `M${P[0][0]} ${P[0][1]}`;
            for (let i = 1; i < P.length; i++) {
                const p0 = P[i - 2] || P[i - 1], p1 = P[i - 1], p2 = P[i], p3 = P[i + 1] || p2;
                const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
                const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
                d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
            }
            [route, trail, con].forEach((el) => el && el.setAttribute('d', d));
            len = trail.getTotalLength();
            trail.style.strokeDasharray = `${len} ${len}`;
        };
        const progress = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            return max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
        };
        const draw = () => {
            const L = Math.max(pos * len, 0.01);
            const a = trail.getPointAtLength(L);
            const f = trail.getPointAtLength(Math.min(L + 6, len));
            const k = trail.getPointAtLength(Math.max(L - 6, 0));
            const ang = Math.atan2(f.y - k.y, f.x - k.x) * 180 / Math.PI;
            // bank into turns: how fast the heading is changing
            let turn = 0;
            if (lastAng !== null) { turn = ang - lastAng; if (turn > 180) turn -= 360; if (turn < -180) turn += 360; }
            lastAng = ang;
            bank += (Math.max(-1, Math.min(1, turn / 4)) - bank) * 0.15;
            plane.style.transform = `translate(${a.x}px, ${a.y}px)`;
            jet.style.transform = `rotate(${ang}deg) scaleY(${1 - Math.abs(bank) * 0.35}) skewX(${bank * 10}deg)`;
            trail.style.strokeDashoffset = String(len - L);
            if (con) {
                const T = Math.min(160, L);
                con.style.strokeDasharray = `0 ${Math.max(L - T, 0)} ${T} ${len}`;
            }
            if (alt) alt.textContent = 'ALT ' + Math.round((1 - pos) * 35000).toLocaleString('en-IN') + ' ft';
            sky.classList.toggle('is-landed', pos > 0.985);
        };
        const loop = () => {
            const diff = target - pos;
            pos += reduceMotion ? diff : diff * 0.09;
            draw();
            if (Math.abs(diff) > 0.0004) requestAnimationFrame(loop);
            else { pos = target; draw(); running = false; sky.classList.remove('is-moving'); }
        };
        const kick = () => {
            target = progress();
            sky.classList.add('is-moving');
            if (!running) { running = true; requestAnimationFrame(loop); }
        };
        build(); target = pos = progress(); draw();
        window.addEventListener('scroll', kick, { passive: true });
        window.addEventListener('resize', () => { build(); kick(); });
    }

    /* ---------- About poster: soft parallax on mouse move ---------- */
    const poster = $('#about-poster');
    if (poster && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
        const layers = $$('[data-depth]', poster);
        poster.addEventListener('pointermove', (e) => {
            const r = poster.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            layers.forEach((l) => {
                const d = +l.dataset.depth;
                l.style.translate = `${(-x * d).toFixed(1)}px ${(-y * d).toFixed(1)}px`;
            });
        });
        poster.addEventListener('pointerleave', () => layers.forEach((l) => { l.style.translate = '0 0'; }));
    }

    /* ---------- Design portfolio: filter + full-size viewer ---------- */
    const dGrid = $('#design-grid');
    if (dGrid) {
        const cards = $$('.dcard', dGrid);
        $$('.design-filter button').forEach((btn, _, all) => {
            btn.addEventListener('click', () => {
                const f = btn.dataset.filter;
                all.forEach((b) => { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', String(b === btn)); });
                cards.forEach((c) => { c.hidden = !(f === 'all' || c.dataset.cat === f); });
            });
        });

        const lb = $('#lightbox'), lbImg = $('#lb-img'), lbT = $('#lb-title'), lbD = $('#lb-desc');
        let open = -1, opener = null;
        const visibleWithImg = () => cards.filter((c) => !c.hidden && $('.slot-img', c));
        const showLb = (card) => {
            const list = visibleWithImg();
            open = list.indexOf(card);
            const img = $('.slot-img', card);
            lbImg.src = img.src; lbImg.alt = img.alt;
            lbT.textContent = $('.dcard-title', card).textContent;
            lbD.textContent = $('.dcard-desc', card).textContent;
            lb.hidden = false; document.body.classList.add('lb-open');
            $('#lb-close').focus();
        };
        const closeLb = () => { lb.hidden = true; document.body.classList.remove('lb-open'); opener?.focus(); };
        const step = (n) => { const list = visibleWithImg(); if (list.length) showLb(list[(open + n + list.length) % list.length]); };
        cards.forEach((c) => $('.dcard-btn', c).addEventListener('click', (e) => {
            if (!$('.slot-img', c)) return; // no image yet
            opener = e.currentTarget; showLb(c);
        }));
        $('#lb-close').addEventListener('click', closeLb);
        $('#lb-prev').addEventListener('click', () => step(-1));
        $('#lb-next').addEventListener('click', () => step(1));
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
        document.addEventListener('keydown', (e) => {
            if (lb.hidden) return;
            if (e.key === 'Escape') closeLb();
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
        });
    }

    /* ---------- Photography: 3D cover-flow carousel ---------- */
    const cf = $('#cf');
    if (cf) {
        const items = $$('.ph', cf);
        const bgImg = $('#cf-bg-img'), thumb = $('#cf-thumb');
        const tEl = $('#cf-title'), pEl = $('#cf-place'), cEl = $('#cf-count'), fill = $('#cf-bar-fill');
        const playBtn = $('#cf-play');
        let at = 0, timer = null, playing = !reduceMotion;
        const n = items.length;
        const render = () => {
            const wide = cf.clientWidth;
            const gap = Math.min(wide * 0.2, 210);
            items.forEach((el, i) => {
                let o = i - at;
                if (o > n / 2) o -= n;
                if (o < -n / 2) o += n;
                const a = Math.abs(o);
                el.style.transform = `translateX(${o * gap}px) translateZ(${-a * 120}px) rotateY(${-Math.sign(o) * Math.min(a, 1) * 32}deg) scale(${1 - Math.min(a, 3) * 0.08})`;
                el.style.zIndex = String(50 - a);
                el.style.opacity = a > 3 ? '0' : String(1 - a * 0.18);
                el.classList.toggle('is-active', o === 0);
                el.setAttribute('aria-hidden', String(o !== 0));
            });
            const cur = items[at], img = $('.slot-img', cur);
            tEl.textContent = cur.dataset.title || '';
            pEl.textContent = cur.dataset.place || '';
            cEl.textContent = `${at + 1} / ${n}`;
            fill.style.transform = `scaleX(${(at + 1) / n})`;
            if (img && img.complete && img.naturalWidth) {
                bgImg.src = img.src; bgImg.classList.add('on');
                thumb.style.backgroundImage = `url("${img.src}")`;
            } else { bgImg.classList.remove('on'); thumb.style.backgroundImage = ''; }
        };
        const go = (i) => { at = (i + n) % n; render(); restart(); };
        const restart = () => { clearInterval(timer); if (playing) timer = setInterval(() => { at = (at + 1) % n; render(); }, 4000); };
        items.forEach((el, i) => {
            el.addEventListener('click', () => { if (i !== at) go(i); });
            const img = $('.slot-img', el);
            img?.addEventListener('load', () => { if (i === at) render(); }, { once: true });
        });
        $('#cf-prev').addEventListener('click', () => go(at - 1));
        $('#cf-next').addEventListener('click', () => go(at + 1));
        playBtn.addEventListener('click', () => {
            playing = !playing;
            playBtn.innerHTML = `<i class="fa-solid fa-${playing ? 'pause' : 'play'}" aria-hidden="true"></i>`;
            playBtn.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
            restart();
        });
        cf.addEventListener('mouseenter', () => clearInterval(timer));
        cf.addEventListener('mouseleave', restart);
        let sx = null;
        cf.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
        cf.addEventListener('touchend', (e) => {
            if (sx === null) return;
            const dx = e.changedTouches[0].clientX - sx;
            if (Math.abs(dx) > 40) go(at + (dx < 0 ? 1 : -1));
            sx = null;
        }, { passive: true });
        cf.tabIndex = 0;
        cf.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') go(at - 1);
            if (e.key === 'ArrowRight') go(at + 1);
        });
        window.addEventListener('resize', render);
        render(); restart();
    }

    /* ---------- Footer year ---------- */
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    /* ---------- Contact form (opens the visitor's email app) ---------- */
    const form = $('#contact-form');
    const status = $('#form-status');
    const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
    if (form && EMAIL_RE.test(CONTACT_EMAIL)) {
        form.hidden = false;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const clean = (v, max) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
            const data = new FormData(form);
            const name = clean(data.get('name'), 80);
            const email = clean(data.get('email'), 120);
            const message = String(data.get('message') || '').trim().slice(0, 1500);

            if (!name || !message || !EMAIL_RE.test(email)) {
                status.textContent = 'Please fill in your name, a valid email and a message.';
                return;
            }
            const subject = encodeURIComponent(`Hello from ${name}`);
            const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
            status.textContent = 'Opening your email app…';
            window.location.href = `mailto:${encodeURIComponent(CONTACT_EMAIL).replace('%40', '@')}?subject=${subject}&body=${body}`;
        });
    }
})();

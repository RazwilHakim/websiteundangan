/* ==========  KONFIGURASI (mudah diedit)  ========== */
const CONFIG = {
    eventDate: '2030-08-02T08:00:00+07:00',           // Akad: 2 Agustus 2030, 08.00 WIB
    calendar: {                                        // waktu UTC (08.00 WIB = 01.00 UTC)
        title: 'Pernikahan Muhammad Razwil Hakim & Adinda Victorianisa',
        startUTC: '20300802T010000Z',
        endUTC: '20300802T060000Z',
        location: 'Masjid Baitul Ula, Jl. Masjid Baitul Ula',
        details: 'Akad Nikah pukul 08.00 WIB, dilanjutkan Resepsi.',
    },
    musicUrl: 'https://youtu.be/ncaS2S32ck4?si=wJQB9kMCZlq7Y3nO', // GANTI dengan link YouTube atau URL file MP3 Anda
    storageKey: 'wedding-wishes-razwil-adinda',
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

/* ==========  Nama tamu dari URL (?to=Nama+Tamu)  ========== */
(function () {
    const to = new URLSearchParams(location.search).get('to');
    if (to && to.trim()) {
        $('#guest-name').textContent = to.trim();
        $('#f-name').value = to.trim();
    }
})();

/* ==========  Toast  ========== */
const toast = $('#toast');
let toastTimer;
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ==========  Musik (mendukung link YouTube & file audio langsung)  ========== */
const audio = $('#bgm');
const btnMusic = $('#btn-music');

function extractYoutubeId(url) {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
}

const youtubeId = extractYoutubeId(CONFIG.musicUrl);
let ytPlayer = null;
let ytReady = false;
let ytPlaying = false;
let ytBlocked = false;
let wantsPlay = false;

if (youtubeId) {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);

    window.onYouTubeIframeAPIReady = () => {
        const playerVars = {
            autoplay: 0,
            controls: 0,
            loop: 1,
            playlist: youtubeId,
            playsinline: 1,
            rel: 0,
        };
        if (location.protocol.startsWith('http')) {
            playerVars.origin = location.origin;
        }
        ytPlayer = new YT.Player('yt-bgm', {
            width: '200',
            height: '200',
            videoId: youtubeId,
            playerVars,
            events: {
                onReady: (e) => {
                    ytReady = true;
                    if (wantsPlay) {
                        e.target.playVideo();
                    }
                },
                onStateChange: (e) => {
                    ytPlaying = e.data === YT.PlayerState.PLAYING;
                    btnMusic.classList.toggle('is-playing', ytPlaying);
                },
                onError: () => {
                    ytBlocked = true;
                    ytPlaying = false;
                    wantsPlay = false;
                    btnMusic.classList.remove('is-playing');
                    showToast('Video YouTube tidak dapat diputar di halaman ini');
                },
            },
        });
    };
} else {
    audio.src = CONFIG.musicUrl;
    audio.addEventListener('play', () => btnMusic.classList.add('is-playing'));
    audio.addEventListener('pause', () => btnMusic.classList.remove('is-playing'));
}

function playMusic() {
    if (youtubeId) {
        if (ytBlocked) {
            showToast('Video YouTube tidak dapat diputar di halaman ini');
            return;
        }
        wantsPlay = true;
        if (ytReady && ytPlayer) {
            ytPlayer.playVideo();
        }
    } else {
        audio.play().catch(() => showToast('Musik tidak dapat diputar'));
    }
}

function pauseMusic() {
    if (youtubeId) {
        wantsPlay = false;
        if (ytReady && ytPlayer) {
            ytPlayer.pauseVideo();
        }
    } else {
        audio.pause();
    }
}

btnMusic.addEventListener('click', () => {
    const playing = youtubeId ? ytPlaying : !audio.paused;
    if (playing) pauseMusic();
    else playMusic();
});

/* ==========  Buka undangan  ========== */
const cover = $('#cover');
const nav = $('#bottom-nav');
let opened = false;

$('#btn-open').addEventListener('click', () => {
    if (opened) return;
    opened = true;

    document.body.classList.remove('locked');          // scroll langsung dilepas
    window.scrollTo(0, 0);
    cover.classList.add('is-hidden');                  // opacity + translateY
    nav.classList.add('is-visible');
    btnMusic.classList.add('is-visible');

    if (youtubeId) {
        if (!ytBlocked) {
            wantsPlay = true;
            if (ytReady && ytPlayer) ytPlayer.playVideo();
        }
    } else {
        audio.play().catch(() => { });                  // dipicu klik pengguna, jadi diizinkan browser
    }

    setTimeout(() => { cover.style.display = 'none'; }, 1200);
    setTimeout(() => $$('#home .reveal').forEach(el => el.classList.add('show')), 450);
});

/* ==========  Animasi scroll (fade-in / slide-up)  ========== */
const revealIO = new IntersectionObserver((entries) => {
    entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('show'); revealIO.unobserve(en.target); }
    });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach(el => { if (!el.closest('#home')) revealIO.observe(el); }); // hero diputar saat cover dibuka

/* ==========  Navigasi bawah  ========== */
const navBtns = $$('.nav-btn');
const spySections = $$('section[data-nav]');
const visible = new Set();
let navLock = false, lockTimer = null;

function setActive(key) {
    navBtns.forEach(b => {
        const on = b.dataset.target === key;
        b.classList.toggle('is-active', on);
        if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
}
function pickFromVisible() {
    let key = null;
    spySections.forEach(s => { if (visible.has(s)) key = s.dataset.nav; }); // yang terakhir di DOM menang di batas section
    if (key) setActive(key);
}
// Garis pantau tipis di tengah layar (45%–46% dari atas)
const spyIO = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
    if (!navLock) pickFromVisible();
}, { rootMargin: '-45% 0px -54% 0px', threshold: 0 });
spySections.forEach(s => spyIO.observe(s));

function unlockNav() {
    if (!navLock) return;
    navLock = false;
    clearTimeout(lockTimer);
    pickFromVisible();
}
if ('onscrollend' in window) window.addEventListener('scrollend', unlockNav);

navBtns.forEach(btn => btn.addEventListener('click', () => {
    const key = btn.dataset.target;
    const el = document.getElementById(key);
    if (!el) return;
    navLock = true;                                    // cegah indikator melompat-lompat saat animasi scroll
    setActive(key);
    clearTimeout(lockTimer);
    lockTimer = setTimeout(unlockNav, 1600);           // cadangan jika scrollend tidak didukung
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

/* ==========  Countdown  ========== */
const targetTime = new Date(CONFIG.eventDate).getTime();
const pad = n => String(n).padStart(2, '0');
function tick() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
        $('#countdown-box').classList.add('hidden');
        $('#cd-finished').classList.remove('hidden');
        return false;
    }
    $('#cd-days').textContent = pad(Math.floor(diff / 86400000));
    $('#cd-hours').textContent = pad(Math.floor(diff / 3600000) % 24);
    $('#cd-minutes').textContent = pad(Math.floor(diff / 60000) % 60);
    $('#cd-seconds').textContent = pad(Math.floor(diff / 1000) % 60);
    return true;
}
if (tick()) {
    const cdTimer = setInterval(() => { if (!tick()) clearInterval(cdTimer); }, 1000);
}

/* ==========  Simpan ke kalender  ========== */
(function () {
    const c = CONFIG.calendar;
    $('#btn-calendar').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
        + '&text=' + encodeURIComponent(c.title)
        + '&dates=' + c.startUTC + '/' + c.endUTC
        + '&location=' + encodeURIComponent(c.location)
        + '&details=' + encodeURIComponent(c.details);
})();

/* ==========  Lightbox galeri  ========== */
const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCount = $('#lb-count');
const gItems = $$('.g-item');
let lbIndex = 0;

function lbShow(i) {
    lbIndex = (i + gItems.length) % gItems.length;
    const it = gItems[lbIndex];
    lbImg.src = it.dataset.full;
    lbImg.alt = ($('img', it) || {}).alt || 'Foto pre-wedding';
    lbCount.textContent = (lbIndex + 1) + ' / ' + gItems.length;
}
function lbOpen(i) {
    lbShow(i);
    lb.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
}
function lbClose() {
    lb.classList.remove('open');
    document.documentElement.style.overflow = '';
    lbImg.removeAttribute('src');
}
gItems.forEach((it, i) => it.addEventListener('click', () => lbOpen(i)));
$('#lb-close').addEventListener('click', lbClose);
$('#lb-prev').addEventListener('click', (e) => { e.stopPropagation(); lbShow(lbIndex - 1); });
$('#lb-next').addEventListener('click', (e) => { e.stopPropagation(); lbShow(lbIndex + 1); });
lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
});
let touchX = null;
lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
});

/* ==========  Salin nomor rekening  ========== */
async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_) { }
        ta.remove();
        return ok;
    }
}
$$('.copy-btn').forEach(btn => btn.addEventListener('click', async () => {
    const ok = await copyText(btn.dataset.number);
    showToast(ok ? 'Berhasil disalin!' : 'Gagal menyalin, salin manual ya');
}));

/* ==========  Buku tamu & RSVP  ==========
   Data tersimpan di localStorage (hanya terlihat di browser yang sama).
   Agar semua tamu bisa melihat ucapan, sambungkan loadWishes/saveWishes ke backend
   (Google Sheets/Apps Script, Firebase, Supabase, dsb.). */
const wishList = $('#wishes');
const seedWishes = [
    { name: 'Keluarga Besar', attend: 'Hadir', msg: 'Barakallahu lakuma wa baraka alaikuma wa jama’a bainakuma fii khair. Semoga sakinah, mawaddah, warahmah.', ts: Date.now() - 86400000 * 2 },
    { name: 'Sahabat Kampus', attend: 'Hadir', msg: 'Selamat menempuh hidup baru! Semoga langgeng sampai kakek-nenek.', ts: Date.now() - 86400000 },
];
function loadWishes() {
    try { const raw = localStorage.getItem(CONFIG.storageKey); if (raw) return JSON.parse(raw); } catch (_) { }
    return seedWishes.slice();
}
function saveWishes(list) { try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(list)); } catch (_) { } }

function timeAgo(ts) {
    const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return 'Baru saja';
    if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
    if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
    return Math.floor(s / 86400) + ' hari lalu';
}
function wishNode(w, animate) {
    const card = document.createElement('article');
    card.className = 'glass rounded-2xl p-4' + (animate ? ' reveal fade' : '');

    const head = document.createElement('div');
    head.className = 'flex items-center justify-between gap-3';
    const left = document.createElement('div');
    left.className = 'flex min-w-0 items-center gap-3';
    const avatar = document.createElement('div');
    avatar.className = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-champagne-soft font-serif text-[1.05rem] font-semibold text-champagne';
    avatar.textContent = (w.name || '?').trim().charAt(0).toUpperCase();
    const name = document.createElement('p');
    name.className = 'truncate text-[.82rem] font-semibold';
    name.textContent = w.name;
    left.append(avatar, name);

    const badge = document.createElement('span');
    const yes = w.attend === 'Hadir';
    badge.className = 'shrink-0 rounded-full px-3 py-1 text-[.62rem] font-medium tracking-wider ' + (yes ? 'bg-forest text-alabaster' : 'bg-champagne text-white');
    badge.textContent = yes ? 'Hadir' : 'Tidak Hadir';
    head.append(left, badge);

    const msg = document.createElement('p');
    msg.className = 'mt-3 whitespace-pre-line break-words text-[.82rem] leading-relaxed text-ink/80';
    msg.textContent = w.msg;
    const time = document.createElement('p');
    time.className = 'mt-3 text-[.66rem] text-ink/45';
    time.textContent = timeAgo(w.ts);

    card.append(head, msg, time);
    if (animate) requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('show')));
    return card;
}
let wishes = loadWishes();
function updateCount() { $('#wish-count').textContent = wishes.length + ' ucapan'; }
wishList.replaceChildren(...wishes.map(w => wishNode(w, false)));
updateCount();

$('#rsvp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#f-name').value.trim();
    const msg = $('#f-msg').value.trim();
    const checked = $('input[name="attend"]:checked');
    const err = $('#form-error');

    if (!name || !checked || !msg) {
        err.textContent = 'Mohon lengkapi nama, kehadiran, dan ucapan Anda.';
        err.classList.remove('hidden');
        return;
    }
    err.classList.add('hidden');

    const entry = { name, attend: checked.value, msg, ts: Date.now() };
    wishes.unshift(entry);
    saveWishes(wishes);
    wishList.prepend(wishNode(entry, true));
    updateCount();

    $('#f-msg').value = '';
    checked.checked = false;
    wishList.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Terima kasih atas ucapan & doanya');
});

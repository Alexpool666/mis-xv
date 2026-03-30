function refreshLucideIcons() {
    if (typeof lucide === 'undefined') return;
    try {
        lucide.createIcons();
    } catch (_) {
        /* No bloquear el resto del sitio si la CDN de iconos falla */
    }
}

// Animaciones reveal primero: no deben depender de countdown, audio ni Lucide
const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    },
    { threshold: 0 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

refreshLucideIcons();

// 1. Lógica del Countdown
const targetDate = new Date("May 8, 2026 21:00:00").getTime();

const updateTimer = () => {
    const now = new Date().getTime();
    const diff = targetDate - now;

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById("days").innerText = d < 10 ? '0' + d : d;
    document.getElementById("hours").innerText = h < 10 ? '0' + h : h;
    document.getElementById("minutes").innerText = m < 10 ? '0' + m : m;
    document.getElementById("seconds").innerText = s < 10 ? '0' + s : s;
};

setInterval(updateTimer, 1000);
updateTimer();

// 2. Control de Música
const audio = document.getElementById('bg-audio');
const musicToggleBtn = document.getElementById('music-toggle');
const musicToggleIcon = musicToggleBtn?.querySelector('i') ?? null;
const musicSeek = document.getElementById('music-seek');
const musicTime = document.getElementById('music-time');
const musicVolume = document.getElementById('music-volume');

let isPlaying = false;
let isSeeking = false;

const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' + s : s}`;
};

const setToggleIcon = (state) => {
    if (!musicToggleIcon) return;
    musicToggleIcon.setAttribute('data-lucide', state === 'pause' ? 'pause' : 'play');
    refreshLucideIcons();
};

const updateTimeUI = () => {
    if (!musicTime) return;
    const current = audio?.currentTime ?? 0;
    const duration = audio?.duration ?? 0;
    musicTime.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
};

const updateSeekUI = () => {
    if (!musicSeek || isSeeking) return;
    const duration = audio?.duration ?? 0;
    if (!Number.isFinite(duration) || duration <= 0) {
        musicSeek.value = "0";
        return;
    }
    const pct = (audio.currentTime / duration) * 100;
    musicSeek.value = String(Math.max(0, Math.min(100, pct)));
};

function toggleMusic() {
    if (!audio) return;
    if (isPlaying) {
        audio.pause();
        setToggleIcon('play');
    } else {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
                // Si el navegador bloquea reproducción, volvemos a estado "play"
                isPlaying = false;
                setToggleIcon('play');
            });
        }
        setToggleIcon('pause');
    }
    isPlaying = !isPlaying;
}

if (audio && musicVolume) {
    audio.volume = Number(musicVolume.value);
    musicVolume.addEventListener('input', (e) => {
        const v = Number(e.target.value);
        audio.volume = Number.isFinite(v) ? v : 0.8;
    });
}

if (audio && musicSeek) {
    musicSeek.addEventListener('input', () => {
        isSeeking = true;
    });
    musicSeek.addEventListener('change', (e) => {
        const duration = audio?.duration ?? 0;
        const pct = Number(e.target.value);
        if (Number.isFinite(duration) && duration > 0 && Number.isFinite(pct)) {
            audio.currentTime = (pct / 100) * duration;
        }
        isSeeking = false;
        updateSeekUI();
        updateTimeUI();
    });
}

if (audio) {
    audio.addEventListener('loadedmetadata', () => {
        updateTimeUI();
        updateSeekUI();
    });
    audio.addEventListener('timeupdate', () => {
        updateTimeUI();
        updateSeekUI();
    });
    audio.addEventListener('ended', () => {
        isPlaying = false;
        setToggleIcon('play');
        updateSeekUI();
        updateTimeUI();
    });
}

// 3b. Lightbox galería (Polaroid)
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');

function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg || !src) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    refreshLucideIcons();
}

function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.classList.remove('is-open');
    lightboxImg.src = '';
    lightboxImg.alt = '';
    document.body.style.overflow = '';
}

document.querySelectorAll('.photo-polaroid').forEach((btn) => {
    btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        if (img) openLightbox(img.currentSrc || img.src, img.alt);
    });
});

if (lightbox) {
    lightbox.addEventListener('click', (e) => {
        const t = e.target;
        if (t && t.closest && t.closest('[data-lightbox-close]')) {
            closeLightbox();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox?.classList.contains('is-open')) {
        closeLightbox();
    }
});

// 4. RSVP WhatsApp
function sendRSVP() {
    const phone = "+5216141406537"; // Reemplazar con el número real
    const message = encodeURIComponent("¡Hola! Confirmo mi asistencia para los XV años de Ana Paula. ¡Nos vemos pronto! ✨");
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
}
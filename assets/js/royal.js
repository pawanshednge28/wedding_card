const get = (id) => document.getElementById(id);
let language = 'hi';
const message = (hindi, english, marathi = hindi) => ({ hi: hindi, en: english, mr: marathi })[language];
const formatNumber = (value, digits = 1) => value.toLocaleString(
  message('hi-IN-u-nu-deva', 'en-IN', 'mr-IN-u-nu-deva'), { useGrouping: false, minimumIntegerDigits: digits }
);
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const status = get('status');
let statusTimer;
function report(message) {
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ''; }, 4500);
}

function shower(style = 'petal') {
  if (!motion.matches) return;
  const petals = get('petals');
  const shower = document.createDocumentFragment();
  for (let index = 0; index < 26; index += 1) {
    const petal = document.createElement('span');
    petal.className = style;
    petal.style.setProperty('--x', `${3 + Math.random() * 94}%`);
    petal.style.setProperty('--duration', `${3 + Math.random() * 2}s`);
    petal.style.setProperty('--delay', `${Math.random() * 1.2}s`);
    petal.style.setProperty('--drift', `${(Math.random() - .5) * 28}vw`);
    petal.style.setProperty('--sway', `${(Math.random() - .5) * 16}vw`);
    petal.addEventListener('animationend', () => petal.remove(), { once: true });
    shower.append(petal);
  }
  petals.append(shower);
}

const music = get('music');
const musicToggle = get('music-toggle');
const galleryMusic = get('gallery-music');
const mute = get('mute');
function syncMusic() {
  musicToggle.setAttribute('aria-pressed', String(!music.paused));
  musicToggle.setAttribute('aria-label', music.paused ? message('विवाह संगीत चलाएँ', 'Play wedding music', 'विवाह संगीत सुरू करा') : message('विवाह संगीत रोकें', 'Pause wedding music', 'विवाह संगीत थांबवा'));
  galleryMusic.setAttribute('aria-pressed', String(!music.paused));
  galleryMusic.setAttribute('aria-label', musicToggle.getAttribute('aria-label'));
  mute.hidden = music.paused;
}
function playMusic() {
  music.play().catch(error => {
    if (error.name !== 'AbortError') report(message('संगीत शुरू नहीं हुआ। फिर से संगीत का बटन दबाएँ।', 'Music could not start. Tap the music button to try again.', 'संगीत सुरू झाले नाही. संगीताचे बटण पुन्हा दाबा.'));
  });
}
for (const button of [musicToggle, galleryMusic]) {
  button.addEventListener('click', () => music.paused ? playMusic() : music.pause());
}
music.addEventListener('playing', syncMusic);
music.addEventListener('pause', syncMusic);
mute.addEventListener('click', () => {
  music.muted = !music.muted;
  mute.setAttribute('aria-pressed', String(music.muted));
  syncMute();
  mute.textContent = music.muted ? '×' : '◖';
});

function syncMute() {
  mute.setAttribute('aria-label', music.muted
    ? message('आवाज़ चालू करें', 'Unmute music', 'आवाज सुरू करा') : message('आवाज़ बंद करें', 'Mute music', 'आवाज बंद करा'));
}

const entrance = get('entrance');
function revealInvitation() {
  const photo = document.querySelector('.hero-photo');
  if (photo.classList.contains('photo-reveal')) return;
  get('title').focus({ preventScroll: true });
  get('title').classList.add('reveal');
  photo.classList.add('photo-reveal');
  shower();
}
if (typeof entrance.showModal === 'function') {
  entrance.showModal();
  get('enter').addEventListener('click', () => {
    if (entrance.classList.contains('opening')) return;
    playMusic();
    entrance.classList.add('opening');
    function closeEntrance() {
      if (!entrance.open) return;
      entrance.close();
      revealInvitation();
    }
    if (!motion.matches) {
      closeEntrance();
      return;
    }
    const door = entrance.querySelector('.door.left');
    door.addEventListener('transitionend', closeEntrance, { once: true });
    setTimeout(closeEntrance, 1450);
  });
  entrance.addEventListener('close', revealInvitation, { once: true });
}
for (const control of document.querySelectorAll('[data-petals]')) {
  control.addEventListener('click', () => {
    shower('petal rose-petal');
    report(message('वर-वधू के लिए शुभाशीष!', 'Blessings for the couple!', 'वधू-वरांना शुभाशीर्वाद!'));
  });
}

const weddingStart = Date.parse('2027-01-19T18:45:00+05:30');
let timer;
function tick() {
  const seconds = Math.max(0, Math.floor((weddingStart - Date.now()) / 1000));
  const values = { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
  for (const [name, value] of Object.entries(values)) get(name).textContent = formatNumber(value, 2);
  if (!seconds) clearInterval(timer);
}
timer = setInterval(tick, 1000);
tick();

const menu = get('menu');
const nav = get('nav');
function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
if (matchMedia('(max-width: 670px)').matches) {
  for (const group of document.querySelectorAll('.family-grid details')) group.open = false;
}
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  }, { threshold: .15 });
  for (const element of document.querySelectorAll('.portraits article, .event, .gallery-photo, .closing-ornaments')) observer.observe(element);
}

const photos = [...document.querySelectorAll('.gallery-photo')];
const viewer = get('lightbox');
const largePhoto = get('large-photo');
const photoStage = get('lightbox-stage');
let photoAnimation;
const slides = get('slides');
let current = 0;
let slideshow;
let touch;
function display(index) {
  current = (index + photos.length) % photos.length;
  const photo = photos[current];
  largePhoto.src = photo.href;
  largePhoto.alt = photo.querySelector('img').alt;
  get('photo-count').textContent = formatNumber(current + 1) + ' / ' + formatNumber(photos.length);
  get('large-caption').textContent = photo.querySelector('figcaption').textContent;
  animatePhoto();
}
function animatePhoto() {
  photoAnimation?.cancel();
  if (!viewer.open || !motion.matches || !largePhoto.animate) return;
  photoAnimation = largePhoto.animate([
    { opacity: .45, transform: 'scale(1)', offset: 0 },
    { opacity: 1, transform: 'scale(1)', offset: .08 },
    { opacity: 1, transform: 'scale(1.055)', offset: 1 },
  ], { duration: 6300, easing: 'linear', fill: 'forwards' });
}
motion.addEventListener('change', animatePhoto);
function setSlides(active) {
  clearInterval(slideshow);
  slideshow = active ? setInterval(() => display(current + 1), 6300) : undefined;
  slides.textContent = active ? 'Ⅱ' : '▶';
  slides.setAttribute('aria-label', active ? message('स्लाइडशो रोकें', 'Pause slideshow', 'छायाचित्रमाला थांबवा') : message('स्लाइडशो शुरू करें', 'Play slideshow', 'छायाचित्रमाला सुरू करा'));
  slides.setAttribute('aria-pressed', String(active));
}
function openPhoto(index, autoplay) {
  viewer.showModal();
  display(index);
  setSlides(autoplay);
}
for (const [index, photo] of photos.entries()) {
  photo.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openPhoto(index, false);
  });
}
get('gallery-play').addEventListener('click', () => {
  if (music.paused) playMusic();
  openPhoto(0, true);
});
get('close-photo').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => {
  setSlides(false);
  photoAnimation?.cancel();
  touch = undefined;
});
slides.addEventListener('click', () => setSlides(!slideshow));
function advance(direction) {
  setSlides(false);
  display(current + direction);
}
get('previous').addEventListener('click', () => advance(-1));
get('next').addEventListener('click', () => advance(1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') advance(1);
  if (event.key === 'ArrowLeft') advance(-1);
});
photoStage.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.changedTouches[0] : undefined;
}, { passive: true });
photoStage.addEventListener('touchend', event => {
  if (touch === undefined) return;
  const end = event.changedTouches[0];
  const distance = end.clientX - touch.clientX;
  if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(end.clientY - touch.clientY)) advance(distance < 0 ? 1 : -1);
  touch = undefined;
}, { passive: true });
photoStage.addEventListener('touchcancel', () => { touch = undefined; });
const guestGreetings = [...document.querySelectorAll('.guest-greeting')];
const invitationKey = {"kty":"EC","x":"v2XKcMjchYDPC7OhRdFw-LmDXyVqnw5ldokrvXsyytQ","y":"syW4RAM4P4xXT3fm5tWX-4bKohOCyhpvwLWCvc-Cixg","crv":"P-256"};
const knownSpellings = new Map([
  ['sarla', 'सरला'], ['shendge', 'शेंडगे'], ['shendge.', 'शेंडगे.'],
  ['chetan', 'चेतन'], ['hansika', 'हंसिका'], ['pawan', 'पवन'],
  ['ravindra', 'रविन्द्र'], ['thorat', 'थोरात'], ['akash', 'आकाश'],
  ['khandelwal', 'खंडेलवाल'], ['rahul', 'राहुल']
]);
function knownGuestSpelling(name) {
  if (/^[\p{Script=Devanagari}\p{M}\s.,'’&-]+$/u.test(name)) return name;
  const words = name.split(/\s+/).map(word => knownSpellings.get(word.toLowerCase()));
  return words.every(Boolean) ? words.join(' ') : '';
}
let guest = null;

function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
}
function readInvitationParameters() {
  const params = new URLSearchParams(location.search);
  if (!location.hash.startsWith('#i=')) {
    return { name: params.get('guest'), deva: params.get('guestDeva'),
      proof: params.get('sig') || '', requestedLanguage: params.get('lang') };
  }
  const packed = location.hash.slice(3);
  const match = /^(hi|mr|en)\.([A-Za-z0-9_-]{1,1400})\.([A-Za-z0-9_-]{86})$/.exec(packed);
  if (!match) return {};
  try {
    const names = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(decodeBase64Url(match[2])));
    if (!Array.isArray(names) || names.length < 1 || names.length > 2 || names.some(name => typeof name !== 'string')) return {};
    return { name: names[0], deva: names[1] ?? null, proof: match[3], requestedLanguage: match[1] };
  } catch {
    return {};
  }
}
const inviteParameters = readInvitationParameters();
async function readVerifiedGuest() {
  const { name, deva, proof } = inviteParameters;
  if (!name || name.length > 120 || (deva !== null && (!deva || deva.length > 120)) ||
      !/^[A-Za-z0-9_-]{86}$/.test(proof) || !crypto.subtle) return null;
  try {
    const signature = decodeBase64Url(proof);
    const key = await crypto.subtle.importKey('jwk', invitationKey, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const signedName = deva === null
      ? 'wedding-card-guest:v1:' + name
      : 'wedding-card-guest:v2:' + JSON.stringify([name, deva]);
    if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, signature, new TextEncoder().encode(signedName))) {
      return null;
    }
    return { name, deva: deva || knownGuestSpelling(name) || name };
  } catch {
    return null;
  }
}
function updateGreeting() {
  for (const greeting of guestGreetings) {
    greeting.hidden = !guest;
    greeting.querySelector('.guest-name').textContent = guest
      ? message('प्रिय ' + guest.deva + ' जी एवं परिवार,', 'Dear ' + guest.name + ' and family,',
          'प्रिय ' + guest.deva + ' आणि परिवार,') : '';
  }
}
readVerifiedGuest().then(name => {
  guest = name;
  updateGreeting();
});
const languageControls = [...document.querySelectorAll('.language-select')];
const translations = [];
for (const element of document.querySelectorAll('[data-en]')) {
  const hindi = element.textContent;
  translations.push(() => { element.textContent = message(hindi, element.dataset.en, element.dataset.mr); });
}
for (const attribute of ['alt', 'aria-label', 'href']) {
  const en = 'data-en-' + attribute;
  const mr = 'data-mr-' + attribute;
  for (const element of document.querySelectorAll('[' + en + ']')) {
    const hindi = element.getAttribute(attribute);
    translations.push(() => element.setAttribute(attribute, message(hindi, element.getAttribute(en), element.getAttribute(mr) ?? hindi)));
  }
}
const wishes = document.querySelector('a[href^="https://wa.me/918103356789"]');
function updateLanguage(next) {
  language = next;
  document.documentElement.lang = language;
  for (const translate of translations) translate();
  for (const control of languageControls) control.value = language;
  updateGreeting();
  wishes.href = 'https://wa.me/918103356789?text=' + encodeURIComponent(message(
    'चेतन और हंसिका को विवाह की हार्दिक शुभकामनाएँ!',
    'Warm wedding wishes to Chetan and Hansika!',
    'चेतन आणि हंसिकाला विवाहाच्या हार्दिक शुभेच्छा!'
  ));
  status.textContent = '';
  tick();
  syncMusic();
  syncMute();
  slides.setAttribute('aria-label', slideshow
    ? message('स्लाइडशो रोकें', 'Pause slideshow', 'छायाचित्रमाला थांबवा')
    : message('स्लाइडशो शुरू करें', 'Play slideshow', 'छायाचित्रमाला सुरू करा'));
  if (viewer.open) display(current);
}
for (const control of languageControls) {
  control.addEventListener('change', () => updateLanguage(control.value));
}
const { requestedLanguage } = inviteParameters;
updateLanguage(['hi', 'mr', 'en'].includes(requestedLanguage) ? requestedLanguage : 'hi');

const progress = get('reading-progress');
const journey = [...document.querySelectorAll('.journey a')].map(link => ({
  link,
  event: get(link.hash.slice(1)),
}));
let progressFrame = 0;
function updateProgress() {
  progressFrame = 0;
  const height = document.documentElement.scrollHeight - innerHeight;
  const fraction = height > 0 ? Math.min(1, Math.max(0, scrollY / height)) : 0;
  progress.style.setProperty('--progress', (fraction * 100) + '%');
  let active;
  for (const item of journey) {
    if (item.event.getBoundingClientRect().top <= innerHeight * .55) active = item;
  }
  for (const item of journey) {
    if (item === active) item.link.setAttribute('aria-current', 'location');
    else item.link.removeAttribute('aria-current');
  }
}
function scheduleProgress() {
  if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
}
addEventListener('scroll', scheduleProgress, { passive: true });
addEventListener('resize', scheduleProgress);
addEventListener('load', scheduleProgress, { once: true });
get('entrance').addEventListener('close', scheduleProgress, { once: true });
scheduleProgress();

const feedbackForm = get('wedding-feedback');
feedbackForm.closest('details').addEventListener('toggle', () => {
  const name = get('feedback-name');
  if (!name.value && guest) name.value = language === 'en' ? guest.name : guest.deva || guest.name;
});

feedbackForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name = get('feedback-name');
  name.value = name.value.trim();
  if (!feedbackForm.reportValidity()) return;

  const button = feedbackForm.querySelector('button[type="submit"]');
  const status = get('feedback-status');
  button.disabled = true;
  status.textContent = message('भेज रहे हैं…', 'Sending…', 'पाठवत आहे…');
  try {
    await fetch(feedbackForm.action, {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams(new FormData(feedbackForm)),
    });
    status.textContent = message('आपकी राय भेज दी गई। धन्यवाद!', 'Thanks! Your feedback was sent.', 'अभिप्राय पाठवला. धन्यवाद!');
    feedbackForm.reset();
  } catch {
    status.textContent = message('राय भेजने में दिक्कत हुई। फिर कोशिश करें।', 'Could not send feedback. Please try again.', 'अभिप्राय पाठवता आला नाही. पुन्हा प्रयत्न करा.');
  } finally {
    button.disabled = false;
  }
});

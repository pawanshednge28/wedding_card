const get = (id) => document.getElementById(id);
const marathiNumber = (value, digits = 1) => value.toLocaleString('mr-IN-u-nu-deva', { useGrouping: false, minimumIntegerDigits: digits });
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const status = get('status');
let statusTimer;
function report(message) {
  status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { status.textContent = ''; }, 4500);
}

function shower() {
  if (!motion.matches) return;
  const petals = get('petals');
  const shower = document.createDocumentFragment();
  for (let index = 0; index < 26; index += 1) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.style.setProperty('--x', (index * 37 % 99) + '%');
    petal.style.setProperty('--duration', (3 + index % 5 * .4) + 's');
    petal.style.setProperty('--delay', (index % 8 * .12) + 's');
    petal.style.setProperty('--drift', ((index % 7 - 3) * 22) + 'px');
    shower.append(petal);
  }
  petals.replaceChildren(shower);
  setTimeout(() => {
    for (const petal of [...petals.children]) {
      if (petal.getAnimations().every(animation => animation.playState === 'finished')) petal.remove();
    }
  }, 6000);
}

const music = get('music');
const musicToggle = get('music-toggle');
const mute = get('mute');
function syncMusic() {
  musicToggle.setAttribute('aria-pressed', String(!music.paused));
  musicToggle.setAttribute('aria-label', music.paused ? 'विवाह संगीत सुरू करा' : 'विवाह संगीत थांबवा');
  mute.hidden = music.paused;
}
function playMusic() {
  music.play().catch(error => {
    if (error.name !== 'AbortError') report('संगीत सुरू झाले नाही. पुन्हा प्रयत्न करण्यासाठी संगीताचे बटण दाबा.');
  });
}
musicToggle.addEventListener('click', () => music.paused ? playMusic() : music.pause());
music.addEventListener('playing', syncMusic);
music.addEventListener('pause', syncMusic);
mute.addEventListener('click', () => {
  music.muted = !music.muted;
  mute.setAttribute('aria-pressed', String(music.muted));
  mute.setAttribute('aria-label', music.muted ? 'आवाज सुरू करा' : 'आवाज बंद करा');
  mute.textContent = music.muted ? '×' : '◖';
});

const entrance = get('entrance');
if (typeof entrance.showModal === 'function') {
  entrance.showModal();
  get('enter').addEventListener('click', () => {
    if (entrance.classList.contains('opening')) return;
    playMusic();
    entrance.classList.add('opening');
    setTimeout(() => entrance.close(), motion.matches ? 1000 : 0);
  });
  entrance.addEventListener('close', () => {
    get('title').focus({ preventScroll: true });
    get('title').classList.add('reveal');
    shower();
  }, { once: true });
}
for (const control of document.querySelectorAll('[data-petals]')) {
  control.addEventListener('click', () => {
    shower();
    report('शुभाशीर्वाद!');
  });
}

const weddingStart = Date.parse('2027-01-19T18:45:00+05:30');
let timer;
function tick() {
  const seconds = Math.max(0, Math.floor((weddingStart - Date.now()) / 1000));
  const values = { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
  for (const [name, value] of Object.entries(values)) get(name).textContent = marathiNumber(value, 2);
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
  for (const element of document.querySelectorAll('.portraits article, .event, .gallery-photo')) observer.observe(element);
}

const photos = [...document.querySelectorAll('.gallery-photo')];
const viewer = get('lightbox');
const largePhoto = get('large-photo');
const slides = get('slides');
let current = 0;
let slideshow;
let touch;
function display(index) {
  current = (index + photos.length) % photos.length;
  const photo = photos[current];
  largePhoto.src = photo.href;
  largePhoto.alt = photo.querySelector('img').alt;
  get('photo-count').textContent = marathiNumber(current + 1) + ' / ' + marathiNumber(photos.length);
  if (motion.matches && largePhoto.animate) largePhoto.animate([{opacity:.45},{opacity:1}], {duration:280});
}
function setSlides(active) {
  clearInterval(slideshow);
  slideshow = active ? setInterval(() => display(current + 1), 3800) : undefined;
  slides.textContent = active ? 'Ⅱ' : '▶';
  slides.setAttribute('aria-label', active ? 'छायाचित्रमाला थांबवा' : 'छायाचित्रमाला सुरू करा');
  slides.setAttribute('aria-pressed', String(active));
}
function openPhoto(index, autoplay) {
  display(index);
  viewer.showModal();
  setSlides(autoplay);
}
for (const [index, photo] of photos.entries()) {
  photo.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openPhoto(index, false);
  });
}
get('gallery-play').addEventListener('click', () => openPhoto(0, true));
get('close-photo').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => setSlides(false));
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
largePhoto.addEventListener('touchstart', event => { touch = event.changedTouches[0].clientX; }, { passive: true });
largePhoto.addEventListener('touchend', event => {
  if (touch === undefined) return;
  const distance = event.changedTouches[0].clientX - touch;
  if (Math.abs(distance) > 45) advance(distance < 0 ? 1 : -1);
  touch = undefined;
}, { passive: true });
largePhoto.addEventListener('touchcancel', () => { touch = undefined; });
get('share').addEventListener('click', () => {
  const message = 'चेतन आणि हंसिका यांच्या विवाह सोहळ्यास सस्नेह निमंत्रण. मंगळवार, १९ जानेवारी २०२७ रोजी सायंकाळी ६:४५ वाजता, खंडवा.';
  const invitation = location.protocol === 'https:' ? '\n' + location.href.split('#')[0] : '';
  window.open('https://wa.me/?text=' + encodeURIComponent(message + invitation), '_blank', 'noopener');
});

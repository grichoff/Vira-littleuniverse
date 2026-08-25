const canvas = document.querySelector('#space');
const context = canvas.getContext('2d');
const wishButton = document.querySelector('#wishButton');
const surpriseButton = document.querySelector('#surpriseButton');
const soundButton = document.querySelector('#soundButton');
const backgroundMusic = document.querySelector('#backgroundMusic');
const welcomeScreen = document.querySelector('#welcomeScreen');
const enterButton = document.querySelector('#enterButton');
const toast = document.querySelector('#wishToast');
const toastMessage = document.querySelector('#toastMessage');
const planet = document.querySelector('.planet');
const orbitStage = document.querySelector('.orbit-stage');
const root = document.documentElement;
const rewriteButton = document.querySelector('#rewriteButton');
const loveNoteText = document.querySelector('#loveNoteText');

let width = 0;
let height = 0;
let stars = [];
let pointer = { x: 0.5, y: 0.5, active: false };
let mood = 'rose';
let toastTimeout;
let orbitSpeed = 1;
let musicStarted = false;
const colors = { rose: ['255, 135, 174', '255, 196, 124'], mint: ['159, 234, 215', '216, 255, 220'], honey: ['255, 196, 124', '255, 226, 156'] };

function createStars() {
  const density = Math.min(170, Math.floor((width * height) / 10500));
  stars = Array.from({ length: density }, () => ({
    x: Math.random(), y: Math.random(), size: Math.random() * 1.7 + .25,
    alpha: Math.random() * .65 + .15, speed: Math.random() * .018 + .004,
    phase: Math.random() * Math.PI * 2, depth: Math.random() * .9 + .1
  }));
}

function resize() {
  const scale = window.devicePixelRatio || 1;
  width = window.innerWidth; height = window.innerHeight;
  canvas.width = width * scale; canvas.height = height * scale;
  canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  createStars();
}

function draw(time = 0) {
  context.clearRect(0, 0, width, height);
  const palette = colors[mood];
  const glow = context.createRadialGradient(width * (.51 + (pointer.x - .5) * .08), height * .43, 0, width * .51, height * .43, width * .64);
  glow.addColorStop(0, `rgba(${palette[0]}, .13)`); glow.addColorStop(.55, `rgba(${palette[1]}, .035)`); glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = glow; context.fillRect(0, 0, width, height);
  stars.forEach((star) => {
    const twinkle = star.alpha + Math.sin(time * star.speed + star.phase) * .15;
    const x = star.x * width + (pointer.x - .5) * star.depth * 18;
    const y = star.y * height + (pointer.y - .5) * star.depth * 18;
    context.beginPath(); context.arc(x, y, star.size, 0, Math.PI * 2);
    context.fillStyle = `rgba(${palette[1]}, ${Math.max(.04, twinkle)})`; context.fill();
  });
  requestAnimationFrame(draw);
}

function showToast(message) {
  toastMessage.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimeout); toastTimeout = setTimeout(() => toast.classList.remove('show'), 3300);
}

function burst() {
  for (let index = 0; index < 24; index += 1) {
    stars.push({ x: .5 + (Math.random() - .5) * .65, y: .44 + (Math.random() - .5) * .55, size: Math.random() * 2 + .5, alpha: .9, speed: Math.random() * .05 + .02, phase: Math.random() * 6, depth: 1 });
  }
}

window.addEventListener('resize', resize);
window.addEventListener('pointermove', (event) => { pointer = { x: event.clientX / width, y: event.clientY / height, active: true }; });
window.addEventListener('pointerleave', () => { pointer.active = false; });
orbitStage.addEventListener('pointermove', (event) => { const bounds = orbitStage.getBoundingClientRect(); const tiltX = ((event.clientY - bounds.top) / bounds.height - .5) * -5; const tiltY = ((event.clientX - bounds.left) / bounds.width - .5) * 5; orbitStage.style.setProperty('--tilt-x', `${tiltX}deg`); orbitStage.style.setProperty('--tilt-y', `${tiltY}deg`); });
orbitStage.addEventListener('pointerleave', () => { orbitStage.style.setProperty('--tilt-x', '0deg'); orbitStage.style.setProperty('--tilt-y', '0deg'); });
canvas.addEventListener('click', () => { burst(); showToast('A little stardust, just for Vira.'); });

wishButton.addEventListener('click', () => { burst(); showToast("Vira's wish received. The universe is listening."); });
surpriseButton.addEventListener('click', () => { const messages = ['Vira, you are someone’s favorite constellation.', 'Plot twist: Vira makes the room brighter.', 'Today is a good day to be soft, Vira.']; showToast(messages[Math.floor(Math.random() * messages.length)]); burst(); });
soundButton.addEventListener('click', async () => {
  if (backgroundMusic.paused) {
    await backgroundMusic.play(); musicStarted = true; soundButton.classList.remove('is-muted'); soundButton.textContent = '◒'; soundButton.setAttribute('aria-label', 'Jeda musik latar'); showToast('Musik untuk Vira diputar.');
  } else {
    backgroundMusic.pause(); soundButton.classList.add('is-muted'); soundButton.textContent = '∅'; soundButton.setAttribute('aria-label', 'Putar musik latar'); showToast('Musik latar dijeda.');
  }
});
enterButton.addEventListener('click', async () => {
  welcomeScreen.classList.add('is-hidden');
  if (!musicStarted) { try { await backgroundMusic.play(); musicStarted = true; soundButton.setAttribute('aria-label', 'Jeda musik latar'); } catch (error) { showToast('Tekan tombol musik untuk mulai.'); } }
  showToast('Welcome home, Vira.');
});

document.querySelectorAll('.mood').forEach((button) => button.addEventListener('click', () => {
  mood = button.dataset.mood; document.querySelector('.mood.active').classList.remove('active'); button.classList.add('active');
  const palette = colors[mood]; root.style.setProperty('--pink', `rgb(${palette[0]})`); root.style.setProperty('--peach', `rgb(${palette[1]})`); showToast(`${button.textContent.trim()} selected.`);
}));

document.querySelectorAll('.speed').forEach((button) => button.addEventListener('click', () => {
  orbitSpeed = Number(button.dataset.speed); document.querySelector('.speed.active').classList.remove('active'); button.classList.add('active');
  root.style.setProperty('--orbit-speed', orbitSpeed); showToast(`${button.textContent.trim()} orbit selected.`);
}));
document.querySelectorAll('.note-card').forEach((card) => card.addEventListener('click', () => showToast(card.dataset.note)));
document.querySelectorAll('.gallery-photo, .memory-point').forEach((item) => item.addEventListener('click', () => { showToast(item.dataset.note); burst(); }));
rewriteButton.addEventListener('click', () => { const notes = ['Vira, you are the kind of light the universe writes poems about.', 'Every galaxy would be softer with a Vira in it.', 'Some stars shine. Vira makes the whole sky glow.']; const next = notes[(notes.indexOf(loveNoteText.textContent) + 1) % notes.length]; loveNoteText.classList.remove('note-flash'); void loveNoteText.offsetWidth; loveNoteText.textContent = next; loveNoteText.classList.add('note-flash'); showToast('The stars rewrote this one for Vira.'); burst(); });
const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('is-visible'); }), { threshold: .15 });
document.querySelectorAll('.reveal-section').forEach((section) => revealObserver.observe(section));
document.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', () => { document.querySelector('.nav-link.active').classList.remove('active'); link.classList.add('active'); }));

resize(); requestAnimationFrame(draw);

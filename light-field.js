const stage = document.querySelector('#stage');
const canvas = document.querySelector('#light-field');
const context = canvas.getContext('2d');
const toggle = document.querySelector('#motion');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const home = { x: 0.64, y: 0.49 };
const target = { ...home };
const focus = { ...home };
let width = 0;
let height = 0;
let elapsed = 0;
let previousTime = 0;
let frame = 0;
let paused = reduceMotion.matches;
let inView = true;

function draw() {
  context.clearRect(0, 0, width, height);
  const aperture = { x: focus.x * width, y: focus.y * height };
  const glow = context.createRadialGradient(aperture.x, aperture.y, 0, aperture.x, aperture.y, height * 0.46);
  glow.addColorStop(0, '#ff9c4e42');
  glow.addColorStop(1, '#ff9c4e00');
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  const beamCount = 33;
  context.globalCompositeOperation = 'screen';
  for (let index = 0; index < beamCount; index += 1) {
    const ratio = index / (beamCount - 1);
    const angle = ratio * Math.PI * 2;
    const pulse = Math.sin(angle * 2 + elapsed * 1.25);
    const start = { x: -30, y: height * (0.07 + ratio * 0.85) };
    const end = { x: width + 25, y: height * (0.5 + 0.42 * Math.sin(angle + elapsed * 0.42)) };
    const hue = index % 8 === 0 ? 192 : 27 + 11 * pulse;
    const gradient = context.createLinearGradient(0, start.y, width, end.y);
    gradient.addColorStop(0, `hsla(${hue}, 95%, 55%, .05)`);
    gradient.addColorStop(0.46, `hsla(${hue}, 95%, 63%, .40)`);
    gradient.addColorStop(0.63, `hsla(${hue}, 98%, 73%, .66)`);
    gradient.addColorStop(1, `hsla(${hue}, 95%, 60%, .07)`);
    context.lineWidth = index % 7 === 0 ? 1.5 : 0.7;
    context.strokeStyle = gradient;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(
      width * 0.29, start.y + height * 0.15 * pulse,
      aperture.x - width * 0.12, aperture.y + height * 0.083 * pulse,
      aperture.x, aperture.y + height * 0.043 * Math.sin(angle + elapsed)
    );
    context.bezierCurveTo(
      aperture.x + width * 0.11, aperture.y - height * 0.13 * pulse,
      width * 0.88, end.y,
      end.x, end.y
    );
    context.stroke();
  }
  context.globalCompositeOperation = 'source-over';
}

function animate(time) {
  if (previousTime) elapsed += Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;
  focus.x += (target.x - focus.x) * 0.075;
  focus.y += (target.y - focus.y) * 0.075;
  draw();
  frame = requestAnimationFrame(animate);
}

function updatePlayback() {
  toggle.textContent = paused ? 'Play motion' : 'Pause motion';
  if (paused || !inView || document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  } else if (!frame) {
    frame = requestAnimationFrame(animate);
  }
}

if (context) {
  new ResizeObserver(([entry]) => {
    const scale = Math.min(devicePixelRatio || 1, 2);
    ({ width, height } = entry.contentRect);
    if (!width || !height) return;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }).observe(stage);

  stage.addEventListener('pointermove', (event) => {
    if (paused) return;
    const rect = stage.getBoundingClientRect();
    target.x = 0.23 + ((event.clientX - rect.left) / rect.width) * 0.58;
    target.y = 0.16 + ((event.clientY - rect.top) / rect.height) * 0.68;
  });
  stage.addEventListener('pointerleave', () => Object.assign(target, home));
  toggle.addEventListener('click', () => {
    paused = !paused;
    updatePlayback();
  });
  reduceMotion.addEventListener('change', (event) => {
    paused = event.matches;
    updatePlayback();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updatePlayback();
  }).observe(stage);
  document.addEventListener('visibilitychange', updatePlayback);
  toggle.hidden = false;
  updatePlayback();
}

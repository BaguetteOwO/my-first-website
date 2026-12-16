// Background music: starts from second 25 of the file, fades in, loops back to second 25.
const START_AT = 25;
const TARGET_VOLUME = 0.9;

export function createMusic(audio, button) {
  let began = false;
  let userPaused = false;
  let fade = 0;

  const seekToStart = () => { try { audio.currentTime = START_AT; } catch { /* metadata not ready yet */ } };

  function fadeIn() {
    cancelAnimationFrame(fade);
    const t0 = performance.now();
    const step = (now) => {
      audio.volume = Math.min(TARGET_VOLUME, Math.max(0, ((now - t0) / 3200) * TARGET_VOLUME));
      if (audio.volume < TARGET_VOLUME) fade = requestAnimationFrame(step);
    };
    fade = requestAnimationFrame(step);
  }

  function reflect() {
    button.setAttribute('aria-pressed', String(!audio.paused));
  }

  audio.addEventListener('play', reflect);
  audio.addEventListener('pause', reflect);
  // With loop, browsers jump to 0; keep the chosen start point instead.
  audio.loop = false;
  audio.addEventListener('ended', () => { seekToStart(); audio.play().catch(() => {}); });

  async function start() {
    if (began) return;
    began = true;
    button.classList.add('show');
    audio.preload = 'auto';
    audio.volume = 0;
    if (audio.readyState >= 1) seekToStart();
    else audio.addEventListener('loadedmetadata', seekToStart, { once: true });
    try {
      await audio.play();
      // Some browsers ignore a seek made before the first byte arrives; enforce once playing.
      if (audio.currentTime < START_AT - 1) seekToStart();
      fadeIn();
    } catch {
      began = false; // blocked: the visible toggle lets the guest start it
    }
  }

  button.addEventListener('click', async () => {
    if (audio.paused) {
      userPaused = false;
      if (!began) { await start(); return; }
      audio.volume = TARGET_VOLUME;
      audio.play().catch(() => {});
    } else {
      userPaused = true;
      audio.pause();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause();
    else if (began && !userPaused) audio.play().catch(() => {});
  });

  return { start };
}

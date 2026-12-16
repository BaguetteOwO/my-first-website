// Background music: starts at 0:25 of the song, fades in, and repeats from 0:25.
// Needs byte ranges from the server: see functions/assets/song.mp3.js.
const START_AT = 25;
const VOLUME = 0.9;
const FADE_MS = 1800;

export function createMusic(audio, button) {
  let wanted = false;            // true from the moment the guest wants music until they pause it
  let fade = 0;

  const skipIntro = () => { if (audio.readyState > 0 && audio.currentTime < START_AT) audio.currentTime = START_AT; };

  function fadeIn() {
    cancelAnimationFrame(fade);
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / FADE_MS));
      audio.volume = VOLUME * k;
      if (k < 1) fade = requestAnimationFrame(step);
    };
    fade = requestAnimationFrame(step);
  }

  async function play() {
    wanted = true;
    button.classList.add('show');
    audio.volume = 0;
    skipIntro();
    try {
      await audio.play();
      skipIntro();               // some browsers ignore a jump made before playback begins
      fadeIn();
    } catch {
      wanted = false;            // blocked by the browser: the button is there to start it
    }
  }

  function pause() {
    wanted = false;
    audio.pause();
  }

  const reflect = () => button.setAttribute('aria-pressed', String(!audio.paused));
  audio.addEventListener('play', reflect);
  audio.addEventListener('pause', reflect);
  audio.addEventListener('loadedmetadata', skipIntro);
  audio.addEventListener('ended', () => { audio.currentTime = START_AT; play(); });
  button.addEventListener('click', () => (audio.paused ? play() : pause()));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause();
    else if (wanted) play();
  });
  skipIntro();

  return { play };
}

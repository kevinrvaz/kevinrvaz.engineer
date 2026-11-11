export function createBackgroundMusic(src, onChange, {
  audio = new Audio(src),
  eventTarget = document,
} = {}) {
  let disposed = false;
  let wantsPlayback = false;
  let requestId = 0;
  audio.loop = true;
  audio.volume = 0.3;

  const activationEvents = ['click', 'keydown', 'touchstart'];
  function removeActivationListeners() {
    for (const type of activationEvents) eventTarget.removeEventListener(type, startOnInteraction);
  }
  function syncState() {
    if (!disposed) onChange(!audio.paused && !audio.ended);
  }
  function pause() {
    wantsPlayback = false;
    requestId++;
    audio.pause();
    syncState();
  }
  async function play() {
    if (disposed || wantsPlayback) return;
    wantsPlayback = true;
    const currentRequest = ++requestId;
    try {
      await audio.play();
      if (disposed || !wantsPlayback) audio.pause();
      if (!disposed && currentRequest === requestId) syncState();
    } catch {
      // Autoplay restrictions and pause-during-load aborts are normal.
      if (!disposed && currentRequest === requestId) {
        wantsPlayback = false;
        syncState();
      }
    }
  }
  function startOnInteraction(event) {
    // The music button owns its own interaction, including touch and keyboard.
    if (event.target?.closest?.('[data-music-toggle]')) return;
    removeActivationListeners();
    void play();
  }
  function onStopped() {
    wantsPlayback = !audio.paused && !audio.ended;
    syncState();
  }
  audio.addEventListener('play', syncState);
  audio.addEventListener('pause', onStopped);
  audio.addEventListener('ended', onStopped);
  audio.addEventListener('error', onStopped);
  for (const type of activationEvents) eventTarget.addEventListener(type, startOnInteraction);
  syncState();

  return {
    toggle() {
      if (disposed) return;
      removeActivationListeners();
      if (wantsPlayback || !audio.paused) pause();
      else void play();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      removeActivationListeners();
      wantsPlayback = false;
      requestId++;
      audio.pause();
      audio.removeEventListener('play', syncState);
      audio.removeEventListener('pause', onStopped);
      audio.removeEventListener('ended', onStopped);
      audio.removeEventListener('error', onStopped);
      audio.removeAttribute('src');
      audio.load();
    },
  };
}

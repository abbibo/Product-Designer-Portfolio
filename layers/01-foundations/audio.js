/* [LAYER 01] Zero-Latency Web Audio API Micro-Sound Synthesizer (Default OFF) */
export function initSoundSystem() {
  let audioCtx = null;
  let isSoundEnabled = false;

  const toggleBtn = document.getElementById('sound-toggle');
  const labelSpan = document.getElementById('sound-toggle-label');

  function enableSound(playFeedback) {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    isSoundEnabled = true;
    if (toggleBtn) {
      toggleBtn.classList.add('is-active');
      toggleBtn.setAttribute('aria-pressed', 'true');
    }
    if (labelSpan) labelSpan.textContent = 'SOUND: ON';
    try { localStorage.setItem('stacure_sound_enabled', 'true'); } catch (_) {}
    if (playFeedback) click();
  }

  function disableSound() {
    isSoundEnabled = false;
    if (toggleBtn) {
      toggleBtn.classList.remove('is-active');
      toggleBtn.setAttribute('aria-pressed', 'false');
    }
    if (labelSpan) labelSpan.textContent = 'SOUND: OFF';
    try { localStorage.setItem('stacure_sound_enabled', 'false'); } catch (_) {}
  }

  function hover() {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(820, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(890, audioCtx.currentTime + 0.02);
      gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.025);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.025);
    } catch (_) {}
  }

  function click() {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.045);
    } catch (_) {}
  }

  function chime(ascending = true) {
    if (!isSoundEnabled || !audioCtx) return;
    try {
      const f1 = ascending ? 523.25 : 659.25;
      const f2 = ascending ? 659.25 : 523.25;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f1, audioCtx.currentTime);
      osc.frequency.setValueAtTime(f2, audioCtx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.16);
    } catch (_) {}
  }

  if (toggleBtn) {
    try {
      if (localStorage.getItem('stacure_sound_enabled') === 'true') enableSound(false);
    } catch (_) {}
    toggleBtn.addEventListener('click', () => (isSoundEnabled ? disableSound() : enableSound(true)));
  }

  return { hover, click, chime };
}

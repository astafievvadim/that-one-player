/* ---------- Elements ---------- */
const audio         = document.getElementById('audio');
const btn           = document.getElementById('playBtn');
const progress      = document.getElementById('progress');
const progressFill  = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const trackNameEl   = document.getElementById('trackName');
const trackNameClip = trackNameEl.querySelector('.track-name-clip');
const trackNameText = document.getElementById('trackNameText');

/* ---------- Single render function ---------- */
function render() {
  const isPlaying = !audio.paused && !audio.ended;
  btn.classList.toggle('is-playing', isPlaying);
  btn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');

  const hasDuration = isFinite(audio.duration) && audio.duration > 0;
  const pct = hasDuration && !audio.ended
    ? (audio.currentTime / audio.duration) * 100
    : 0;

  progressFill.style.width  = pct + '%';
  progressThumb.style.left  = pct + '%';
  progress.setAttribute('aria-valuenow', Math.round(pct));
}

/* ---------- Play / pause ---------- */
btn.addEventListener('click', async () => {
  if (audio.paused) {
    try { await audio.play(); }
    catch (err) { console.error('Playback failed:', err.name, err.message); }
  } else {
    audio.pause();
  }
});

/* ---------- Seek ---------- */
progress.addEventListener('click', (e) => {
  if (!isFinite(audio.duration) || audio.duration <= 0) return;
  const rect = progress.getBoundingClientRect();
  const pct  = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  audio.currentTime = pct * audio.duration;
  render();
});

/* ---------- Audio events → render ---------- */
['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'durationchange']
  .forEach(evt => audio.addEventListener(evt, render));

/* ---------- Track name ---------- */
function setTrackName(text) {
  const label = text || 'No track loaded';
  trackNameText.textContent = label;

  // Clean up any previous duplicate + scrolling state
  trackNameClip.querySelectorAll('[data-dup]').forEach(n => n.remove());
  trackNameEl.classList.remove('scrolling');

  requestAnimationFrame(() => {
    const contentW = trackNameClip.clientWidth;   // 80% of bar
    const textW    = trackNameText.scrollWidth;

    if (textW > contentW) {
      // Duplicate for seamless loop
      const dup = trackNameText.cloneNode(true);
      dup.setAttribute('data-dup', '');
      dup.setAttribute('aria-hidden', 'true');
      trackNameText.after(dup);

      // Must match CSS: margin-left: 10% of clip width
      const gap      = contentW * 0.1;
      const distance = textW + gap;
      const duration = Math.max(4, distance / 60);   // ~60 px/sec, min 4s

      trackNameEl.style.setProperty('--scroll-distance', `-${distance}px`);
      trackNameEl.style.setProperty('--scroll-duration', `${duration}s`);
      trackNameEl.classList.add('scrolling');
    }
  });
}

/* ---------- Init ---------- */
setTrackName('No track loaded');
render();
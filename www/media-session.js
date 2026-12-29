/* إشعار التشغيل وأزرار السماعات وزر الرجوع.
   على Android يستخدم إضافة MediaSession (بخدمة تشغيل في الخلفية)، وفي المتصفح Media Session القياسي. */
(function () {
  const audio = document.getElementById('audio');
  const titleEl = document.getElementById('fName');
  const native = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.MediaSession;
  const web = 'mediaSession' in navigator;
  const iconUrl = new URL('./icon.webp', location.href).href;

  function setMetadata() {
    const title = (titleEl && titleEl.textContent.trim()) || 'القرآن الكريم';
    const data = {
      title,
      artist: 'القارئ محمد عبادة',
      album: 'تلاوات القرآن الكريم',
      artwork: [{ src: iconUrl, sizes: '512x512', type: 'image/webp' }]
    };
    if (native) native.setMetadata(data).catch(() => {});
    if (web) navigator.mediaSession.metadata = new MediaMetadata(data);
  }

  // الإشعار يظهر وقت التشغيل بس، ويختفي أول ما يقف
  function setState(state) {
    if (native) native.setPlaybackState({ playbackState: state }).catch(() => {});
    if (web) navigator.mediaSession.playbackState = state;
  }

  function onAction(action, fn) {
    if (native) native.setActionHandler({ action }, fn ? (d) => fn(d) : null).catch(() => {});
    if (web) { try { navigator.mediaSession.setActionHandler(action, fn || null); } catch (_) {} }
  }

  if (audio) {
    audio.addEventListener('play', () => { setMetadata(); setState('playing'); });
    audio.addEventListener('pause', () => setState('none'));
    audio.addEventListener('ended', () => setState('none'));
    audio.addEventListener('loadedmetadata', () => { if (!audio.paused) setMetadata(); });
  }

  onAction('play', () => audio && audio.play());
  onAction('pause', () => audio && audio.pause());
  onAction('previoustrack', () => document.getElementById('prev')?.click());
  onAction('nexttrack', () => document.getElementById('next')?.click());
  onAction('seekbackward', d => { if (audio) audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset || 10)); });
  onAction('seekforward', d => { if (audio) audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + (d.seekOffset || 10)); });

  // زر الرجوع: يقفل المشغل لو مفتوح، وبعدها يرجع للواجهة الرئيسية، ومن الرئيسية يقفل التطبيق
  const App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (App && App.addListener) {
    App.addListener('backButton', () => {
      const full = document.getElementById('full');
      if (full && full.classList.contains('open')) { full.classList.remove('open'); return; }
      const current = document.body.dataset.v || 'home';
      if (current !== 'home' && typeof window.view === 'function') { window.view('home'); return; }
      App.exitApp();
    });
  }
})();

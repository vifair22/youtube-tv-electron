// yt-tv-hacks.js  — runs in Electron’s isolated preload
'use strict';
const { ipcRenderer } = require('electron');

const UA_OVERRIDE =
  process.env.YT_UA              // let CLI override
  || 'Mozilla/5.0 (PlayStation 5/SmartTV) AppleWebKit/605.1.15 (KHTML, like Gecko)';

const INJECT = `
  /* --- YouTube-TV runtime patches ------------------------------ */
  (function () {
    /* 1  Force a console- or SmartTV-style user-agent */
    Object.defineProperty(navigator, 'userAgent', {
      get: () => '${UA_OVERRIDE}',
      configurable: true
    });

    /* 2  Ensure tectonicConfig exists */
    window.tectonicConfig = window.tectonicConfig || {};
    const fs = window.tectonicConfig.featureSwitches =
      window.tectonicConfig.featureSwitches || {};

    /* 3  Flags that must be TRUE for full motion & UI candy */
    [
      'enableAnimations',
      'enableAmbientInterludes',
      'enableStartupSound',
      'enableAndroidAttestation',
      'enableListAnimations',
      'enableTouchSupport',
      'enablePageServiceCache',
      'enableRoundedProgressBar',
      'enableLiveChat',
      'forceVoiceEnabled'
    ].forEach(k => Object.defineProperty(fs, k, {
      get: () => true,
      set() {},          // ignore attempts to turn off
      configurable: false
    }));

    /* 4  Flags that must stay FALSE */
    [
      'isLimitedMemory',
      'forceVoiceIncapable',
      'enableLightweightTimely'
    ].forEach(k => Object.defineProperty(fs, k, {
      get: () => false,
      set() {},
      configurable: false
    }));
  })();
`;

/* Inject the string ABOVE into the *page* world (not the isolated world) */
window.addEventListener('DOMContentLoaded', () => {
  const s = document.createElement('script');
  s.textContent = INJECT;
  document.documentElement.appendChild(s);
  s.remove();
});

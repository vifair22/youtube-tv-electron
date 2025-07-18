// cursor-hide.js  — preload script
// • hide/show cursor
// • map gamepad → main via ipcRenderer
// • fixed 250 ms repeat for directionals (no accel)

const { ipcRenderer } = require('electron');

(() => {
  // ───────────────────────────────────────────────────────────
  // Cursor hide/show (unchanged)
  // ───────────────────────────────────────────────────────────
  let hidden = false;
  function hide() {
    if (hidden) return;
    hidden = true;
    document.body.style.cursor =
      document.documentElement.style.cursor = 'none';
  }
  function show() {
    if (!hidden) return;
    hidden = false;
    document.body.style.cursor =
      document.documentElement.style.cursor = '';
  }
  window.addEventListener('keydown', () => {
    hide();
    const once = () => {
      show();
      window.removeEventListener('mousemove', once, true);
    };
    window.addEventListener('mousemove', once, true);
  }, true);

  // ───────────────────────────────────────────────────────────
  // Mapping and state
  // ───────────────────────────────────────────────────────────
  const buttonKeyMap = {
    0: 'Enter',    // A
    1: 'Escape'    // B
  };
  const dpadKeyMap = {
    12: 'Up',
    13: 'Down',
    14: 'Left',
    15: 'Right'
  };

  const prevButton = {};  // per-pad button states
  const prevDir    = {};  // per-pad direction states

  function initPad(idx) {
    prevButton[idx] = [];
    prevDir[idx]    = { up:false, down:false, left:false, right:false };
  }

  window.addEventListener('gamepadconnected', e => {
    initPad(e.gamepad.index);
    console.log(`Gamepad ${e.gamepad.index} connected`);
  });
  window.addEventListener('gamepaddisconnected', e => {
    delete prevButton[e.gamepad.index];
    delete prevDir[e.gamepad.index];
    console.log(`Gamepad ${e.gamepad.index} disconnected`);
  });

  // ───────────────────────────────────────────────────────────
  // Repeat setup for directionals
  // ───────────────────────────────────────────────────────────
  const repeatInterval = 250;  // ms between repeats
  const repeatTimers   = {};   // { padIdx: { dir: timerID } }

  function startDirRepeat(padIdx, dir, key) {
    if (!repeatTimers[padIdx]) repeatTimers[padIdx] = {};
    if (repeatTimers[padIdx][dir]) return;
    // schedule every 250ms
    repeatTimers[padIdx][dir] = setInterval(() => {
      sendKey('keyDown', key);
    }, repeatInterval);
  }

  function stopDirRepeat(padIdx, dir) {
    if (repeatTimers[padIdx] && repeatTimers[padIdx][dir]) {
      clearInterval(repeatTimers[padIdx][dir]);
      delete repeatTimers[padIdx][dir];
    }
  }

  // ───────────────────────────────────────────────────────────
  // Send to main-process for real key events
  // ───────────────────────────────────────────────────────────
  function sendKey(type, key) {
    ipcRenderer.send('gamepad-key', { type, key });
    console.log(`→ ${type} "${key}"`);
  }

  // ───────────────────────────────────────────────────────────
  // Poll loop: buttons (incl. D-pad) + left stick
  // ───────────────────────────────────────────────────────────
  function poll() {
    const gps = navigator.getGamepads?.() || [];
    gps.forEach(gp => {
      if (!gp) return;
      const idx = gp.index;
      if (!(idx in prevButton)) initPad(idx);

      // — Buttons & D-pad (12–15)
      gp.buttons.forEach((btn, b) => {
        const was = prevButton[idx][b] || false;
        const now = btn.pressed;
        const key = buttonKeyMap[b] || dpadKeyMap[b];
        if (key) {
          const isDir = dpadKeyMap[b] !== undefined;
          if (isDir) {
            const dir = key.toLowerCase();
            if (now && !was) {
              sendKey('keyDown', key);
              startDirRepeat(idx, dir, key);
            }
            if (!now && was) {
              sendKey('keyUp', key);
              stopDirRepeat(idx, dir);
            }
          } else {
            // A/B buttons
            if (now && !was) sendKey('keyDown', key);
            if (!now && was) sendKey('keyUp', key);
          }
        }
        prevButton[idx][b] = now;
      });

      // — Left stick → directions
      const [x, y] = [gp.axes[0], gp.axes[1]];
      const thresh = 0.5;
      const stickDirs = {
        left:  x < -thresh,
        right: x >  thresh,
        up:    y < -thresh,
        down:  y >  thresh
      };
      for (const dir in stickDirs) {
        const now = stickDirs[dir], was = prevDir[idx][dir];
        const key = dir[0].toUpperCase() + dir.slice(1);
        if (now && !was) {
          sendKey('keyDown', key);
          startDirRepeat(idx, dir, key);
        }
        if (!now && was) {
          sendKey('keyUp', key);
          stopDirRepeat(idx, dir);
        }
        prevDir[idx][dir] = now;
      }
    });
    requestAnimationFrame(poll);
  }

  window.addEventListener('load', () => {
    requestAnimationFrame(poll);
  });
})();

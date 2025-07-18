// cursor-hide.js  — hide cursor after any keypress, show on mouse-move
(() => {
  /* read the flag passed by additionalArguments */
  const FULL_SCREEN = process.argv.some(arg => arg === '--fs=true');
  if (!FULL_SCREEN) return;               // dev / borderless: do nothing

  let hidden = false;                     // current cursor state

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

  /* Hide on any key press, revive on first mouse-move afterwards */
  window.addEventListener('keydown', () => {
    hide();
    const once = () => {
      show();
      window.removeEventListener('mousemove', once, true);
    };
    window.addEventListener('mousemove', once, true);
  }, true);              // capture: works regardless of focused element
})();

// cursor-hide.js  — hide cursor after any keypress, show on mouse-move
(() => {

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
})();

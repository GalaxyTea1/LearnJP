// Sets the colour theme before the page paints: the reader's own choice, else the device setting.
(function () {
  try {
    var saved = localStorage.getItem('learnjp_theme');
    var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
    if (dark) document.querySelector('meta[name="theme-color"]').setAttribute('content', '#12161d');
  } catch (e) {}
})();

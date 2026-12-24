/* Nook search bar on tablets v1.0 (24 Dec 2026)
   Lodgify stacks its search bar on screens narrower than 1240px, but Showit keeps the desktop layout down to 769px, where only
   one row of space is left for the bar. In between (an iPad, or a small laptop window) the stacked bar covered the stars and
   "Rated 5.0 from ... reviews". This keeps the bar in one row at those sizes, as on a full-size screen. Phones are unchanged. */
(function () {
  if (document.getElementById('nook-bar-css')) return;
  var s = document.createElement('style');
  s.id = 'nook-bar-css';
  s.textContent = '@media (min-width:769px) and (max-width:1239.98px){#lodgify-search-bar section{flex-direction:row!important}' +
    '#lodgify-search-bar section>button.styled-override{max-width:250px}}';
  document.head.appendChild(s);
})();

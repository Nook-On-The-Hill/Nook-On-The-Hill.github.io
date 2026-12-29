setMode('day'); { const [p, t] = opening(); camera.position.copy(p); controls.target.copy(t); poster.settle(); }   // the opening view itself is in watch-a-day.js
startWeather();
{ const f = frame; window.__frame = ms => { if (window.__still) f(ms); }; } shadersFirst.wait(() => { document.getElementById('load').remove(); openTimes.drawing(); frame(); openTimes.first(); poster.off(); });   // the page stays awake until the shaders for this view are ready, then the first picture

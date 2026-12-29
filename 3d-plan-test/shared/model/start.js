setMode('day'); { const [p, t] = opening(); camera.position.copy(p); controls.target.copy(t); poster.settle(); }   // the opening view itself is in watch-a-day.js
startWeather();
// The books, the map and the drawings call __frame when a picture of theirs arrives. The loop shows it with its next picture anyway, and calling the loop from outside started another one beside it: four or five after a look inside. So it only draws when the loop is stopped, for the checks
{ const f = frame; window.__frame = ms => { if (window.__still) f(ms); }; } shadersFirst.wait(() => { document.getElementById('load').remove(); openTimes.drawing(); frame(); openTimes.first(); poster.off(); });   // the page stays awake until the shaders for this view are ready, then the first picture

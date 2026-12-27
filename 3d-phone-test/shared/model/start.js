setMode('day'); { const [p, t] = opening(); camera.position.copy(p); controls.target.copy(t); }   // the opening view itself is in watch-a-day.js
document.getElementById('load').remove();
startWeather();
window.__frame = frame; frame();

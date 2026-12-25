setMode('day'); { const tall = stage.clientWidth < stage.clientHeight; camera.position.set(...(tall ? [3.2, 6.2, 33] : [-1.2, 5.4, 27.5])); controls.target.set(...(tall ? [-3.1, 3.6, 2] : [-5, 2.9, 3])); }
document.getElementById('load').remove();
startWeather();
window.__frame = frame; frame();

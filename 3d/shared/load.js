// Loads the parts a version asks for, one after another, in the order its settings list them.
NOOK.parts.forEach(name => {
  const s = document.createElement('script'); s.src = 'shared/model/' + name + '.js'; s.async = false;
  s.onerror = () => { const box = document.getElementById('load'); if (box) box.textContent = 'Please refresh the page'; };
  document.body.appendChild(s);
});

// ---------- The hamper and the art: things every version can look at up close ----------
// The guest guide adds everything else a guest might search for, in finder-list.js
const TESTING = false;   // shows the "Benj to confirm" notes. Turn off before guests see it.
const ITEMS = [
  {k: 'hamper', t: 'Your welcome hamper', g: 'Kitchen', v: 'down', makers: 1, home: [0.25, 1.24, 0.24], p: [0.25, 1.24, 0.24], az: 4, el: 24, d: 1.45, w: 'On the island bench. One bottle of wine is on the chopping board and one is in the fridge. Drag an item to spin it.', words: 'hamper food produce makers local bread sourdough jam jelly cheese crackers pickles dip olives chocolate wine fruit apples eggs gift basket breakfast'},
  {k: 'paintingA', art: 1, t: 'Stacey Rees', g: 'Lounge', v: 'down', p: [1.713, 1.785, 1.66], az: -90, el: 0, d: 1.35, w: 'Above the sofa in the living room.', say: 'This painting is by Stacey Rees, an abstract artist based here in Gariwerd. Her bold brushstrokes capture the colours, textures and moods of the landscape around the Nook.</p><p><small>This is a sketch of it. The real one is on the wall.</small>', link: ['See more of her work', 'https://www.staceyrees.com.au'], words: 'art painting artist picture stacey rees pink wall'},
  {k: 'paintingB', art: 1, t: 'Stacey Rees', g: 'Lounge', v: 'down', p: [1.748, 2.36, -1.735], az: -90, el: 0, d: 0.95, w: 'On the brick wall in the stairwell.', say: 'Stacey Rees is a talented local abstract artist, inspired by the beauty and energy of Gariwerd. Her expressive line work captures the colours, textures and moods of the landscape around you.</p><p><small>This is a sketch of it. The real one is on the wall.</small>', link: ['See more of her work', 'https://www.staceyrees.com.au'], words: 'art drawing lines artist picture stacey rees stairs'}
];
// A version can word these its own way, in its settings
Object.entries(NOOK.itemWords || {}).forEach(([k, w]) => Object.assign(ITEMS.find(q => q.k === k), w));

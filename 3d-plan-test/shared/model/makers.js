// ===== Meet the makers =====
// Tap something in the welcome hamper and it lifts off the board (hamper.js does the lifting) while its maker's page opens here, in the hamper's card.
// The hamper's own dot opens the first page: Benj on the makers in his own voice, and everyone by name.
//
// The hamper's eight makers and their words live in MAKERS in hamper.js, in the same order as the goods. EXTRA below adds, in that order:
//   who   the people, for the heading        art, alt   the drawing            hello   a line about dropping in. true borrows the last sentence of their words instead
//   also  one more line of words
//   map   their place on the local map, only once it is confirmed there       see     another maker's page worth a link: [number, words]
// TO ADD A MAKER WHO ISN'T IN THE HAMPER: one more entry in MORE. One for the guest guide only goes in moreMakers in guest-settings.js, which the website never loads.
// Drawings are made the first time a page needs them. The pens are borrowed from local-map.js.
const meetMakers = (() => {
  const EXTRA = [
    {who: 'Jackie and Nick', art: 'bakery', alt: 'Painting of a sourdough loaf, crackers and a jar of pickles', also: 'Look for their scrolls at the Grampians General Store on Saturday mornings.', map: 'store', see: [5, 'Meet Nadya at the store']},
    {who: 'Pep and Adam', what: 'the winemakers', art: 'estate', alt: 'Painting of two bottles and a glass in front of the vines, with the ranges behind', hello: 'Their pop-up cellar door is open Saturdays and Sundays, 11am to 5pm, through spring, summer and autumn.', map: 'estate'},
    {who: 'Hadyn, Darcy and Lucy', art: 'shed', alt: 'Painting of a dark bottle, a glass of red, a book and some game pieces', hello: 'The Wine Shed feels more like a friend\u2019s living room than a formal tasting room. Settle in with a guided flight, or a book or a board game over a glass.', map: 'shed'},
    {art: 'olives', alt: 'Painting of an olive branch and a bowl of dark olives', map: 'olives'},
    {who: 'Anita', art: 'ducks', alt: 'Painting of two small jars of jelly and jam with raspberries', map: 'store'},
    {who: 'Nadya', art: 'pantry', alt: 'Painting of milk, coffee, cheese, eggs and a Turkish bread toastie', hello: true, map: 'store'},
    {who: 'Kerrie', art: 'chocolates', alt: 'Painting of an open box of four chocolates', hello: true, map: 'kerrie'},
    {who: 'Rachel and Al', art: 'orchard', alt: 'Painting of red apples on a leafy branch', map: 'store', see: [5, 'Meet Nadya at the store']},
  ];
  const MORE = [
    {id: 'clay', who: 'Judy and Rafa', n: 'The ceramics', what: 'The basin, lights, cups and plates', art: 'clay', alt: 'Painting of a teapot, a mug and a plate', words: ['Judy Hillbig was Benj\u2019s primary school teacher, then his pottery mentor. With her guidance he threw and fired the basin, the staircase wall lights and the tea cups.', 'Rafa of Sticky Earth Ceramics made the plates, mugs and teapot.']},
    {id: 'scent', who: 'Christiana', n: 'Mimosa Botanicals', what: 'The Nook\u2019s own scent', art: 'scent', alt: 'Painting of a small bottle with white blossom and gum leaves', words: ['Christiana makes the Nook\u2019s own scent. It was first created by Amanda Stevens of Rewild Co.', 'Breathe in and look for neroli, linden blossom, lemon-scented gum, amber and sandalwood.']},
    {id: 'cellar', who: 'Simon', n: 'Grampians Wine Cellar', what: 'The wines beside the fridge', art: 'cellar', alt: 'Painting of wine bottles lying in a timber rack', map: 'cellar', words: ['The wines beside the fridge come from Simon Freeman at the Grampians Wine Cellar in Halls Gap.']},
    ...(NOOK.moreMakers || [])];
  const ALL = MAKERS.map((m, i) => Object.assign({i}, m, EXTRA[i])).concat(MORE.map(m => Object.assign({i: -1}, m)));

  // ---------- the drawings ----------
  // the paintings, by Gemini from our own sheet of drawings, cut up by map-styles/plate.cjs. A small one for the list and a bigger one for the page
  const plate = (m, small) => `<img src="shared/makers/${m.art}${small ? '-s' : ''}.webp" alt="${small ? '' : m.alt}" loading="lazy">`;

  // ---------- the pages ----------
  const still0 = () => zoomed && zoomed.item && zoomed.item.makers, name = m => m.who ? 'Meet ' + m.who : m.n, clip = () => typeof meetBenj !== 'undefined' && meetBenj.listen && meetBenj.list.find(s => s.at === 'makers');
  let item = null, now = null, home = false, down = 0;   // home: this page was reached from the first one, so Back goes there. down: how far that page was scrolled
  function paper1(title, text) { el('cTitle').textContent = title; el('cText').textContent = text; el('cText').hidden = !text; const box = el('cItem'); box.innerHTML = ''; return box; }
  function front() { const box = paper1('Meet the makers', item.w), s = clip(); if (s) { const b = put2(box, '<div class="mkBenj"><p class="fine">Benj on the people behind it</p></div>'); meetBenj.listen(b, s); }
    const row = (m, i) => `<li><button type="button" class="mkRow" data-m="${i}">${plate(m, true)}<span><b>${m.who || m.n}</b><small>${m.who ? m.n : m.has || m.what}</small></span></button></li>`;
    put2(box, `<h3>In the hamper</h3><ul class="mkList">${ALL.map((m, i) => m.i >= 0 ? row(m, i) : '').join('')}</ul><h3>More makers</h3><ul class="mkList">${ALL.map((m, i) => m.i < 0 ? row(m, i) : '').join('')}</ul>`); }
  function page(m) { const box = paper1(name(m), ''), W = m.words || [m.d], last = m.hello === true ? /^(.*[.!?”]) ([^.!?]+\.)$/.exec(W[0]) : null, words = last ? [last[1]] : W, hello = last ? last[2] : m.hello;
    put2(box, `<div class="mkArt">${plate(m)}</div>`); if (m.who) put2(box, `<p class="mkN">${m.n}${m.i >= 0 && m.what ? '<small>' + m.what + '</small>' : ''}</p>`); put2(box, `<p class="mkHas"><small>${m.i >= 0 ? 'In the hamper' : 'At the Nook'}</small>${m.has || m.what}</p>`);
    words.forEach(w => put2(box, `<p>${w}</p>`)); if (m.also) put2(box, `<p>${m.also}</p>`); if (m.tip) put2(box, `<p>${m.tip}</p>`); if (hello) put2(box, `<h3>Worth a visit</h3><p>${hello}</p>`); const go = put2(box, '<div class="mkGo"></div>');
    if (m.url) put2(go, `<a class="visit" href="${m.url}" target="_blank" rel="noopener">${m.link || 'Visit their website'}</a>`); if (m.map) put2(go, '<button type="button" class="visit" data-map="' + m.map + '">See it on the map</button>');
    put2(box, `<div class="mkEnd">${m.see ? `<button type="button" data-m="${m.see[0]}">${m.see[1]}</button>` : ''}<button type="button" data-m="all">All the makers</button></div>`); }
  function turn(m, quiet) { if (!now && m) down = card.scrollTop; now = m; extras.pick(m ? m.i : -1); card.classList.toggle('mkOne', !!m); m ? page(m) : front(); card.scrollTop = m ? 0 : down; if (quiet) return; const h = el('cTitle'); h.tabIndex = -1; h.focus({preventScroll: true}); if (typeof paperMoves !== 'undefined') paperMoves.sound(m ? 'page' : 'shut'); }
  // called by hamper.js when the card opens. A tap on one of the goods goes straight to its maker
  function fill1(q) { dress(); item = q; const h = extras.hit, n = h && Date.now() - h.at < 250 ? h.n : -1; extras.hit = null; down = 0; home = false; now = null; turn(n >= 0 ? ALL[n] : null, true); }
  function show(n) { if (n === 'all') { home = false; down = 0; return turn(null); } if (!now) home = true; turn(ALL[+n]); }
  // one step back: to the first page if they came from there, otherwise back to the Nook
  function back() { if (now && home) { home = false; turn(null); } else leaveBird(); }
  extras.goTo = show;   // another of the goods was tapped while the card is open
  el('cItem').addEventListener('click', e => { const b = still0() && e.target.closest('button'); if (!b) return; if (b.dataset.map) localMap.open(b.dataset.map); else if (b.dataset.m) show(b.dataset.m); });
  { const b = el('back'), was = b.onclick; b.onclick = e => still0() ? back() : was.call(b, e); }
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !still0() || panel || localMap.on || big.classList.contains('open')) return; e.preventDefault(); e.stopImmediatePropagation(); back(); }, true);
  // the heading, words and drawings are put away with the card, so nothing here shows on another card
  { const was = fillItem; fillItem = q => { if (!q.makers) { card.classList.remove('mkOne'); el('cText').hidden = false; } was(q); }; const spot = openSpot; openSpot = i => { if (i >= 0) { card.classList.remove('mkOne', 'makers'); el('cText').hidden = false; } spot(i); }; const bird = fillCard; fillCard = b => { card.classList.remove('mkOne', 'makers'); el('cText').hidden = false; bird(b); }; }

  let dressed = false; function dress() { if (dressed) return; dressed = true; const K = 'body.paper:not(#x) .card.item.makers', st = document.createElement('style'); st.textContent = `
${K} #cText[hidden]{display:none}${K} #cTitle:focus{outline:none!important}${K} .mkHas+p{clear:both}${K} #close{width:44px;height:44px}
${K} p{font-size:16px;line-height:1.48;margin:0 0 10px}${K} small,${K} .fine{font-size:14px;line-height:1.35;color:var(--ink2,#4a423b)}
${K} h3{font-size:21px;line-height:1.2;font-weight:400;-webkit-text-stroke:.6px currentColor;margin:18px 0 8px}
${K} .mkArt{float:right;width:46%;max-width:196px;margin:2px -4px 8px 14px}${K} .mkArt img{display:block;width:100%;height:auto}
${K} .mkN{font-size:20px;line-height:1.25;margin-bottom:12px}${K} .mkN small,${K} .mkHas small{display:block}${K} .mkHas{font-size:17px;line-height:1.3;margin-bottom:14px}
${K} .mkBenj{margin:2px 0 6px}${K} .mkBenj>.fine{margin:0}
${K} .mkList{list-style:none;margin:0;padding:0}${K} .mkList li+li{border-top:1px dashed rgba(150,105,65,.5)}
${K} .mkRow{position:static;display:grid;grid-template-columns:62px minmax(0,1fr);gap:0 16px;align-items:center;width:100%;height:auto;min-height:64px;padding:7px 0;text-align:left;font:inherit;color:inherit;line-height:1.25}${K} .mkRow img{width:62px;height:50px;object-fit:contain}${K} .mkRow b{display:block;font-size:19px;font-weight:400;-webkit-text-stroke:.4px currentColor}${K} .mkRow small{display:block;font-size:15px}
${K} .mkGo{clear:both;display:flex;flex-wrap:wrap;gap:12px;padding-top:12px}${K} .mkGo:empty{display:none}${K} .mkGo .visit{display:inline-flex;align-items:center;position:relative;width:auto;height:46px;box-sizing:border-box;margin:0;padding:0 20px;font-size:18px!important;text-decoration:none}
${K} .mkEnd{clear:both;display:flex;flex-wrap:wrap;gap:0 26px;margin-top:10px}${K} .mkEnd button{position:static;width:auto;height:auto;min-height:44px;padding:0;font:inherit;font-size:17px;color:inherit;text-decoration:underline;text-decoration-thickness:1.2px;text-underline-offset:5px}
${K} :is(button,a):focus-visible{outline:1.6px solid #1c1a18;outline-offset:2px}
@media (max-width:619px) and (min-height:521px){${K}{max-height:min(58vh,500px);max-height:min(calc(var(--vh)*58),500px)}}`; document.head.append(st); }
  return {fill: fill1, back, show, ALL, plate, get on() { return !!still0(); }, get at() { return now; }}; })();

// ===== one hand for every word =====
// All the writing is in Waiting for the Sunrise by Kimberly Geswein , with the number 1 redrawn (SIL Open Font License, see shared/fonts).
// The font is small for its size, so it is scaled up here once. Its numbers and capital K are smaller again, so they get a little more, to keep an address or Call 000 easy to read.
{ const P = 'body.paper', src = `src:url("shared/fonts/NookHand.ttf") format("truetype");font-weight:100 900;font-display:block`;
  const css = `
@font-face{font-family:"Nook Hand";${src};size-adjust:126%;ascent-override:88%;descent-override:34%;line-gap-override:0%}
@font-face{font-family:"Nook Hand";${src};size-adjust:158%;ascent-override:70%;descent-override:27%;line-gap-override:0%;unicode-range:U+30-39}
@font-face{font-family:"Nook Hand";${src};size-adjust:156%;ascent-override:70%;descent-override:27%;line-gap-override:0%;unicode-range:U+4B}
@font-face{font-family:"Nook Hand";${src};size-adjust:176%;ascent-override:63%;descent-override:24%;line-gap-override:0%;unicode-range:U+2E}
${P}{--pen:"Nook Hand","Bradley Hand",cursive;--tilt:var(--pen);font-family:var(--pen);font-synthesis:none;-webkit-text-stroke:.22px currentColor;color:#1c1a18}
${P} :is(button,input,select,h2,h3,b,i,small,p,span,a,div,li,label){letter-spacing:0;font-style:normal}
${P} :is(b,strong,h2,h3,button,.exit,.call){-webkit-text-stroke-width:.4px}
${P} :is(.sheet,.card,.tour,.gd) :is(small,.by,.fine,.recorded,.scale,.sci,.nums span){color:var(--ink2,#4a423b)}
${P} :is(.sheet,.card,.gd,.tour) :is(p,li){line-height:1.48}${P} .sheet h3{text-transform:none;font-size:16px;color:var(--ink)}
${P} .sheetTop h2,${P} .card h2,${P} .card.item h2{font-size:24px;text-transform:none}${P} .gd h2{font-size:27px}${P} .tourSay h2{font-size:25px}
/* a drawing sits beside the words, close under the heading, with its names on as few lines as they need */
.native b{font-size:14.5px;line-height:1.2;font-weight:400}.native i{font-size:12.5px;line-height:1.3}.native svg{margin-bottom:6px}
${P} .card:not(.bird):not(.item) #cNat.in{width:138px;margin:4px -4px 0 14px}${P} #cNat svg{width:138px;height:auto;max-height:122px}
${P} .card:not(.bird):not(.item) #cText{font-size:15px}
${P} #card.cups #cupB,${P} #card.runs #runB,${P} .card #wakeB,${P} .card #fireB,${P} .card #binoB{clear:none!important;margin:14px 0 4px}
${P} .card .shot{margin-top:14px;max-height:32vh;max-height:calc(var(--vh)*32)}${P} .card:not(.bird):not(.item) .shot{clear:both}${P} .card .by{margin-top:4px}
/* the welcome */
${P} .gd.hello #gdNat{right:16px;top:20px;width:126px}${P} #gdNat svg{width:126px;height:auto}${P} .gd.hello h2,${P} .gd.hello p{padding-right:128px}
/* the safety steps: bigger, with more room between the lines */
${P} .sos p,${P} #sheetIn ol li{font-size:17px;line-height:1.55}${P} .sos b,${P} .sos a.call,${P} #sheetIn ol a{-webkit-text-stroke-width:.6px}${P} .sos a.call{font-size:23px;height:54px;padding:0 28px}${P} #sheetIn ol li{margin-bottom:6px}
${P} .thing b{font-size:16px}${P} .thing small{font-size:14.5px;line-height:1.42}
${P} .birdList b{font-size:13.5px}${P} .birdList small{font-size:12px}
@media (max-width:619px) and (min-height:521px){
${P} .tour{grid-template-columns:minmax(0,1fr) 134px;gap:0 12px;padding-top:12px}${P} .tour.nopic{grid-template-columns:minmax(0,1fr) 134px}${P} .tour.moving{grid-template-columns:minmax(0,1fr)}
${P} .tour #tNat{margin-top:-16px}${P} #tNat svg{width:134px;height:auto;max-height:106px}${P} .tour .tourPic{width:134px;height:88px;margin-top:10px}${P} .tour.brief:not(.moving) .tourSay{grid-row:1}${P} .tour.brief:not(.moving) .tourPic{grid-column:1;width:auto;height:clamp(100px,14vh,116px);height:clamp(100px,calc(var(--vh)*14),116px);margin:12px 0 0 -2px;transform:rotate(-1deg)}${P} .tour.brief:not(.moving) #tNat{grid-row:1/3;align-self:center;margin-top:0}${P} .tour.brief:not(.moving) #tNat svg{max-height:136px}${P} .tour .tourSay p{font-size:15px}${P} .tour.full .tourPic{display:none!important}}
${P} .tour.full #tourBy{display:none}${P} .tour.full .tourSay{overflow-y:auto;overscroll-behavior:contain;align-self:start}
@media (min-width:620px) and (min-height:521px){${P} .tour{grid-template-columns:168px minmax(0,1fr) 150px}${P} .tour.nopic{grid-template-columns:minmax(0,1fr) 150px}${P} .tour.moving{grid-template-columns:minmax(0,1fr)}${P} #tNat svg{width:150px;height:auto;max-height:132px}${P} .tour .tourSay p{font-size:15px}}
/* on the dark page the drawing is a loose sheet, pasted in */
${P}.night #tNat svg{box-sizing:border-box;padding:6px;background:#F8EFDB;border:4px solid #fffdf6;box-shadow:0 2px 7px rgba(0,0,0,.4);transform:rotate(1.4deg)}
@media (max-height:520px){${P} .birdList b{font-size:12.5px}${P} .birdList small{font-size:10.5px}${P} .birdList img{width:34px;height:34px}}
@media (min-width:760px){${P} .birdList small{font-size:10.8px}}
@media (max-width:389px){${P} .card:not(.bird):not(.item) #cNat.in,${P} #cNat svg{width:118px}${P} .tour{grid-template-columns:minmax(0,1fr) 116px}${P} #tNat svg,${P} .tour .tourPic{width:116px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st); 
  // A tour stop with only a few words would leave the lower left empty, so there its photo sits under the words and the drawing stands beside them both
  // With bigger writing a card can grow right up the screen. Then the photo steps out, and if that isn't enough the words slide, so the cross always stays clear under the top buttons
  { const say = tourEl.querySelector('.tourSay'), fit = () => { const low = innerHeight < 521, TOP = low ? 60 : 132; tourEl.classList.remove('brief', 'full'); say.style.maxHeight = ''; const pic = el('tourPic'), w = el('tourBy').textContent ? el('tourBy') : el('tourW'); if (!tourRun || tourRun.moving || innerWidth > 619 && !low) return;
      if (pic.offsetHeight && !low && !tourEl.classList.contains('short')) tourEl.classList.toggle('brief', pic.offsetTop + pic.offsetHeight - (w.offsetTop + w.offsetHeight) > 42);
      if (tourEl.offsetHeight <= innerHeight - TOP) return; tourEl.classList.remove('brief'); tourEl.classList.add('full'); const over = tourEl.offsetHeight - (innerHeight - TOP); if (over > 0) say.style.maxHeight = say.offsetHeight - over + 'px'; say.scrollTop = 0; };
    const was = tourMoving; tourMoving = on => { was(on); fit(); }; addEventListener('resize', fit); }
  if (document.fonts) document.fonts.load('16px "Nook Hand"', 'aK0'); }

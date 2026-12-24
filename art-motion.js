(()=>{
/* Art motion: calm animation layer (STYLE-GUIDE.md §5).
   Loads after art.js / art-world.js / art-scenes-*.js. Injects <style id="ar-motion">
   after art.js's <style id="ar-css"> and restyles every ar-* animation class:
   ease-in-out 2–5 s loops, small amplitudes, no constant bouncing / flashing / spinning,
   parked wheels never spin, staggered starts. Everything is off under
   prefers-reduced-motion: reduce.
   Own keyframe names (ar-m-*) + ":root" selectors, so it still wins if art.js re-injects. */
if(typeof document==='undefined')return;
const K=':root ';
const io='ease-in-out';
const CSS=`
/* ---- keyframes ---- */
@keyframes ar-m-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.016)}}
@keyframes ar-m-blink{0%,93%,99%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes ar-m-talk{0%,100%{transform:scaleY(.45)}8%{transform:scaleY(1)}16%{transform:scaleY(.5)}25%{transform:scaleY(.95)}34%{transform:scaleY(.45)}44%{transform:scaleY(.9)}54%{transform:scaleY(.45)}}
@keyframes ar-m-lift{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
@keyframes ar-m-step{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-1.6px) rotate(.8deg)}50%{transform:translateY(0) rotate(0)}75%{transform:translateY(-1.6px) rotate(-.8deg)}}
@keyframes ar-m-arrive{0%{transform:translateX(-260px)}100%{transform:translateX(0)}}
@keyframes ar-m-leave{0%{transform:translateX(0);opacity:1}88%{opacity:1}100%{transform:translateX(-280px);opacity:0}}
@keyframes ar-m-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes ar-m-wave{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(12deg)}}
@keyframes ar-m-salam{0%,15%{transform:rotate(30deg)}45%,80%{transform:rotate(0)}100%{transform:rotate(30deg)}}
@keyframes ar-m-gest{0%,100%{transform:rotate(0)}50%{transform:rotate(-8deg)}}
@keyframes ar-m-nod{0%,45%,100%{transform:translateY(0)}12%,32%{transform:translateY(2px)}22%{transform:translateY(0)}}
@keyframes ar-m-shake{0%,45%,100%{transform:translateX(0)}10%,30%{transform:translateX(-2px)}20%,40%{transform:translateX(2px)}}
@keyframes ar-m-buzz{0%,24%,100%{transform:rotate(0)}6%,18%{transform:rotate(-4deg)}12%{transform:rotate(4deg)}}
@keyframes ar-m-wiggle{0%,40%,100%{transform:rotate(0)}10%,30%{transform:rotate(-4deg)}20%{transform:rotate(4deg)}}
@keyframes ar-m-steam{0%{transform:translate(0,4px);opacity:0}30%{opacity:.7}60%{transform:translate(1.5px,-6px)}100%{transform:translate(0,-14px);opacity:0}}
@keyframes ar-m-rise{0%,8%{transform:translateY(50px)}60%,100%{transform:translateY(0)}}
@keyframes ar-m-set{0%,10%{transform:translateY(0)}70%,100%{transform:translateY(56px)}}
@keyframes ar-m-skyM{0%,10%{fill:#F2C3A0}60%,100%{fill:#BFD8D6}}
@keyframes ar-m-skyE{0%,10%{fill:#E8A33D}70%,100%{fill:#4A4660}}
@keyframes ar-m-lighton{0%,40%{fill:#6B432A}65%,100%{fill:#E8A33D}}
@keyframes ar-m-lite{0%,30%{fill:#FFFBF5}70%,100%{fill:#E8A33D}}
@keyframes ar-m-spin{to{transform:rotate(360deg)}}
@keyframes ar-m-spinstop{0%{transform:rotate(0)}60%,100%{transform:rotate(420deg)}}
@keyframes ar-m-rays{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes ar-m-twinkle{0%,100%{opacity:1}50%{opacity:.6}}
@keyframes ar-m-glow{0%,100%{opacity:.95}50%{opacity:.7}}
@keyframes ar-m-pop{0%,8%{transform:scale(.85);opacity:0}25%,80%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:0}}
@keyframes ar-m-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
@keyframes ar-m-drop{0%{transform:translateY(-40px);opacity:0}20%{opacity:1}60%,90%{transform:translateY(0);opacity:1}100%{transform:translateY(0);opacity:0}}
@keyframes ar-m-fall{0%{transform:translateY(-18px);opacity:0}20%{opacity:.9}100%{transform:translateY(40px);opacity:0}}
@keyframes ar-m-flick{0%,100%{transform:scale(1,1)}50%{transform:scale(.96,1.05)}}
@keyframes ar-m-flame{0%,100%{transform:scale(1,1);opacity:1}50%{transform:scale(.95,1.06);opacity:.9}}
@keyframes ar-m-across{0%{transform:translateX(-150px)}100%{transform:translateX(150px)}}
@keyframes ar-m-walkoff{0%,15%{transform:translateX(0);opacity:1}80%{opacity:1}100%{transform:translateX(70px);opacity:0}}
@keyframes ar-m-walkin{0%{transform:translateX(70px);opacity:0}12%{opacity:1}65%,100%{transform:translateX(0);opacity:1}}
@keyframes ar-m-stopin{0%{transform:translateX(-130px);opacity:0}10%{opacity:1}60%,100%{transform:translateX(0);opacity:1}}
@keyframes ar-m-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes ar-m-zz{0%{transform:translate(0,0) scale(.7);opacity:0}30%{opacity:.9}100%{transform:translate(10px,-24px) scale(1.1);opacity:0}}
@keyframes ar-m-fillup{0%,15%{transform:scaleY(.05)}75%,100%{transform:scaleY(1)}}
@keyframes ar-m-grow{0%,15%{transform:scaleY(0)}70%,100%{transform:scaleY(1)}}
@keyframes ar-m-swing{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes ar-m-nl{0%,100%{transform:translateX(0)}50%{transform:translateX(-3px)}}
@keyframes ar-m-nr{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}
@keyframes ar-m-nu{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes ar-m-flipR{0%,25%{transform:scaleX(1)}70%,100%{transform:scaleX(0)}}
@keyframes ar-m-door{0%,15%{transform:scaleX(1)}45%,70%{transform:scaleX(.2)}95%,100%{transform:scaleX(1)}}
@keyframes ar-m-shutter{0%,15%{transform:scaleY(1)}65%,100%{transform:scaleY(.12)}}
@keyframes ar-m-dash{0%,10%{stroke-dashoffset:120}75%,100%{stroke-dashoffset:0}}
@keyframes ar-m-hour{0%,40%{transform:rotate(0)}60%,100%{transform:rotate(180deg)}}
@keyframes ar-m-give{0%,15%{transform:translateX(0)}65%,100%{transform:translateX(52px)}}
@keyframes ar-m-take{0%,15%{transform:translateX(0)}65%,100%{transform:translateX(-52px)}}
@keyframes ar-m-look{0%,20%,100%{transform:translateX(-3px)}50%,70%{transform:translateX(3px)}}
@keyframes ar-m-sitdown{0%,15%{transform:translateY(-12px)}65%,100%{transform:translateY(0)}}
@keyframes ar-m-sweep{0%,100%{transform:translate(-12px,3px)}50%{transform:translate(12px,-4px)}}
@keyframes ar-m-burst{0%,15%{transform:scale(.6);opacity:0}40%{transform:scale(.95);opacity:1}75%,100%{transform:scale(1);opacity:0}}
@keyframes ar-m-cross{0%,30%{opacity:0}45%,100%{opacity:1}}
@keyframes ar-m-later{0%,45%{opacity:0}60%,100%{opacity:1}}
@keyframes ar-m-a1{0%,42%{opacity:1}50%,92%{opacity:0}100%{opacity:1}}
@keyframes ar-m-a2{0%,42%{opacity:0}50%,92%{opacity:1}100%{opacity:0}}
@keyframes ar-m-h5l{0%,100%{transform:rotate(20deg)}45%,60%{transform:rotate(0)}}
@keyframes ar-m-h5r{0%,100%{transform:rotate(-20deg)}45%,60%{transform:rotate(0)}}
@keyframes ar-m-bow{0%,20%,100%{transform:rotate(0)}50%,70%{transform:rotate(8deg)}}
@keyframes ar-m-jump{0%,50%,100%{transform:translateY(0)}25%{transform:translateY(-6px)}}
@keyframes ar-m-ball{0%,100%{transform:translateY(0)}50%{transform:translateY(-24px)}}

/* ---- people ---- */
${K}.ar-breathe{animation:ar-m-breathe 3.6s ${io} infinite;transform-box:fill-box;transform-origin:50% 100%}
${K}.ar-blink,${K}.ar-eye{animation:ar-m-blink 4.2s linear infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-talk{animation:ar-m-talk 2.8s ${io} infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-bounce{animation:ar-m-lift 2.8s ${io} infinite}
${K}.ar-bob{animation:ar-m-lift 3s ${io} infinite}
${K}.ar-wave{animation:ar-m-wave 2.2s ${io} infinite}
${K}.ar-salam{animation:ar-m-salam 3.6s ${io} infinite}
${K}.ar-gest{animation:ar-m-gest 2.8s ${io} infinite}
${K}.ar-nod{animation:ar-m-nod 2.8s ${io} infinite}
${K}.ar-shake{animation:ar-m-shake 3s ${io} infinite}
${K}.ar-h5l{animation:ar-m-h5l 2.8s ${io} infinite}${K}.ar-h5r{animation:ar-m-h5r 2.8s ${io} infinite}
${K}.ar-bow{animation:ar-m-bow 3.6s ${io} infinite}
${K}.ar-jump{animation:ar-m-jump 2.4s ${io} infinite}
${K}.ar-look{animation:ar-m-look 4s ${io} infinite}
${K}.ar-sitdown{animation:ar-m-sitdown 4s ${io} infinite alternate}
${K}.ar-sweep{animation:ar-m-sweep 3.6s ${io} infinite}
/* customer walks in / out of the stall: steady walk that eases to a stop, small step bob */
${K}.ar-arrive{animation:ar-m-arrive 3.3s cubic-bezier(.3,.45,.45,1) both}
${K}.ar-leave{animation:ar-m-leave 3.3s cubic-bezier(.45,0,.7,.6) both}
${K}.ar-walking .ar-legs{animation:none}
${K}.ar-walking .ar-bob,${K}.ar-walking .ar-bounce,${K}.ar-walking .ar-breathe,${K}.ar-walking.ar-bob{animation:ar-m-step 1.1s ${io} 3;transform-box:fill-box;transform-origin:50% 100%}
${K}.ar-walkoff{animation:ar-m-walkoff 5s ${io} infinite}
${K}.ar-walkin{animation:ar-m-walkin 5s ${io} infinite}
${K}.ar-walkin .ar-bob,${K}.ar-walkoff .ar-bob{animation:ar-m-step 1.1s ${io} infinite;transform-box:fill-box;transform-origin:50% 100%}

/* ---- props, light, weather ---- */
${K}.ar-sway{animation:ar-m-sway 4s ${io} infinite;transform-box:fill-box;transform-origin:50% 0}
${K}.ar-steam{animation:ar-m-steam 3.6s ${io} infinite}
${K}.ar-twinkle{animation:ar-m-twinkle 3.6s ${io} infinite}
${K}.ar-glow{animation:ar-m-glow 4s ${io} infinite}
${K}.ar-fl{animation:ar-m-flame 1.8s ${io} infinite;transform-box:fill-box;transform-origin:50% 100%}
${K}.ar-flick{animation:ar-m-flick 2s ${io} infinite;transform-box:fill-box;transform-origin:50% 100%}
${K}.ar-float{animation:ar-m-float 3.2s ${io} infinite}
${K}.ar-swing{animation:ar-m-swing 3.2s ${io} infinite}
${K}.ar-wiggle{animation:ar-m-wiggle 3s ${io} infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-buzz{animation:ar-m-buzz 3s ${io} infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-zz{animation:ar-m-zz 3.6s ${io} infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-pop{animation:ar-m-pop 4s ${io} infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-pulse{animation:ar-m-pulse 2.6s ${io} infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-burst{animation:ar-m-burst 3.6s ${io} infinite;transform-box:fill-box;transform-origin:center}
${K}.ar-drop{animation:ar-m-drop 3.6s ${io} infinite}
${K}.ar-fall{animation:ar-m-fall 2.6s linear infinite}
${K}.ar-nl{animation:ar-m-nl 2.4s ${io} infinite}${K}.ar-nr{animation:ar-m-nr 2.4s ${io} infinite}${K}.ar-nu{animation:ar-m-nu 2.4s ${io} infinite}
${K}.ar-ball{animation:ar-m-ball 2.2s cubic-bezier(.45,0,.55,1) infinite}
/* slow story loops: play forward then ease back (alternate) instead of snapping */
${K}.ar-rise{animation:ar-m-rise 36s ${io} infinite alternate}
${K}.ar-set{animation:ar-m-set 36s ${io} infinite alternate}
${K}.ar-skyM{animation:ar-m-skyM 36s ${io} infinite alternate}
${K}.ar-skyE{animation:ar-m-skyE 36s ${io} infinite alternate}
${K}.ar-lighton{animation:ar-m-lighton 36s ${io} infinite alternate}
${K}.ar-lite{animation:ar-m-lite 4s ${io} infinite alternate}
${K}.ar-fillup{animation:ar-m-fillup 4s ${io} infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
${K}.ar-grow{animation:ar-m-grow 4s ${io} infinite alternate;transform-box:fill-box;transform-origin:50% 0}
${K}.ar-flipR{animation:ar-m-flipR 4s ${io} infinite alternate;transform-box:fill-box;transform-origin:100% 50%}
${K}.ar-door{animation:ar-m-door 5s ${io} infinite;transform-box:fill-box;transform-origin:0 50%}
${K}.ar-shutter{animation:ar-m-shutter 4.5s ${io} infinite alternate;transform-box:fill-box;transform-origin:50% 0}
${K}.ar-dash{stroke-dasharray:120;animation:ar-m-dash 4s ${io} infinite alternate}
${K}.ar-hour{animation:ar-m-hour 4s ${io} infinite alternate;transform-box:fill-box;transform-origin:center}
${K}.ar-give{animation:ar-m-give 3.6s ${io} infinite alternate}
${K}.ar-take{animation:ar-m-take 3.6s ${io} infinite alternate}
${K}.ar-cross{animation:ar-m-cross 4s ${io} infinite}
${K}.ar-later{animation:ar-m-later 4s ${io} infinite}
${K}.ar-a1{animation:ar-m-a1 5s ${io} infinite}${K}.ar-a2{animation:ar-m-a2 5s ${io} infinite}

/* ---- vehicles: wheels only turn while the vehicle moves ---- */
${K}.ar-spin{animation:none;transform-box:fill-box;transform-origin:center}
${K}.ar-across{animation:ar-m-across 8s linear infinite}
${K}.ar-across .ar-spin,${K}.ar-moving .ar-spin{animation:ar-m-spin 1.6s linear infinite}
${K}.ar-stopin{animation:ar-m-stopin 5s cubic-bezier(.25,.6,.35,1) infinite}
${K}.ar-stopin .ar-spin{animation:ar-m-spinstop 5s cubic-bezier(.25,.6,.35,1) infinite}
${K}.ar-parked .ar-spin,${K}.ar-stall .ar-spin{animation:none!important}
${K}.ar-spin-o{animation:ar-m-rays 6s ${io} infinite;transform-box:fill-box;transform-origin:center}

/* ---- default stagger for elements without their own delay (JS adds finer per-element stagger) ---- */
${K}.ar-breathe:nth-child(3n+2),${K}.ar-twinkle:nth-child(3n+2),${K}.ar-sway:nth-child(3n+2),${K}.ar-float:nth-child(3n+2){animation-delay:-1.3s}
${K}.ar-breathe:nth-child(3n),${K}.ar-twinkle:nth-child(3n),${K}.ar-sway:nth-child(3n),${K}.ar-float:nth-child(3n){animation-delay:-2.4s}

/* ---- reduced motion: every loop off ---- */
@media (prefers-reduced-motion:reduce){
  .ar-svg,.ar-svg *,[class^="ar-"],[class*=" ar-"]{animation:none!important;transition:none!important}
}
`;

function el(){return document.getElementById('ar-motion');}
function place(){
  const head=document.head||document.documentElement;
  let s=el();
  if(!s){s=document.createElement('style');s.id='ar-motion';s.textContent=CSS;head.appendChild(s);return;}
  const base=document.getElementById('ar-css');
  // keep ours after art.js's sheet (it may be injected lazily or re-injected)
  if(base&&(base.compareDocumentPosition(s)&Node.DOCUMENT_POSITION_PRECEDING))head.appendChild(s);
}
place();

/* Per-element stagger: give blinking eyes, breathing bodies, twinkles etc. a varied
   negative delay (and a 3.6–4.8 s blink period) so a crowd never moves in sync.
   Only touches elements that have no inline style already (art code delays win). */
const STAG=/\bar-(eye|blink|breathe|twinkle|sway|float|glow)\b/;
let n=0;
function stagger(svg){
  if(typeof svg!=='string'||svg.indexOf('ar-')<0)return svg;
  return svg.replace(/<(g|path|ellipse|circle|rect)\b([^>]*?)\sclass="([^"]*)"([^>]*?)(\/?)>/g,(m,tag,a,cls,b,sl)=>{
    const k=STAG.exec(cls);
    if(!k||/\sstyle=/.test(a+b))return m;
    n++;
    const f=(n*0.6180339887)%1;// golden-ratio spread
    let st=`animation-delay:-${(f*3.6).toFixed(2)}s`;
    if(k[1]==='eye'||k[1]==='blink')st=`animation-delay:-${(f*4).toFixed(2)}s;animation-duration:${(3.6+((n*0.381966)%1)*1.2).toFixed(2)}s`;
    return `<${tag}${a} class="${cls}"${b} style="${st}"${sl}>`;
  });
}
function wrapArt(){
  const A=window.Art;if(!A||A._motion)return;
  A._motion=1;
  ['stall','character','avatar','scene','sceneFor','lessonCard','lessonThumb'].forEach(fn=>{
    const f=A[fn];if(typeof f!=='function')return;
    A[fn]=function(){place();return stagger(f.apply(this,arguments));};
  });
  A.motion={css:CSS,stagger,place};
}
wrapArt();
})();

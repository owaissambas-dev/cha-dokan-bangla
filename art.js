(()=>{
/* Art: cartoon tea-stall world. Every function returns SVG markup strings. */
/* Style v2 "Dhaka golden hour" (STYLE-GUIDE.md): one ink, one uniform 2px outline at the drawn size,
   flat fills with a deep partner for the shadow side. */
const PAL={ink:'#2B2421',inkSoft:'#5E524A',paper:'#F6EFE3',paperDeep:'#E3D6C1',paperLight:'#FFFBF5',green:'#2F6F5E',greenDeep:'#22564A',greenLight:'#CFE3DA',marigold:'#E8A33D',marigoldDeep:'#C17F1F',marigoldLight:'#F8E2B6',rose:'#C9506A',roseDeep:'#A23A52',roseLight:'#F3D3DA',brick:'#B5603F',brickDeep:'#8E4630',brickLight:'#EBC9B8',leaf:'#6F8F4E',leafDeep:'#50703A',leafLight:'#D9E3C6',sky:'#A9C9CC',skyDeep:'#6E9EA3',skyLight:'#E1EEEE',denim:'#4E6A86',denimDeep:'#3A5068',denimLight:'#D3DCE6',cream:'#EFE4CF',creamDeep:'#D6C6A8',white:'#F8F4EC',whiteDeep:'#DCD3C4',steel:'#9AA3A3',steelDeep:'#737C7D',wood:'#8A5A3A',woodDeep:'#6B432A',
  skin:[['#D9A47C','#BE8660'],['#C08559','#A06A43'],['#9C6440','#7E4D30'],['#75472D','#5C3621']],hair:'#2B2421',grey:'#9A938C',greyDeep:'#7C756E',beard:'#EDE7DD',
  night:'#2E3247',nightLight:'#4A4660',shadow:'rgba(43,36,33,.12)',
  sky_:{dawn:['#F2C3A0','#F8E2C8'],morning:['#BFD8D6','#EEF0E4'],noon:['#A9C9CC','#E1EEEE'],afternoon:['#E9C58F','#F5E3C2'],evening:['#C9826A','#E8A33D'],night:['#2E3247','#4A4660']}};
// base -> deep (shadow) and base -> light (tint) partners
const DEEP={},LIGHT={};
['paper','green','marigold','rose','brick','leaf','sky','denim','cream','white','steel','wood','grey'].forEach(k=>{DEEP[PAL[k]]=PAL[k+'Deep'];if(PAL[k+'Light'])LIGHT[PAL[k]]=PAL[k+'Light'];});
PAL.skin.forEach(([b,dd])=>{DEEP[b]=dd;});
Object.assign(DEEP,{[PAL.paperLight]:PAL.paperDeep,[PAL.marigoldLight]:'#E9C98F',[PAL.roseLight]:'#E3B3BE',[PAL.leafLight]:'#BFCDA6',[PAL.skyLight]:'#C3DADB',[PAL.greenLight]:'#AECBBF',[PAL.denimLight]:'#B5C3D2',[PAL.brickLight]:'#D9AC96',[PAL.beard]:PAL.whiteDeep,[PAL.ink]:'#1E1917',[PAL.inkSoft]:PAL.ink,[PAL.night]:'#23263A',[PAL.nightLight]:PAL.night,[PAL.creamDeep]:'#BFAD8C',[PAL.whiteDeep]:'#C5BBAA'});
const deep=c=>DEEP[c]||DEEP[String(c).toUpperCase()]||dkCalc(c,.18);
const light=c=>LIGHT[c]||LIGHT[String(c).toUpperCase()]||dkCalc(c,-.35);
const O=PAL.ink, OS=PAL.inkSoft;
let N=0;const uid=p=>'ar'+p+(++N);
const F="'Baloo Da 2','Hind Siliguri','Noto Sans Bengali',sans-serif";
// KS is the scale of the group currently being drawn (see at()); stroke widths are divided by it so
// every outline shows at the same weight whatever size a figure or prop is drawn at.
let KS=1;
const sw=w=>+(w/KS).toFixed(2);
const S=(w=2)=>`stroke="${O}" stroke-width="${sw(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const R=(x,y,w,h,f,rx=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S()} ${e}/>`;
const Rn=(x,y,w,h,f,rx=0,e='')=>{if(typeof rx==='string'){e=rx;rx=0;}return `<rect x="${x}" y="${y}" width="${w}" height="${h}"${/rx=/.test(e)?'':` rx="${rx}"`} fill="${f}" ${e}/>`;};
const C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S()} ${e}/>`;
const Cn=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const E=(x,y,rx,ry,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S()} ${e}/>`;
const En=(x,y,rx,ry,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
const P=(d,f='none',e='')=>`<path d="${d}" fill="${f}" ${S()} ${e}/>`;
const Pw=(d,f,w,e='')=>`<path d="${d}" fill="${f}" ${S(w)} ${e}/>`;
const Pn=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const L=(x1,y1,x2,y2,w=2,c=O,e='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${sw(w)}" stroke-linecap="round" ${e}/>`;
const G=(inner,cls='',tr='',sty='')=>{cls=(cls||'').trim();if(cls&&tr)return `<g transform="${tr}"><g class="${cls}"${sty?` style="${sty}"`:''}>${inner}</g></g>`;return `<g${cls?` class="${cls}"`:''}${tr?` transform="${tr}"`:''}${sty?` style="${sty}"`:''}>${inner}</g>`;};
// draw fn() inside translate(x,y) scale(s) with line weights compensated for s
const at=(x,y,s,fn,cls='',sty='',extra='')=>{const p=KS;KS=p*Math.abs(s||1);let r;try{r=fn();}finally{KS=p;}return G(r,cls,`translate(${x},${y}) scale(${s})${extra}`,sty);};
const T=(x,y,s,size=14,f=O,e='')=>`<text x="${x}" y="${y}" font-size="${size}" font-family="${F}" font-weight="700" text-anchor="middle" fill="${f}" ${e}>${s}</text>`;
const d=s=>`animation-delay:${s}s`;
const org=(x,y)=>`transform-origin:${x}px ${y}px`;

/* ---------- CSS ---------- */
const CSS=`
.ar-svg{display:block;width:100%;height:auto}
.ar-parked .ar-spin{animation:none!important}
@keyframes ar-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.ar-sway{animation:ar-sway 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
.ar-c{transform-box:fill-box;transform-origin:center}
.ar-bt{transform-box:fill-box;transform-origin:50% 100%}
.ar-tp{transform-box:fill-box;transform-origin:50% 0}
.ar-lf{transform-box:fill-box;transform-origin:0 50%}
@keyframes ar-talk{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
.ar-talk{animation:ar-talk .38s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
.ar-blink{animation:ar-blink 4s infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.ar-bounce{animation:ar-bounce .7s ease-in-out infinite}
@keyframes ar-breathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.015)}}
.ar-breathe{animation:ar-breathe 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes ar-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.ar-bob{animation:ar-bob .45s ease-in-out infinite}
@keyframes ar-wave{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(16deg)}}
.ar-wave{animation:ar-wave .8s ease-in-out infinite}
@keyframes ar-salam{0%,12%{transform:rotate(38deg)}40%,85%{transform:rotate(0)}100%{transform:rotate(38deg)}}
.ar-salam{animation:ar-salam 2.6s ease-in-out infinite}
@keyframes ar-gest{0%,100%{transform:rotate(0)}50%{transform:rotate(-12deg)}}
.ar-gest{animation:ar-gest 1.1s ease-in-out infinite}
@keyframes ar-nod{0%,100%{transform:rotate(0)}25%{transform:translateY(3px) rotate(0)}50%{transform:translateY(0)}75%{transform:translateY(3px)}}
.ar-nod{animation:ar-nod 1.2s ease-in-out infinite}
@keyframes ar-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.ar-shake{animation:ar-shake .6s ease-in-out infinite}
@keyframes ar-buzz{0%,100%{transform:rotate(0)}20%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-6deg)}80%{transform:rotate(6deg)}}
.ar-buzz{animation:ar-buzz .5s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-steam{0%{transform:translateY(6px);opacity:0}30%{opacity:.85}100%{transform:translateY(-16px);opacity:0}}
.ar-steam{animation:ar-steam 2.4s ease-out infinite}
@keyframes ar-rise{0%{transform:translateY(58px)}65%,100%{transform:translateY(0)}}
.ar-rise{animation:ar-rise 6s ease-out infinite}
@keyframes ar-set{0%,10%{transform:translateY(0)}75%,100%{transform:translateY(60px)}}
.ar-set{animation:ar-set 6s ease-in infinite}
@keyframes ar-skyM{0%{fill:#EBC9B8}35%{fill:#F8E2B6}65%,100%{fill:#E1EEEE}}
.ar-skyM{animation:ar-skyM 6s ease-out infinite}
@keyframes ar-skyE{0%,10%{fill:#E8A33D}75%,100%{fill:#4A4660}}
.ar-skyE{animation:ar-skyE 6s ease-in infinite}
@keyframes ar-lighton{0%,45%{fill:#5E524A}60%,100%{fill:#F8E2B6}}
.ar-lighton{animation:ar-lighton 6s infinite}
@keyframes ar-spin{to{transform:rotate(360deg)}}
.ar-spin{animation:ar-spin 1s linear infinite;transform-box:fill-box;transform-origin:center}
.ar-spin-o{animation:ar-spin 6s linear infinite}
@keyframes ar-twinkle{0%,100%{opacity:1}50%{opacity:.2}}
.ar-twinkle{animation:ar-twinkle 1.8s ease-in-out infinite}
@keyframes ar-pop{0%,10%{transform:scale(0);opacity:0}25%{transform:scale(1.2);opacity:1}35%,85%{transform:scale(1);opacity:1}100%{transform:scale(1);opacity:0}}
.ar-pop{animation:ar-pop 3s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-pin{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
.ar-pulse{animation:ar-pin 1.1s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-drop{0%{transform:translateY(-50px);opacity:0}15%{opacity:1}60%,100%{transform:translateY(0);opacity:1}}
.ar-drop{animation:ar-drop 2.6s cubic-bezier(.5,0,.8,1) infinite}
@keyframes ar-fall{0%{transform:translateY(-20px);opacity:0}20%{opacity:1}100%{transform:translateY(45px);opacity:0}}
.ar-fall{animation:ar-fall 1.1s linear infinite}
@keyframes ar-flick{0%,100%{transform:scale(1,1)}33%{transform:scale(.88,1.12)}66%{transform:scale(1.1,.9)}}
.ar-flick{animation:ar-flick .5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes ar-glow{0%,100%{opacity:1}40%{opacity:.75}60%{opacity:.95}}
.ar-glow{animation:ar-glow 2.2s ease-in-out infinite}
@keyframes ar-across{0%{transform:translateX(-150px)}100%{transform:translateX(150px)}}
.ar-across{animation:ar-across 6s linear infinite}
@keyframes ar-walkoff{0%,15%{transform:translateX(0);opacity:1}85%{transform:translateX(70px);opacity:1}100%{transform:translateX(80px);opacity:0}}
.ar-walkoff{animation:ar-walkoff 4s ease-in infinite}
@keyframes ar-walkin{0%{transform:translateX(70px)}60%,100%{transform:translateX(0)}}
.ar-walkin{animation:ar-walkin 4s ease-out infinite}
@keyframes ar-stopin{0%{transform:translateX(-130px)}55%,100%{transform:translateX(0)}}
.ar-stopin{animation:ar-stopin 4s cubic-bezier(.2,.7,.3,1) infinite}
@keyframes ar-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.ar-float{animation:ar-float 2s ease-in-out infinite}
@keyframes ar-zz{0%{transform:translate(0,0) scale(.6);opacity:0}25%{opacity:1}100%{transform:translate(14px,-30px) scale(1.2);opacity:0}}
.ar-zz{animation:ar-zz 2.7s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-fillup{0%,10%{transform:scaleY(.05)}70%,100%{transform:scaleY(1)}}
.ar-fillup{animation:ar-fillup 3.5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes ar-grow{0%,10%{transform:scaleY(0)}60%,100%{transform:scaleY(1)}}
.ar-grow{animation:ar-grow 3.5s ease-out infinite;transform-box:fill-box;transform-origin:50% 0}
@keyframes ar-swing{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
.ar-swing{animation:ar-swing 1.8s ease-in-out infinite}
@keyframes ar-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
.ar-wiggle{animation:ar-wiggle .9s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-nudgeL{0%,100%{transform:translateX(0)}50%{transform:translateX(-5px)}}
@keyframes ar-nudgeR{0%,100%{transform:translateX(0)}50%{transform:translateX(5px)}}
@keyframes ar-nudgeU{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.ar-nl{animation:ar-nudgeL 1.2s ease-in-out infinite}.ar-nr{animation:ar-nudgeR 1.2s ease-in-out infinite}.ar-nu{animation:ar-nudgeU 1.2s ease-in-out infinite}
@keyframes ar-flipR{0%,30%{transform:scaleX(1)}60%,100%{transform:scaleX(0)}}
.ar-flipR{animation:ar-flipR 3s ease-in infinite;transform-box:fill-box;transform-origin:100% 50%}
@keyframes ar-door{0%,15%{transform:scaleX(1)}45%,70%{transform:scaleX(.18)}95%,100%{transform:scaleX(1)}}
.ar-door{animation:ar-door 4s ease-in-out infinite;transform-box:fill-box;transform-origin:0 50%}
@keyframes ar-shutter{0%,10%{transform:scaleY(1)}55%,100%{transform:scaleY(.12)}}
.ar-shutter{animation:ar-shutter 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
@keyframes ar-dash{0%{stroke-dashoffset:120}70%,100%{stroke-dashoffset:0}}
.ar-dash{stroke-dasharray:120;animation:ar-dash 3s ease-in-out infinite}
@keyframes ar-hour{0%,40%{transform:rotate(0)}55%,100%{transform:rotate(180deg)}}
.ar-hour{animation:ar-hour 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-lite{0%,8%{fill:#FFFBF5}14%,100%{fill:#E8A33D}}
.ar-lite{animation:ar-lite 4.2s infinite}
@keyframes ar-give{0%,15%{transform:translateX(0)}60%,100%{transform:translateX(52px)}}
.ar-give{animation:ar-give 3s ease-in-out infinite}
@keyframes ar-take{0%,15%{transform:translateX(0)}60%,100%{transform:translateX(-52px)}}
.ar-take{animation:ar-take 3s ease-in-out infinite}
@keyframes ar-look{0%,100%{transform:translateX(-5px)}50%{transform:translateX(5px)}}
.ar-look{animation:ar-look 2.2s ease-in-out infinite}
@keyframes ar-sitdown{0%,10%{transform:translateY(-14px)}45%,100%{transform:translateY(0)}}
.ar-sitdown{animation:ar-sitdown 3.5s ease-in-out infinite}
@keyframes ar-sweep{0%,100%{transform:translate(-18px,4px)}50%{transform:translate(18px,-6px)}}
.ar-sweep{animation:ar-sweep 3s ease-in-out infinite}
@keyframes ar-arrive{from{transform:translateX(-260px)}to{transform:translateX(0)}}
.ar-arrive{animation:ar-arrive 2.2s cubic-bezier(.25,.8,.35,1) both}
@keyframes ar-leave{from{transform:translateX(0);opacity:1}90%{opacity:1}to{transform:translateX(-280px);opacity:0}}
.ar-leave{animation:ar-leave 2.2s ease-in both}
.ar-walking .ar-legs{animation:ar-bob .4s ease-in-out 5}
@keyframes ar-burst{0%,20%{transform:scale(0);opacity:0}35%{opacity:1}70%{transform:scale(1);opacity:0}100%{transform:scale(1);opacity:0}}
.ar-burst{animation:ar-burst 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar-cross{0%,30%{opacity:0}45%,100%{opacity:1}}
.ar-cross{animation:ar-cross 3.5s infinite}
@keyframes ar-uncross{0%,45%{opacity:0}60%,100%{opacity:1}}
.ar-later{animation:ar-uncross 3.5s infinite}
@keyframes ar-alt1{0%,45%{opacity:1}50%,95%{opacity:0}100%{opacity:1}}
@keyframes ar-alt2{0%,45%{opacity:0}50%,95%{opacity:1}100%{opacity:0}}
.ar-a1{animation:ar-alt1 4s infinite}.ar-a2{animation:ar-alt2 4s infinite}
@keyframes ar-hi5L{0%,100%{transform:rotate(25deg)}45%,60%{transform:rotate(0)}}
@keyframes ar-hi5R{0%,100%{transform:rotate(-25deg)}45%,60%{transform:rotate(0)}}
.ar-h5l{animation:ar-hi5L 1.6s ease-in-out infinite}.ar-h5r{animation:ar-hi5R 1.6s ease-in-out infinite}
@keyframes ar-bowk{0%,100%{transform:rotate(0)}50%{transform:rotate(8deg)}}
.ar-bow{animation:ar-bowk 2.4s ease-in-out infinite}
@keyframes ar-jump{0%,100%{transform:translateY(0)}40%{transform:translateY(-16px)}}
.ar-jump{animation:ar-jump .9s cubic-bezier(.3,0,.5,1) infinite}
@keyframes ar-ball{0%,100%{transform:translateY(0)}50%{transform:translateY(-34px)}}
.ar-ball{animation:ar-ball .9s cubic-bezier(.4,0,.6,1) infinite}
@keyframes ar-flame{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.8;transform:scale(.9,1.12)}}
.ar-fl{animation:ar-flame .35s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@media (prefers-reduced-motion:reduce){.ar-svg *{animation:none!important}}
`;
function inject(){
  if(typeof document==='undefined'||document.getElementById('ar-css'))return;
  const s=document.createElement('style');s.id='ar-css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s);
}
inject();

/* ---------- People (style: STYLE-GUIDE.md v2 "Dhaka golden hour") ----------
   Local frame: feet on y=0, shoulders at (±12,-57), head centre about (0,-80), head top about -98.
   Hand positions passed in o.arms use this frame (unchanged from v1, so every scene still poses right). */
const SK=PAL.skin;
const LOOK={
  didi:{skin:SK[1][0],hair:'bun',hairC:PAL.hair,top:PAL.rose,wear:'sari',cloth:PAL.green,border:PAL.marigold,ear:1,sleeve:'short',flower:PAL.marigold,nosepin:1},
  rahim:{skin:SK[2][0],hair:'short',hairC:PAL.hair,top:PAL.white,sleeveless:1,wear:'lungi',cloth:PAL.denim,check:PAL.denimLight,stache:1,gamchha:1,head:'band'},
  rina:{skin:SK[0][0],hair:'pony',hairC:PAL.hair,top:PAL.sky,wear:'kameez',pants:PAL.cream,dupatta:PAL.rose,glasses:1,backpack:PAL.marigold,sleeve:'3q'},
  khala:{skin:SK[1][0],hair:'bun',hairC:PAL.grey,top:PAL.cream,wear:'sari',cloth:PAL.brick,border:PAL.marigold,glasses:1,wide:1,ear:1,sleeve:'short'},
  shafiq:{skin:SK[2][0],hair:'short',hairC:PAL.hair,top:PAL.cream,wear:'panjabi',pants:PAL.white,beard:PAL.hair},
  tuhin:{skin:SK[1][0],hair:'boy',hairC:PAL.hair,top:PAL.white,wear:'shorts',pants:PAL.denim,backpack:PAL.brick,kid:1,sleeve:'short',collar:1,pocket:1,badge:1,shoes:1},
  nusrat:{skin:SK[0][0],hijab:PAL.rose,top:PAL.leaf,wear:'kameez',pants:PAL.cream,bag:PAL.marigold},
  babul:{skin:SK[3][0],hair:'short',hairC:PAL.hair,top:PAL.cream,wear:'lungi',cloth:PAL.green,check:PAL.leafLight,basket:1,stache:1,sleeve:'short',collar:1},
  tourist:{skin:SK[0][0],hair:'short',hairC:PAL.wood,hat:1,top:PAL.sky,wear:'shorts',pants:PAL.creamDeep,camera:1,map:1,sleeve:'short',collar:1,pocket:1},
  dadu:{skin:SK[2][0],beard:PAL.beard,tupi:1,hair:'none',wear:'panjabi',top:PAL.white,pants:PAL.white,glasses:1,stick:1},
  man:{skin:SK[2][0],hair:'short',hairC:PAL.hair,top:PAL.denim,wear:'pants',pants:PAL.creamDeep,sleeve:'short',collar:1,pocket:1},
  woman:{skin:SK[1][0],hair:'long',hairC:PAL.hair,top:PAL.rose,wear:'kameez',pants:PAL.cream,dupatta:PAL.marigold},
  boy:{skin:SK[2][0],hair:'boy',hairC:PAL.hair,top:PAL.marigold,wear:'shorts',pants:PAL.denim,kid:1,sleeve:'short'},
  girl:{skin:SK[1][0],hair:'pony',hairC:PAL.hair,top:PAL.brick,wear:'kameez',pants:PAL.marigoldLight,kid:1,sleeve:'short'},
  bride:{skin:SK[1][0],hair:'bun',hairC:PAL.hair,top:PAL.marigold,wear:'sari',cloth:PAL.rose,border:PAL.marigold,ear:1,sleeve:'short',nosepin:1,flower:PAL.marigoldLight},
};
// shade partner of any colour: the palette's deep partner when there is one, else a computed darker tone
const dkCalc=(h,a=.18)=>{const m=/^#([0-9a-f]{6})$/i.exec(h||'');if(!m)return h;const n=parseInt(m[1],16);const f=c=>Math.max(0,Math.min(255,Math.round(a>=0?c*(1-a):c+(255-c)*-a))).toString(16).padStart(2,'0');return '#'+f(n>>16)+f(n>>8&255)+f(n&255);};
const dk=(h,a=.18)=>a<0?light(h):(a>.3&&DEEP[deep(h)]?deep(deep(h)):deep(h));
// clip helper: fill a shape, then paint `inner` clipped to it, then its outline
const clipped=(dd,fill,inner)=>{const id=uid('k');return `<clipPath id="${id}"><path d="${dd}"/></clipPath>`+Pn(dd,fill)+`<g clip-path="url(#${id})">${inner}</g>`+P(dd,'none');};

/* two-segment arm with a real elbow. The elbow always bends outward or down,
   never up behind the head, so any hand position reads as a natural pose. */
function arm(sx,sy,hx,hy,col,sk,cls,kid,sleeve){
  const dx=hx-sx,dy=hy-sy,dist=Math.hypot(dx,dy)||1;
  const seg=Math.max(13.5,dist/2*1.04);
  const h=Math.sqrt(Math.max(0,seg*seg-(dist/2)*(dist/2)));
  const out=sx<0?-1:1, px=-dy/dist, py=dx/dist;
  const sgn=(px*out+py)>=(-px*out-py)?1:-1;
  const ex=+((sx+hx)/2+px*h*sgn).toFixed(1), ey=+((sy+hy)/2+py*h*sgn).toFixed(1);
  const th=kid?5.8:6.8, ol=th+2*sw(2);
  const pt=(t,a,b,c,e)=>[+(a+(c-a)*t).toFixed(1),+(b+(e-b)*t).toFixed(1)];
  const seg2=(a,b,c,e,colr,w=th)=>`<path d="M${a},${b} L${c},${e}" fill="none" stroke="${colr}" stroke-width="${w}" stroke-linecap="round"/>`;
  // sleeve end: none (bare), short (60% of the upper arm), 3q (just below the elbow), long (to the wrist)
  let inner=`<path d="M${sx},${sy} L${ex},${ey} L${hx},${hy}" fill="none" stroke="${O}" stroke-width="${ol.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  inner+=seg2(ex,ey,hx,hy,sk)+seg2(sx,sy,ex,ey,sk);
  let cuff=null;
  if(sleeve==='short'){const m=pt(.68,sx,sy,ex,ey);inner+=seg2(sx,sy,m[0],m[1],col);cuff=[m,[ex-sx,ey-sy]];}
  else if(sleeve==='3q'){const m=pt(.4,ex,ey,hx,hy);inner+=seg2(sx,sy,ex,ey,col)+seg2(ex,ey,m[0],m[1],col)+`<circle cx="${ex}" cy="${ey}" r="${th/2}" fill="${col}"/>`;cuff=[m,[hx-ex,hy-ey]];}
  else if(sleeve!=='none'){const m=pt(.8,ex,ey,hx,hy);inner+=seg2(sx,sy,ex,ey,col)+seg2(ex,ey,m[0],m[1],col)+`<circle cx="${ex}" cy="${ey}" r="${th/2}" fill="${col}"/>`;cuff=[m,[hx-ex,hy-ey]];}
  if(cuff){const [m,[vx,vy]]=cuff,l=Math.hypot(vx,vy)||1,nx=-vy/l*th*.5,ny=vx/l*th*.5;
    inner+=`<path d="M${(m[0]+nx).toFixed(1)},${(m[1]+ny).toFixed(1)} L${(m[0]-nx).toFixed(1)},${(m[1]-ny).toFixed(1)}" stroke="${deep(col)}" stroke-width="${sw(1.2)}" stroke-linecap="round"/>`;}
  // soft mitten hand with a small thumb
  const r=kid?3.3:3.9, ang=Math.atan2(hy-ey,hx-ex);
  const tx=+(hx+Math.cos(ang-out*1.5)*r*.85).toFixed(1), ty=+(hy+Math.sin(ang-out*1.5)*r*.85).toFixed(1);
  inner+=C(tx,ty,(r*.5).toFixed(1),sk)+C(hx,hy,r,sk);
  return cls?G(inner,cls,'',org(sx,sy)):inner;
}

// face: solid oval eyes (class ar-eye so MOTION can blink them), brows carry the mood, small nose, simple mouth
function face(K,mood,o){
  let s='';
  const ey=-79, sd=deep(K.skin);
  const ink=(dd,w=1.4)=>`<path d="${dd}" fill="none" stroke="${O}" stroke-width="${sw(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const br={think:'M-8,-85 q2.6,-1.6 5,-.4 M3,-87 q2.6,-.6 5,1',happy:'M-8,-86 q2.6,-1.8 5,-.2 M3,-86.2 q2.4,-1.6 5,.2',talk:'M-8,-85.6 q2.6,-1.2 5,0 M3,-85.6 q2.4,-1.2 5,0',sad:'M-8,-84.4 q2.6,-.6 5,-2 M3,-86.4 q2.4,1.4 5,2'}[o.mouth==='frown'?'sad':mood]||'M-8,-85.2 q2.6,-1 5,0 M3,-85.2 q2.4,-1 5,0';
  s+=ink(br,K.beard===PAL.beard||K.hairC===PAL.grey?1.3:1.5);
  const eyes=o.eyes||(mood==='sleep'?'closed':mood==='happy'?'happy':'');
  if(eyes==='closed') s+=ink(`M-7,${ey} q2,1.8 4,0 M3,${ey} q2,1.8 4,0`,1.4);
  else if(eyes==='happy') s+=ink(`M-7.2,${ey+.8} q2.2,-3 4.4,0 M2.8,${ey+.8} q2.2,-3 4.4,0`,1.5);
  else{
    const dx=mood==='think'?.8:0,dy=mood==='think'?-.8:0,ry=eyes==='droop'?1.5:2.3,cy=eyes==='droop'?ey+.7:ey;
    s+=G(En(-5+dx,cy+dy,1.75,ry,O)+En(5+dx,cy+dy,1.75,ry,O)+Cn(-4.4+dx,cy+dy-.8,.5,PAL.paperLight)+Cn(5.6+dx,cy+dy-.8,.5,PAL.paperLight),'ar-eye ar-blink');
    if(eyes==='droop') s+=ink(`M-7.4,${ey-1.2} h4.8 M2.6,${ey-1.2} h4.8`,1.3);
  }
  // nose: one short line in the skin's deep tone
  s+=`<path d="M.4,-76.6 q1.5,2.4 -1,2.8" fill="none" stroke="${sd}" stroke-width="${sw(1.3)}" stroke-linecap="round"/>`;
  if(K.nosepin) s+=Cn(-1.7,-73.6,.75,PAL.marigold);
  // mouth (a beard leaves a skin patch so the mouth always reads)
  if(K.beard) s+=En(0,-70,4.6,3.1,K.skin);
  const m=o.mouth||({talk:'talk',happy:'big',think:'flat',sleep:'flat'}[mood]||'smile');
  const MC=PAL.roseDeep;
  if(m==='talk') s+=G(Pw('M-2.8,-71.2 Q0,-72 2.8,-71.2 Q2.6,-67.6 0,-67.4 Q-2.6,-67.6 -2.8,-71.2 Z',MC,1.2),'ar-talk');
  else if(m==='big') s+=Pw('M-4.4,-71.6 Q0,-70.8 4.4,-71.6 Q3.6,-66.4 0,-66.2 Q-3.6,-66.4 -4.4,-71.6 Z',MC,1.2)+Pn('M-2.4,-67.4 Q0,-68.8 2.4,-67.4 Q0,-66.5 -2.4,-67.4 Z',PAL.rose);
  else if(m==='flat') s+=ink('M-2.4,-70.4 L2.4,-70.4',1.4);
  else if(m==='o') s+=Pw('M0,-72 Q2.2,-72 2.2,-69.6 Q2.2,-67.2 0,-67.2 Q-2.2,-67.2 -2.2,-69.6 Q-2.2,-72 0,-72 Z',MC,1.2);
  else if(m==='frown') s+=ink('M-3.4,-68.8 Q0,-71.6 3.4,-68.8',1.4);
  else if(m==='tongue') s+=Pw('M-4.4,-71.6 Q0,-70.8 4.4,-71.6 Q3.6,-66.4 0,-66.2 Q-3.6,-66.4 -4.4,-71.6 Z',MC,1.2)+Cn(1.2,-67.6,1.9,PAL.rose);
  else s+=ink('M-3.4,-71.2 Q0,-68.2 3.4,-71.2',1.4);
  return s;
}

function person(id,o={}){
  const K=typeof id==='string'?(LOOK[id]||LOOK.man):id;
  const s=o.s||(K.kid?0.74:1), flip=o.flip?-1:1;
  const prevKS=KS;KS=prevKS*Math.abs(s)*((o.lw||2)>0?2/(o.lw||2):1);
  try{
  const mood=o.mood||'idle';
  const sk=K.skin||SK[1][0], skd=deep(sk), top=K.top||PAL.cream, topd=deep(top);
  const W=K.wide?1.14:1;
  const sleeve=K.sleeveless?'none':(K.sleeve||'long');
  let back='',lower='',torso='',acc='',head='';
  // default arms by mood (hand positions; elbows are worked out by arm())
  let A={l:[-15,-33],r:[15,-33]},acl={};
  if(mood==='talk'){A.r=[24,-48];acl.r='ar-gest';}
  if(mood==='happy'){A={l:[-24,-84],r:[24,-84]};}
  if(mood==='think'){A.r=[4,-66];}
  if(o.arms){A={...A,...o.arms};}
  if(o.armCls)acl={...acl,...o.armCls};
  const kid=K.kid;
  const ib=(dd,c=OS,w=1.2)=>`<path d="${dd}" fill="none" stroke="${c}" stroke-width="${sw(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // ---- ground shadow
  const shadow=o.shadow===false?'':En(0,-.6,(o.sit?20:16.5)*W,3.1,PAL.shadow);
  // ---- back layer: backpack, bun, long hair, ponytail, hijab, sari anchal
  if(K.backpack) back+=R(-15*W,-62,30*W,30,K.backpack,7)+Rn(5*W,-61,9*W,28,deep(K.backpack),'rx="5"')+R(-15*W,-62,30*W,30,'none',7);
  if(K.hair==='bun') back+=C(0,-99,6.8,K.hairC)+ib('M-3.5,-101 q3.5,-2.6 7,0',deep(K.hairC)===K.hairC?OS:deep(K.hairC))+(K.flower?G(C(0,0,3.6,K.flower)+[0,1,2,3,4].map(i=>{const a=i*1.2566;return thin(`M0,0 L${(Math.cos(a)*3).toFixed(1)},${(Math.sin(a)*3).toFixed(1)}`,deep(K.flower),1);}).join('')+Cn(0,0,1.2,PAL.marigoldDeep),'','translate(-11.5,-95.5)'):'');
  if(K.hair==='long') back+=P('M-14.5,-84 Q-17.5,-62 -13,-52 L13,-52 Q17.5,-62 14.5,-84 Z',K.hairC);
  if(K.hair==='pony') back+=P('M11,-90 Q25,-86 20,-63 Q18,-58 15,-60 Q17,-72 9,-80 Z',K.hairC)+R(10.5,-90,5,4.5,PAL.rose,1.5);
  if(K.hijab) back+=clipped('M-19,-55 C-21,-72 -19,-100 0,-100 C19,-100 21,-72 19,-55 Q0,-50 -19,-55 Z',K.hijab,Pn('M6,-102 C22,-96 22,-70 18,-50 L30,-50 L30,-102 Z',deep(K.hijab)));
  if(K.wear==='sari') back+=P(`M${-13*W},-61 L${-17*W},-38 L${-11*W},-37 Z`,K.cloth);
  // ---- legs / lower body
  const foot=x=>K.shoes?P(`M${x-4.4},-.8 Q${x-4.6},-6.4 ${x},-6.4 Q${x+4.6},-6.4 ${x+5.6},-.8 Z`,PAL.woodDeep)+ib(`M${x-1.5},-5.2 l2.4,0`,PAL.wood,1.1)
    :En(x+.4,-1.4,5.4,1.9,PAL.woodDeep,S())+P(`M${x-3.8},-2.6 Q${x-3.8},-6.2 ${x},-6.2 Q${x+4},-6.2 ${x+4.2},-2.6 Z`,sk)+ib(`M${x-3.6},-3.6 Q${x},-6 ${x+3.8},-3.6`,PAL.brick,1.6);
  const pc=K.pants||K.cloth||PAL.creamDeep;
  if(o.sit){
    const lc=K.wear==='lungi'||K.wear==='sari'?K.cloth:pc;
    const shin=K.wear==='shorts'?sk:lc;
    lower+=foot(-6.5)+foot(6.5)+R(-10.5,-27,8.5,23,shin,3)+R(2,-27,8.5,23,shin,3)+clipped(`M${-15*W},-37 H${15*W} Q${17*W},-37 ${17*W},-31 V-24 H${-17*W} V-31 Q${-17*W},-37 ${-15*W},-37 Z`,lc,Rn(4*W,-40,20,20,deep(lc))+(K.check?ib(`M-12,-30.5 H12 M-6,-37 V-24 M2,-37 V-24 M9,-37 V-24`,K.check,1.2):'')+(K.border?Rn(-20,-27.5,40,4,K.border):''));
  }else if(K.wear==='lungi'||K.wear==='sari'){
    const sari=K.wear==='sari', bw=sari?15.5:14.5, by=sari?-3.6:-4.6;
    const sh=`M${-13*W},-31.5 L${-bw*W},${by} Q0,${by+1.2} ${bw*W},${by} L${13*W},-31.5 Z`;
    let pat=Rn(4.5*W,-40,22,40,deep(K.cloth));
    if(K.check) pat+=ib(`M-17,-23.5 H17 M-17,-14 H17 M-6.5,-32 L-7.2,-3 M1.5,-32 L1.6,-3 M9.5,-32 L10.4,-3`,K.check,1.2)+ib('M-17,-21.5 H17 M-17,-12 H17',deep(K.cloth),1);
    if(sari) pat+=ib('M-1.5,-30 L-2.6,-9 M2,-30 L2.4,-9 M5.5,-30 L6.6,-9',deep(K.cloth),1.1);
    if(K.border) pat+=Rn(-20,by-5,40,6,K.border)+ib(`M-18,${by-5} H18`,deep(K.border),1)+[-10,-4,2,8].map(x=>Cn(x*W,by-2.4,.7,deep(K.border))).join('');
    lower+=foot(-6)+foot(6)+clipped(sh,K.cloth,pat);
    if(!sari) lower+=ib(`M${-12.6*W},-28 Q0,-26.6 ${12.6*W},-28`,deep(K.cloth),1.2)+P('M-1.6,-31.5 L3,-31.5 L1.2,-25.2 Z',deep(K.cloth));
  }else if(K.wear==='shorts'){
    lower+=foot(-6)+foot(6)+R(-9.5,-19,7,15.5,sk,2.5)+R(2.5,-19,7,15.5,sk,2.5)+Rn(6.2,-18,2.6,13.5,skd,'rx="1.2"');
    lower+=clipped('M-12,-31.5 L-12.6,-16 L-1.2,-16 L0,-23 L1.2,-16 L12.6,-16 L12,-31.5 Z',pc,Rn(4,-34,12,20,deep(pc)))+ib('M-11.6,-18.6 h9 M2.6,-18.6 h9',deep(pc),1);
  }else{
    // trousers / pajama (also under a panjabi or kameez, which covers the top)
    const salwar=K.wear==='kameez';
    lower+=foot(-6.5)+foot(6.5)+clipped(salwar?'M-11.5,-31 L-11,-4.6 L-2,-4.6 L-.6,-24 L.6,-24 L2,-4.6 L11,-4.6 L11.5,-31 Z':'M-12,-31.5 L-12,-4.4 L-1.8,-4.4 L-.4,-24 L.4,-24 L1.8,-4.4 L12,-4.4 L12,-31.5 Z',pc,Rn(5,-34,10,32,deep(pc)));
    if(salwar) lower+=ib('M-10.6,-7.6 h8 M2.6,-7.6 h8',deep(pc),1.1);
  }
  // ---- neck (always the skin's deep tone: it sits in the shadow of the chin)
  torso+=R(-4,-68,8,9,skd,2.5);
  // ---- torso: one flat fill with a single deep shadow shape on the right
  const longTop=K.wear==='kameez'||K.wear==='panjabi';
  const hy=K.wear==='kameez'?-15:(K.wear==='panjabi'?-13.5:-28.5), hw=(longTop?16.4:13.6)*W;
  const td=`M${-5.5*W},-62.6 L${-9.5*W},-62.2 Q${-14*W},-61.4 ${-14*W},-56.5 L${-hw},${hy} Q0,${hy+1.6} ${hw},${hy} L${14*W},-56.5 Q${14*W},-61.4 ${9.5*W},-62.2 L${5.5*W},-62.6 Q0,-58.6 ${-5.5*W},-62.6 Z`;
  let tIn=Pn(`M${5.5*W},-64 Q${13*W},-50 ${9*W},${hy+3} L30,${hy+3} L30,-64 Z`,topd);
  if(K.wear==='kameez') tIn+=Rn(-20,hy-4.2,40,5,topd)+[-11,-5.5,0,5.5,11].map(x=>Cn(x*W,hy-1.8,.7,light(top))).join('')+ib(`M-20,${hy-4.2} H20`,deep(topd)||OS,1);
  if(K.wear==='panjabi') tIn+=ib(`M-14,${hy-1} L-13,-28 M14,${hy-1} L13,-28`,topd,1.1);
  torso+=clipped(td,top,tIn);
  // collar, placket, buttons, pocket
  if(K.wear==='panjabi') torso+=ib('M-3.4,-62 Q0,-60.4 3.4,-62',topd,1.2)+ib('M0,-60.4 V-44',OS)+[-56,-51.5,-47].map(y=>Cn(-1.6,y,.8,OS)).join('');
  else if(K.wear==='kameez') torso+=ib('M-5,-62.4 Q0,-55 5,-62.4',OS,1.2);
  else if(K.sleeveless) torso+=ib('M-5.2,-62.4 Q0,-54.5 5.2,-62.4',OS,1.2)+Cn(-5,-40,.6,OS)+Cn(3,-36,.6,OS);
  else if(K.wear==='sari') torso+=ib('M-5,-62.4 Q0,-57 5,-62.4',OS,1.2);
  if(K.collar) torso+=ib('M-5.8,-62.4 L-3.4,-55.8 L0,-59.4 L3.4,-55.8 L5.8,-62.4',OS,1.2)+(K.tie?'':ib('M0,-58.4 V-30',OS)+Cn(-1.4,-50,.75,OS)+Cn(-1.4,-42,.75,OS)+Cn(-1.4,-34,.75,OS));
  if(K.pocket&&!K.camera) torso+=ib('M-10,-52 h5.4 v5.2 q-2.7,1.4 -5.4,0 Z',topd,1.1);
  if(K.badge) torso+=ib('M-10,-52 h5.4 v5.2 q-2.7,1.4 -5.4,0 Z',topd,1.1)+Cn(-7.3,-49.6,1.3,PAL.denim);
  if(K.wear==='shorts'&&K.kid&&K.collar) torso+=ib('M-13.4,-31 H13.4',topd,1);
  // sari drape (anchal) across the chest to the hip, with its border band
  if(K.wear==='sari'){
    torso+=clipped(`M${-13.6*W},-61 L${-4.5*W},-62.8 L${15.2*W},-36 L${14*W},-28.6 L${6*W},-28.6 L${-13.8*W},-53 Z`,K.cloth,Pn(`M${4*W},-50 L${16*W},-36 L${16*W},-26 L${7*W},-26 Z`,deep(K.cloth))+Pn(`M${-4.5*W},-62.8 L${-1*W},-63 L${16*W},-39.5 L${15.2*W},-36 Z`,K.border)+ib(`M${-1.6*W},-61 L${14.6*W},-38.4`,deep(K.border),1));
  }
  // orna (dupatta) around the neck, both ends falling back over the shoulders
  if(K.dupatta){const dd=K.dupatta;
    torso+=clipped(`M${-13.6*W},-61 Q0,-49 ${13.6*W},-61 L${14.6*W},-55 Q0,-43 ${-14.6*W},-55 Z`,dd,Pn(`M4,-64 L20,-64 L20,-40 L4,-40 Z`,deep(dd)))+P(`M${-13.8*W},-59 L${-16.4*W},-34 L${-11*W},-33.4 L${-10.4*W},-53 Z`,dd)+ib(`M${-15.6*W},-36.4 L${-11.2*W},-35.8`,deep(dd),1.1);}
  // gamchha (checked cotton towel) over the left shoulder
  if(K.gamchha) torso+=clipped('M-11.6,-62 L-4.2,-62.8 L-4.8,-36.5 L-11.4,-37.2 Z',PAL.rose,ib('M-13,-55 H-3 M-13,-47 H-3 M-13,-42 H-3',PAL.leaf,1.4)+ib('M-8.2,-64 L-8.2,-36',PAL.leaf,1.4)+ib('M-13,-51 H-3',PAL.roseLight,1))+ib('M-11,-37 l-.4,2 M-8.6,-36.9 l-.2,2 M-6.2,-36.7 l0,2',PAL.rose,1.1);
  if(K.backpack) torso+=P('M-8.6,-62 Q-11,-50 -9.4,-38','none')+P('M8.6,-62 Q11,-50 9.4,-38','none');
  if(K.camera) torso+=ib('M-8.6,-62 L-4,-50 M8.6,-62 L4,-50',OS,1.2)+R(-6.5,-53,13,9,PAL.inkSoft,2)+C(0,-48.5,2.7,PAL.sky)+Rn(-5.4,-55,3.6,2.4,PAL.inkSoft,'rx=".8"');
  // the handbag hangs from whichever hand is low; with both hands up it is set down beside her feet
  if(K.bag){const h=A.r[1]>-45?A.r:(A.l[1]>-45?A.l:null);const bx=h?h[0]-4:16,by=h?h[1]+4.5:-11;
    acc+=G(P('M0,0 Q4,-9.5 8,0','none')+clipped('M-2,0 H10 Q11,0 11,2 V9 Q11,11 9,11 H-1 Q-3,11 -3,9 V2 Q-3,0 -2,0 Z',K.bag,Rn(6,-2,8,14,deep(K.bag)))+ib('M-1.4,4 H9.4',deep(K.bag),1),'',`translate(${bx},${by})`);}
  // ---- arms
  const armL=arm(-12*W,-57,A.l[0],A.l[1],top,sk,acl.l,kid,sleeve);
  const armR=arm(12*W,-57,A.r[0],A.r[1],top,sk,acl.r,kid,sleeve);
  // the walking stick stays on the ground: in the right hand when it hangs low, else in the left, else leaning beside him
  if(K.stick){const h=A.r[1]>-45?A.r:(A.l[1]>-45?A.l:null);const [x1,y1,x2]=h?[h[0],h[1]-3,h[0]+3]:[26,-38,30];
    acc+=`<path d="M${x1},${y1} L${x2},-1" stroke="${O}" stroke-width="${(3.2+2*sw(2)).toFixed(2)}" stroke-linecap="round"/><path d="M${x1},${y1} L${x2},-1" stroke="${PAL.wood}" stroke-width="3.2" stroke-linecap="round"/>`+(h?'':P(`M${x1},${y1} q-1,-4 -5,-3.6`,'none'));}
  if(K.map) acc+=at(A.l[0]-2,A.l[1]-3,1,()=>R(-11,-7,22,15,PAL.cream,1)+Pn('M-3.6,-7 L3.6,-7 L3.6,8 L-3.6,8 Z',PAL.creamDeep)+ib('M-3.6,-7 V8 M3.6,-7 V8',OS,1)+ib('M-8,3 Q-4,-3 1,1 T8,-3',PAL.rose,1.1),'','',' rotate(-10)');
  // ---- head: soft egg, ears, one shadow shape in the skin's deep tone
  const hd='M-14,-82 C-14,-93 -8,-97.6 0,-97.6 C8,-97.6 14,-93 14,-82 C14,-71 9,-64 0,-64 C-9,-64 -14,-71 -14,-82 Z';
  if(!K.hijab) head+=C(-13.8,-79.5,3.2,sk)+C(13.8,-79.5,3.2,sk)+Cn(14.2,-79.5,1.4,skd);
  head+=clipped(hd,sk,Pn('M8,-99 C11.6,-90 11.4,-73 2,-62.6 L22,-62 L22,-99 Z',skd));
  if(K.ear&&!K.hijab) head+=Cn(-14.4,-75.6,1.4,PAL.marigold,`stroke="${O}" stroke-width="${sw(.8)}"`)+Cn(14.4,-75.6,1.4,PAL.marigold,`stroke="${O}" stroke-width="${sw(.8)}"`);
  const hc=K.hairC||O, hcd=hc===O?OS:deep(hc);
  if(K.hair==='short') head+=P('M-14.8,-80.5 C-16.6,-95 -8,-100.4 1,-100 C10,-99.6 16.4,-94 14.8,-80.5 C13.6,-86.4 11,-89 6.5,-89.4 C2,-86.8 -5,-87.2 -9,-89 C-12,-87.6 -14,-84.6 -14.8,-80.5 Z',hc)+ib('M-4,-96 q4,-1.6 8,-.4',hcd,1.1);
  if(K.hair==='bun'||K.hair==='pony'||K.hair==='long') head+=P('M-14.8,-79 C-16.4,-95 -8,-100.2 0,-100 C8,-100.2 16.4,-95 14.8,-79 C13.6,-86 9.5,-90.4 .8,-90.4 Q.2,-88.6 -.4,-90.4 C-9.5,-90.4 -13.6,-86 -14.8,-79 Z',hc)+ib('M0,-99.4 V-91.4',hcd,1.1);
  if(K.hair==='boy') head+=P('M-15,-79.5 C-16.6,-94 -9,-99.6 -3,-99.6 L-1,-102.6 L2,-99.8 L5.5,-102 L6.4,-99 C12,-98 16.6,-93 15,-79.5 C13.6,-86.6 10,-88.6 5,-88.6 L2.4,-86.4 L.6,-88.6 C-6,-88.4 -12,-88 -15,-79.5 Z',hc);
  if(K.hijab) head+=P('M-14.6,-81 C-14.6,-95.4 -8,-99 0,-99 C8,-99 14.6,-95.4 14.6,-81 C12.4,-88.4 7,-90.6 0,-90.6 C-7,-90.6 -12.4,-88.4 -14.6,-81 Z',K.hijab)+P('M-14.4,-73 C-11,-60.6 11,-60.6 14.4,-73 L17.6,-59 C8,-53.4 -8,-53.4 -17.6,-59 Z',K.hijab)+ib('M-8,-95.6 q8,-3 16,0',deep(K.hijab),1.1)+Cn(-15.2,-62,.9,PAL.marigoldLight,`stroke="${O}" stroke-width="${sw(.8)}"`);
  if(K.beard){const bd=K.beard;head+=P('M-14,-80 C-14.4,-67 -8,-58.4 0,-58 C8,-58.4 14.4,-67 14,-80 C12.4,-74 9,-72.6 5.6,-73.4 Q0,-75 -5.6,-73.4 C-9,-72.6 -12.4,-74 -14,-80 Z',bd)+ib('M-5,-64 q1,1.6 2.2,1.8 M2.8,-62.4 q1.2,-.4 2.2,-1.8',bd===PAL.hair?OS:deep(bd),1.1);}
  if(K.tupi) head+=clipped('M-13.6,-86.4 C-13.6,-97 -7,-100.6 0,-100.6 C7,-100.6 13.6,-97 13.6,-86.4 Q0,-88.2 -13.6,-86.4 Z',PAL.white,Pn('M4,-101 C13,-98 14,-92 14,-86 L20,-86 L20,-101 Z',PAL.whiteDeep)+[-8,-3,2,7,-5.5,-.5,4.5].map((x,i)=>Cn(x,i<4?-90.2:-94.4,.6,PAL.creamDeep)).join(''))+Cn(-14.4,-81.6,0,'none')+P('M-14.2,-82 C-15,-76 -14.6,-74 -13.6,-72.4','none',`stroke="${PAL.beard}" stroke-width="${sw(3)}"`)+P('M14.2,-82 C15,-76 14.6,-74 13.6,-72.4','none',`stroke="${PAL.beard}" stroke-width="${sw(3)}"`);
  if(K.head==='band') head+=P('M-15,-85.6 Q0,-92.6 15,-85.6 L15,-81.6 Q0,-88.4 -15,-81.6 Z',PAL.brick)+ib('M-12,-85 Q0,-90.6 12,-85',PAL.brickLight,1)+P('M13.8,-84 q4.6,1.4 4.4,6.6 q-1.8,-1.6 -3.6,-2.2 Z',PAL.brick)+P('M14.2,-83.4 q2.6,3.6 .8,8.4 q-1,-2 -2.2,-3 Z',PAL.brick);
  if(K.hat) head+=E(0,-89.4,23,5,PAL.cream)+clipped('M-12,-90 Q-12.4,-103.6 0,-103.6 Q12.4,-103.6 12,-90 Q0,-87.6 -12,-90 Z',PAL.cream,Pn('M4,-104 Q13,-102 12.6,-90 L20,-90 L20,-104 Z',PAL.creamDeep)+Rn(-14,-94.6,28,4,PAL.brick))+ib('M-19,-90.6 Q-10,-87 0,-86.8',PAL.creamDeep,1);
  let f=face(K,mood,o);
  if(K.stache) f+=P('M-6.4,-72.4 Q-3.4,-75.4 0,-73.6 Q3.4,-75.4 6.4,-72.4 Q3.4,-71.2 0,-72.4 Q-3.4,-71.2 -6.4,-72.4 Z',hc);
  if(K.glasses) f+=`<g fill="none" stroke="${O}" stroke-width="${sw(1.3)}"><circle cx="-5" cy="-79" r="4.1"/><circle cx="5" cy="-79" r="4.1"/><path d="M-.9,-79.4 Q0,-80.4 .9,-79.4 M-9.1,-79.6 L-13.6,-80.6 M9.1,-79.6 L13.6,-80.6"/></g>`;
  head+=f;
  if(K.basket) head+=clipped('M-17,-98 L-13.4,-106.6 H13.4 L17,-98 Q0,-95.4 -17,-98 Z',PAL.marigold,Pn('M5,-108 H20 V-94 H7 Z',PAL.marigoldDeep)+ib('M-11,-106 L-13,-97 M-5,-106.4 L-6,-96.6 M1,-106.4 L1,-96.4 M7,-106.4 L8,-96.6 M12.6,-106 L14.4,-97.2',PAL.marigoldDeep,1)+ib('M-15.4,-102 H15.4',PAL.marigoldDeep,1))
    +C(-8,-109,4.4,PAL.leaf)+C(.6,-110.6,4.6,PAL.brick)+C(8.6,-108.6,4,PAL.leafDeep)+ib('M-8,-113 l1.4,-2 M.6,-115 l.6,-2.2',PAL.leafDeep,1.2)+P('M-15.6,-106.4 Q0,-103.6 15.6,-106.4 L13.4,-106.6 H-13.4 Z',PAL.marigoldDeep);
  let thought='';
  if(mood==='think') thought=C(17,-96,2.2,PAL.paperLight)+G(C(22.6,-104,3.1,PAL.paperLight),'ar-twinkle')+G(C(31,-113.6,4.4,PAL.paperLight),'ar-twinkle','',d(.4));
  const headG=K.kid?G(G(head,'','translate(0,-62) scale(1.1) translate(0,62)'),o.headCls||'','',o.headCls?org(0,-64):''):G(head,o.headCls||'','',o.headCls?org(0,-64):'');
  // a hand raised to the chin or face is drawn over the head, otherwise arms sit behind it
  const onFace=h=>h[1]<-62&&Math.abs(h[0])<15;
  const inner=shadow+back+G(lower,'ar-legs')+torso+(onFace(A.l)?'':armL)+(onFace(A.r)?'':armR)+acc+headG+(onFace(A.l)?armL:'')+(onFace(A.r)?armR:'')+thought+(o.extra||'');
  return G(G(inner,o.cls||(mood==='happy'?'ar-bounce':'')),o.wrap||'',`translate(${o.x||0},${o.y||0}) scale(${s*flip},${s})`);
  }finally{KS=prevKS;}
}

/* ---------- Objects (props: 2px ink contour at the drawn size, 1.2px ink-soft detail, one deep-partner shadow shape) ---------- */
// legacy translucent shade: kept only so older scene code still renders; new code uses deep(colour)
const SHADE='rgba(43,36,33,.12)';
// a filled shape with its right-hand side in its deep partner: fill, clipped shadow from x=sx, then the contour on top
// (the shadow is the same path clipped to x>=sx, so the group's bounding box stays the shape's own: transform-box:fill-box animations stay centred)
const solid=(dd,fill,sx=0,w=2,sh)=>{const id=uid('o');if(sh===undefined)sh=deep(fill);return `<clipPath id="${id}"><rect x="${sx}" y="-500" width="1000" height="1000"/></clipPath>`+Pn(dd,fill)+(sh&&sh!=='none'?`<path d="${dd}" fill="${sh}" clip-path="url(#${id})"/>`:'')+Pw(dd,'none',2);};
const thin=(dd,c=OS,w=1.2,e='')=>`<path d="${dd}" fill="none" stroke="${c}" stroke-width="${sw(w)}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const sun=(x,y,r=13,cls='')=>at(x,y,1,()=>G(Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return thin(`M${(Math.cos(a)*(r+4)).toFixed(1)},${(Math.sin(a)*(r+4)).toFixed(1)} L${(Math.cos(a)*(r+8)).toFixed(1)},${(Math.sin(a)*(r+8)).toFixed(1)}`,PAL.marigoldDeep,2);}).join(''),'ar-spin-o')+clipped(`M${-r},0 A${r},${r} 0 1 0 ${r},0 A${r},${r} 0 1 0 ${-r},0 Z`,PAL.marigold,Cn(r*.9,r*.5,r*.75,PAL.marigoldDeep))+Cn(-r*.4,-r*.4,r*.18,PAL.marigoldLight),cls);
const moon=(x,y,r=13)=>at(x,y,1,()=>P(`M0,${-r} A${r},${r} 0 1 0 ${r*.9},${r*.45} A${r*.8},${r*.8} 0 0 1 0,${-r} Z`,PAL.marigoldLight)+Cn(-r*.45,r*.1,r*.13,'#E9C98F')+Cn(-r*.1,r*.55,r*.09,'#E9C98F'));
const star=(x,y,s=4,dl=0)=>G(Pn(`M0,${-s} L${s*.3},${-s*.3} L${s},0 L${s*.3},${s*.3} L0,${s} L${-s*.3},${s*.3} L${-s},0 L${-s*.3},${-s*.3} Z`,PAL.marigoldLight),'ar-twinkle',`translate(${x},${y})`,d(dl));
const sparkle=(x,y,s=5,dl=0,c=PAL.marigold)=>G(Pw(`M0,${-s} L${s*.28},${-s*.28} L${s},0 L${s*.28},${s*.28} L0,${s} L${-s*.28},${s*.28} L${-s},0 L${-s*.28},${-s*.28} Z`,c,1.6),'ar-pop',`translate(${x},${y})`,d(dl));
const cloud=(x,y,s=1)=>at(x,y,s,()=>Pw('M-18,6 Q-22,-4 -10,-6 Q-6,-16 6,-12 Q16,-16 18,-4 Q26,0 20,8 Z',PAL.paperLight,1.5,`stroke-opacity=".5"`)+Pn('M-16,6 Q-6,3 4,6 Q14,3 19,6.4 Q18,8 16,8 H-14 Z',PAL.skyLight));
const heart=(x,y,s=1,c=PAL.rose,cls='ar-pulse',dl=0)=>at(x,y,s,()=>solid('M0,6 C-14,-4 -8,-14 0,-7 C8,-14 14,-4 0,6 Z',c,2)+thin('M-7,-6 Q-9,-3 -7,0',light(c),1.4),cls,d(dl));
const house=(x,y,s=1,win=PAL.marigoldLight,wcls='')=>at(x,y,s,()=>
  solid('M-24,-30 H24 V0 H-24 Z',PAL.brickLight,10)+thin('M-20,-24 h5 M-6,-26 h4 M16,-20 h4 M-18,-6 h6',PAL.brick,1)+
  solid('M-30,-29 L0,-50 L30,-29 Z',PAL.brick,4)+thin('M-16,-36 L-10,-40 M6,-40 L12,-36',PAL.brickDeep,1.2)+
  R(-6,-18,12,18,PAL.green,1.5)+Cn(3.2,-8,1,PAL.marigold)+
  `<rect x="9" y="-22" width="10" height="9" rx="1" fill="${win}" ${S()} class="${wcls}"/>`+R(-20,-22,10,9,win,1,`class="${wcls}"`)+thin('M14,-22 V-13 M-15,-22 V-13',OS,1));
const ground=(y=112,c=PAL.leafLight)=>Rn(0,y,200,140-y,c)+L(0,y,200,y,1.5,deep(c))+thin(`M14,${y+9} l3,-3 l3,3 M60,${y+14} l2,-3 l2,3 M132,${y+8} l3,-3 l3,3 M176,${y+16} l2,-3 l2,3`,deep(c),1.2);
const road=(y=112)=>Rn(0,y,200,140-y,PAL.creamDeep)+L(0,y,200,y,1.5,'#BFAD8C')+`<path d="M10,${y+14} h20 M50,${y+14} h20 M90,${y+14} h20 M130,${y+14} h20 M170,${y+14} h20" stroke="${PAL.paperLight}" stroke-width="3" stroke-linecap="round"/>`;
const steam=(x,y,s=1)=>G([0,1,2].map(i=>G(`<path d="M${(i-1)*7},0 q-4,-6 0,-11 q4,-5 0,-11" fill="none" stroke="${PAL.whiteDeep}" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`,'ar-steam','', d(i*.7))).join(''),'',`translate(${x},${y}) scale(${s})`);
// tea glass (cha in a small glass) on a saucer
const cup=(x,y,s=1,tea=PAL.brick)=>at(x,y,s,()=>{const id=uid('o');return E(0,4,19,4.4,PAL.white)+thin('M-13,5.6 Q0,8.6 13,5.6',PAL.whiteDeep,1.2)+
  `<clipPath id="${id}"><path d="M-12,-20 L-9,3 L9,3 L12,-20 Z"/></clipPath>`+Pn('M-12,-20 L-9,3 L9,3 L12,-20 Z',PAL.skyLight)+`<g clip-path="url(#${id})">${Rn(-14,-13,28,18,tea)+Rn(4,-22,12,28,deep(tea))+En(0,-13,12,2,light(tea))}</g>`+
  thin('M-5,-1 L-5.4,2.5 M0,-1 V2.5 M5,-1 L5.4,2.5',deep(tea),1)+L(-8.2,-17,-6.8,-3,1.6,PAL.paperLight)+P('M-12,-20 L-9,3 L9,3 L12,-20')+E(0,-20,12,2.4,'none');});
// aluminium kettle with a top handle
const kettle=(x,y,s=1)=>at(x,y,s,()=>P('M13,-9 Q21,-12 25,-21 L28.5,-19 Q25,-7 15,-2',PAL.steel)+P('M-9,-20 Q0,-34 9,-20')+
  solid('M-15,0 Q-18,-17 -8,-20 H8 Q18,-17 15,0 Q0,3 -15,0 Z',PAL.steel,4)+thin('M-15.6,-9 Q0,-6 15.6,-9',PAL.steelDeep,1.2)+thin('M-10,-16 Q-12,-10 -10,-5',PAL.white,1.6)+E(0,-20.5,7.5,2.4,PAL.steel)+C(0,-23.5,2.2,PAL.steelDeep));
// enamel plate: white with a denim rim
const plate=(x,y,s=1,food='')=>at(x,y,s,()=>E(0,0,26,8,PAL.white)+Pn('M8,7.4 Q24,5 25.5,-1 Q26,4 16,7 Z',PAL.whiteDeep)+En(0,0,22.5,6.3,'none',`stroke="${PAL.denim}" stroke-width="${sw(1.4)}"`)+En(0,-.6,16.5,4.4,PAL.paperLight,`stroke="${PAL.whiteDeep}" stroke-width="${sw(1.2)}"`)+food);
const rice=()=>solid('M-14,-1 Q-13,-15 0,-16 Q13,-15 14,-1 Q0,1 -14,-1 Z',PAL.paperLight,4,2,PAL.white)+thin('M-8,-8 l1.6,-.6 M-3,-11 l1.6,.5 M2,-6 l1.5,-.7 M6,-11 l1.4,.6 M-1,-3 l1.6,-.4',PAL.creamDeep,1.1)+
  P('M9,-3 Q16,-9 20,-4 Q15,0 9,-3 Z',PAL.leaf)+P('M-20,-2 Q-17,-9 -11,-6 L-14,-1 Z',PAL.leafLight);
const coin=(x,y,cls='',dl=0)=>G(clipped('M-7,0 A7,7 0 1 0 7,0 A7,7 0 1 0 -7,0 Z',PAL.marigold,Pn('M2.5,-8 A7,7 0 0 1 2.5,8 L9,8 L9,-8 Z',PAL.marigoldDeep))+T(-.6,3.2,'৳',7.5,PAL.ink),cls,`translate(${x},${y})`,d(dl));
// taka note: colour by value (10 rose, 20 leaf, 50 marigold, 100 sky), a watermark oval and the value in two corners
const NOTEC={10:PAL.roseLight,20:PAL.leafLight,50:PAL.marigoldLight,100:PAL.skyLight,500:PAL.denimLight};
const note=(x,y,cls='',dl=0,rot=0,val='')=>{const c=NOTEC[val]||PAL.leafLight;return G(G(clipped('M-16,-9 H16 V9 H-16 Z',c,Rn(8,-10,9,20,deep(c)))+En(4,0,4.6,5,PAL.paperLight,`stroke="${deep(c)}" stroke-width="1"`)+thin('M-11,-2 H-3 M-11,1.5 H-5',deep(c),1)+(val?T(-9,-2.4,val,5.2,O,'font-weight="800"')+T(11,7,val,4.6,O):T(4,2.6,'৳',7,O)),'', `rotate(${rot})`),cls,`translate(${x},${y})`,d(dl));};
const bubble=(x,y,w,h,inner='',tail='l',cls='',dl=0,fill=PAL.paperLight)=>{const tx=tail==='l'?-w/2+10:w/2-10,td=tail==='l'?-6:6;
  return G(P(`M${-w/2+8},${-h/2} H${w/2-8} Q${w/2},${-h/2} ${w/2},${-h/2+8} V${h/2-8} Q${w/2},${h/2} ${w/2-8},${h/2} H${tx+6} L${tx+td},${h/2+9} L${tx-2},${h/2} H${-w/2+8} Q${-w/2},${h/2} ${-w/2},${h/2-8} V${-h/2+8} Q${-w/2},${-h/2} ${-w/2+8},${-h/2} Z`,fill)+inner,cls,`translate(${x},${y})`,d(dl));};
const qmark=(x,y,size=22,cls='ar-pop',dl=0,c=PAL.rose)=>G(T(0,size*.35,'?',size,c,`stroke="${O}" stroke-width="1.2" paint-order="stroke"`),cls,`translate(${x},${y})`,d(dl));
const check=(x,y,s=1,cls='ar-pop',dl=0)=>at(x,y,s,()=>C(0,0,13,PAL.green)+`<path d="M-6,0 L-2,5 L7,-5" fill="none" stroke="${PAL.paperLight}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,cls,d(dl));
const crossm=(x,y,s=1,cls='ar-pop',dl=0)=>at(x,y,s,()=>C(0,0,13,PAL.roseDeep)+`<path d="M-5,-5 L5,5 M5,-5 L-5,5" fill="none" stroke="${PAL.paperLight}" stroke-width="3.2" stroke-linecap="round"/>`,cls,d(dl));
// wall calendar: two rings, a coloured header, paper with its right edge in shadow
const calendar=(x,y,s=1,inner='',top=PAL.rose,paper=PAL.paperLight)=>at(x,y,s,()=>clipped('M-26,-19 Q-26,-24 -21,-24 H21 Q26,-24 26,-19 V21 Q26,26 21,26 H-21 Q-26,26 -26,21 Z',paper,Rn(16,-30,14,60,deep(paper))+Rn(-30,-30,60,18,top)+Rn(14,-30,16,18,deep(top)))+L(-26,-12,26,-12,1.5)+[-14,14].map(rx=>R(rx-1.6,-29,3.2,10,PAL.steel,1.6)).join('')+inner);
const grid=(hl=-1,hc=PAL.marigold)=>{let s='';for(let r=0;r<3;r++)for(let c=0;c<4;c++){const i=r*4+c;s+=Rn(-21+c*11,-4+r*9.5,8,7,i===hl?hc:PAL.paper,`rx="1.5" stroke="${i===hl?O:OS}" stroke-width="${sw(i===hl?1.4:.8)}"`)}return s;};
const arrowR=(x,y,len=26,c=PAL.rose,cls='',dl=0)=>G(Pw(`M0,-4 H${len-8} V-10 L${len},0 L${len-8},10 V4 H0 Z`,c,2)+thin(`M3,-1.5 H${len-10}`,light(c),1.2),cls,`translate(${x},${y})`,d(dl));
// cycle rickshaw (parked look by default in scenes that add ar-parked): green body, red seat, hood, spoked wheels
const rickshaw=(x,y,s=1)=>at(x,y,s,()=>{const wheel=(cx,cy,r)=>G(C(0,0,r,'none',`stroke-width="${sw(3)}"`)+Cn(0,0,r-1.2,'none',`stroke="${PAL.steel}" stroke-width="${sw(1.6)}"`)+G(L(-r,0,r,0,1,OS)+L(0,-r,0,r,1,OS)+L(-r*.7,-r*.7,r*.7,r*.7,1,OS)+L(-r*.7,r*.7,r*.7,-r*.7,1,OS),'ar-spin')+C(0,0,2.2,PAL.steelDeep),'',`translate(${cx},${cy})`);
  return L(-30,-4,-8,-22,2.6)+L(-30,-4,20,-4,2.6)+L(-8,-22,-8,-30,2.6)+R(-14,-33,12,4,PAL.ink,2)+thin('M-30,-4 L-36,-22 L-30,-24',O,2)+
   solid('M8,-38 Q10,-64 34,-62 Q42,-44 38,-20 L6,-20 Z',PAL.green,28)+thin('M12,-52 Q22,-60 34,-56 M10,-44 Q22,-52 38,-46',PAL.greenDeep,1.2)+thin('M14,-56 Q24,-60 32,-54',PAL.marigold,2)+
   solid('M6,-24 H40 V-14 H6 Z',PAL.rose,30)+thin('M10,-19 h3 M17,-19 h3 M24,-19 h3 M31,-19 h3',PAL.roseLight,1.2)+R(30,-16,12,14,PAL.green,2)+Cn(36,-9,2.2,PAL.marigold)+wheel(-30,-4,11)+wheel(22,-2,14);});
const bench=(x,y,w=60,h=14)=>G(R(-w/2+4,-h+6,5,h-2,PAL.woodDeep,1)+R(w/2-9,-h+6,5,h-2,PAL.woodDeep,1)+clipped(`M${-w/2+2},${-h} H${w/2-2} Q${w/2},${-h} ${w/2},${-h+2} V${-h+6} H${-w/2} V${-h+2} Q${-w/2},${-h} ${-w/2+2},${-h} Z`,PAL.wood,Rn(-w/2,-h+3.6,w,3,PAL.woodDeep))+thin(`M${-w/2+6},${-h+2} h6 M${w/4},${-h+2} h4`,PAL.woodDeep,1),'',`translate(${x},${y})`);
const chilli=(x,y,s=1,rot=0)=>at(x,y,s,()=>clipped('M-16,-4 Q0,10 18,-6 Q22,-10 18,-12 Q4,0 -14,-10 Z',PAL.rose,Pn('M-14,-4 Q0,8 18,-6 L20,4 L-16,4 Z',PAL.roseDeep))+thin('M-9,-6 Q2,0 12,-7',PAL.roseLight,1.2)+P('M-15,-7 Q-20,-12 -18,-16','none',`stroke="${PAL.leaf}" stroke-width="${sw(3)}"`)+P('M-16,-8 Q-13,-12 -10,-9',PAL.leaf),'','',` rotate(${rot})`);
const flame=(x,y,s=1,dl=0)=>at(x,y,s,()=>G(P('M0,0 Q-9,-6 -4,-16 Q-2,-10 0,-20 Q3,-11 6,-14 Q9,-5 0,0 Z',PAL.marigold)+Pn('M0,-2 Q-4,-5 -2,-10 Q0,-7 1,-12 Q4,-6 0,-2Z',PAL.marigoldLight),'ar-fl','',d(dl)));
const mango=(x,y,s=1)=>at(x,y,s,()=>solid('M0,-12 Q14,-12 13,2 Q10,12 -2,10 Q-12,6 -10,-4 Q-8,-12 0,-12 Z',PAL.marigold,4)+Pn('M-9,-2 Q-6,8 2,9 Q-4,4 -9,-2 Z',PAL.leafLight)+thin('M-5,-8 Q-8,-4 -7,0',PAL.marigoldLight,1.6)+P('M0,-12 Q4,-18 10,-17 Q6,-12 0,-12',PAL.leaf));
const banana=(x,y,s=1)=>at(x,y,s,()=>clipped('M-14,-8 Q-4,10 16,-4 Q18,-1 15,2 Q-4,16 -17,-5 Z',PAL.marigoldLight,Pn('M-16,-3 Q-4,13 16,0 L18,8 L-18,8 Z','#E9C98F'))+thin('M-12,-5 Q-2,8 13,-2',PAL.marigoldDeep,1)+P('M-14,-8 l-3,-2 l0,4 Z',PAL.woodDeep)+Cn(16.4,-3.4,1.2,PAL.woodDeep));
// rui fish: scales, fins, tail, gill line, eye
const fishG=(x,y,s=1,c=PAL.steel)=>at(x,y,s,()=>P('M-6,-8 Q0,-15 6,-9',deep(c))+P('M12,0 L22,-9 Q19,0 22,9 Z',c)+thin('M15,-2 L20,-6 M15,2 L20,6',deep(c),1)+
  clipped('M-18,0 Q-4,-12 12,0 Q-4,12 -18,0 Z',c,Pn('M-20,1.2 Q-4,7 14,.4 L14,12 L-20,12 Z',deep(c)))+
  thin('M-4,-4 q2,2 0,4 M0,-5 q2,2.5 0,5 M4,-4 q2,2 0,4',deep(c),1)+P('M-3,4 Q0,9 3,4',deep(c))+
  Cn(-11,-2,2.4,PAL.paperLight,`stroke="${O}" stroke-width="${sw(1)}"`)+Cn(-10.6,-2,1.3,O)+thin('M-7,-6 Q-5,0 -7,6',O,1.4));
const phoneG=(x,y,s=1)=>at(x,y,s,()=>clipped('M-11,-15 Q-11,-20 -6,-20 H6 Q11,-20 11,-15 V15 Q11,20 6,20 H-6 Q-11,20 -11,15 Z',PAL.denimDeep,Rn(6,-22,8,44,'#2B3D50'))+R(-8,-15,16,26,PAL.skyLight,2)+Pn('M2,-15 H8 V11 H-4 Z',PAL.sky)+Rn(-3,-18.2,6,1.4,PAL.denim,'rx=".7"')+C(0,15,2,PAL.denim));
// wall clock: wooden rim, cream face, ink hands
const clockG=(x,y,r=26,fast=1)=>G(C(0,0,r+3,PAL.wood)+Pn(`M${(r+3)*.3},${-(r+3)*.95} A${r+3},${r+3} 0 0 1 ${(r+3)*.3},${(r+3)*.95} L${r*.3},${r*.95} A${r},${r} 0 0 0 ${r*.3},${-r*.95} Z`,PAL.woodDeep)+C(0,0,r,PAL.paperLight)+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return L((Math.cos(a)*(r-3)).toFixed(1),(Math.sin(a)*(r-3)).toFixed(1),(Math.cos(a)*(r-(i%3?5:7))).toFixed(1),(Math.sin(a)*(r-(i%3?5:7))).toFixed(1),i%3?1.2:2,i%3?OS:O)}).join('')+
   G(L(0,0,0,-r*.5,3),'','','animation:ar-spin '+(12/fast)+'s linear infinite')+G(L(0,0,0,-r*.76,2,PAL.rose),'','','animation:ar-spin '+(2/fast)+'s linear infinite')+C(0,0,2.6,PAL.marigold),'',`translate(${x},${y})`);
const book=(x,y,s=1,c=PAL.green)=>at(x,y,s,()=>P('M-30,12 Q-14,6 0,12 Q14,6 30,12 L30,16 Q14,10 0,16 Q-14,10 -30,16 Z',c)+P('M0,-14 Q-14,-20 -30,-14 L-30,12 Q-14,6 0,12 Z',PAL.paperLight)+P('M0,-14 Q14,-20 30,-14 L30,12 Q14,6 0,12 Z',PAL.paperDeep)+thin('M-24,-8 Q-14,-12 -6,-8 M-24,-2 Q-14,-6 -6,-2 M-24,4 Q-14,0 -6,4 M6,-8 Q14,-12 24,-8 M6,-2 Q14,-6 24,-2 M6,4 Q14,0 24,4',PAL.creamDeep,1.2)+P('M14,-17 V-4 L17,-7 L20,-4 V-17',PAL.rose));
const box=(x,y,s=1)=>at(x,y,s,()=>solid('M-13,-12 H13 V10 H-13 Z',PAL.creamDeep,5)+P('M-13,-12 L-16,-17 H10 L13,-12',PAL.cream)+Rn(-3,-12,6,22,PAL.brickLight)+thin('M-3,-12 V10 M3,-12 V10',OS,1)+thin('M-10,2 h4 M-10,5 h2',PAL.woodDeep,1));
const tag=(x,y,inner='',cls='',dl=0)=>G(clipped('M-16,-10 H10 L20,0 L10,10 H-16 Z',PAL.marigoldLight,Pn('M6,-12 H24 V12 H6 Z','#E9C98F'))+C(12,0,2.2,PAL.paperLight)+inner,cls,`translate(${x},${y})`,d(dl));
const lamp=(x,y,lit,i=0)=>G((lit?G(Cn(0,9,13,PAL.marigoldLight,'opacity=".55"'),'ar-glow','',d(i*.27)):'')+
  L(0,-6,0,0,1.4)+R(-3.5,0,7,3,PAL.steelDeep,1)+E(0,9,5,6.2,lit?PAL.marigold:PAL.paper)+(lit?Cn(-1.5,7,1.5,PAL.marigoldLight):''),'',`translate(${x},${y})`);
// a wooden counter top with grain, full scene width
const counter=(y=100,c=PAL.wood)=>Rn(0,y,200,140-y,c)+Rn(0,y,200,5,light(c))+L(0,y,200,y,2)+L(0,y+5,200,y+5,1.2,OS)+thin(`M8,${y+14} H60 M80,${y+12} H140 M150,${y+20} H196 M20,${y+26} H90`,deep(c),1);
// paper flags on a string
const bunting=(x1,x2,y,sag=10,n=9,cols=[PAL.rose,PAL.marigold,PAL.green,PAL.sky,PAL.leaf])=>{let s=thin(`M${x1},${y} Q${(x1+x2)/2},${y+sag*2} ${x2},${y}`,OS,1.2);for(let i=0;i<n;i++){const t=(i+.5)/n,px=x1+(x2-x1)*t,py=y+sag*2*2*t*(1-t);s+=Pw(`M${(px-5).toFixed(1)},${py.toFixed(1)} L${(px+5).toFixed(1)},${py.toFixed(1)} L${px.toFixed(1)},${(py+11).toFixed(1)} Z`,cols[i%cols.length],1.5);}return s;};
// marigold garland: a string of blossoms
const garland=(x1,x2,y,sag=8,n=10)=>{let s=thin(`M${x1},${y} Q${(x1+x2)/2},${y+sag*2} ${x2},${y}`,PAL.leafDeep,1.4);for(let i=0;i<=n;i++){const t=i/n,px=x1+(x2-x1)*t,py=y+sag*2*2*t*(1-t);s+=Cn(px.toFixed(1),py.toFixed(1),3.6,i%2?PAL.marigoldDeep:PAL.marigold,`stroke="${O}" stroke-width="${sw(1.2)}"`)+Cn((px-.8).toFixed(1),(py-.8).toFixed(1),1,PAL.marigoldLight);}return s;};
// hurricane lamp with a soft glow
const lantern=(x,y,s=1,dl=0)=>at(x,y,s,()=>L(0,-14,0,-8,1.4)+P('M-7,-8 H7 L5,-5 H-5 Z',PAL.steelDeep)+G(Cn(0,3,11,PAL.marigoldLight,'opacity=".6"'),'ar-glow','',d(dl))+E(0,3,6.5,8,PAL.marigold)+Cn(-2,1,1.6,PAL.marigoldLight)+P('M-7,11 H7 L5,14 H-7 Z',PAL.steelDeep));
// mishti (sweets) box: white box with a rose lid band and string
const sweetbox=(x,y,s=1)=>at(x,y,s,()=>solid('M-18,-12 H18 V10 H-18 Z',PAL.white,8)+Rn(-18,-12,36,7,PAL.rose,`stroke="${O}" stroke-width="${sw(2)}"`)+L(-2,-12,-2,10,1.2,PAL.roseDeep)+L(2,-12,2,10,1.2,PAL.roseDeep)+[-12,-6,8,13].map(px=>Cn(px,3,2.8,PAL.brickLight,`stroke="${OS}" stroke-width="${sw(1)}"`)).join(''));
// balance scale (daripalla) for the market
const scales=(x,y,s=1)=>at(x,y,s,()=>R(-2,-30,4,30,PAL.woodDeep,1)+R(-12,-2,24,4,PAL.woodDeep,1)+L(-22,-28,22,-28,2)+thin('M-22,-28 L-28,-16 M-22,-28 L-16,-16 M22,-28 L16,-16 M22,-28 L28,-16',OS,1)+P('M-30,-16 Q-22,-9 -14,-16 Z',PAL.steel)+P('M14,-16 Q22,-9 30,-16 Z',PAL.steel)+C(0,-29,2,PAL.marigold));

/* ---------- Scene wrapper ---------- */
// scene backgrounds: soft, light tints from the palette so people read first
const BG={sky:PAL.skyLight,sun:'#F5E3C2',pink:PAL.roseLight,mint:PAL.greenLight,tea:PAL.marigoldLight,lilac:PAL.denimLight,night:PAL.night,peach:PAL.brickLight,aqua:'#EEF0E4',lemon:'#F8E2C8'};
// a clean frame: rounded clip, flat background, one ink outline (no paper dots)
function wrap(bg,inner){const id=uid('c');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140" class="ar-svg ar-scene" role="img" aria-hidden="true"><defs><clipPath id="${id}"><rect width="200" height="140" rx="14"/></clipPath></defs><g clip-path="url(#${id})"><rect width="200" height="140" fill="${bg}"/>${inner}</g><rect x="1" y="1" width="198" height="138" rx="13" fill="none" stroke="${O}" stroke-width="2"/></svg>`;}
const hills=(c=PAL.leafLight,y=104)=>Pw(`M-5,${y+8} Q30,${y-14} 70,${y} Q110,${y-18} 150,${y-2} Q180,${y-10} 205,${y} V145 H-5 Z`,c,1.5);
// CAST (set by scene(key,{cast})) swaps the scene's people for the story's own characters, in order of appearance
let CAST=null;
const sp=(id,x,y,s,o={})=>{let pid=id;if(CAST){if(!(id in CAST.m)){const used=Object.values(CAST.m);const want=CAST.list[CAST.n++];if(used.includes(id)){const orig=Object.keys(CAST.m).find(k=>CAST.m[k]===id);CAST.m[id]=orig&&!used.includes(orig)?orig:id;}else CAST.m[id]=(want&&IDS.includes(want)&&!used.includes(want))?want:id;}pid=CAST.m[id];}return person(pid,{x,y,s,...o});};

const SC={
morning:['#E1EEEE',()=>`<rect width="200" height="140" class="ar-skyM" fill="#E1EEEE"/>`+sun(100,64,15,'ar-rise')+hills()+G(P('M0,0 q4,-4 8,0 q4,-4 8,0','none','stroke-width="2"'),'ar-across','translate(100,30)')+house(160,112,.8,'#F8E2B6')+sp('didi',45,130,.6,{mood:'happy'})],
noon:['#A9C9CC',()=>sun(100,28,15)+ground(108,'#D6C6A8')+En(100,128,16,3.5,'rgba(0,0,0,.25)')+sp('rahim',100,128,.62,{arms:{r:[6,-84]}})+G(`<path d="M60,104 q3,-4 0,-8 q-3,-4 0,-8 M140,104 q3,-4 0,-8 q-3,-4 0,-8" stroke="#C17F1F" stroke-width="2" fill="none"/>`,'ar-float')],
evening:['#E8A33D',()=>`<rect width="200" height="140" class="ar-skyE" fill="#E8A33D"/>`+sun(70,60,16,'ar-set')+hills('#6F8F4E')+house(150,114,.85,'#5E524A','ar-lighton')+G(P('M0,0 q4,-4 8,0 q4,-4 8,0','none','stroke-width="2"'),'', 'translate(120,40)')],
night:[BG.night,()=>moon(150,34,15)+star(30,22)+star(70,40,3,.6)+star(110,18,3.5,1.1)+star(185,60,3,.3)+star(50,70,2.5,.9)+hills('#22564A',108)+house(70,118,.9,'#F8E2B6')+G(Cn(0,0,1.5,'#FFFBF5'),'ar-twinkle','translate(120,80)')],
today:[BG.sun,()=>sun(158,30,11)+calendar(85,76,1.2,grid(5,'#E8A33D')+G(C(-10,2,6.5,'none','stroke="#C9506A" stroke-width="2.5"'),'ar-pulse'))+G(P('M0,0 L-6,-10 H6 Z','#C9506A'),'ar-nu','translate(75,36)')],
tomorrow:[BG.sky,()=>calendar(52,74,.95,grid(),'#9AA3A3','#F8F4EC')+arrowR(86,74,30,'#6E9EA3','ar-nr')+calendar(150,74,1.05,grid(0,'#6E9EA3')+G(sun(0,0,5),'', 'translate(-15,-2) scale(.7)'),'#6E9EA3')],
yesterday:[BG.lilac,()=>calendar(150,74,.95,grid(),'#9AA3A3','#F8F4EC')+G(arrowR(0,0,30,'#4E6A86'),'ar-nl','translate(116,74) scale(-1,1)')+calendar(50,74,1.05,grid(11,'#4E6A86')+G(moon(0,0,6),'','translate(16,20)'),'#4E6A86','#EDE7DD')],
clock:[BG.peach,()=>clockG(100,70,40,1)],
week:[BG.mint,()=>L(14,46,186,46,1.6)+[0,1,2,3,4,5,6].map(i=>{const x=22+i*26;return G(L(0,-8,0,0,1.4)+R(-5,0,10,3,'#737C7D',1,'stroke-width="1.4"')+`<ellipse cx="0" cy="11" rx="7" ry="8.5" stroke="${O}" stroke-width="2" class="ar-lite" style="animation-delay:${i*.45}s" fill="#FFFBF5"/>`+R(-5,19,10,3,'#737C7D',1,'stroke-width="1.4"')+Cn(0,34,2.6,i===6?'#C9506A':'#22564A'),'',`translate(${x},54)`);}).join('')+G(R(-22,-11,44,22,'#C9506A',4,'stroke-width="2"')+R(-19,-8,38,16,'none',3,'stroke="#E8A33D" stroke-width="1.2"')+T(0,5.5,'7',15,'#F8E2B6'),'','translate(100,24)')+rosette(64,24,5)+rosette(136,24,5)+L(14,104,186,104,3,'#22564A')+thin('M22,110 H178',O,1,'stroke-dasharray="1.5 24.5"')],
hello:[BG.mint,()=>ground(118,'#D9E3C6')+sp('rahim',62,134,.75,{mood:'talk',arms:{r:[5,-82]},armCls:{r:'ar-salam'}})+sp('nusrat',140,134,.75,{mood:'happy',arms:{l:[-17,-33],r:[24,-86]},armCls:{r:'ar-wave'},cls:' '})+bubble(100,26,52,24,T(0,5,'salam',12),'l','ar-pop')],
hello_reply:[BG.mint,()=>ground(118,'#D9E3C6')+sp('rahim',58,134,.75,{mood:'happy',arms:{l:[-17,-33],r:[17,-33]}})+sp('nusrat',142,134,.75,{mood:'talk',arms:{l:[-17,-33],r:[-2,-54]}})+bubble(116,26,80,24,T(0,5,'walaikum',12),'r','ar-pop')+heart(118,62,.45,'#C9506A','ar-zz',.8)],
thank_god:[BG.sky,()=>sun(100,26,11)+ground(118,'#D9E3C6')+sp('khala',100,134,.82,{mood:'happy',arms:{l:[-7,-52],r:[7,-52]}})+sparkle(58,50,6)+sparkle(146,48,6,.6)+sparkle(152,88,4.5,1.2)],
goodbye:[BG.sky,()=>ground(118,'#D9E3C6')+house(40,118,.9)+sp('khala',62,134,.72,{arms:{r:[24,-86]},armCls:{r:'ar-wave'}})+sp('shafiq',120,134,.72,{arms:{l:[-24,-86]},armCls:{l:'ar-wave'},wrap:'ar-walkoff',cls:'ar-bob'})],
how_are_you:[BG.pink,()=>ground(118,'#F3D3DA')+sp('didi',58,134,.75,{mood:'talk'})+sp('man',142,134,.75,{mood:'happy',cls:' '})+bubble(80,28,40,28,T(0,8,'?',22,'#C9506A'),'l','ar-pop')+bubble(140,28,40,28,`<path d="M-8,-2 q8,10 16,0" stroke="${O}" stroke-width="2.5" fill="none"/>`+Cn(-6,-6,1.8,O)+Cn(6,-6,1.8,O),'r','ar-pop',1.2)],
fine:[BG.lemon,()=>ground(118,'#D9E3C6')+sp('rina',100,134,.8,{mood:'happy',arms:{l:[-17,-33],r:[24,-70]}})+sparkle(60,40,7)+sparkle(146,34,6,.5)+sparkle(150,80,5,1)+sparkle(54,86,5,1.4)],
name:[BG.tea,()=>ground(120,'#D6C6A8')+sp('rina',90,136,.82,{mood:'talk',arms:{r:[2,-50]}})+G(R(-14,-8,28,16,'#FFFBF5',3)+Rn(-14,-8,28,5,'#C9506A')+L(-8,4,8,4,2),'ar-wiggle','translate(96,92) scale(.8)')+bubble(150,36,58,26,L(-16,-3,16,-3,2.5,'#9AA3A3')+L(-16,5,6,5,2.5,'#9AA3A3'),'l','ar-pop')],
thanks:[BG.pink,()=>ground(118,'#F3D3DA')+sp('tourist',100,134,.78,{mood:'happy',arms:{l:[-2,-58],r:[3,-60]},cls:'ar-bow'})+heart(70,46,.8,'#C9506A','ar-zz')+heart(132,40,.6,'#C9506A','ar-zz',1.1)+heart(120,60,.5,'#C9506A','ar-zz',.5)],
sorry:[BG.lilac,()=>ground(118,'#D3DCE6')+sp('tuhin',95,134,.95,{mouth:'frown',eyes:'droop',arms:{l:[-3,-46],r:[3,-46]}})+G(P('M0,0 Q-4,6 0,8 Q4,6 0,0Z','#A9C9CC','stroke-width="1.5"'),'ar-fall','translate(110,52)')+G(P('M-10,0 L-4,-8 L0,0 Z M4,0 L8,-9 L14,0 Z','#EFE4CF'),'', 'translate(140,130)')],
confused:[BG.aqua,()=>ground(118,'#CFE3DA')+sp('tourist',100,134,.8,{mood:'think',arms:{r:[9,-90]}})+qmark(64,48,22)+qmark(140,40,26,'ar-pop',.6)+qmark(150,78,18,'ar-pop',1.2)],
slow:[BG.mint,()=>ground(112,'#D9E3C6')+G(G(P('M-30,0 Q-30,-8 -20,-8 L10,-8 Q16,-8 18,0 Z','#D6C6A8')+C(0,-18,14,'#C9506A')+P('M0,-18 m-7,0 a7,7 0 1 1 7,7 a4,4 0 1 1 -4,-4','none','stroke-width="2"')+L(-26,-8,-30,-20,2)+L(-22,-8,-23,-20,2)+Cn(-30,-21,2,O)+Cn(-23,-21,2,O),'','translate(100,112)'),'','','animation:ar-nudgeR 4s ease-in-out infinite')+bubble(130,44,56,28,T(0,6,'• • •',14),'l','ar-float')],
again:[BG.sun,()=>bubble(100,70,60,40,T(0,6,'abar',13),'l')+G(P('M-42,-10 A44,44 0 0 1 30,-32','none','stroke="#6E9EA3" stroke-width="5"')+P('M24,-40 L36,-30 L22,-26 Z','#6E9EA3','stroke-width="1.5"')+P('M42,10 A44,44 0 0 1 -30,32','none','stroke="#C9506A" stroke-width="5"')+P('M-24,40 L-36,30 L-22,26 Z','#C9506A','stroke-width="1.5"'),'ar-spin-o','translate(100,70)')],
learn:[BG.tea,()=>book(100,100,1.5)+['অ','আ','ক'].map((c,i)=>G(T(0,0,c,22,['#C9506A','#22564A','#6E9EA3'][i]),'ar-zz',`translate(${70+i*30},70)`,d(i*.8))).join('')],
dont_know:[BG.lilac,()=>ground(118,'#D3DCE6')+sp('boy',100,134,1.05,{mouth:'frown',arms:{l:[-26,-60],r:[26,-60]},cls:'ar-bob'})+bubble(146,34,34,28,T(0,8,'?',20,'#4E6A86'),'l','ar-pop')],
yes:[BG.mint,()=>sp('didi',85,150,1.15,{mood:'happy',headCls:'ar-nod'})+check(156,50,1.3)],
no:[BG.pink,()=>sp('shafiq',85,150,1.15,{mouth:'frown',headCls:'ar-shake',arms:{r:[24,-66]},armCls:{r:'ar-wave'}})+crossm(156,50,1.3)],
ok:[BG.lemon,()=>G(P('M-10,10 V-8 Q-10,-14 -4,-16 L0,-30 Q6,-32 7,-24 L5,-12 H18 Q24,-11 22,-4 L20,12 Q18,18 12,18 H-10 Z','#B5603F')+R(-24,-10,14,30,'#6E9EA3',3),'ar-pulse','translate(80,80) scale(1.4)')+check(150,52,1.1)],
tea:[BG.tea,()=>counter(100)+cup(110,96,1.6)+G(L(0,0,-6,38,3,'#B5603F'),'ar-glow','translate(86,34)')+G(kettle(0,0,1.1),'','translate(60,30) rotate(28)')+steam(116,52,1.2)+G(C(0,0,8,'#E8A33D')+Cn(-3,-2,1.1,dk('#E8A33D',.45))+Cn(3,2,1.1,dk('#E8A33D',.45))+Cn(2,-3,1.1,dk('#E8A33D',.45)),'','translate(160,108)')+G(C(0,0,8,'#E8A33D')+Cn(-2,2,1.1,dk('#E8A33D',.45))+Cn(3,-2,1.1,dk('#E8A33D',.45)),'','translate(176,112)')],
water:[BG.aqua,()=>G(P('M-14,-30 L-11,20 L11,20 L14,-30','#FFFBF5aa')+G(Pn('M-13,-18 L-10.6,19 L10.6,19 L13,-18 Z','#A9C9CC'),'ar-fillup')+P('M-14,-30 L-11,20 L11,20 L14,-30','none'),'','translate(110,100) scale(1.3)')+G(P('M-12,-16 Q-16,8 0,10 Q16,8 12,-16 Z','#9AA3A3')+P('M-12,-16 L-20,-22','none','stroke-width="4"')+P('M12,-10 Q22,-8 16,4','none','stroke-width="3"'),'', 'translate(64,42) rotate(35)')+G(L(0,0,0,30,3,'#A9C9CC'),'ar-twinkle','translate(108,30)')],
rice:[BG.peach,()=>counter(96,'#D6C6A8')+plate(84,104,1.7,rice())+steam(84,62,1.1)+G(E(0,0,15,5.5,'#FFFBF5')+Pn('M4,5 Q14,3 15,-1 Q15,4 8,5.4 Z',SHADE)+En(0,-1,11,3.4,'#E8A33D','stroke="'+O+'" stroke-width="1"')+thin('M-5,-1 h2 M2,-2 h2',dk('#E8A33D',.4),1),'','translate(156,108) scale(1.2)')+chilli(150,86,.5,-20)],
fish:['#A9C9CC',()=>G(fishG(0,0,1.6,'#A9C9CC'),'ar-nr','translate(96,70)')+[0,1,2].map(i=>G(C(0,0,3,'none','stroke-width="1.8"'),'ar-zz',`translate(${70-i*4},${60-i*6})`,d(i*.6))).join('')+P('M0,120 Q25,112 50,120 T100,120 T150,120 T200,120 V140 H0 Z','#A9C9CC')],
egg:[BG.lemon,()=>counter(104,'#B5603F')+G(E(0,0,40,11,'#5E524A')+En(0,-1,34,8,'#5E524A')+L(36,-2,70,-10,6,O)+L(48,-5,66,-9,3,'#8A5A3A')+P('M-20,-3 Q-24,-12 -12,-12 Q-6,-17 4,-12 Q16,-14 14,-4 Q10,4 -4,3 Q-18,4 -20,-3 Z','#FFFBF5','stroke-width="2"')+C(-3,-6,6.5,'#E8A33D','stroke-width="2"')+Cn(-5,-8,1.8,'#F8E2B6')+thin('M6,-8 q3,1 4,4',dk('#EDE7DD',.3),1),'','translate(80,104)')+[0,1,2].map(i=>G(P('M0,0 q3,-4 0,-8','none','stroke-width="2"'),'ar-steam',`translate(${62+i*16},84)`,d(i*.4))).join('')+G(solid('M-18,0 Q-18,-10 0,-10 Q18,-10 18,0 Q0,6 -18,0 Z','#E8A33D',4)+thin('M-12,-4 q6,-3 12,0 q6,-3 10,0',dk('#E8A33D',.35),1),'','translate(160,98)')+G(E(0,0,11,14,'#F6EFE3')+Pn('M4,-12 A11,14 0 0 1 4,12 A10,13 0 0 0 4,-12 Z',SHADE),'ar-bounce','translate(160,56)')],
fruit:[BG.sun,()=>counter(112,'#B5603F')+G(solid('M-44,-6 L44,-6 L36,22 L-36,22 Z','#C17F1F',20)+`<path d="M-41,2 H41 M-39,10 H39 M-37,17 H37" stroke="#6B432A" stroke-width="1.4"/><path d="M-30,-6 L-27,22 M-15,-6 L-13,22 M0,-6 V22 M15,-6 L13,22 M30,-6 L27,22" stroke="#6B432A" stroke-width="1"/>`+P('M-46,-8 Q0,-12 46,-8','none','stroke-width="3.5"'),'','translate(100,104)')+G(mango(0,0,1.5),'ar-bounce','translate(76,84)')+G(banana(0,0,1.4),'ar-bounce','translate(120,84)','animation-delay:.35s')+mango(100,90,1.1)+[0,1,2,3].map(i=>C(140+i*6-(i>1?9:0),70+(i>1?7:0),4,'#C9506A','stroke-width="1.6"')+Cn(139+i*6-(i>1?9:0),69+(i>1?7:0),1,'#FFFBF5','opacity=".7"')).join('')+thin('M143,66 Q148,56 156,58',O,1.4)],
spicy:[BG.pink,()=>chilli(98,92,2.3,-8)+flame(70,64,1.2)+flame(100,56,1.5,.15)+flame(130,62,1.2,.3)],
sweet:[BG.pink,()=>G(P('M-36,-4 Q-34,22 0,24 Q34,22 36,-4 Z','#FFFBF5')+E(0,-4,36,7,'#F8E2B6'),'','translate(100,100)')+C(84,90,10,'#FFFBF5')+C(104,88,10,'#FFFBF5')+C(94,80,10,'#EBC9B8')+C(116,82,9,'#FFFBF5')+sparkle(60,50,7)+sparkle(140,44,6,.6)+sparkle(150,76,5,1.2)],
hungry:[BG.peach,()=>ground(118,'#D6C6A8')+sp('tuhin',80,134,1,{mouth:'frown',arms:{l:[-5,-40],r:[5,-40]}})+G(`<path d="M-14,0 l4,-4 l4,4 l4,-4 l4,4" stroke="#C9506A" stroke-width="2.5" fill="none"/>`,'ar-pulse','translate(80,94)')+plate(150,116,1)+qmark(150,90,16)],
thirsty:['#F8E2B6',()=>sun(160,28,14)+ground(118,'#D6C6A8')+sp('babul',80,134,.82,{mouth:'tongue',eyes:'droop'})+G(P('M0,0 Q-3,5 0,7 Q3,5 0,0Z','#A9C9CC','stroke-width="1.3"'),'ar-fall','translate(70,52)')+G(P('M-9,-18 L-7,10 L7,10 L9,-18','#FFFBF5aa'),'', 'translate(146,110)')],
full:[BG.mint,()=>ground(118,'#D9E3C6')+sp({...LOOK.shafiq,top:'#EFE4CF'},84,134,.85,{mood:'happy',arms:{l:[-8,-42],r:[10,-40]},extra:E(0,-40,15,12,'#EFE4CF')})+plate(150,118,.9)+T(150,80,'aah!',15,'#22564A','class="ar-float"')],
delicious:[BG.pink,()=>ground(118,'#F3D3DA')+sp('rina',82,134,.85,{mood:'happy',arms:{r:[4,-68],l:[-17,-33]}})+plate(146,118,.9,rice())+sparkle(122,46,7)+sparkle(52,40,6,.5)+heart(140,72,.7)],
eat:[BG.tea,()=>Rn(0,108,200,32,'#B5603F')+L(0,108,200,108,2.5)+sp('rahim',88,124,.8,{arms:{l:[-17,-38],r:[3,-70]},armCls:{r:'ar-gest'}})+plate(140,112,.9,rice())],
cook:[BG.peach,()=>G(R(-30,0,60,26,'#B5603F',6)+Rn(-14,4,28,12,'#2B2421','rx="4"'),'','translate(100,104)')+flame(90,112,.8)+flame(100,110,1,.2)+flame(110,112,.8,.1)+G(P('M-28,-26 Q-30,0 0,2 Q30,0 28,-26 Z','#737C7D'),'','translate(100,102)')+G(E(0,0,30,5,'#9AA3A3')+C(0,-6,4,O),'ar-bob','translate(100,74)')+steam(100,64)],
bill:[BG.lemon,()=>G(R(-30,-6,60,20,'#5E524A',4)+G(R(-20,0,40,62,'#FFFBF5',2)+`<path d="M-12,12 H12 M-12,22 H8 M-12,32 H12" stroke="#9AA3A3" stroke-width="2.5"/>`+T(0,52,'৳ 120',11),'ar-grow'),'','translate(100,30)')],
money:[BG.mint,()=>counter(104,'#8A5A3A')+G(solid('M-40,-14 H40 L36,14 H-36 Z','#6B432A',20)+Rn(-34,-10,68,4,'#6B432A')+thin('M-30,4 H30',dk('#6B432A',.4),1)+R(-6,2,12,6,'#E8A33D',2,'stroke-width="1.4"'),'','translate(100,112)')+note(78,92,'ar-drop',0,-10,'20')+note(118,88,'ar-drop',.6,12,'50')+note(98,80,'ar-drop',1.2,-4,'10')+coin(140,98,'ar-drop',1.1)+coin(60,100,'ar-drop',1.5)],
price:[BG.sun,()=>L(120,10,120,38,2)+G(tag(0,0,T(-4,5,'৳ ?',12)),'ar-swing','translate(120,52) scale(1.6)',org(0,-14))+mango(60,92,2)],
bargain:[BG.peach,()=>ground(120,'#D6C6A8')+sp('tourist',38,136,.7,{mood:'talk'})+sp('babul',162,136,.7,{mood:'think'})+G(tag(0,0,T(-3,5,'100',11)),'', 'translate(100,46) scale(1.3)')+G(L(-18,0,16,0,3,'#A23A52'),'ar-cross','translate(96,52)')+G(tag(0,0,T(-3,5,'80',11)),'ar-later','translate(100,84) scale(1.3)')+G(P('M0,0 l-6,-7 h12 z','#A23A52'),'ar-nu','translate(132,70)')],
buy:[BG.pink,()=>G(P('M-24,-20 H24 L28,24 H-28 Z','#C9506A')+P('M-12,-20 Q-12,-34 0,-34 Q12,-34 12,-20','none','stroke-width="3"')+C(-10,-24,6,'#6F8F4E')+C(6,-26,7,'#C9506A'),'ar-bounce','translate(80,92)')+coin(148,70,'ar-take',0)+G(arrowR(0,0,22,'#6E9EA3'),'ar-nl','translate(146,100) scale(-1,1)')],
numbers:[BG.aqua,()=>L(0,34,200,30,1.6)+['1','2','3','4','5'].map((n,i)=>{const c=['#C9506A','#E8A33D','#6E9EA3','#22564A','#4E6A86'][i];return G(L(0,-30,0,-16,1.4)+`<path d="M-15,-16 H15 V12 Q0,22 -15,12 Z" fill="${c}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`+Pn('M5,-16 H15 V12 Q10,15.5 5,17 Z',SHADE)+`<path d="M-11,-12 H11 V10 Q0,17 -11,10 Z" fill="none" stroke="#F8E2B6" stroke-width="1" stroke-dasharray="1.4 1.8"/>`+T(0,7,n,19,'#F8E2B6',`stroke="${O}" stroke-width=".8"`),'ar-pop',`translate(${24+i*38},${62+((i%2)*6)})`,'animation-duration:5s;animation-delay:'+(i*.5)+'s');}).join('')+counter(112,'#B5603F')],
count:[BG.lemon,()=>counter(96)+[0,1,2,3,4].map(i=>G(C(0,0,11,'#E8A33D')+Cn(0,0,8,'none',`stroke="${dk('#E8A33D',.35)}" stroke-width="1" stroke-dasharray="1.5 2"`)+[[-3,-3],[3,-3],[0,3]].map(([a,b])=>Cn(a,b,1,dk('#E8A33D',.45))).join('')+Pn('M4,-10 A11,11 0 0 1 4,10 A9,9 0 0 0 4,-10 Z',SHADE),'ar-pop',`translate(${36+i*32},${70})`,'animation-duration:5s;animation-delay:'+(i*.5)+'s')+T(36+i*32,122,String(i+1),15,'#22564A')).join('')+G(P('M0,0 l-5,-7 h10 z','#C9506A'),'ar-nr','translate(20,74) rotate(-90)')],
family:[BG.tea,()=>house(100,104,1.5,'#F8E2B6')+ground(112,'#D9E3C6')+sp('dadu',36,132,.62)+sp('shafiq',80,132,.68,{mood:'happy',cls:' '})+sp('didi',122,132,.66,{mood:'happy',cls:' '})+sp('tuhin',164,132,.5,{mood:'happy'})+heart(100,22,1)],
mother:[BG.pink,()=>ground(118,'#F3D3DA')+sp('didi',90,134,.85,{mood:'happy',cls:' ',arms:{l:[-6,-44],r:[22,-46]}})+sp('girl',122,134,.48,{mood:'happy',cls:' ',arms:{l:[-22,-60]}})+heart(150,40,.9)],
father:[BG.sky,()=>ground(118,'#D9E3C6')+sp('man',84,134,.85,{mood:'happy',cls:' ',arms:{r:[24,-40]}})+sp('boy',122,134,.5,{mood:'happy',arms:{l:[-22,-46]}})+heart(150,36,.9)],
brother:[BG.sky,()=>ground(118,'#D9E3C6')+sp('man',78,134,.82,{mood:'happy',cls:' ',arms:{r:[22,-58]}})+sp('boy',124,134,.62,{mood:'happy'})],
sister:[BG.pink,()=>ground(118,'#F3D3DA')+sp('woman',78,134,.82,{mood:'happy',cls:' ',arms:{r:[22,-58]}})+sp('girl',124,134,.62,{mood:'happy'})],
child:[BG.lemon,()=>ground(118,'#D9E3C6')+sp('girl',90,134,.95,{mood:'happy',cls:' ',arms:{r:[26,-44]}})+G(C(0,0,9,'#C9506A')+P('M-9,0 H9','none','stroke="#FFFBF5" stroke-width="2"'),'ar-ball','translate(128,104)')],
friend:[BG.aqua,()=>ground(118,'#CFE3DA')+sp('rina',66,134,.8,{mood:'happy',cls:' ',arms:{r:[20,-90]},armCls:{r:'ar-h5r'}})+sp('nusrat',134,134,.8,{mood:'happy',cls:' ',arms:{l:[-20,-90]},armCls:{l:'ar-h5l'}})+sparkle(100,34,9,0)],
married:[BG.pink,()=>ground(118,'#F3D3DA')+sp('bride',76,134,.8,{mood:'happy',cls:' '})+sp({...LOOK.shafiq,beard:null,top:'#F8E2B6'},124,134,.82,{mood:'happy',cls:' '})+heart(100,30,.8,'#C9506A','ar-zz')+heart(84,40,.6,'#C9506A','ar-zz',1)+heart(118,40,.6,'#C9506A','ar-zz',.5)],
age:[BG.lilac,()=>G(R(-36,-14,72,30,'#EBC9B8',6)+P('M-36,-4 Q-24,4 -12,-4 Q0,4 12,-4 Q24,4 36,-4','none','stroke="#FFFBF5" stroke-width="4"')+R(-40,16,80,6,'#FFFBF5',3),'','translate(100,104)')+[-20,0,20].map((x,i)=>R(96+x,72,8,18,['#6E9EA3','#C9506A','#E8A33D'][i],2)+flame(100+x,72,.6,i*.15)).join('')+sparkle(46,40,6)+sparkle(156,36,6,.7)],
home:[BG.sky,()=>cloud(40,30)+cloud(160,24,.8)+ground(112,'#D9E3C6')+house(110,112,1.6)+G(sp('nusrat',0,0,.55),'ar-walkin','translate(170,130)')],
market:[BG.sun,()=>ground(118,'#D6C6A8')+[30,100,170].map((x,i)=>G(R(-30,-6,60,26,'#8A5A3A',2)+P('M-34,-30 H34 L30,-14 H-30 Z',['#C9506A','#6E9EA3','#E8A33D'][i])+R(-26,-56,3,50,'#6B432A',0)+R(23,-56,3,50,'#6B432A',0)+[...'012'].map(j=>C(-14+j*14,-10,6,['#C9506A','#6F8F4E','#E8A33D'][(i+(+j))%3])).join(''),'',`translate(${x},104)`)).join('')+sp('woman',100,138,.45,{cls:'ar-bob'})],
shop:[BG.tea,()=>G(R(-62,-70,124,90,'#6E9EA3',4)+R(-54,-50,108,62,'#6B432A',2)+[0,1].map(r=>L(-54,-28+r*22,54,-28+r*22,2.5)).join('')+[...'0123'].map(i=>R(-46+i*26,-46,12,16,['#C9506A','#E8A33D','#A9C9CC','#6F8F4E'][i],2)).join('')+G(Rn(-54,-50,108,62,'#9AA3A3')+`<path d="M-54,-40 H54 M-54,-30 H54 M-54,-20 H54 M-54,-10 H54 M-54,0 H54" stroke="#9AA3A3" stroke-width="2"/>`+R(-54,-50,108,62,'none',2),'ar-shutter')+R(-62,-84,124,18,'#C9506A',4)+T(0,-70,'dokan',13,'#FFFBF5'),'','translate(100,108)')+ground(122,'#D6C6A8')],
rickshaw:[BG.sky,()=>cloud(150,28)+road(110)+G(rickshaw(0,0,1.2)+sp('rahim',-10,-8,.45,{sit:1,cls:' ',arms:{l:[-20,-38],r:[-14,-40]}}),'ar-across','translate(100,116)')],
left_right:[BG.mint,()=>ground(122,'#D9E3C6')+R(96,40,8,84,'#8A5A3A',1)+G(arrowR(0,0,44,'#6E9EA3'),'ar-nr','translate(104,62)')+G(arrowR(0,0,44,'#C9506A'),'ar-nr','translate(96,88) scale(-1,1)','animation-delay:.4s')+G(arrowR(0,0,30,'#E8A33D'),'','translate(100,40) rotate(-90)')],
stop:[BG.peach,()=>road(112)+G(rickshaw(0,0,.95),'ar-stopin','translate(70,120)')+G(sp('nusrat',0,0,.68,{arms:{r:[-22,-62]},flip:1}),'','translate(160,130)')+G(R(-10,-12,20,24,'#A23A52',6)+P('M-5,5 V-5 M0,5 V-7 M5,5 V-5','none','stroke="#FFFBF5" stroke-width="2.5"'),'ar-pulse','translate(128,52)')],
near_far:[BG.sky,()=>Rn(0,70,200,70,'#D9E3C6')+L(0,70,200,70,2.5)+P('M88,70 L112,70 L170,140 L30,140 Z','#D6C6A8')+house(150,74,.35)+sp('man',112,76,.18,{arms:{r:[24,-86]},armCls:{r:'ar-wave'}})+sp('rina',60,136,.8,{mood:'happy',arms:{r:[30,-72]}})+G(arrowR(0,0,26,'#C9506A'),'ar-nu','translate(120,110) rotate(-55)')],
lost:[BG.lilac,()=>ground(122,'#D3DCE6')+`<path d="M20,110 C40,60 80,120 100,80 S160,40 150,100 S60,60 40,30" fill="none" stroke="#4E6A86" stroke-width="2.5" stroke-dasharray="5 6"/>`+sp('tourist',100,136,.72,{mood:'think'})+qmark(150,40,22)+qmark(48,52,18,'ar-pop',.8)],
where:[BG.tea,()=>G(R(-60,-40,120,80,'#EFE4CF',4)+`<path d="M-60,-10 Q-20,-20 0,0 T60,10 M-20,-40 Q-10,0 -30,40 M20,-40 Q30,0 40,40" stroke="#D9E3C6" stroke-width="4" fill="none"/>`,'','translate(100,74)')+G(P('M0,0 C-8,-10 -8,-20 0,-20 C8,-20 8,-10 0,0 Z','#C9506A')+Cn(0,-14,3,'#FFFBF5'),'ar-bounce','translate(128,80)')+G(C(0,0,14,'#FFFBF566','stroke-width="3.5"')+L(10,10,22,22,5),'ar-sweep','translate(84,62)')],
here_there:[BG.mint,()=>Rn(0,96,200,44,'#D9E3C6')+L(0,96,200,96,2.5)+sp('didi',56,128,.75,{arms:{r:[20,-22]}})+P('M66,126 l8,6 m0,-6 l-8,6','none','stroke="#C9506A" stroke-width="3"')+G(L(0,0,0,-30,2.5)+P('M0,-30 L16,-24 L0,-18 Z','#C9506A'),'ar-wiggle','translate(162,100)')+G(P('M0,0 l-5,-7 h10 z','#C9506A'),'ar-nu','translate(70,108)')],
come:[BG.sky,()=>ground(118,'#D9E3C6')+sp('khala',50,134,.75,{mood:'talk',arms:{r:[24,-58]},armCls:{r:'ar-wave'}})+G(sp('tuhin',0,0,.7,{cls:'ar-bob'}),'ar-walkin','translate(120,134)')+G(arrowR(0,0,22,'#6E9EA3'),'ar-nl','translate(170,40) scale(-1,1)')],
go:[BG.sky,()=>road(112)+G(sp('rina',0,0,.7,{cls:'ar-bob'}),'ar-walkoff','translate(70,128)')+G(arrowR(0,0,30,'#C9506A'),'ar-nr','translate(140,40)')],
phone:[BG.aqua,()=>G(phoneG(0,0,1.8),'ar-buzz','translate(100,72)')+[1,2].map(i=>G(P(`M${18+i*8},-14 Q${26+i*10},0 ${18+i*8},14 M${-18-i*8},-14 Q${-26-i*10},0 ${-18-i*8},14`,'none','stroke="#C9506A" stroke-width="3"'),'ar-twinkle','translate(100,72)',d(i*.3))).join('')],
busy:[BG.peach,()=>R(40,92,120,8,'#8A5A3A',2)+sp('nusrat',100,140,.7,{arms:{l:[-14,-48],r:[14,-48]},armCls:{l:'ar-gest',r:'ar-wave'}})+clockG(160,36,16,3)+[0,1,2].map(i=>G(R(-8,-10,16,20,'#FFFBF5',1)+L(-4,-4,4,-4,1.5)+L(-4,1,4,1,1.5),'ar-zz',`translate(${50+i*16},60)`,d(i*.6))).join('')],
tired:[BG.lilac,()=>ground(118,'#D3DCE6')+sp('shafiq',90,134,.85,{mouth:'o',eyes:'droop',cls:'ar-breathe',arms:{r:[4,-68]}})+['z','z','Z'].map((z,i)=>G(T(0,0,z,12+i*4,'#4E6A86'),'ar-zz',`translate(${118+i*8},${56-i*10})`,d(i*.7))).join('')],
happy:[BG.lemon,()=>ground(118,'#D9E3C6')+sp('girl',100,134,1,{mood:'happy',cls:'ar-jump'})+sparkle(56,38,7)+sparkle(146,46,7,.6)+sparkle(150,90,5,1.1)+sparkle(50,92,5,1.6)],
sick:['#D9E3C6',()=>ground(118,'#D9E3C6')+sp({...LOOK.man,skin:'#8A5A3A'},90,134,.85,{mouth:'frown',eyes:'droop'})+L(96,64,112,58,2.5,'#A23A52')+G(`<path d="M-16,0 q4,-5 8,0 t8,0 t8,0 t8,0" stroke="#6F8F4E" stroke-width="2.5" fill="none"/>`,'ar-shake','translate(90,46)')+G(E(0,0,10,6,'#A9C9CC'),'', 'translate(84,38)')],
think:[BG.aqua,()=>ground(122,'#CFE3DA')+sp('rina',70,138,.85,{mood:'think'})+G(P('M-30,0 Q-34,-22 -12,-24 Q0,-38 18,-26 Q36,-26 32,-4 Q34,14 10,12 Q-6,20 -18,12 Q-36,14 -30,0 Z','#FFFBF5')+G(C(0,-8,8,'#E8A33D')+R(-4,0,8,6,'#9AA3A3',1,'stroke-width="2"'),'ar-twinkle'),'','translate(142,44)')],
like:[BG.pink,()=>ground(118,'#F3D3DA')+sp('rina',84,134,.8,{mood:'happy',cls:' ',arms:{l:[-17,-33],r:[14,-52]},extra:G(cup(0,0,.42),'','translate(15,-48)')})+heart(130,56,.9,'#C9506A','ar-zz')+heart(146,40,.6,'#C9506A','ar-zz',.9)+heart(118,40,.5,'#C9506A','ar-zz',1.6)+G(P('M-10,10 V-8 Q-10,-14 -4,-16 L0,-30 Q6,-32 7,-24 L5,-12 H18 Q24,-11 22,-4 L20,12 Q18,18 12,18 H-10 Z','#B5603F')+thin('M5,-4 H18 M5,4 H17',O,1)+R(-24,-10,14,30,'#6E9EA3',3),'ar-bounce','translate(160,92) scale(.65)')],
work:[BG.sky,()=>R(30,100,140,8,'#8A5A3A',2)+G(R(-30,-34,60,38,'#3A5068',4)+R(-25,-29,50,28,'#A9C9CC',2,'stroke-width="2"')+`<g class="ar-twinkle"><path d="M-18,-20 H10 M-18,-13 H16 M-18,-6 H4" stroke="#22564A" stroke-width="2.5"/></g>`+P('M-40,4 H40 L34,12 H-34 Z','#9AA3A3'),'','translate(96,92)')+cup(156,96,.7)+steam(156,74,.6)],
student:[BG.lemon,()=>ground(118,'#D9E3C6')+G(R(-34,-50,68,50,'#E8A33D',2)+P('M-40,-48 L0,-70 L40,-48 Z','#C9506A')+R(-8,-24,16,24,'#8E4630',2)+R(-26,-38,12,10,'#A9C9CC',1)+R(14,-38,12,10,'#A9C9CC',1)+L(0,-70,0,-84,2)+P('M0,-84 L14,-80 L0,-76 Z','#2F6F5E','stroke-width="1.8"'),'','translate(150,118)')+G(sp('tuhin',0,0,.85,{cls:'ar-bob',arms:{r:[17,-40]}})+G(R(-6,-8,14,12,'#6E9EA3',1),'','translate(18,-36)'),'','translate(62,134)')],
what:[BG.lemon,()=>bubble(100,62,90,64,T(0,12,'ki?',30,'#C9506A'),'l','ar-float')],
who:[BG.lilac,()=>G(R(-26,-50,52,96,'#8E4630',3)+Cn(16,0,3,'#E8A33D'),'','translate(70,100)')+G(sp({...LOOK.man,skin:'#5E524A',top:'#5E524A',pants:'#5E524A',hairC:'#5E524A'},0,0,.75),'','translate(140,138)')+qmark(140,32,26)+G(`<path d="M-10,-6 l-6,-4 M-10,0 h-8 M-10,6 l-6,4" stroke="${O}" stroke-width="2.5"/>`,'ar-twinkle','translate(66,70)')],
this_that:[BG.tea,()=>Rn(0,112,200,28,'#B5603F')+L(0,112,200,112,2.5)+cup(56,106,1.3)+cup(158,94,.6)+G(G(arrowR(0,0,22,'#C9506A'),'','translate(56,56) rotate(90)'),'ar-a1')+G(G(arrowR(0,0,18,'#6E9EA3'),'','translate(158,58) rotate(90)'),'ar-a2')+G(T(0,0,'eTa',14,'#C9506A'),'ar-a1','translate(56,40)')+G(T(0,0,'oTa',14,'#6E9EA3'),'ar-a2','translate(158,40)')],
give:[BG.mint,()=>ground(122,'#D9E3C6')+sp('didi',46,136,.72,{arms:{r:[24,-50]}})+sp('rahim',154,136,.72,{arms:{l:[-24,-50]}})+G(cup(0,0,.6),'ar-give','translate(76,100)')],
take:[BG.peach,()=>R(110,96,80,8,'#8A5A3A',2)+sp('nusrat',52,136,.72,{arms:{r:[26,-52]}})+G(box(0,0,1),'ar-take','translate(150,84)')],
see:[BG.aqua,()=>G(P('M-50,0 Q0,-40 50,0 Q0,40 -50,0 Z','#FFFBF5','stroke-width="3"')+G(C(0,0,15,'#6B432A')+Cn(0,0,7,O)+Cn(4,-4,3,'#FFFBF5'),'ar-look'),'ar-blink','translate(100,70)')],
hear:[BG.pink,()=>G(P('M-10,-30 Q20,-34 22,-6 Q22,10 6,16 Q4,28 -8,28 Q-16,26 -14,18','#B5603F','stroke-width="3"')+P('M-2,-18 Q10,-18 10,-6 Q10,2 2,4','none'),'','translate(70,70) scale(1.4)')+[0,1,2].map(i=>G(P(`M${20+i*12},-16 Q${28+i*14},0 ${20+i*12},16`,'none','stroke="#C9506A" stroke-width="3"'),'ar-twinkle','translate(120,70)',d(i*.3))).join('')],
sit:[BG.tea,()=>ground(122,'#D6C6A8')+bench(100,124,96,30)+G(sp('rahim',0,0,.8,{sit:1,mood:'idle'}),'ar-sitdown','translate(100,124)')+cup(150,92,.5)],
sleep:[BG.night,()=>moon(160,28,12)+star(40,20)+star(110,30,3,.5)+G(R(-60,-10,120,26,'#C9506A',6)+R(-66,-30,10,50,'#8A5A3A',3)+R(56,-18,10,38,'#8A5A3A',3)+E(-38,-14,14,7,'#FFFBF5')+C(-38,-24,10,'#B5603F')+P('M-38,-24 m-5,1 q2,2 4,0 m2,0 q2,2 4,0','none','stroke-width="1.6"')+P('M-48,-26 Q-46,-38 -36,-35 Q-28,-36 -28,-26 Q-34,-32 -48,-26 Z','#2B2421')+P('M-30,-12 Q10,-22 56,-12 L56,8 L-30,8 Z','#6E9EA3'),'','translate(100,104)')+['z','z','Z'].map((z,i)=>G(T(0,0,z,12+i*4,'#F8E2B6'),'ar-zz',`translate(${72+i*8},${64-i*10})`,d(i*.7))).join('')],
open_close:[BG.sun,()=>G(R(-30,-90,60,90,'#F8E2B6',2)+G(R(-30,-90,60,90,'#6E9EA3',2)+Cn(20,-44,3.5,'#E8A33D',S())+R(-22,-80,44,30,'#6E9EA3',2,'stroke-width="1.8"'),'ar-door'),'','translate(100,124)')+ground(124,'#D6C6A8')],
wait:[BG.lilac,()=>ground(120,'#D3DCE6')+sp('nusrat',70,136,.8,{arms:{l:[-6,-40],r:[6,-40]},cls:' '})+G(P('M-14,-22 H14 M-14,22 H14','none','stroke-width="4"')+P('M-11,-22 Q-11,-4 0,0 Q11,-4 11,-22 Z','#FFFBF5')+P('M-11,22 Q-11,4 0,0 Q11,4 11,22 Z','#FFFBF5')+Pn('M-7,18 Q0,8 7,18 Z','#E8A33D'),'ar-hour','translate(146,70) scale(1.3)')],
help:[BG.mint,()=>ground(122,'#D9E3C6')+G(sp('shafiq',-34,0,.7,{arms:{r:[24,-60]}})+sp('man',34,0,.7,{arms:{l:[-24,-60]}})+box(0,-48,1.3),'ar-bob','translate(100,136)')+heart(100,24,.7)],
read_write:[BG.tea,()=>G(R(-50,-36,100,72,'#FFFBF5',4)+`<path d="M-40,-20 H40 M-40,-4 H40 M-40,12 H40" stroke="#E1EEEE" stroke-width="2"/>`+P('M-36,-8 q8,-10 14,0 t14,0 t14,0 t14,0 t14,0','none','class="ar-dash" stroke="#22564A" stroke-width="3"'),'','translate(96,74)')+G(P('M0,0 L8,-30 L14,-28 L6,2 Z','#E8A33D')+P('M0,0 L6,2 L2,6 Z','#2B2421'),'ar-sweep','translate(120,80)')],
rain:['#D3DCE6',()=>cloud(70,26,1.4)+cloud(140,22,1.2)+Array.from({length:9},(_,i)=>G(L(0,0,-2,8,2.5,'#4E6A86'),'ar-fall',`translate(${20+i*20},${40+(i%3)*8})`,d(i*.13))).join('')+ground(118,'#6F8F4E')+G(P('M-26,0 Q0,-30 26,0 Q20,-4 13,0 Q6,-4 0,0 Q-6,-4 -13,0 Q-20,-4 -26,0 Z','#C9506A')+L(0,0,0,30,2.5),'','translate(100,78)')+sp('rina',100,134,.6,{arms:{r:[2,-62]}})],
festival:['#2E3247',()=>`<path d="M0,22 Q50,44 100,22 T200,22" fill="none" stroke="${O}" stroke-width="2"/>`+[15,35,55,75,95,115,135,155,175].map((x,i)=>P(`M${x-6},${22+Math.sin(x/32)*10} L${x+6},${22+Math.sin(x/32)*10} L${x},${36+Math.sin(x/32)*10} Z`,['#C9506A','#E8A33D','#6E9EA3','#6F8F4E'][i%4],'stroke-width="1.5"')).join('')+[50,150].map((x,i)=>G(L(0,-10,0,0,2)+R(-9,0,18,24,'#C9506A',8)+Rn(-5,4,10,16,'#E8A33D','rx="4" opacity=".8"'),'ar-swing',`translate(${x},70)`,org(0,-10)+';'+d(i*.6))).join('')+[[100,60,'#E8A33D'],[30,110,'#6E9EA3'],[170,110,'#C9506A']].map(([x,y,c],i)=>G(Array.from({length:8},(_,k)=>{const a=k*Math.PI/4;return L((Math.cos(a)*5).toFixed(1),(Math.sin(a)*5).toFixed(1),(Math.cos(a)*16).toFixed(1),(Math.sin(a)*16).toFixed(1),2.5,c)}).join(''),'ar-burst',`translate(${x},${y})`,d(i*.7))).join('')],
plan:[BG.mint,()=>G(R(-44,-50,88,100,'#FFFBF5',6)+[0,1,2].map(i=>R(-34,-34+i*26,14,14,'#FFFBF5',3)+L(-12,-27+i*26,30,-27+i*26,3,'#DCD3C4')+G(P(`M-31,${-27+i*26} l4,4 l7,-8`,'none','stroke="#2F6F5E" stroke-width="3"'),'ar-pop','','animation-duration:5s;animation-delay:'+(i*.8)+'s')).join(''),'','translate(84,72)')+arrowR(138,70,34,'#6E9EA3','ar-nr')],
story:[BG.tea,()=>ground(124,'#D6C6A8')+bench(60,126,64,28)+G(sp('dadu',0,0,.75,{sit:1,mood:'talk'}),'','translate(60,126)')+sp('tuhin',140,136,.55,{mood:'happy',cls:' '})+sp('girl',170,136,.5,{mood:'happy',cls:' '})+bubble(118,36,64,40,G(moon(-12,0,8),'ar-a1')+G(sun(10,0,7),'ar-a2')+G(sun(-12,0,7),'ar-a2')+G(moon(10,0,8),'ar-a1'),'l')],
talk:[BG.sky,()=>ground(118,'#D9E3C6')+sp('rina',58,134,.75,{mood:'talk'})+sp('tuhin',146,134,.8,{mood:'happy',cls:' '})+bubble(84,30,46,26,T(0,4,'• • •',12),'l','ar-a1')+bubble(130,30,46,26,T(0,4,'• • •',12,'#C9506A'),'r','ar-a2')],
black_tea:[BG.tea,()=>counter(100)+cup(96,96,1.6,'#8E4630')+G(C(0,0,8,'#F8E2B6')+Cn(0,0,5.5,'#F8E2B6','stroke="'+O+'" stroke-width="1"')+thin('M0,-5 V5 M-5,0 H5 M-3.6,-3.6 L3.6,3.6 M-3.6,3.6 L3.6,-3.6',dk('#F8E2B6',.35),.9),'','translate(114,62) rotate(20)')+steam(96,52,1.2)+G(solid('M-12,-10 Q-12,-14 -8,-14 H8 Q12,-14 12,-10 V12 H-12 Z','#E1EEEE',4)+Rn(-12,-2,24,14,'#6B432A','opacity=".85"')+R(-9,-18,18,5,'#2F6F5E',2,'stroke-width="1.6"'),'','translate(42,98)')+G(P('M-6,6 Q-10,-2 -2,-8 Q4,-2 -6,6 Z','#6F8F4E','stroke-width="1.4"')+P('M2,6 Q8,-4 14,0 Q10,6 2,6 Z','#6F8F4E','stroke-width="1.4"'),'','translate(150,108)')+G(C(0,0,6,'#F8E2B6','stroke-width="1.6"')+thin('M-6,0 H6',dk('#F8E2B6',.4),1),'','translate(168,112) scale(.9)')],
no_sugar:[BG.sky,()=>counter(100)+cup(140,96,1.4)+G(solid('M-20,-6 Q-20,14 0,16 Q20,14 20,-6 Z','#EFE4CF',6)+E(0,-6,20,5,'#FFFBF5')+En(0,-7,14,3,'#FFFBF5')+[[-6,-8],[0,-9],[5,-7],[-3,-6],[8,-9]].map(([a,b])=>Rn(a,b,1.6,1.6,'#DCD3C4')).join('')+`<path d="M-16,2 Q0,10 16,2" fill="none" stroke="#6E9EA3" stroke-width="1.4" stroke-dasharray="2 2"/>`,'','translate(52,100)')+G(G(P('M0,0 L34,-10','none','stroke="#9AA3A3" stroke-width="3"')+E(38,-11,6,3.4,'#D3DCE6','stroke-width="1.8"')+Rn(34,-14,8,3,'#FFFBF5','rx="1.5"'),'ar-nr'),'','translate(56,82)')+crossm(118,58,.9,'ar-pop',.5)],
biscuits:[BG.peach,()=>counter(104,'#B5603F')+G(solid('M-28,-4 V14 Q0,22 28,14 V-4 Z','#6E9EA3',12)+E(0,-4,28,7,'#C9506A')+G(rosette(0,0,4),'','translate(0,-4)')+thin('M-24,6 Q0,13 24,6','#F8E2B6',1.2,'stroke-dasharray="1.6 2"'),'','translate(46,108)')+[0,1,2,3,4,5,6].map(i=>G(R(-8,-6,16,12,'#E8A33D',2,'stroke-width="2"')+Rn(-6,-4,12,8,'none',`rx="1" stroke="${dk('#E8A33D',.4)}" stroke-width="1" stroke-dasharray="1.4 1.6"`)+Cn(-2.5,-1,.9,dk('#E8A33D',.5))+Cn(2.5,1,.9,dk('#E8A33D',.5)),'ar-pop',`translate(${92+(i%4)*22},${i<4?70:92})`,'animation-duration:5s;animation-delay:'+(i*.4)+'s')).join('')+G(R(-14,-11,28,22,'#C9506A',4,'stroke-width="2"')+T(0,6,'7',15,'#F8E2B6'),'','translate(170,36)')],
headache:['#D3DCE6',()=>ground(118,'#D3DCE6')+sp('nusrat',96,134,.85,{mouth:'frown',eyes:'droop',arms:{l:[-16,-33],r:[13,-80]}})+G(`<path d="M-30,-6 l6,-6 l2,8 l6,-8 M30,-6 l-6,-6 l-2,8 l-6,-8" fill="none" stroke="#A23A52" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,'ar-pulse','translate(96,64)')+G(sparkle(0,0,5,0,'#A23A52'),'','translate(60,40)')+G(sparkle(0,0,4,0,'#A23A52'),'','translate(134,36)')],
doctor:[BG.aqua,()=>ground(120,'#CFE3DA')+G(R(-34,-74,68,76,'#FFFBF5',3)+R(-34,-74,68,14,'#2F6F5E',3)+G(Pw('M-3,-9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3 Z','#FFFBF5',1.4),'','translate(0,-67) scale(.55)')+[0,1].map(r=>L(-30,-36+r*22,30,-36+r*22,2.5,'#8A5A3A')).join('')+[0,1,2,3].map(i=>R(-26+i*14,-52,9,15,['#C9506A','#E8A33D','#6E9EA3','#A9C9CC'][i],2,'stroke-width="1.6"')+Rn(-26+i*14,-48,9,4,'#FFFBF5')).join('')+[0,1,2].map(i=>R(-24+i*18,-32,12,10,['#6F8F4E','#FFFBF5','#C9506A'][i],5,'stroke-width="1.6"')).join(''),'','translate(150,118)')+sp({...LOOK.man,top:'#FFFBF5',pants:'#5E524A',glasses:1},72,136,.82,{mood:'talk',arms:{l:[-16,-33],r:[20,-46]},extra:thin('M-7,-62 Q-10,-46 -2,-42 Q4,-40 6,-46 M6,-46 Q9,-56 7,-62','#5E524A',2.2)+C(-2,-41,2.6,'#9AA3A3','stroke-width="1.6"')})+G(Pw('M-3,-9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3 Z','#6E9EA3',1.8),'ar-pulse','translate(112,40)')],
because:[BG.lemon,()=>counter(108)+cup(46,104,1.3)+steam(46,66,1)+G(arrowR(0,0,34,'#6E9EA3'),'ar-nr','translate(78,86)')+sp('rina',150,108,.7,{mood:'happy',cls:' ',arms:{l:[-17,-33],r:[17,-33]}})+sparkle(116,44,6)+sparkle(182,40,5,.7)],
boishakh:['#F6EFE3',()=>ground(118,'#EBC9B8')+bunting(0,200,8,6,11)+G(G(Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return Pw(`M${(Math.cos(a-.2)*26).toFixed(1)},${(Math.sin(a-.2)*26).toFixed(1)} L${(Math.cos(a)*40).toFixed(1)},${(Math.sin(a)*40).toFixed(1)} L${(Math.cos(a+.2)*26).toFixed(1)},${(Math.sin(a+.2)*26).toFixed(1)} Z`,i%2?'#C9506A':'#E8A33D',1.6);}).join(''),'ar-spin-o')+G(C(0,0,27,'#E8A33D')+P('M-14,-8 Q-9,-14 -4,-8 M4,-8 Q9,-14 14,-8','none','stroke-width="2"')+Pw('M-12,-6 Q-9,-2 -6,-6 Z M6,-6 Q9,-2 12,-6 Z','#FFFBF5',1.4)+Cn(-9,-5,1.6,O)+Cn(9,-5,1.6,O)+P('M-10,8 Q0,18 10,8','#C9506A','stroke-width="2"')+Cn(-16,4,3,'#C9506A','opacity=".5"')+Cn(16,4,3,'#C9506A','opacity=".5"')+P('M0,-4 q2,5 -1,7','none','stroke-width="1.4"')+`<path d="M-20,-16 q4,-4 8,0 M12,-16 q4,-4 8,0" stroke="#C9506A" stroke-width="1.6" fill="none"/>`,'',''),'','translate(100,62)')+G(`<g fill="none" stroke="#FFFBF5" stroke-width="2.2"><ellipse cx="0" cy="0" rx="60" ry="9"/><ellipse cx="0" cy="0" rx="40" ry="5.5"/></g>`+[-48,-24,0,24,48].map(px=>Cn(px,0,2.4,'#C9506A')).join(''),'','translate(100,128)')],
fair:[BG.sky,()=>cloud(170,24,.8)+ground(120,'#D6C6A8')+G(R(-3,0,6,52,'#8A5A3A',1,'stroke-width="2"')+P('M-24,52 L0,0 L24,52','none','stroke="#8A5A3A" stroke-width="4"')+P('M-24,52 L0,0 L24,52','none','stroke-width="1.2"')+G(C(0,0,34,'none','stroke-width="2.5"')+Cn(0,0,30,'none','stroke="#E8A33D" stroke-width="1.6"')+Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return L(0,0,(Math.cos(a)*34).toFixed(1),(Math.sin(a)*34).toFixed(1),1.6);}).join('')+Array.from({length:6},(_,i)=>{const a=i*Math.PI/3;return G(G(L(0,0,0,3,1.2)+R(-6,3,12,8,['#C9506A','#6E9EA3','#E8A33D'][i%3],2,'stroke-width="1.6"'),'ar-g0','','animation:ar-spin 8s linear infinite reverse'),'',`translate(${(Math.cos(a)*34).toFixed(1)},${(Math.sin(a)*34).toFixed(1)})`);}).join(''),'','','animation:ar-spin 8s linear infinite')+C(0,0,3.5,'#E8A33D','stroke-width="1.6"'),'','translate(62,66)')+G(R(-26,-30,52,34,'#8A5A3A',2)+P('M-30,-44 H30 L26,-30 H-26 Z','#C9506A')+`<path d="${Array.from({length:6},(_,i)=>`M${-26+i*8.66},-30 q4.33,5 8.66,0`).join(' ')}" fill="#E8A33D" stroke="${O}" stroke-width="1.2"/>`+[[-14,'#C9506A'],[0,'#6E9EA3'],[14,'#E8A33D']].map(([px,c])=>G(G(L(0,0,0,12,1.2)+C(0,-5,5,c,'stroke-width="1.6"'),'ar-sway'),'',`translate(${px},-18)`)).join(''),'','translate(150,120)')+bunting(100,200,8,5,6)],
decorate:[BG.peach,()=>ground(122,'#D6C6A8')+G(R(-50,-40,100,56,'#6B432A',2)+P('M-58,-46 L58,-46 L58,-36 L-58,-36 Z','#9AA3A3')+`<path d="${Array.from({length:10},(_,i)=>`M${-58+i*11.6},-36 h11.6 v5 q-5.8,8 -11.6,0 Z`).join(' ')}" fill="#C9506A" stroke="${O}" stroke-width="1.4"/>`+R(-54,6,108,10,'#22564A',2)+rosette(0,11,5),'','translate(100,106)')+G(garland(-48,48,0,10,10),'ar-sway','translate(100,72) scale(1.15)')+sp('nusrat',160,136,.66,{mood:'happy',cls:' ',arms:{l:[-22,-80],r:[16,-33]}})+sparkle(36,30,6)+sparkle(170,28,5,.6)],
red_white:[BG.pink,()=>ground(118,'#F3D3DA')+sp({...LOOK.woman,top:'#C9506A',wear:'sari',cloth:'#FFFBF5',border:'#C9506A',dupatta:null,hair:'bun',flower:'#C17F1F',ear:1,sleeve:'short'},76,134,.82,{mood:'happy',cls:' '})+sp({...LOOK.man,top:'#C9506A',wear:'panjabi',pants:'#FFFBF5'},126,134,.82,{mood:'happy',cls:' '})+bunting(0,200,6,6,11,['#C9506A','#FFFBF5'])+sparkle(40,40,6)+sparkle(164,44,6,.6)],
hilsa:['#E1EEEE',()=>counter(100,'#8A5A3A')+G(P('M-70,4 Q-20,-20 70,-6 Q20,16 -70,4 Z','#6F8F4E')+thin('M-64,2 Q0,-6 66,-5 M-40,-2 l-6,-7 M-20,-4 l-6,-8 M0,-5 l-5,-8 M20,-5 l-4,-8 M40,-5 l-4,-7 M-30,0 l-4,6 M-10,-1 l-4,7 M10,-2 l-3,7 M30,-3 l-3,6','#50703A',1),'','translate(100,100)')+G(G(fishG(0,0,2.1,'#E1EEEE'),'',`scale(1,1.25)`)+Pn('M-26,-6 Q-20,-12 -12,-10','none','stroke="#C9506A" stroke-width="1.2" opacity=".5"')+Cn(-14,-2,2.4,'#4E6A86','opacity=".55"'),'ar-wiggle','translate(100,82)')+sparkle(42,40,6,0,'#E1EEEE')+sparkle(160,34,5,.7,'#E1EEEE')],
dont_fear:[BG.lilac,()=>ground(118,'#D3DCE6')+sp('didi',64,134,.8,{mood:'talk',arms:{l:[-16,-33],r:[34,-52]}})+sp('tuhin',104,134,.72,{mouth:'o',arms:{l:[-6,-44],r:[6,-44]}})+G(P('M0,0 Q-3,5 0,7 Q3,5 0,0Z','#A9C9CC','stroke-width="1.3"'),'ar-fall','translate(118,56)')+heart(150,44,.8,'#C9506A','ar-pulse')],
can_do:[BG.sun,()=>ground(122,'#D9E3C6')+[0,1,2].map(i=>R(76+i*30,98-i*16,34,24+i*16,['#6E9EA3','#E8A33D','#C9506A'][i],2)+thin(`M${80+i*30},${104-i*16} h26`,'#F8E2B6',1,'stroke-dasharray="1.6 2"')).join('')+L(166,66,166,30,2.5)+P('M166,30 L184,36 L166,42 Z','#C9506A','stroke-width="1.8"')+G(sp('tuhin',0,0,.62,{mood:'happy',cls:' ',arms:{l:[-16,-33],r:[22,-84]}}),'ar-jump','translate(126,82)')+sp('rina',42,136,.72,{mood:'happy',cls:' ',arms:{l:[-16,-33],r:[24,-80]},armCls:{r:'ar-wave'}})+sparkle(150,20,6)+sparkle(100,36,5,.6)],
song:[BG.lilac,()=>ground(120,'#D3DCE6')+G(R(-46,-8,92,14,'#8A5A3A',2)+thin('M-40,-1 H40','#6B432A',1),'','translate(100,126)')+sp('tuhin',92,118,.8,{mood:'talk',cls:' ',arms:{l:[-16,-33],r:[18,-50]}})+G(solid('M-14,-10 H14 V12 H-14 Z','#8A5A3A',4)+R(-12,-14,24,6,'#FFFBF5',1,'stroke-width="1.6"')+thin('M-8,-14 V-8 M-4,-14 V-8 M0,-14 V-8 M4,-14 V-8 M8,-14 V-8',O,1)+G(rosette(0,0,4),'','translate(0,3)'),'','translate(146,108)')+['♪','♫','♪'].map((n,i)=>G(T(0,0,n,16+i*2,['#C9506A','#22564A','#4E6A86'][i]),'ar-zz',`translate(${116+i*14},${54-i*8})`,d(i*.8))).join('')],
phone_number:[BG.aqua,()=>G(phoneG(0,0,2.6),'','translate(72,72)')+G(Rn(-18,-34,36,10,'#FFFBF5','rx="1.5"')+T(0,-26,'017…',7.5,O),'','translate(72,72)')+[0,1,2,3].map(r=>[0,1,2].map(c=>`<rect x="${58+c*10}" y="${56+r*9}" width="8" height="7" rx="2" stroke="${O}" stroke-width="1" fill="#FFFBF5" class="ar-lite" style="animation-delay:${(r*3+c)*.3}s"/>`).join('')).join('')+G(R(-20,-12,40,24,'#F8E2B6',2)+thin('M-14,-4 H14 M-14,4 H6','#DCD3C4',1.6)+T(0,-1,'0171',9,'#22564A'),'ar-give','translate(116,96) rotate(-8)')+arrowR(126,50,26,'#C9506A','ar-nl')],
beautiful_name:[BG.lemon,()=>G(R(-58,-28,116,56,'#22564A',6)+`<path d="${Array.from({length:11},(_,i)=>`M${-55+i*10},-25 q5,6 10,0`).join(' ')}" fill="#E8A33D" stroke="${O}" stroke-width="1.2"/>`+`<path d="${Array.from({length:11},(_,i)=>`M${-55+i*10},25 q5,-6 10,0`).join(' ')}" fill="#C9506A" stroke="${O}" stroke-width="1.2"/>`+R(-42,-14,84,28,'#FFFBF5',4,'stroke-width="2"')+P('M-32,4 q6,-14 12,0 t12,0 t12,0 t12,0 t12,0','none','class="ar-dash" stroke="#C9506A" stroke-width="3"')+rosette(-50,0,5)+rosette(50,0,5),'','translate(100,66)')+sparkle(40,24,7)+sparkle(160,22,6,.5)+sparkle(164,112,5,1)+sparkle(36,112,5,1.4)],
love:[BG.pink,()=>ground(118,'#F3D3DA')+sp('khala',96,134,.9,{mood:'happy',cls:' ',arms:{l:[-6,-46],r:[8,-44]},extra:G(E(0,0,13,7,'#FFFBF5')+thin('M-10,0 Q0,4 10,0',dk('#EFE4CF',.3),1)+C(-9,-3,5.5,'#B5603F','stroke-width="1.8"')+P('M-11,-3 q1.4,1 2.6,0','none','stroke-width="1"'),'','translate(2,-50) rotate(-12)')})+heart(130,40,1,'#C9506A','ar-zz')+heart(146,58,.6,'#C9506A','ar-zz',.8)+heart(118,30,.5,'#C9506A','ar-zz',1.5)],
pay:[BG.peach,()=>ground(122,'#D6C6A8')+sp('babul',150,136,.72,{mood:'happy',cls:' ',arms:{l:[-22,-46]}})+sp('nusrat',46,136,.72,{arms:{r:[24,-48]}})+G(note(0,0,'',0,0,'20'),'ar-give','translate(70,100)')+G(solid('M-20,-6 L20,-6 L16,10 L-16,10 Z','#C17F1F',6)+C(-8,-10,5,'#C9506A','stroke-width="1.6"')+C(4,-11,5.5,'#D6C6A8','stroke-width="1.6"')+C(14,-9,4.5,'#6F8F4E','stroke-width="1.6"'),'','translate(104,128)')],
take_care:['#E8A33D',()=>`<rect width="200" height="70" fill="#F8E2B6"/>`+ground(118,'#D6C6A8')+house(46,118,1.2,'#F8E2B6')+sp('didi',86,134,.74,{mood:'talk',arms:{r:[24,-62]},armCls:{r:'ar-wave'}})+G(sp('nusrat',0,0,.72,{mood:'happy',cls:'ar-bob',arms:{l:[-24,-60]}}),'','translate(146,134)')+heart(116,40,.7,'#C9506A','ar-zz')],
maybe:[BG.aqua,()=>ground(120,'#CFE3DA')+sp('nusrat',100,136,.82,{mood:'think',arms:{l:[-28,-48],r:[28,-48]}})+G(cloud(0,0,1.1)+G(Array.from({length:4},(_,i)=>L(-12+i*8,12,-14+i*8,20,2.2,'#4E6A86')).join(''),'ar-a2'),'','translate(46,36)')+G(sun(0,0,11),'ar-a1','translate(156,34)')+G(cloud(0,0,.8),'ar-a2','translate(156,36)')+qmark(100,24,18)],
cant_hear:[BG.peach,()=>road(118)+sp('rina',62,136,.8,{mouth:'frown',arms:{l:[-16,-33],r:[13,-76]},extra:G(phoneG(0,0,.5),'','translate(16,-78) rotate(14)')})+G(rickshaw(0,0,.62),'ar-parked','translate(150,124)')+G(`<path d="M-8,-12 l6,4 l-4,4 l8,2 M-2,4 l10,2 M-8,14 l8,-4" fill="none" stroke="#A23A52" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,'ar-shake','translate(120,72)')+G(P('M-6,-10 Q4,0 -6,10 M2,-16 Q16,0 2,16','none','stroke="#6E9EA3" stroke-width="2.5"')+L(-10,-16,14,16,3,'#A23A52'),'','translate(86,40) scale(.8)')]
};

/* ---------- Stall (a Dhaka lane at the stall: see ART-STYLE.md) ---------- */
// sky colours by time of day (top, bottom), from STYLE-GUIDE.md
const SKY=PAL.sky_;
// rickshaw-art rosette: petals in pink/marigold/teal around a gold heart
const rosette=(x,y,r=9,a='#C9506A',b='#E8A33D',c='#6E9EA3')=>G(Array.from({length:8},(_,i)=>{const t=i*Math.PI/4;return En((Math.cos(t)*r*.9).toFixed(1),(Math.sin(t)*r*.9).toFixed(1),r*.42,r*.42,i%2?c:a,`stroke="${O}" stroke-width="1.4"`);}).join('')+C(0,0,r*.55,b,'stroke-width="1.6"')+Cn(0,0,r*.2,'#F8E2B6'),'',`translate(${x},${y})`);
// peacock-feather eye, a classic rickshaw-panel motif
const pEye=(x,y,s=1,rot=0)=>G(P('M0,-14 Q9,-4 0,8 Q-9,-4 0,-14 Z','#2F6F5E','stroke-width="1.6"')+En(0,-2,4.6,5.6,'#6E9EA3','stroke-width="1.2"')+En(0,-1,2.6,3.2,'#4A4660','stroke-width="1"')+Cn(0,-1,1.1,'#E8A33D'),'',`translate(${x},${y}) rotate(${rot}) scale(${s})`);
function stall(o={}){
  const t=SKY[o.time]?o.time:'morning';
  const dark=t==='night'||t==='evening';
  const gid=uid('s'),gg=uid('w'),bp=uid('b');
  let s=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[t][0]}"/><stop offset="1" stop-color="${SKY[t][1]}"/></linearGradient><radialGradient id="${gg}"><stop offset="0" stop-color="#ffd96b" stop-opacity=".55"/><stop offset="1" stop-color="#ffd96b" stop-opacity="0"/></radialGradient>`+
    `<pattern id="${bp}" width="22" height="9" patternUnits="userSpaceOnUse"><path d="M0,.5 H22 M11,.5 V4.5 M0,4.5 H22 M3,4.5 V8.5" stroke="${dark?'#3d352b':'#9c8a70'}" stroke-width="1" fill="none"/></pattern></defs>`;
  s+=`<rect width="400" height="250" fill="url(#${gid})"/>`;
  if(t==='dawn') s+=sun(36,92,18);
  if(t==='morning') s+=sun(80,62,18);
  if(t==='noon') s+=sun(150,34,18);
  if(t==='afternoon') s+=sun(150,70,18);
  if(t==='evening') s+=G(C(0,0,24,'#ff8a3d'),'','translate(110,150)');
  if(t==='night') s+=moon(80,50,18)+star(30,30)+star(150,26,3,.5)+star(190,60,3,1)+star(120,80,2.5,.3)+star(20,90,2.5,.8);
  if(!dark) s+=cloud(270,30,1.1)+cloud(36,26,.8);
  // ---- old-Dhaka buildings: balconies, water tanks, a signboard, washing on a line
  const win=dark?(k=>k%3?'#ffd45c':'#4a4466'):(()=>'#fff8e8');
  const blds=[[0,104,48,'#d58a6a'],[46,84,42,'#a9c3b0'],[86,116,38,'#e3b46b'],[122,94,46,'#b7a3c9'],[166,110,38,'#d58a6a'],[202,80,30,'#a9c3b0']];
  s+=blds.map(([x,y,w,c],bi)=>{const col=dark?'#3b3556':c;let b=R(x,y,w,200-y,col,2,'stroke-width="2"')+Rn(x+w-9,y+1,8,198-y,dark?'rgba(0,0,0,.18)':'rgba(42,31,26,.1)');
    for(let r=0;r<4;r++){const wy=y+10+r*22;if(wy>176)break;for(let k=0;k<2;k++){const wx=x+6+k*(w/2-1);b+=Rn(wx,wy,10,12,win(r+k+bi),`rx="1.5" stroke="${O}" stroke-width="1.5"`)+L(wx-1,wy-1.5,wx+11,wy-1.5,1.6);}
      if(r%2===1) b+=Rn(x+3,wy+12,w-6,4,dark?'#2e2945':'#7a5a48')+`<path d="M${x+4},${wy+12} v-4 M${x+w-4},${wy+12} v-4 M${x+4},${wy+8} H${x+w-4}" stroke="${O}" stroke-width="1.3" fill="none"/>`+Array.from({length:Math.floor((w-8)/4)},(_,i)=>L(x+6+i*4,wy+8,x+6+i*4,wy+12,1)).join('');}
    if(bi%2===0) b+=R(x+8,y-9,12,9,dark?'#4a4466':'#e9e2d6',2,'stroke-width="1.6"')+L(x+10,y,x+10,y-2,1.4);
    return b;}).join('');
  // signboard and washing line
  s+=G(R(0,0,34,13,'#f5b82e',2,'stroke-width="1.8"')+T(17,9.5,'hotel',8,'#e8417a'),'','translate(8,154)');
  s+=`<path d="M48,118 Q66,126 86,120" fill="none" stroke="${O}" stroke-width="1"/>`+[[54,'#e8417a'],[63,'#2bb3b1'],[73,'#f5b82e']].map(([x,c],i)=>P(`M${x},${121+i} h6 v9 h-6 Z`,c,'stroke-width="1.2"')).join('');
  // street-level shutters
  s+=Rn(0,174,214,26,dark?'#2e2945':'#b39c86','opacity=".5"')+[[6,40],[60,38],[120,40]].map(([x,w])=>R(x,178,w,22,dark?'#55506e':'#b5c0c6',1,'stroke-width="1.6"')+`<path d="${Array.from({length:6},(_,i)=>`M${x+2},${181+i*3.4} H${x+w-2}`).join(' ')}" stroke="#8b979e" stroke-width="1"/>`).join('');
  // utility pole and tangled wires
  s+=R(206,24,6,178,dark?'#4a4466':'#8b8173',1,'stroke-width="1.8"')+R(198,34,22,4,dark?'#4a4466':'#8b8173',1,'stroke-width="1.6"');
  s+=`<g fill="none" stroke="${O}" stroke-width="1.1" opacity=".75"><path d="M-5,44 Q100,70 200,36"/><path d="M-5,52 Q110,82 200,38"/><path d="M-5,36 Q90,58 202,34"/><path d="M212,36 Q300,52 405,30"/><path d="M212,38 Q310,64 405,42"/><path d="M60,64 q6,10 -2,16 q-8,6 0,12"/></g>`;
  // ---- street: brick paving and a parked rickshaw
  s+=Rn(0,200,400,50,dark?'#5e5446':'#b9aa94')+`<rect x="0" y="200" width="400" height="50" fill="url(#${bp})" opacity=".8"/>`+L(0,200,400,200,2.5)+Rn(0,236,400,14,dark?'#4a4237':'#a8977f')+L(0,236,400,236,1.6);
  s+=G(rickshaw(0,0,.78),'ar-parked','translate(56,205)');
  // bench
  s+=G(R(0,0,96,8,'#a0632f',3)+L(6,4,90,4,1,'#7a4a24')+R(6,8,7,20,'#7a4a24',2)+R(83,8,7,20,'#7a4a24',2),'','translate(14,204)');
  // ---- the stall
  s+=R(222,70,8,162,'#7a4a24',2)+R(382,70,8,162,'#7a4a24',2);
  s+=R(230,92,152,76,dark?'#3d2a1d':'#6b4430',0)+`<path d="M246,92 V168 M276,92 V168 M306,92 V168 M336,92 V168 M366,92 V168" stroke="${dark?'#33231a':'#5e3b2a'}" stroke-width="1.5"/>`;
  if(dark) s+=Cn(306,120,70,`url(#${gg})`);
  // shelf: biscuit tins, a string of chips packets, a banana bunch
  s+=L(236,118,376,118,3,'#3a2214')+[0,1,2,3,4,5].map(i=>R(242+i*22,100,14,18,['#e8417a','#f5b82e','#2bb3b1','#7cc576','#d8343f','#9ad1f0'][i],2,'stroke-width="2"')+L(244+i*22,106,254+i*22,106,1.2,'#fff6c2')).join('');
  s+=L(236,142,376,142,3,'#3a2214')+[0,1,2,3,4].map(i=>P(`M${246+i*26},142 l2,-14 h12 l2,14 Z`,'#f3e6d0','stroke-width="2"')+Pn(`M${249+i*26},141 l1,-7 h10 l1,7 Z`,'#c9864a')).join('');
  s+=`<path d="M234,96 Q260,101 284,96" fill="none" stroke="${O}" stroke-width="1"/>`+[0,1,2,3,4].map(i=>R(237+i*10,97+((i%2)*1.5),7,10,['#d8343f','#f5b82e','#2bb3b1','#e8417a','#7cc576'][i],1,'stroke-width="1.2"')).join('');
  s+=G(L(0,-8,0,0,1.4)+P('M0,0 Q-10,6 -6,18 Q-2,10 0,4 Q2,10 6,18 Q10,6 0,0 Z','#ffd23f','stroke-width="1.6"')+P('M0,2 Q-2,12 0,20 Q2,12 0,2','#f0b928','stroke-width="1.4"'),'ar-sway','translate(372,100)');
  // corrugated tin roof with rust
  s+=P('M206,74 L400,58 L400,82 L206,94 Z','#8aa2a8')+Array.from({length:10},(_,i)=>L(214+i*19,92-i*1.6,214+i*19,72-i*1.6,1.6,'#5f7a80')).join('')+Pn('M262,80 q8,-2 14,1 q-2,5 -10,6 q-6,-2 -4,-7 Z','#b86b3a','opacity=".55"')+Pn('M340,70 q6,-1 10,2 q-3,4 -8,4 Z','#b86b3a','opacity=".5"');
  // painted signboard over the awning
  s+=G(R(0,0,96,22,'#e8417a',4,'stroke-width="2.2"')+R(3,3,90,16,'none',3,'stroke="#f5b82e" stroke-width="1.4"')+T(48,16,'cha dokan',14,'#fff6c2')+rosette(-6,11,6)+rosette(102,11,6),'','translate(254,40)');
  // awning scallops
  s+=Array.from({length:9},(_,i)=>{const x=210+i*21;const y=93-i*1.2;return P(`M${x},${y} h21 v6 q-10.5,12 -21,0 Z`,i%2?'#f5b82e':'#e8417a','stroke-width="2"')+Cn(x+10.5,y+5,1.6,i%2?'#e8417a':'#f5b82e')}).join('');
  // lamps wire + lamps
  const lp=o.lamps||{lit:0,total:0};
  const tot=Math.max(0,lp.total|0),n=Math.min(tot,12);
  const lit=tot?Math.round(Math.min(lp.lit|0,tot)/tot*n):0;
  if(n){s+=`<path d="M234,108 Q306,118 378,108" fill="none" stroke="${O}" stroke-width="1.6"/>`;
    for(let i=0;i<n;i++){const x=n===1?306:240+i*(132/(n-1));const y=108+Math.sin(Math.PI*(x-234)/144)*9;s+=lamp(x.toFixed(1),(y+2).toFixed(1),i<lit,i);}}
  // counter top with wood grain
  s+=R(214,160,184,10,'#a0632f',2)+`<path d="M220,165 H260 M290,164 H340 M360,166 H392" stroke="#7a4a24" stroke-width="1"/>`;
  // rickshaw-art front panel: scalloped frame, peacock eyes and rosettes on bottle green
  s+=R(218,170,176,62,'#0f5c4d',3);
  s+=`<path d="${Array.from({length:16},(_,i)=>`M${222+i*10.6},174 q5.3,7 10.6,0`).join(' ')}" fill="#f5b82e" stroke="${O}" stroke-width="1.2"/>`;
  s+=`<path d="${Array.from({length:16},(_,i)=>`M${222+i*10.6},228 q5.3,-7 10.6,0`).join(' ')}" fill="#e8417a" stroke="${O}" stroke-width="1.2"/>`;
  s+=rosette(306,201,13)+pEye(270,203,1.15,-35)+pEye(342,203,1.15,35)+rosette(240,201,7,'#f5b82e','#e8417a','#fff6c2')+rosette(372,201,7,'#f5b82e','#e8417a','#fff6c2');
  s+=`<path d="M252,190 q-6,10 2,22 M360,190 q6,10 -2,22" fill="none" stroke="#7cc576" stroke-width="2"/>`;
  // jars
  s+=[0,1,2].map(i=>G(R(-11,-28,22,28,'#e7f4f7cc',5,'stroke-width="2"')+R(-8,-33,16,6,'#e8417a',2,'stroke-width="2"')+Cn(-4,-8,4,'#d9a066',`stroke="${O}" stroke-width="1.2"`)+Cn(4,-14,4,'#c98a4b',`stroke="${O}" stroke-width="1.2"`)+Cn(-2,-20,4,'#e7b678',`stroke="${O}" stroke-width="1.2"`)+L(-7,-24,-7,-6,1.6,'rgba(255,255,255,.8)'),'',`translate(${244+i*28},160)`)).join('');
  // clay chula (stove) + kettle + steam
  s+=P('M320,160 L324,144 L366,144 L370,160 Z','#b5652f')+Pn('M330,160 q15,-12 30,0 Z','#3a2214')+G(flame(0,0,.55),'', 'translate(345,152)')+kettle(345,146,1.15)+(o.steam!==false?steam(368,118,.9):'');
  s+=cup(384,160,.42);
  // customer
  if(o.customer){
    const stt=o.state||'idle';
    const mood=stt==='happy'?'happy':(stt==='idle'?'talk':'idle');
    const cls={arrive:'ar-arrive ar-walking',leave:'ar-leave ar-walking',happy:'',idle:''}[stt]||'';
    s+=En(168,236,26,4,'rgba(42,31,26,.18)')+G(person(o.customer,{x:0,y:0,s:1.28,mood,cls:stt==='happy'?'ar-bounce':(stt==='idle'?'ar-breathe':'ar-bob')}),cls,'translate(168,236)');
  }
  if(dark) s+=Rn(0,0,400,250,'#1a1640','opacity=".12"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" class="ar-svg ar-stall" role="img" aria-label="Tea stall in a Dhaka lane">${s}</svg>`;
}

/* ---------- Character / avatar ---------- */
const IDS=['didi','rahim','rina','khala','shafiq','tuhin','nusrat','babul','tourist','dadu'];
function character(id,mood='idle'){
  const K=LOOK[id]||LOOK.man;
  const s=K.kid?1.05:1.3;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" class="ar-svg ar-char" role="img" aria-hidden="true">${person(id,{x:60,y:154,s,mood})}</svg>`;
}
// avatar: head and shoulders on a soft palette tint, one ink ring
const AVBG={didi:PAL.marigoldLight,rahim:PAL.skyLight,rina:PAL.roseLight,khala:PAL.greenLight,shafiq:PAL.brickLight,tuhin:PAL.marigoldLight,nusrat:PAL.leafLight,babul:PAL.skyLight,tourist:PAL.greenLight,dadu:PAL.denimLight};
function avatar(id){
  const c=uid('a');const K=LOOK[id]||LOOK.man;
  const s=K.basket?.92:(K.kid?1.18:id==='didi'?.98:1.08), y=K.basket?112:(K.kid?126:id==='didi'?112:116);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="ar-svg ar-avatar" role="img" aria-hidden="true"><defs><clipPath id="${c}"><circle cx="32" cy="32" r="31"/></clipPath></defs><circle cx="32" cy="32" r="31" fill="${AVBG[id]||PAL.paperDeep}"/><g clip-path="url(#${c})">${person(id,{x:32,y,s,shadow:false})}</g><circle cx="32" cy="32" r="31" fill="none" stroke="${O}" stroke-width="2"/></svg>`;
}

/* ---------- Icons (24x24, currentColor) ---------- */
const IC={
speaker:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
slow:'<path d="M3 17h13a4 4 0 0 0 4-4V9"/><path d="M20 9a2 2 0 1 0-1-3.7"/><circle cx="10" cy="12" r="4.5"/><path d="M10 12a1.6 1.6 0 1 1 1.6 1.6"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/>',
send:'<path d="M4 12 20 4l-5 16-3-7z"/><path d="M12 13 20 4"/>',
lamp:'<path d="M12 2v3"/><path d="M8 5h8"/><path d="M8 8a4 5.5 0 1 0 8 0z"/><path d="M9 19h6"/>',
flame:'<path d="M12 21c-4 0-6-2.7-6-6 0-4 3-5 3-9 2 1 3 3 3 5 1-1 1.5-2 1.5-3 2.5 2 4.5 4.5 4.5 7.5 0 3.3-2 5.5-6 5.5z"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
cross:'<path d="M6 6l12 12M18 6 6 18"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
book:'<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z"/><path d="M12 6v14"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
cup:'<path d="M5 8h11l-1.5 11h-8z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2.5"/><path d="M9 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
next:'<path d="M9 5l7 7-7 7"/>',
refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
play:'<path d="M7 4.5v15l12-7.5z"/>',
hint:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'
};
function icon(name){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" class="ar-icon" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[name]||IC.star}</svg>`;}

/* ---------- Lesson title cards and thumbnails ---------- */
// small stall front for cards: posts, tin roof, awning, shelf, counter with a rickshaw-art panel; origin at its bottom-left
const stallMini=(x,y,s=1,dark=false)=>G(R(0,-80,6,80,'#7a4a24',1,'stroke-width="2"')+R(114,-80,6,80,'#7a4a24',1,'stroke-width="2"')+R(6,-64,108,36,dark?'#3d2a1d':'#6b4430',0,'stroke-width="2"')+
  L(8,-46,112,-46,2.5,'#3a2214')+[0,1,2,3,4].map(i=>R(12+i*20,-60,12,14,['#e8417a','#f5b82e','#2bb3b1','#7cc576','#d8343f'][i],2,'stroke-width="1.6"')+L(14+i*20,-55,22+i*20,-55,1,'#fff6c2')).join('')+
  [0,1,2,3].map(i=>P(`M${16+i*24},-30 l2,-12 h10 l2,12 Z`,'#f3e6d0','stroke-width="1.6"')+Pn(`M${18.5+i*24},-31 l1,-6 h8 l1,6 Z`,'#c9864a')).join('')+
  P('M-8,-80 L128,-88 L128,-72 L-8,-66 Z','#8aa2a8','stroke-width="2"')+Array.from({length:8},(_,i)=>L(2+i*16,-67-i*.75,2+i*16,-79-i*.75,1.2,'#5f7a80')).join('')+
  Array.from({length:7},(_,i)=>{const sx=-6+i*19;return P(`M${sx},${-66-i*.9} h19 v4 q-9.5,9 -19,0 Z`,i%2?'#f5b82e':'#e8417a','stroke-width="1.6"');}).join('')+
  R(-4,-30,128,6,'#a0632f',2,'stroke-width="2"')+R(-2,-24,124,24,'#0f5c4d',2,'stroke-width="2"')+`<path d="${Array.from({length:12},(_,i)=>`M${-1+i*10.2},-23 q5.1,5 10.2,0`).join(' ')}" fill="#f5b82e" stroke="${O}" stroke-width="1"/>`+
  rosette(60,-10,7)+pEye(28,-10,.62,-35)+pEye(92,-10,.62,35),'',`translate(${x},${y}) scale(${s})`);
// back lane: a row of old buildings across the card
const laneBack=(dark)=>{const win=dark?(k=>k%3?'#ffd45c':'#4a4466'):(()=>'#fff8e8');
  return [[150,44,46,'#d58a6a'],[194,62,40,'#a9c3b0'],[232,38,44,'#e3b46b'],[274,56,40,'#b7a3c9'],[312,46,46,'#d58a6a'],[356,66,44,'#a9c3b0']].map(([x,y,w,c],bi)=>{let b=R(x,y,w,130-y,dark?'#3b3556':c,2,'stroke-width="1.8"')+Rn(x+w-8,y+1,7,128-y,dark?'rgba(0,0,0,.18)':'rgba(42,31,26,.1)');
    for(let r=0;r<3;r++){const wy=y+8+r*22;if(wy>112)break;for(let k=0;k<2;k++){const wx=x+6+k*(w/2-1);b+=Rn(wx,wy,9,11,win(r+k+bi),`rx="1.5" stroke="${O}" stroke-width="1.3"`);}
      if(r===1) b+=Rn(x+3,wy+11,w-6,3,dark?'#2e2945':'#7a5a48')+thin(`M${x+4},${wy+11} v-3 H${x+w-4} v3`,O,1);}
    if(bi%2===0) b+=R(x+8,y-8,11,8,dark?'#4a4466':'#e9e2d6',2,'stroke-width="1.4"');
    return b;}).join('')+`<g fill="none" stroke="${O}" stroke-width="1" opacity=".6"><path d="M140,30 Q260,54 400,26"/><path d="M140,36 Q270,62 400,34"/></g>`;};
const frameCard=(day)=>{const id=uid('p');
  const scal=(y,up)=>`<path d="${Array.from({length:38},(_,i)=>`M${10+i*10},${y} q5,${up?-5:5} 10,0`).join(' ')}" fill="#f5b82e" stroke="${O}" stroke-width="1"/>`;
  return `<rect x="5" y="5" width="390" height="150" rx="11" fill="none" stroke="#0f5c4d" stroke-width="10"/>`+scal(10,false)+scal(150,true)+
    `<rect x="11.5" y="15" width="377" height="130" rx="4" fill="none" stroke="#e8417a" stroke-width="1.4" stroke-dasharray="5 3"/>`+
    [[12,12],[388,12],[12,148],[388,148]].map(([x,y])=>rosette(x,y,6)).join('')+[40,80,120].map(y=>Cn(5,y,1.4,'#fff6c2')+Cn(395,y,1.4,'#fff6c2')).join('')+
    (day?G(R(0,0,58,22,'#fffaf0',4,'stroke-width="2"')+R(3,3,52,16,'none',2,'stroke="#e8417a" stroke-width="1"')+T(29,15.5,'din '+day,12,'#0f5c4d'),'','translate(22,22)'):'')+
    `<rect x="1.25" y="1.25" width="397.5" height="157.5" rx="14" fill="none" stroke="${O}" stroke-width="2.5"/>`;};
const brick=(y=128,dark)=>Rn(0,y,400,160-y,dark?'#5e5446':'#c8b79c')+L(0,y,400,y,2.5)+`<path d="${Array.from({length:4},(_,r)=>`M0,${y+6+r*7} H400`).join(' ')} ${Array.from({length:24},(_,i)=>`M${i*17+(i%2)*8},${y} v6 M${i*17+8},${y+6} v7 M${i*17+(i%2)*8},${y+13} v7`).join(' ')}" stroke="${dark?'#4a4237':'#a8977f'}" stroke-width="1" fill="none"/>`;
const plaques=(nums,x0,y0,gap=34)=>L(x0-20,y0-30,x0+gap*(nums.length-1)+20,y0-34,1.4)+nums.map((n,i)=>{const c=['#e8417a','#f5b82e','#2bb3b1','#0f5c4d','#6b4fa0'][i%5];return G(L(0,-30,0,-16,1.2)+`<path d="M-13,-16 H13 V8 Q0,17 -13,8 Z" fill="${c}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>`+Pn('M4,-16 H13 V8 Q9,11 4,12.5 Z',SHADE)+T(0,4,n,String(n).length>1?13:16,'#fff6c2',`stroke="${O}" stroke-width=".7"`),'ar-swing',`translate(${x0+i*gap},${y0})`,org(0,-30)+';'+d(i*.3));}).join('');
const signpost=(x,y,s=1)=>G(R(-3,-70,6,70,'#a0632f',1,'stroke-width="2"')+G(arrowR(0,0,40,'#2bb3b1'),'','translate(3,-58)')+G(arrowR(0,0,40,'#e8417a'),'','translate(-3,-40) scale(-1,1)')+G(arrowR(0,0,22,'#f5b82e'),'','translate(0,-70) rotate(-90)'),'',`translate(${x},${y}) scale(${s})`);
const bulb=(x,y,s=1)=>G(G(Cn(0,-4,16,'#ffd96b','opacity=".4"'),'ar-glow')+P('M-9,-6 Q-9,-17 0,-17 Q9,-17 9,-6 Q9,0 4,4 V8 H-4 V4 Q-9,0 -9,-6 Z','#ffd23f')+R(-4.5,8,9,6,'#b5c0c6',1,'stroke-width="1.6"')+thin('M-3,2 L0,-6 L3,2','#c97a10',1.2),'',`translate(${x},${y}) scale(${s})`);
const mapPaper=(x,y,s=1)=>G(P('M-40,-26 L-14,-30 L14,-26 L40,-30 V26 L14,30 L-14,26 L-40,30 Z','#f5f0d8')+Pn('M-14,-30 L14,-26 V30 L-14,26 Z',SHADE)+thin('M-14,-30 V26 M14,-26 V30',O,1)+`<path d="M-34,14 Q-20,-4 -4,4 T30,-12" fill="none" stroke="#e8417a" stroke-width="2" stroke-dasharray="3 3"/>`+G(P('M0,0 C-6,-8 -6,-15 0,-15 C6,-15 6,-8 0,0 Z','#e8417a','stroke-width="1.8"')+Cn(0,-10,2.2,'#fff'),'ar-bounce','translate(30,-12)')+thin('M-34,-10 Q-24,-16 -18,-6 M18,8 Q26,0 34,6','#7cc576',2),'',`translate(${x},${y}) scale(${s})`);
const frameFamily=(x,y)=>{const id=uid('f');return G(R(-44,-32,88,58,'#a0632f',3)+`<clipPath id="${id}"><rect x="-38" y="-26" width="76" height="46" rx="2"/></clipPath>`+Rn(-38,-26,76,46,'#fde3ec')+`<g clip-path="url(#${id})">${person('dadu',{x:-26,y:44,s:.5})+person('khala',{x:-8,y:44,s:.5})+person('shafiq',{x:10,y:44,s:.5})+person('tuhin',{x:27,y:44,s:.42})}</g>`+R(-38,-26,76,46,'none',2,'stroke-width="1.6"')+thin('M-44,-32 L0,-46 L44,-32',O,1.2),'',`translate(${x},${y})`);};
const bowl=(x,y,s=1,f='#f0b040')=>G(solid('M-16,-2 Q-15,14 0,15 Q15,14 16,-2 Z','#ffffff',5)+E(0,-2,16,4.5,f,'stroke-width="1.8"')+thin('M-12,6 Q0,10 12,6','#2c6cb0',1.2),'',`translate(${x},${y}) scale(${s})`);
const harmonium=(x,y,s=1)=>G(solid('M-30,-12 H30 V14 H-30 Z','#a0632f',12)+R(-28,-20,56,8,'#ffffff',1,'stroke-width="1.6"')+thin(Array.from({length:9},(_,i)=>`M${-22+i*5.5},-20 V-13`).join(' '),O,1)+`<path d="${Array.from({length:6},(_,i)=>`M${-26+i*4},-6 v16`).join(' ')}" stroke="${dk('#a0632f',.35)}" stroke-width="1.2"/>`+rosette(14,2,5),'',`translate(${x},${y}) scale(${s})`);
const cradle=(x,y,s=1)=>G(P('M-26,-14 Q0,16 26,-14','#f5b82e')+P('M-24,-12 Q0,-4 24,-12','none','stroke-width="1.4"')+C(-12,-16,6,'#b8784c','stroke-width="1.8"')+P('M-14,-16 q1.4,1 2.6,0','none','stroke-width="1"')+P('M-6,-16 Q8,-24 20,-14 Q8,-8 -6,-12 Z','#fde3ec','stroke-width="1.8"')+thin('M-26,-14 L-30,-30 M26,-14 L30,-30',O,1.6)+thin('M-30,-30 Q0,-40 30,-30','#e8417a',2),'ar-swing',`translate(${x},${y}) scale(${s})`,org(0,-36));
const alpana=(x,y,s=1)=>G(`<g fill="none" stroke="#fffaf0" stroke-width="2.2"><ellipse cx="0" cy="0" rx="46" ry="7"/><ellipse cx="0" cy="0" rx="30" ry="4.4"/></g>`+[-38,-19,0,19,38].map(px=>Cn(px,0,2.2,'#d8343f')).join(''),'',`translate(${x},${y}) scale(${s})`);
const sunMask=(x,y,s=1)=>G(G(Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return Pw(`M${(Math.cos(a-.2)*24).toFixed(1)},${(Math.sin(a-.2)*24).toFixed(1)} L${(Math.cos(a)*36).toFixed(1)},${(Math.sin(a)*36).toFixed(1)} L${(Math.cos(a+.2)*24).toFixed(1)},${(Math.sin(a+.2)*24).toFixed(1)} Z`,i%2?'#e8417a':'#f5b82e',1.5);}).join(''),'ar-spin-o')+C(0,0,25,'#ffd23f')+P('M-13,-7 Q-8,-13 -3,-7 M3,-7 Q8,-13 13,-7','none','stroke-width="2"')+Cn(-8,-4,1.6,O)+Cn(8,-4,1.6,O)+P('M-9,7 Q0,16 9,7','#d8343f','stroke-width="2"')+Cn(-15,4,3,'#e8417a','opacity=".5"')+Cn(15,4,3,'#e8417a','opacity=".5"'),'',`translate(${x},${y}) scale(${s})`);
const lightLamps=(x1,x2,y,n,lit)=>thin(`M${x1},${y} Q${(x1+x2)/2},${y+14} ${x2},${y}`,O,1.4)+Array.from({length:n},(_,i)=>{const t=(i+.5)/n,px=x1+(x2-x1)*t,py=y+14*2*t*(1-t);return lamp(px.toFixed(1),(py+2).toFixed(1),i<lit,i);}).join('');
// what each day's card shows, beside the customer (card space: 400x160, ground at y=128)
const VIG={
1:k=>stallMini(250,128,1,k)+bubble(196,52,62,26,T(0,5,'salam',13),'l','ar-pop')+heart(352,34,.6,'#e8417a','ar-zz'),
2:k=>G(R(-26,-4,52,8,'#a0632f',2)+R(-22,4,6,24,'#7a4a24',1)+R(16,4,6,24,'#7a4a24',1),'','translate(230,100)')+cup(230,96,1.5)+steam(230,56,1.1)+G(R(-36,-16,72,32,'#0f5c4d',5)+R(-28,-9,56,18,'#fffaf0',3,'stroke-width="1.6"')+T(0,4.5,'nam?',11,'#e8417a')+rosette(-32,0,4)+rosette(32,0,4),'ar-float','translate(330,62)')+check(296,110,.8)+crossm(360,110,.8,'ar-pop',.6),
3:k=>plaques([1,2,3,4,5],206,62,40)+[0,1,2,3,4].map(i=>G(C(0,0,8,'#e0a458')+Cn(0,0,5.5,'none',`stroke="${dk('#e0a458',.35)}" stroke-width="1" stroke-dasharray="1.4 1.8"`),'ar-pop',`translate(${222+i*32},116)`,'animation-duration:5s;animation-delay:'+(i*.5)+'s')).join(''),
4:k=>mapPaper(300,70,1.4)+G(P('M0,0 L22,-8 L8,4 Z M0,0 L8,4 L6,12 Z','#ffffff','stroke-width="1.8"'),'ar-float','translate(196,52)')+book(232,112,.7,'#e8417a'),
5:k=>frameFamily(296,74)+cup(196,122,.9)+steam(196,92,.7)+heart(366,34,.6,'#e8417a','ar-pulse'),
6:k=>G(R(-50,-62,100,62,'#2bb3b1',3)+R(-44,-50,88,44,'#5b3a26',2)+L(-44,-28,44,-28,2)+[0,1,2,3].map(i=>R(-38+i*22,-46,12,16,['#e8417a','#f5b82e','#9ad1f0','#7cc576'][i],2,'stroke-width="1.6"')).join('')+R(-50,-74,100,14,'#e8417a',3)+T(0,-63.5,'dokan',10,'#fff'),'','translate(300,128)')+heart(210,60,1.3,'#e8417a','ar-pulse')+fishG(222,108,1,'#c4d2da'),
7:k=>lightLamps(170,390,24,8,5)+G(R(-44,-34,88,68,'#ffffff',5)+[0,1,2].map(i=>R(-34,-24+i*20,12,12,'#fff',3,'stroke-width="1.8"')+L(-14,-18+i*20,32,-18+i*20,2.5,'#c7bfb2')+G(P(`M-31,${-18+i*20} l3.5,3.5 l6,-7`,'none','stroke="#1f9d55" stroke-width="2.8"'),'ar-pop','','animation-duration:5s;animation-delay:'+(i*.8)+'s')).join(''),'','translate(290,92)'),
8:k=>G(R(-70,-4,140,8,'#a0632f',2),'','translate(270,112)')+cup(228,108,1.2)+cup(270,108,1.2,'#a8401f')+steam(228,76,.8)+note(330,98,'ar-float',0,-8,'10')+G(tag(0,0,T(-4,4.5,'dam?',9)),'ar-swing','translate(320,50) scale(1.3)',org(-6,-14)),
9:k=>stallVeg(290,128)+G(tag(0,0,T(-3,4.5,'100',10)),'','translate(206,46) scale(1.2)')+G(L(-16,0,16,0,3,'#d64545'),'ar-cross','translate(202,50)')+G(tag(0,0,T(-3,4.5,'80',10)),'ar-later','translate(206,84) scale(1.2)'),
10:k=>plaques([6,7,8,9,10],206,62,40)+G(solid('M-28,-4 V14 Q0,22 28,14 V-4 Z','#2bb3b1',12)+E(0,-4,28,7,'#e8417a')+G(rosette(0,0,4),'','translate(0,-4)'),'','translate(250,116)')+[0,1,2].map(i=>G(R(-8,-6,16,12,'#e0a458',2,'stroke-width="2"'),'ar-pop',`translate(${310+i*24},116)`,'animation-duration:4s;animation-delay:'+(i*.4)+'s')).join(''),
11:k=>G(R(-70,-4,140,8,'#a0632f',2),'','translate(280,112)')+G(P('M-14,-30 L-11,20 L11,20 L14,-30','#ffffffaa')+G(Pn('M-13,-18 L-10.6,19 L10.6,19 L13,-18 Z','#5bc0eb'),'ar-fillup')+P('M-14,-30 L-11,20 L11,20 L14,-30','none'),'','translate(230,88) scale(.8)')+plate(300,104,1.1,G(solid('M-14,0 Q-14,-8 0,-8 Q14,-8 14,0 Q0,4 -14,0 Z','#e9b56a',4),'','')+C(-2,-5,4,'#ffb31a','stroke-width="1.6"'))+['z','z','Z'].map((z,i)=>G(T(0,0,z,12+i*4,k?'#fff4b8':'#6b4fa0'),'ar-zz',`translate(${352+i*9},${70-i*10})`,d(i*.7))).join(''),
12:k=>G(R(-80,-4,160,8,'#a0632f',2),'','translate(280,114)')+plate(250,112,1.5,rice())+steam(250,76,1)+bowl(318,108,1)+chilli(350,94,.6,-20)+G(R(-12,0,24,38,'#ffffff',2)+thin('M-7,8 H7 M-7,15 H5 M-7,22 H7','#bbb',1.8)+T(0,33,'৳ 120',7),'ar-grow','translate(366,36)'),
13:k=>house(320,128,1.5,k?'#ffd45c':'#fff8e8')+G(R(-30,-12,60,24,'#f7c7a0',5)+P('M-30,-4 Q-20,2 -10,-4 Q0,2 10,-4 Q20,2 30,-4','none','stroke="#fff" stroke-width="3"')+R(-34,12,68,5,'#ffffff',2)+T(0,5,'80',10,'#e8417a'),'','translate(214,106)')+[-14,0,14].map((x,i)=>R(212+x,82,5,12,['#2bb3b1','#e8417a','#f5b82e'][i],2,'stroke-width="1.6"')+flame(214.5+x,82,.45,i*.15)).join(''),
14:k=>scales(220,124,1.4)+G(solid('M-34,-6 L34,-6 L28,18 L-28,18 Z','#c98a3a',12)+thin('M-31,4 H31 M-29,12 H29','#8a5a20',1.2)+C(-14,-10,8,'#d8343f')+C(2,-12,8,'#3f9b4a')+C(18,-10,7,'#f0a030'),'','translate(320,110)')+G(tag(0,0,T(-3,4.5,'৳',10)),'ar-swing','translate(330,48) scale(1.2)',org(-6,-14)),
15:k=>`<path d="M250,128 L290,128 L380,160 L180,160 Z" fill="#b9aa94" stroke="${O}" stroke-width="2.5"/>`+signpost(300,128,1.25)+G(P('M0,0 l-6,-8 h12 z','#e8417a'),'ar-nu','translate(250,40)'),
16:k=>sweetbox(240,108,1.6)+[0,1,2,3,4,5].map(i=>G(R(-2,-4,4,8,['#e8417a','#f5b82e','#2bb3b1'][i%3],1,'stroke-width="1"'),'ar-fall',`translate(${200+i*30},${30+(i%2)*10})`,d(i*.25))).join('')+sparkle(320,50,8)+sparkle(360,86,6,.6)+heart(318,96,.9,'#e8417a','ar-pulse'),
17:k=>G(rickshaw(0,0,1.32),'ar-parked','translate(290,130)')+G(P('M0,0 l6,-6 M0,0 l6,6','none','stroke="#e8417a" stroke-width="3"'),'ar-nr','translate(200,70)'),
18:k=>clockG(236,76,32,1)+calendar(330,80,1.2,grid(5,'#f5b82e')+G(C(-10,1.5,6,'none','stroke="#e8417a" stroke-width="2.2"'),'ar-pulse'),'#6b4fa0'),
19:k=>G(R(-50,-96,100,96,'#ffffff',3)+R(-50,-96,100,18,'#1f8a5b',3)+G(Pw('M-3,-9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3 Z','#ffffff',1.4),'','translate(0,-87) scale(.7)')+[0,1].map(r=>L(-46,-50+r*26,46,-50+r*26,2.5,'#a0632f')).join('')+[0,1,2,3,4].map(i=>R(-40+i*17,-70,10,20,['#e8417a','#f5b82e','#2bb3b1','#9ad1f0','#7cc576'][i],2,'stroke-width="1.6"')+Rn(-40+i*17,-65,10,5,'#fff')).join('')+[0,1,2,3].map(i=>R(-38+i*20,-44,14,12,['#7cc576','#fff','#e8417a','#f5b82e'][i],5,'stroke-width="1.6"')).join(''),'','translate(320,128)')+G(Pw('M-3,-9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3 Z','#2bb3b1',1.8),'ar-pulse','translate(220,50) scale(1.3)')+cup(222,122,.8,'#d9a066'),
20:k=>bench(300,128,110,24)+lantern(220,98,1.3)+bubble(300,58,96,58,G(moon(-18,0,11),'ar-a1')+G(sun(16,0,9),'ar-a2')+G(sun(-18,0,9),'ar-a2')+G(moon(16,0,11),'ar-a1'),'l')+cup(340,100,.6),
21:k=>signpost(214,128,1)+mapPaper(300,62,1)+G(rickshaw(0,0,1),'ar-parked','translate(330,128)'),
22:k=>bunting(150,390,20,7,12)+sunMask(240,74,1)+calendar(340,84,1,grid(3,'#e8417a'),'#d8343f'),
23:k=>G(P('M-70,4 Q-20,-20 70,-6 Q20,16 -70,4 Z','#3f9b4a')+thin('M-64,2 Q0,-6 66,-5',O,1),'','translate(250,118)')+G(G(fishG(0,0,2,'#dfe7ee'),'','scale(1,1.2)'),'ar-wiggle','translate(250,100)')+bowl(350,112,1.1,'#fffdf3')+note(350,60,'ar-float',0,8,'100'),
24:k=>G(R(-70,-8,140,12,'#a0632f',2),'','translate(270,128)')+harmonium(330,110,1)+['♪','♫','♪','♫'].map((n,i)=>G(T(0,0,n,18+i*2,(k?['#f5b82e','#fff6c2','#2bb3b1','#ff8fb3']:['#e8417a','#0f5c4d','#6b4fa0','#d8343f'])[i]),'ar-zz',`translate(${196+i*24},${70-i*6})`,d(i*.7))).join('')+sparkle(380,40,6)+sparkle(240,30,5,.5),
25:k=>G(phoneG(0,0,2),'ar-buzz','translate(236,80)')+[1,2].map(i=>G(P(`M${18+i*8},-14 Q${26+i*10},0 ${18+i*8},14 M${-18-i*8},-14 Q${-26-i*10},0 ${-18-i*8},14`,'none','stroke="#e8417a" stroke-width="3"'),'ar-twinkle','translate(236,80)',d(i*.3))).join('')+clockG(336,74,28,2),
26:k=>cradle(240,110,1.4)+G(R(-36,-16,72,32,'#0f5c4d',5)+R(-28,-9,56,18,'#fffaf0',3,'stroke-width="1.6"')+P('M-20,2 q4,-9 8,0 t8,0 t8,0 t8,0','none','stroke="#e8417a" stroke-width="2.2"')+rosette(-32,0,4)+rosette(32,0,4),'','translate(334,70)')+heart(300,30,.6,'#e8417a','ar-zz')+heart(350,112,.8,'#d8343f','ar-pulse'),
27:k=>G(P('M-40,0 Q-46,-24 -20,-28 Q-6,-44 14,-30 Q40,-32 38,-8 Q42,14 14,12 Q-4,22 -18,12 Q-44,16 -40,0 Z','#fff'),'','translate(240,58)')+bulb(240,62,1.2)+[0,1,2].map(i=>coin(316,118-i*6)).join('')+[0,1,2].map(i=>coin(352,118-i*6)).join('')+G(L(-1,-10,-1,10,1.6,'#e8417a'),'','translate(334,112)')+cup(300,84,.7),
28:k=>book(270,100,1.6,'#e8417a')+G(P('M0,0 L8,-30 L14,-28 L6,2 Z','#f5b82e')+P('M0,0 L6,2 L2,6 Z','#2a1f1a'),'ar-sweep','translate(300,90)')+lightLamps(170,390,22,8,8),
29:k=>bunting(150,390,18,7,12,['#d8343f','#fffaf0'])+lantern(210,80,1.4)+lantern(370,80,1.4,.6)+alpana(290,140,1)+garland(240,340,58,8,10),
30:k=>stallMini(270,128,1,k)+lightLamps(150,390,20,10,10)+bubble(200,60,40,26,T(0,4,'• • •',11),'l','ar-a1')+bubble(236,90,40,26,T(0,4,'• • •',11,'#e8417a'),'r','ar-a2'),
};
function stallVeg(x,y){return G(R(-50,-6,100,26,'#a0632f',2)+P('M-56,-36 H56 L50,-18 H-50 Z','#2bb3b1')+`<path d="${Array.from({length:10},(_,i)=>`M${-50+i*10},-18 q5,6 10,0`).join(' ')}" fill="#f5b82e" stroke="${O}" stroke-width="1.2"/>`+R(-46,-76,4,70,'#7a4a24',0)+R(42,-76,4,70,'#7a4a24',0)+[0,1,2,3,4,5].map(j=>C(-36+j*14,-12,6,['#d8343f','#3f9b4a','#f0a030','#a35d2c','#d8343f','#3f9b4a'][j],'stroke-width="1.8"')).join('')+scales(0,-34,.7),'',`translate(${x},${y-20})`);}
const THUMB={
1:()=>bubble(48,44,58,34,T(0,5,'salam',13),'l'),2:()=>cup(48,62,1.6)+steam(48,24,.8),3:()=>G(plaques([1,2,3],0,0,26),'','translate(22,58) scale(.95)'),4:()=>G(P('M0,0 L22,-8 L8,4 Z M0,0 L8,4 L6,12 Z','#ffffff','stroke-width="1.8"'),'','translate(58,30) scale(1.3)')+thin('M14,78 Q20,50 40,56 T62,40','#e8417a',2,'stroke-dasharray="3 3"')+G(P('M0,0 C-6,-8 -6,-15 0,-15 C6,-15 6,-8 0,0 Z','#e8417a','stroke-width="1.8"')+Cn(0,-10,2.2,'#fff'),'','translate(18,84) scale(1.3)'),5:()=>G(frameFamily(0,0),'','translate(48,54) scale(.92)'),
6:()=>heart(48,48,2.4,'#e8417a',''),7:()=>lightLamps(10,86,22,4,3),8:()=>cup(36,64,1)+note(62,60,'',0,-10,'10'),9:()=>G(tag(0,0,T(-3,4.5,'৳',11)),'','translate(46,48) scale(1.6)'),10:()=>G(plaques([8,9,10],0,0,26),'','translate(22,58) scale(.95)'),
11:()=>moon(62,28,12)+G(P('M-14,-30 L-11,20 L11,20 L14,-30','#ffffffaa')+Pn('M-13,-18 L-10.6,19 L10.6,19 L13,-18 Z','#5bc0eb')+P('M-14,-30 L-11,20 L11,20 L14,-30','none'),'','translate(40,62) scale(.8)'),
12:()=>plate(48,62,1.4,rice())+steam(48,30,.7),13:()=>G(R(-30,-12,60,24,'#f7c7a0',5)+P('M-30,-4 Q-20,2 -10,-4 Q0,2 10,-4 Q20,2 30,-4','none','stroke="#fff" stroke-width="3"')+R(-34,12,68,5,'#ffffff',2)+T(0,6,'80',11,'#e8417a')+[-14,0,14].map((x,i)=>R(x-2.5,-24,5,12,['#2bb3b1','#e8417a','#f5b82e'][i],2,'stroke-width="1.6"')+flame(x,-24,.45,i*.15)).join(''),'','translate(48,60) scale(1.1)'),14:()=>scales(48,76,1.4),15:()=>signpost(48,86,.9),16:()=>sweetbox(48,54,1.5),17:()=>rickshaw(46,74,1),
18:()=>clockG(48,48,28,1),19:()=>G(Pw('M-3,-9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3 Z','#1f8a5b',1.4),'','translate(48,48) scale(2.6)'),20:()=>bubble(48,44,62,46,moon(-12,0,10)+sun(12,0,7),'l'),
21:()=>mapPaper(48,50,.95),22:()=>sunMask(48,48,.95),23:()=>fishG(48,50,1.6,'#dfe7ee'),24:()=>harmonium(48,64,.9)+T(34,28,'♪',18,'#e8417a')+T(62,22,'♫',18,'#0f5c4d'),25:()=>phoneG(48,48,1.6),
26:()=>cradle(48,64,1.2),27:()=>bulb(48,52,1.7),28:()=>book(48,56,1.15,'#e8417a'),29:()=>lantern(48,50,2),30:()=>lightLamps(10,86,22,4,4)+bubble(48,66,40,22,T(0,4,'• • •',10),'l'),
};
// the customer's pose on each card (default: talking, one hand gesturing)
const POSE={1:{mood:'talk',arms:{r:[5,-82]},armCls:{r:'ar-salam'}},11:{mood:'idle',eyes:'droop'},16:{mood:'happy'},19:{mood:'idle',mouth:'frown',eyes:'droop'},22:{mood:'happy'},24:{mood:'happy'},28:{mood:'happy',cls:' '},29:{mood:'happy'},30:{mood:'happy'}};
const THBG=['#fde3ec','#d6f3e4','#fff6c2','#d2f1f0','#f8e9d2','#e9e2fb','#ffe2c6','#cdeefb'];
function lessonCard(day){
  const n=+day;
  try{
    const ep=(typeof window!=='undefined'&&Array.isArray(window.EPISODES)&&window.EPISODES[n-1])||null;
    const ls=(typeof window!=='undefined'&&Array.isArray(window.LESSONS)&&window.LESSONS[n-1])||null;
    const t=ep&&SKY[ep.time]?ep.time:'morning',dark=t==='night'||t==='evening';
    const cust=ep&&LOOK[ep.customer]?ep.customer:'didi';
    const vig=VIG[n]||VIG[30];const known=!!VIG[n];
    const gid=uid('k'),cid=uid('k');
    let s=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY[t][0]}"/><stop offset="1" stop-color="${SKY[t][1]}"/></linearGradient><clipPath id="${cid}"><rect width="400" height="160" rx="14"/></clipPath></defs><g clip-path="url(#${cid})">`;
    s+=`<rect width="400" height="160" fill="url(#${gid})"/>`;
    if(t==='dawn') s+=sun(128,120,12);else if(t==='morning') s+=sun(132,46,12);else if(t==='noon') s+=sun(214,26,12);else if(t==='afternoon') s+=sun(132,56,12);
    else if(t==='evening') s+=Cn(132,116,16,'#ff8a3d',S());else s+=moon(132,40,12)+star(170,30)+star(110,26,3,.5)+star(200,50,2.5,1)+star(300,22,3,.8)+star(370,34,2.5,.2);
    if(!dark) s+=cloud(330,26,.75);
    s+=laneBack(dark)+Rn(0,0,400,128,dark?'#1a1640':'#ffffff',`opacity="${dark?.22:.3}"`)+brick(128,dark);
    s+=vig(dark);
    const po=POSE[n]||{mood:'talk'};
    s+=En(76,147,28,4,'rgba(42,31,26,.2)')+person(cust,{x:76,y:148,s:LOOK[cust].kid?.82:.98,cls:'ar-breathe',...po});
    if(dark) s+=Rn(0,0,400,160,'#1a1640','opacity=".14"');
    s+=`</g>`+frameCard(known?n:0);
    const label=(ls&&ls.title?String(ls.title):'Lesson').replace(/[<>&"]/g,'');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" class="ar-svg ar-lcard" style="width:100%;height:auto;display:block" role="img" aria-label="${label}">${s}</svg>`;
  }catch(e){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" class="ar-svg ar-lcard" style="width:100%;height:auto;display:block" role="img" aria-label="Lesson"><rect width="400" height="160" rx="14" fill="#f6e7cf"/>${frameCard(0)}</svg>`;
  }
}
function lessonThumb(day){
  const n=+day;
  try{
    const f=THUMB[n];const cid=uid('t');
    const ep=(typeof window!=='undefined'&&Array.isArray(window.EPISODES)&&window.EPISODES[n-1])||null;
    const night=ep&&(ep.time==='night'||ep.time==='evening');
    const bg=f?(night&&[11,20,29].includes(n)?'#2c3a6b':THBG[n%THBG.length]):'#f6e7cf';
    const inner=f?f():rosette(48,48,22);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="ar-svg ar-lthumb" style="width:100%;height:auto;display:block" role="img" aria-hidden="true"><defs><clipPath id="${cid}"><rect width="96" height="96" rx="16"/></clipPath></defs><g clip-path="url(#${cid})"><rect width="96" height="96" fill="${bg}"/>${inner}</g><rect x="5" y="5" width="86" height="86" rx="11" fill="none" stroke="${night&&[11,20,29].includes(n)?'#f5b82e':'#e8417a'}" stroke-width="1.3" stroke-dasharray="1 4" stroke-linecap="round"/><rect x="1.25" y="1.25" width="93.5" height="93.5" rx="15" fill="none" stroke="${O}" stroke-width="2.5"/></svg>`;
  }catch(e){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="ar-svg ar-lthumb" role="img" aria-hidden="true"><rect x="1.25" y="1.25" width="93.5" height="93.5" rx="15" fill="#f6e7cf" stroke="${O}" stroke-width="2.5"/></svg>`;}
}

/* ---------- Keyword → scene ---------- */
const KW=[
[/headache/,'headache'],[/doctor|medicine|pharmacy/,'doctor'],[/hilsa|ilish/,'hilsa'],[/new year|boishakh/,'boishakh'],[/\bfair\b|\bmela\b/,'fair'],[/decorat/,'decorate'],
[/red and white/,'red_white'],[/because/,'because'],[/\bmaybe|perhaps/,'maybe'],[/afraid|scared|\bfear/,'dont_fear'],[/can do it/,'can_do'],[/\bsong|\bsing\b/,'song'],
[/can't hear|cannot hear/,'cant_hear'],[/your number|phone number/,'phone_number'],[/^love\b|lots of love/,'love'],[/take care|stay well/,'take_care'],
[/without sugar|no sugar/,'no_sugar'],[/black tea|lemon tea|red tea|colour tea/,'black_tea'],[/biscuits/,'biscuits'],[/beautiful name/,'beautiful_name'],
[/\bmorning|breakfast|get up|wake/,'morning'],[/midday|\bnoon|lunch/,'noon'],[/evening|afternoon/,'evening'],[/night|dinner/,'night'],
[/\btoday|\bnow\b/,'today'],[/tomorrow|later|after\b|future/,'tomorrow'],[/yesterday|before|ago|past/,'yesterday'],
[/what time|o'clock|\bhour|minute|\btime\b|\bwhen\b/,'clock'],[/week|saturday|sunday|monday|tuesday|wednesday|thursday|friday|\bday\b|month|year|every day/,'week'],
[/reply to assalam|walaikum/,'hello_reply'],[/thank god|alhamdulillah/,'thank_god'],
[/meet you|assalam|hello|greet|\bhi\b|adab|nomoshkar|walaikum/,'hello'],[/goodbye|bye|hafez|see you|take care|\bashi\b/,'goodbye'],
[/how are you|what's up|all good|khobor/,'how_are_you'],[/i'm fine|\bfine\b|well\b|alhamdulillah/,'fine'],[/\bname\b/,'name'],
[/thank/,'thanks'],[/sorry|excuse/,'sorry'],[/didn't understand|not understand|understand|mean\b|meaning/,'confused'],
[/slow/,'slow'],[/again|repeat/,'again'],[/learn|teach|study|bangla/,'learn'],[/don't know|maybe/,'dont_know'],
[/\byes\b|of course|right\b|true|really/,'yes'],[/\bno\b|\bnot\b|don't|isn't|wrong|never/,'no'],[/okay|\bok\b|alright|no problem|don't worry/,'ok'],
[/\btea\b/,'tea'],[/water|drink/,'water'],[/rice|meal|\bdal|lentil|flatbread|food/,'rice'],[/\bfish/,'fish'],[/\begg/,'egg'],[/fruit|mango|banana|vegetable|potato|onion/,'fruit'],
[/spicy|chili|chilli|salt/,'spicy'],[/sweet|sugar|milk/,'sweet'],[/hungry/,'hungry'],[/thirsty/,'thirsty'],[/\bfull\b/,'full'],[/delicious|tasty|\bfun\b/,'delicious'],
[/\bbill\b/,'bill'],[/cook/,'cook'],[/\beat|have\b|will you have|biryani|snack/,'eat'],
[/expensive|lower the price|bargain/,'bargain'],[/how much|price|cost|fare/,'price'],[/money|taka|pay/,'money'],[/\bbuy|take this|need it|shop\b/,'buy'],
[/how many|count/,'count'],[/^\d|[০-৯]|hundred|thousand|lakh|half|number/,'numbers'],
[/family|who is in/,'family'],[/mother|\bmum|\bma\b/,'mother'],[/father|\bdad/,'father'],[/brother|bhai/,'brother'],[/sister|\bapu/,'sister'],
[/child|children|\bboy|\bgirl|\bson|daughter/,'child'],[/friend|\bwith\b/,'friend'],[/married|husband|wife/,'married'],[/years old|\bage\b|how old/,'age'],
[/grand|aunt|uncle|person|people|everyone|someone|they\b|\bhe\b|\bshe\b|teacher|doctor|shopkeeper/,'family'],
[/home|house|flat|room|live\b|\bstay/,'home'],[/market/,'market'],[/\bshop/,'shop'],[/rickshaw|cng|go to/,'rickshaw'],
[/right|left|straight|direction/,'left_right'],[/stop/,'stop'],[/near|far/,'near_far'],[/lost/,'lost'],[/where|from\b|country|city|village/,'where'],
[/\bhere|\bthere\b|inside|outside|above|below|front|behind|next to/,'here_there'],[/\bcome|bring|return/,'come'],[/\bgo\b|let's go|travel|go around/,'go'],
[/phone|call|number/,'phone'],[/busy/,'busy'],[/tired/,'tired'],[/happy/,'happy'],[/well\b|sick|headache|unwell|feeling/,'sick'],
[/think|worry|actually/,'think'],[/like|love|favourite|favorite/,'like'],[/work|office|job/,'work'],[/student|school/,'student'],
[/\bwhat\b/,'what'],[/\bwho|whose/,'who'],[/\bthis|\bthat|which/,'this_that'],[/give|could i have/,'give'],[/take|get|find|hold|catch|keep/,'take'],
[/\bsee|look/,'see'],[/hear|listen/,'hear'],[/\bsit/,'sit'],[/sleep/,'sleep'],[/open|close|turn off/,'open_close'],[/wait|stand/,'wait'],[/help/,'help'],
[/read|write/,'read_write'],[/rain|weather/,'rain'],[/festival|eid|party|invitation/,'festival'],[/plan|will do/,'plan'],[/story/,'story'],
[/say|speak|talk|tell|ask/,'talk'],[/meat|beef|chicken/,'cook'],[/road|street/,'go'],[/\bwhy\b|\bknow\b|\bif\b|because/,'think'],[/\bhow\b/,'how_are_you'],
[/\bwant/,'buy'],[/a little|very|a lot|many|\bmore\b|\bonly\b|some|all\b/,'count'],[/^do$|\bdo\b/,'work'],[/\bi\b|\bme\b|\bmy\b|\bwe\b|\bour\b|myself|\bown\b/,'name'],[/\byou\b|your|\bhis\b|\bher\b|\bhim\b/,'this_that']
];
const KEYS=Object.keys(SC);
function scene(key,o={}){const k=SC[key]?key:'talk';const [bg,f]=SC[k];
  CAST=o.cast&&o.cast.length?{list:o.cast.filter(Boolean),m:{},n:0}:null;let inner;try{inner=f();}finally{CAST=null;}
  // a question gets a small '?' bubble so it never shares a picture with its answer
  if(o.ask&&!/>\?</.test(inner))inner+=bubble(26,26,26,24,T(0,7,'?',18,'#e8417a'),'r','ar-pop',.6);
  // recall questions: {nobubble:true} drops written words (speech-bubble text such as "salam") so the picture never spells the answer
  if(o.nobubble)inner=inner.replace(/<text\b[^>]*>([\s\S]*?)<\/text>/g,(m,t)=>/[A-Za-z\u0980-\u09ff]{2}/.test(t.replace(/<[^>]+>/g,''))?'':m);
  return wrap(bg,inner);}
// lesson words that would otherwise share a picture with another word of the same (or the next) day get their own scene
const BYID={d18_6:'clock_five',d8_2:'black_tea',d8_3:'no_sugar',d9_5:'pay',d10_7:'seven_biscuits',d19_2:'headache',d19_5:'doctor',d19_7:'take_care',d20_6:'because',
  d22_2:'boishakh',d22_3:'fair',d22_4:'decorate',d22_5:'maybe',d23_2:'hilsa',d24_1:'dont_fear',d24_2:'can_do',d24_3:'song',d25_2:'cant_hear',
  d25_4:'phone_number',d26_2:'beautiful_name',d26_5:'love',d29_2:'boishakh',d29_5:'red_white'};
function sceneFor(item){
  if(!item)return 'talk';
  if(item.id&&BYID[item.id]&&SC[BYID[item.id]])return BYID[item.id];
  if(item.scene&&SC[item.scene])return item.scene;
  const en=String(item.en||'').toLowerCase();
  for(const [re,k] of KW) if(re.test(en)) return k;
  return 'talk';
}

// v2 plugin hooks: art-world.js and art-scenes-*.js register drawings here (see STYLE-GUIDE.md)
function register(key,bg,fn){if(!SC[key])KEYS.push(key);SC[key]=[bg,fn];}
const kit={PAL,O,OS,F,S,sw,at,deep,light,clipped,LOOK,arm,face,SHADE,R,Rn,C,Cn,E,En,P,Pw,Pn,L,G,T,d,org,uid,dk,person,sp,wrap,solid,thin,bubble,sun,moon,star,sparkle,cloud,heart,house,ground,road,steam,cup,kettle,plate,rice,coin,note,qmark,check,crossm,calendar,grid,arrowR,rickshaw,bench,chilli,flame,mango,banana,fishG,phoneG,clockG,book,box,tag,lamp,counter,bunting,garland,lantern,sweetbox,scales,hills,BG,SKY,IDS};
window.Art={stall,character,avatar,scene,sceneKeys:KEYS,sceneFor,icon,characters:IDS,lessonCard,lessonThumb,_inject:inject,kit,register};
})();

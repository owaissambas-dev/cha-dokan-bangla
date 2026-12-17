(()=>{
/* art-scenes-4.js: word scenes in the "Dhaka golden hour" style (STYLE-GUIDE.md v2).
   Loads after art.js (and art-world.js). Draws: wait help read_write rain festival plan story talk
   black_tea no_sugar biscuits headache doctor because boishakh fair decorate red_white hilsa dont_fear
   can_do song phone_number beautiful_name love pay take_care maybe cant_hear.
   Every scene is 200x140; people come from Art.kit.sp so story casting still works.
   The kit is read inside each scene function (CHARACTERS may replace it after this file loads). */
const A=window.Art;if(!A||typeof A.register!=='function')return;

// palette (STYLE-GUIDE.md section 1); the live kit.PAL wins when present
const PAL0={ink:'#2B2421',inkSoft:'#5E524A',paper:'#F6EFE3',paperDeep:'#E3D6C1',paperLight:'#FFFBF5',green:'#2F6F5E',greenDeep:'#22564A',greenLight:'#CFE3DA',marigold:'#E8A33D',marigoldDeep:'#C17F1F',marigoldLight:'#F8E2B6',rose:'#C9506A',roseDeep:'#A23A52',roseLight:'#F3D3DA',brick:'#B5603F',brickDeep:'#8E4630',brickLight:'#EBC9B8',leaf:'#6F8F4E',leafDeep:'#50703A',leafLight:'#D9E3C6',sky:'#A9C9CC',skyDeep:'#6E9EA3',skyLight:'#E1EEEE',denim:'#4E6A86',denimDeep:'#3A5068',denimLight:'#D3DCE6',cream:'#EFE4CF',creamDeep:'#D6C6A8',white:'#F8F4EC',whiteDeep:'#DCD3C4',steel:'#9AA3A3',steelDeep:'#737C7D',wood:'#8A5A3A',woodDeep:'#6B432A'};
const K=()=>A.kit||{};
const Q=()=>({...PAL0,...(K().PAL||{})});
let N=0;const id=p=>'s4'+p+(++N);
const FONT="'Baloo Da 2','Hind Siliguri','Noto Sans Bengali',sans-serif";

// ---- calm motion, all loops off under reduced motion
(function css(){if(document.getElementById('ar-s4'))return;const s=document.createElement('style');s.id='ar-s4';s.textContent=`
@keyframes s4-steam{0%{transform:translateY(4px);opacity:0}35%{opacity:.85}100%{transform:translateY(-13px);opacity:0}}
.s4-steam{animation:s4-steam 3.4s ease-in-out infinite}
@keyframes s4-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
.s4-sway{animation:s4-sway 4.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
@keyframes s4-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.s4-float{animation:s4-float 3.2s ease-in-out infinite}
@keyframes s4-rise{0%{transform:translateY(6px);opacity:0}25%,65%{opacity:1}100%{transform:translateY(-16px);opacity:0}}
.s4-rise{animation:s4-rise 4.2s ease-in-out infinite}
@keyframes s4-tw{0%,100%{opacity:1}50%{opacity:.35}}
.s4-tw{animation:s4-tw 3s ease-in-out infinite}
@keyframes s4-fall{0%{transform:translateY(-8px);opacity:0}20%{opacity:1}100%{transform:translateY(18px);opacity:0}}
.s4-fall{animation:s4-fall 1.5s linear infinite}
@keyframes s4-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.s4-pulse{animation:s4-pulse 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes s4-alt1{0%,44%{opacity:1}52%,94%{opacity:0}100%{opacity:1}}
@keyframes s4-alt2{0%,44%{opacity:0}52%,94%{opacity:1}100%{opacity:0}}
.s4-a1{animation:s4-alt1 5s ease-in-out infinite}.s4-a2{animation:s4-alt2 5s ease-in-out infinite}
@keyframes s4-give{0%,100%{transform:translateX(0)}50%{transform:translateX(9px)}}
.s4-give{animation:s4-give 3.6s ease-in-out infinite}
@keyframes s4-turn{to{transform:rotate(360deg)}}
.s4-turn{animation:s4-turn 40s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes s4-write{0%{stroke-dashoffset:140}55%,100%{stroke-dashoffset:0}}
.s4-write{stroke-dasharray:140;animation:s4-write 4.5s ease-in-out infinite}
@keyframes s4-dip{0%,25%,100%{transform:translateY(0)}50%,70%{transform:translateY(10px)}}
.s4-dip{animation:s4-dip 4.4s ease-in-out infinite}
@keyframes s4-pop{0%,8%{opacity:0;transform:scale(.6)}18%,88%{opacity:1;transform:scale(1)}100%{opacity:0}}
.s4-pop{animation:s4-pop 6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes s4-dot{0%,100%{opacity:.25}40%{opacity:1}}
.s4-dot{animation:s4-dot 1.8s ease-in-out infinite}
@keyframes s4-key{0%,100%{opacity:0}20%,35%{opacity:1}}
.s4-key{opacity:0;animation:s4-key 4.8s ease-in-out infinite}
@keyframes s4-walk{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}
.s4-walk{animation:s4-walk 1.1s ease-in-out infinite}
@keyframes s4-shiver{0%,100%{transform:translateX(0)}50%{transform:translateX(1.2px)}}
.s4-shiver{animation:s4-shiver .9s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ar-svg [class*="s4-"]{animation:none!important}.ar-svg .s4-a2{opacity:0}}`;
(document.head||document.documentElement).appendChild(s);})();

// ---- drawing helpers: one 2px ink outline, 1.2px soft inner lines (scale-aware via w)
const sw=w=>`stroke="${Q().ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const p=(d,f='none',w=2,e='')=>`<path d="${d}" fill="${f}" ${sw(w)} ${e}/>`;
const pn=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const ln=(d,c,w=1.2,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const rc=(x,y,w,h,f,rx=0,wd=2,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${sw(wd)} ${e}/>`;
const rn=(x,y,w,h,f,rx=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const ci=(x,y,r,f,w=2,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${sw(w)} ${e}/>`;
const cn=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const el=(x,y,rx,ry,f,w=2,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${sw(w)} ${e}/>`;
const en=(x,y,rx,ry,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
const g=(inner,cls='',tr='',sty='')=>{if(cls&&tr)return `<g transform="${tr}"><g class="${cls}"${sty?` style="${sty}"`:''}>${inner}</g></g>`;return `<g${cls?` class="${cls}"`:''}${tr?` transform="${tr}"`:''}${sty?` style="${sty}"`:''}>${inner}</g>`;};
const tx=(x,y,s,size,f,e='')=>`<text x="${x}" y="${y}" font-size="${size}" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${f||Q().ink}" ${e}>${s}</text>`;
const dl=s=>`animation-delay:${s}s`;
const shadow=(x,y,rx,ry=3)=>en(x,y,rx,ry,Q().ink,'opacity=".12"');
// flat fill + its deep partner on the right of sx + outline on top
const solid=(d,fill,deep,sx=0,w=2)=>{const c=id('c');return `<clipPath id="${c}"><rect x="${sx}" y="-600" width="1200" height="1200"/></clipPath>`+pn(d,fill)+(deep?`<path d="${d}" fill="${deep}" clip-path="url(#${c})"/>`:'')+p(d,'none',w);};
// a person that follows story casting; never the constant bounce of the old 'happy' mood
const who=(pid,x,y,s,o={})=>{const k=K();if(typeof k.sp!=='function')return '';return k.sp(pid,x,y,s,{cls:' ',...o});};
// a costume that still casts properly: based on kit.LOOK when CHARACTERS exports it, else the classic look keys
const BASE={man:{skin:'#9C6440',hair:'short',hairC:'#2B2421',top:'#4E6A86',wear:'pants',pants:'#3A5068',sleeve:'short'},
  woman:{skin:'#C08559',hair:'bun',hairC:'#2B2421',top:'#C9506A',wear:'sari',cloth:'#F8F4EC',border:'#C9506A',ear:1,sleeve:'short'}};
const look=(key,base,over)=>{const L=K().LOOK;const o={...((L&&L[base])||BASE[base]),...over};Object.defineProperty(o,'toString',{value:()=>key,enumerable:false});return o;};

// ---- setting: a pale far lane (brick + plaster, balconies, wires), a paved near ground
const lane=(gy=118,o={})=>{const P=Q();
  // WORLD's shared backdrop (art-world.js: kit.lane(time,opts)); our scene tint stays the sky unless o.sky
  const kl=K().lane;if(typeof kl==='function'&&o.kit!==false){try{const s=kl(o.time||'afternoon',{ground:gy,sky:!!o.sky,sun:!!o.sky,clouds:false,groundOn:false,seed:o.seed||0});if(typeof s==='string'&&s.length>40)return s;}catch(e){}}
  const tone=o.tone||[P.brickLight,P.paperDeep,P.skyLight,P.creamDeep,P.brickLight];
  const B=[[-4,38,62],[34,30,48],[64,44,70],[108,34,54],[142,40,66],[182,30,46]];
  let s='';
  B.forEach(([x,w,h],i)=>{const y=gy-h,f=tone[i%tone.length];
    s+=rn(x,y,w,h,f,0,'opacity=".7"')+ln(`M${x},${y} H${x+w}`,P.inkSoft,1.5,'opacity=".35"');
    for(let r=0;r<Math.floor((h-14)/16);r++)for(let c=0;c<Math.floor((w-6)/12);c++)s+=rn(x+6+c*12,y+8+r*16,6,8,o.night?P.marigoldLight:P.paper,1,`opacity="${o.night?.9:.75}"`);
    if(i%2)s+=ln(`M${x+4},${y+22} H${x+w-4}`,P.inkSoft,1,'opacity=".3"');});
  s+=ln(`M0,${gy-50} Q60,${gy-40} 120,${gy-52} T200,${gy-46} M0,${gy-44} Q90,${gy-30} 200,${gy-40}`,P.inkSoft,1,'opacity=".35"');
  return s;};
const ground=(gy=118,f)=>{const P=Q();return rn(0,gy,200,140-gy,f||P.paperDeep)+ln(`M0,${gy} H200`,P.inkSoft,1.5,'opacity=".6"')+ln(`M18,${gy+8} h6 M70,${gy+14} h5 M128,${gy+9} h6 M172,${gy+15} h5`,P.inkSoft,1.2,'opacity=".45"');};
const counter=(y=104)=>{const P=Q();return rn(0,y,200,140-y,P.wood)+rn(0,y,200,6,P.woodDeep)+p(`M-2,${y} H202`,'none',2)+ln(`M24,${y+16} h18 M92,${y+22} h14 M150,${y+14} h20`,P.woodDeep,1.2);};

// ---- small props (own drawings in PAL so they stay uniform)
const heart=(x,y,s=1,cls='s4-pulse',dly=0)=>{const P=Q();return g(solid('M0,7 C-15,-3 -9,-15 0,-7 C9,-15 15,-3 0,7 Z',P.rose,P.roseDeep,3,2/s),cls,`translate(${x},${y}) scale(${s})`,dl(dly));};
const bubble=(x,y,w,h,inner='',tail='l',cls='',dly=0)=>{const P=Q();const tx0=tail==='l'?-w/2+12:w/2-12,td=tail==='l'?-5:5;
  return g(p(`M${-w/2+8},${-h/2} H${w/2-8} Q${w/2},${-h/2} ${w/2},${-h/2+8} V${h/2-8} Q${w/2},${h/2} ${w/2-8},${h/2} H${tx0+5} L${tx0+td},${h/2+8} L${tx0-3},${h/2} H${-w/2+8} Q${-w/2},${h/2} ${-w/2},${h/2-8} V${-h/2+8} Q${-w/2},${-h/2} ${-w/2+8},${-h/2} Z`,P.paperLight)+inner,cls,`translate(${x},${y})`,dly?dl(dly):'');};
const dots=(c)=>{const P=Q();return [-8,0,8].map((x,i)=>g(cn(x,0,2.8,c||P.inkSoft),'s4-dot','',dl(i*.3))).join('');};
const cloud=(x,y,s=1,f,deep)=>{const P=Q();return g(solid('M-20,7 Q-25,-3 -12,-5 Q-8,-16 4,-12 Q15,-17 18,-4 Q27,-1 21,7 Z',f||P.paperLight,deep||P.whiteDeep,6,2/s),'',`translate(${x},${y}) scale(${s})`);};
const sun=(x,y,r=12)=>{const P=Q();return g(Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return ln(`M${(Math.cos(a)*(r+4)).toFixed(1)},${(Math.sin(a)*(r+4)).toFixed(1)} L${(Math.cos(a)*(r+9)).toFixed(1)},${(Math.sin(a)*(r+9)).toFixed(1)}`,P.marigoldDeep,2);}).join('')+solid(`M${-r},0 A${r},${r} 0 1 1 ${r},0 A${r},${r} 0 1 1 ${-r},0 Z`,P.marigold,P.marigoldDeep,r*.45),'',`translate(${x},${y})`);};
const marigoldBall=(x,y,r=3.4,dark)=>{const P=Q();return ci(x,y,r,dark?P.marigoldDeep:P.marigold,1.2)+cn(x-r*.3,y-r*.3,r*.3,P.marigoldLight);};
// garland strand hanging straight down (Shahbag style): marigold balls with a rose bead every few
const strand=(x,y,n=6,r=3.4)=>{const P=Q();let s=ln(`M${x},${y} V${y+n*r*1.9}`,P.inkSoft,1);for(let i=0;i<n;i++){const yy=y+r+i*r*1.9;s+=i%4===3?ci(x,yy,r*.8,P.rose,1.2):marigoldBall(x,yy,r,i%2);}return s;};
// swag garland between two points
const swag=(x1,x2,y,sag=10,r=3.2)=>{let s='';const n=Math.max(4,Math.round((x2-x1)/(r*1.9)));for(let i=0;i<=n;i++){const t=i/n,xx=x1+(x2-x1)*t,yy=y+4*sag*t*(1-t);s+=i%5===2?ci(xx.toFixed(1),yy.toFixed(1),r*.8,Q().rose,1.2):marigoldBall(xx.toFixed(1),yy.toFixed(1),r,i%2);}return s;};
const bulbs=(x1,x2,y,sag=8,n=8)=>{const P=Q();let s=ln(`M${x1},${y} Q${(x1+x2)/2},${y+sag*2} ${x2},${y}`,P.inkSoft,1.2);for(let i=1;i<n;i++){const t=i/n,xx=x1+(x2-x1)*t,yy=y+4*sag*t*(1-t)+3;s+=g(ci(xx.toFixed(1),yy.toFixed(1),2.4,P.marigoldLight,1.2),'s4-tw','',dl((i%4)*.7));}return s;};
const bunting=(x1,x2,y,cols,n=9,sag=6)=>{const P=Q();cols=cols||[P.rose,P.paperLight,P.marigold,P.green];let s=ln(`M${x1},${y} Q${(x1+x2)/2},${y+sag*2} ${x2},${y}`,P.inkSoft,1.2);for(let i=0;i<n;i++){const t=(i+.5)/n,xx=x1+(x2-x1)*t,yy=y+4*sag*t*(1-t);s+=p(`M${(xx-5.5).toFixed(1)},${yy.toFixed(1)} L${(xx+5.5).toFixed(1)},${yy.toFixed(1)} L${xx.toFixed(1)},${(yy+10).toFixed(1)} Z`,cols[i%cols.length],1.5);}return s;};
// use a kit prop when it exists and draws, else fall back to our own drawing
const kitProp=(name,args)=>{const f=K()[name];if(typeof f!=='function')return '';try{const s=f(...args);return typeof s==='string'?s:'';}catch(e){return '';}};
const glass=(x,y,s=1,tea)=>{const P=Q();const kc=kitProp('cup',[x,y,s,tea||P.marigoldDeep]);if(kc)return kc;
  return g(p('M-11,-20 L-8.5,3 L8.5,3 L11,-20 Z',P.skyLight,2/s)+pn('M-10.2,-13 L-8.5,3 L8.5,3 L10.2,-13 Z',tea||P.marigoldDeep)+p('M-11,-20 L-8.5,3 L8.5,3 L11,-20','none',2/s),'',`translate(${x},${y}) scale(${s})`);};
const steam=(x,y,s=1)=>{const P=Q();return g([-6,0,6].map((xx,i)=>g(ln(`M${xx},0 q-3.5,-5 0,-9 q3.5,-4.5 0,-9`,P.paperLight,2.4),'s4-steam','',dl(i*.9))).join(''),'',`translate(${x},${y}) scale(${s})`);};
const note=(x,y,s=1,c)=>{const P=Q();return g(el(0,0,4.6,3.4,c||P.green,1.6,'transform="rotate(-20)"')+ln('M4,-1.5 V-18 Q9,-15 11,-10',P.ink,1.8),'',`translate(${x},${y}) scale(${s})`);};
const note2=(x,y,s=1,c)=>{const P=Q();return g(el(0,0,4.2,3.2,c||P.rose,1.6,'transform="rotate(-20)"')+el(13,-3,4.2,3.2,c||P.rose,1.6,'transform="rotate(-20 13 -3)"')+p('M3.8,-1.5 V-17 L16.8,-20 V-4.5','none',1.8),'',`translate(${x},${y}) scale(${s})`);};
const zig=(x,y,s=1,flip=1)=>{const P=Q();return g(ln(`M0,0 l${4*flip},-5 l${2*flip},6 l${5*flip},-7 l${1.5*flip},7 l${4*flip},-5`,P.rose,2.4),'',`translate(${x},${y}) scale(${s})`);};
const sweat=(x,y,s=1,cls='s4-fall')=>{const P=Q();return g(p('M0,-5 Q-4,1 0,3 Q4,1 0,-5 Z',P.skyLight,1.4),cls,`translate(${x},${y}) scale(${s})`);};
const taka=(x,y,val='20',rot=0)=>{const P=Q();return g(rc(-16,-9,32,18,P.leafLight,2,1.6)+rn(-13,-6,26,12,'none',1,`stroke="${P.leaf}" stroke-width="1" stroke-dasharray="2 1.5"`)+el(6,0,4.5,4.5,P.paperLight,1)+tx(-6,3,val,8,P.leafDeep),'',`translate(${x},${y}) rotate(${rot})`);};
const stool=(x,y,c)=>{const P=Q();c=c||P.rose;return g(p('M-11,-18 L-13,0 M11,-18 L13,0 M-6,-18 L-7,0 M6,-18 L7,0','none',2)+rc(-13,-22,26,5,c,2,2)+ln('M-12,-8 H12',P.ink,1.6),'',`translate(${x},${y})`);};

// ---- registration with a palette background
const reg=(key,bg,fn)=>A.register(key,bg,()=>{try{return fn(Q());}catch(e){console.error('art-scenes-4',key,e);return '';}});

/* ============ scenes ============ */

// wait: she stands still with hands together; the sand runs and the dots tick
reg('wait',PAL0.skyLight,P=>lane(118)+ground(118)+
  who('nusrat',72,132,.86,{arms:{l:[-5,-38],r:[5,-38]}})+
  g(shadow(0,30,20)+rc(-20,-34,40,6,P.wood,2)+rc(-20,28,40,6,P.wood,2)+ln('M-15,-28 V28 M15,-28 V28',P.woodDeep,2.4)+
    p('M-12,-28 Q-12,-6 -2,0 Q-12,6 -12,28 H12 Q12,6 2,0 Q12,-6 12,-28 Z',P.paperLight)+
    pn('M-8,-16 Q-6,-7 0,-3 Q6,-7 8,-16 Z',P.marigold)+pn('M-11,28 Q-8,15 0,13 Q8,15 11,28 Z',P.marigold)+
    g(ln('M0,-3 V13',P.marigoldDeep,1.6),'s4-tw')+p('M-12,-28 Q-12,-6 -2,0 Q-12,6 -12,28 H12 Q12,6 2,0 Q12,-6 12,-28 Z','none',2),'','translate(146,84)')+
  bubble(118,30,40,22,dots(),'l'));

// help: two people lift one heavy crate together
reg('help',PAL0.greenLight,P=>lane(120)+ground(120)+
  g(who('shafiq',-36,0,.8,{arms:{l:[-14,-34],r:[20,-46]}})+who('rahim',36,0,.8,{arms:{l:[-20,-46],r:[14,-34]}})+
    g(solid('M-20,-52 H20 V-22 H-20 Z',P.wood,P.woodDeep,8)+ln('M-20,-42 H20 M-20,-32 H20',P.woodDeep,1.2)+ln('M-14,-48 l2,1 M6,-27 l2,1',P.cream,1.2),'',''),'s4-float','translate(100,134)')+
  g(ln('M0,0 V-12 M-5,-7 L0,-12 L5,-7',P.green,2.6),'s4-float','translate(100,58)'));

// read & write: an open exercise book, printed lines on the left, a pencil writing on the right
reg('read_write',PAL0.marigoldLight,P=>counter(102)+
  g(pn('M-62,4 Q-30,-2 0,6 Q30,-2 62,4 L62,10 Q30,4 0,12 Q-30,4 -62,10 Z',P.green)+
    solid('M0,-40 Q-30,-48 -60,-40 L-60,4 Q-30,-4 0,6 Z',P.paperLight,null)+solid('M0,-40 Q30,-48 60,-40 L60,4 Q30,-4 0,6 Z',P.paper,P.paperDeep,44)+
    ln('M-52,-30 Q-30,-36 -8,-30 M-52,-20 Q-30,-26 -8,-20 M-52,-10 Q-30,-16 -8,-10 M-52,0 Q-34,-5 -20,-2',P.inkSoft,1.6)+
    ln('M8,-30 Q30,-36 52,-30 M8,-18 Q30,-24 52,-18 M8,-6 Q30,-12 52,-6',P.sky,1)+
    ln('M10,-24 q4,-8 7,0 t7,0 t7,0 t7,0 t7,0',P.green,2,'class="s4-write"')+
    ln('M0,-40 V6',P.inkSoft,1.2),'','translate(100,86)')+
  g(g(solid('M0,0 L5,-34 L11,-33 L6,1 Z',P.marigold,P.marigoldDeep,5)+p('M5,-34 L6,-38 L12,-37 L11,-33 Z',P.rose,1.6)+p('M0,0 L6,1 L2,7 Z',P.cream,1.6)+pn('M1.2,4 L3.4,4.4 L2,7 Z',P.ink),'s4-float'),'','translate(150,64) rotate(18)'));

// rain: monsoon clouds over the lane, a rose umbrella, puddles with rings
reg('rain',PAL0.denimLight,P=>lane(118,{tone:[P.skyLight,P.denimLight,P.paperDeep]})+ground(118,P.sky)+
  el(52,128,20,3.5,P.skyLight,1.2)+el(160,126,16,3,P.skyLight,1.2)+g(en(52,128,10,1.6,'none',`stroke="${P.paperLight}" stroke-width="1.2"`),'s4-pulse')+
  [[20,30],[36,52],[54,26],[160,30],[176,52],[188,24],[148,58],[30,76],[172,82],[14,96],[186,100],[62,90],[142,92]].map(([x,y],i)=>g(ln('M0,0 l-2,8',P.denim,2),'s4-fall',`translate(${x},${y})`,dl((i%5)*.3))).join('')+
  cloud(52,20,1.3,P.paperDeep,P.creamDeep)+cloud(150,16,1.1,P.paperDeep,P.creamDeep)+
  who('rina',104,132,.8,{arms:{l:[-16,-62]}})+
  g(ln('M0,0 V-46',P.ink,2.2)+p('M0,0 q0,5 -5,5','none',2.2)+
    solid('M-34,-44 Q-30,-74 0,-76 Q30,-74 34,-44 Q28,-49 22,-44 Q17,-49 11,-44 Q6,-49 0,-44 Q-6,-49 -11,-44 Q-17,-49 -22,-44 Q-28,-49 -34,-44 Z',P.rose,P.roseDeep,6)+
    ln('M0,-76 V-80 M-11,-44 Q-12,-62 0,-76 M11,-44 Q12,-62 0,-76',P.roseDeep,1.2),'','translate(91.2,82.4)'));

// festival: dusk, Shahbag marigold strands, a string of bulbs, two people celebrating
reg('festival',PAL0.roseLight,P=>lane(120,{time:'evening',sky:true,night:true})+ground(120)+
  bunting(-4,204,8,[P.rose,P.marigold,P.green,P.paperLight],10,5)+bulbs(-4,204,24,6,11)+
  [16,40,160,184].map((x,i)=>strand(x,22+(i%2)*2,i%2?6:8,3.4)).join('')+
  who('didi',72,132,.8,{mood:'happy'})+who('rina',128,132,.8,{mood:'happy'})+
  [[100,46],[58,40],[144,40]].map(([x,y],i)=>g(p('M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6 Z',P.marigoldLight,1.2),'s4-tw',`translate(${x},${y})`,dl(i*.8))).join(''));

// plan: a clipboard list ticked one by one, next to a calendar with a day ringed
reg('plan',PAL0.greenLight,P=>
  g(shadow(0,50,36)+solid('M-38,-46 H38 V48 H-38 Z',P.wood,P.woodDeep,30)+rc(-31,-38,62,80,P.paperLight,2)+rc(-12,-52,24,12,P.steel,3)+
    [0,1,2].map(i=>rc(-24,-26+i*22,12,12,P.paper,2,1.6)+ln(`M-6,${-20+i*22} H22`,P.inkSoft,2.4)+
      g(ln(`M-21,${-20+i*22} l3,4 l7,-9`,P.green,2.8),'s4-pop','','animation-delay:'+(i*1.2)+'s')).join(''),'','translate(74,72)')+
  g(shadow(0,30,28)+rc(-26,-24,52,52,P.paperLight,4)+pn('M-26,-12 V-20 Q-26,-24 -22,-24 H22 Q26,-24 26,-20 V-12 Z',P.green)+p('M-26,-12 H26','none',2)+
    p('M-26,-20 Q-26,-24 -22,-24 H22 Q26,-24 26,-20 V24 Q26,28 22,28 H-22 Q-26,28 -26,24 Z','none',2)+ln('M-14,-28 V-20 M14,-28 V-20',P.ink,2.6)+
    Array.from({length:12},(_,i)=>cn(-17+(i%4)*11.3,-3+Math.floor(i/4)*10,2,P.creamDeep)).join('')+
    g(el(17,7,6.5,5.5,'none',2,`stroke="${P.rose}"`),'s4-pulse'),'','translate(152,68)'));

// story: Dadu on the bench tells a tale (a boat on the river under the moon), Tuhin listens
reg('story',PAL0.marigoldLight,P=>lane(122)+ground(122)+
  who('dadu',56,132,.84,{mood:'talk'})+who('tuhin',150,134,.68,{eyes:'happy',mouth:'big',arms:{l:[-8,-40],r:[8,-40]}})+
  bubble(128,36,76,46,
    rn(-34,4,68,15,P.skyLight,6)+ln('M-30,9 q5,-3 10,0 t10,0 M4,13 q5,-3 10,0 t10,0',P.skyDeep,1.2)+
    cn(22,-10,7,P.marigoldLight,`stroke="${P.ink}" stroke-width="1.6"`)+
    g(p('M-14,4 H10 L6,10 H-10 Z',P.wood,1.6)+ln('M-2,4 V-14',P.ink,1.6)+p('M-1,-13 L10,1 H-1 Z',P.cream,1.4),'s4-float','translate(-4,0)'),'l'));

// talk (fallback for unknown words: keep generic): two people trading speech
reg('talk',PAL0.skyLight,P=>lane(118)+ground(118)+
  who('rina',62,132,.84,{mood:'talk'})+who('rahim',140,132,.84,{mood:'talk',flip:1})+
  bubble(90,28,44,24,dots(P.green),'l','s4-a1')+bubble(112,28,44,24,dots(P.rose),'r','s4-a2'));

// black tea: lal cha, clear and red in the glass, a lemon slice, steam
reg('black_tea',PAL0.marigoldLight,P=>lane(104,{tone:[P.paperDeep,P.brickLight]})+counter(104)+
  shadow(100,108,30,3.5)+glass(100,104,2,P.brick)+steam(100,52,1.3)+
  g(solid('M-12,0 A12,12 0 0 1 12,0 Z',P.leafLight,null,0,2)+p('M-12,0 A12,12 0 0 1 12,0','none',3.2,`stroke="${P.leaf}"`)+p('M-12,0 A12,12 0 0 1 12,0 Z','none',2)+ln('M0,0 L0,-9 M0,0 L-7,-6 M0,0 L7,-6',P.leaf,1.2),'','translate(124,66) rotate(28)')+
  g(p('M-8,4 Q-12,-6 -2,-10 Q4,-2 -8,4 Z',P.leaf,1.6)+ln('M-7,2 Q-5,-3 -2,-8',P.leafDeep,1)+p('M2,6 Q10,-3 16,2 Q10,8 2,6 Z',P.leafDeep,1.6),'','translate(156,118)'));

// no sugar: the sugar spoon is crossed out next to the tea
reg('no_sugar',PAL0.skyLight,P=>lane(104,{tone:[P.paperDeep,P.skyLight]})+counter(104)+
  shadow(146,108,24,3)+glass(146,104,1.6,P.marigoldDeep)+steam(146,62,1)+
  g(shadow(0,16,24)+solid('M-22,-4 Q-22,15 0,16 Q22,15 22,-4 Z',P.denimLight,P.denim,10)+el(0,-4,22,5,P.paperLight)+p('M-14,-5 Q0,-15 14,-5','#FFFBF5',1.4)+ln('M-14,6 Q0,11 14,6',P.denim,1.2),'','translate(58,104)')+
  g(p('M0,0 L30,-12','none',3.4)+p('M0,0 L30,-12','none',1.6,`stroke="${P.steel}"`)+el(36,-14,8,4.6,P.steel,1.8)+p('M30,-16 Q36,-23 43,-15','#FFFBF5',1.4),'','translate(42,82)')+
  g(ci(0,0,24,'none',5,`stroke="${P.rose}"`)+ln('M-17,17 L17,-17',P.rose,5)+ci(0,0,26.5,'none',1.2)+ci(0,0,21.5,'none',1.2),'s4-pulse','translate(76,70)'));

// biscuits: glass jars on the stall counter, a biscuit dipping into tea
const biscuit=(x,y,r=6)=>{const P=Q();return ci(x,y,r,P.marigold,1.6)+cn(x-r*.35,y-r*.2,.9,P.marigoldDeep)+cn(x+r*.3,y+r*.25,.9,P.marigoldDeep)+cn(x+r*.1,y-r*.45,.9,P.marigoldDeep);};
const jar=(x,y,lid)=>{const P=Q();let b='';[[-8,-8],[6,-6],[-2,2],[9,6],[-9,8],[1,-16],[2,14]].forEach(([a,c])=>b+=biscuit(a,c,5.6));
  return g(shadow(0,25,22)+rc(-19,-26,38,50,P.skyLight,7,2,'opacity=".95"')+b+rn(-19,-26,38,50,P.paperLight,7,'opacity=".25"')+ln('M-14,-18 V12',P.paperLight,2.2,'opacity=".9"')+p('M-19,-19 Q-19,-26 -12,-26 H12 Q19,-26 19,-19 V17 Q19,24 12,24 H-12 Q-19,24 -19,17 Z','none',2)+rc(-15,-33,30,8,lid,2),'',`translate(${x},${y})`);};
reg('biscuits',PAL0.brickLight,P=>lane(104,{tone:[P.paperDeep,P.brickLight,P.cream]})+counter(104)+
  jar(40,80,P.rose)+jar(84,80,P.green)+
  shadow(150,108,24,3)+glass(150,104,1.6,P.marigoldDeep)+
  g(g(solid('M-9,-12 H9 V12 H-9 Z',P.marigold,P.marigoldDeep,4,1.8)+cn(-4,-6,1,P.marigoldDeep)+cn(3,-1,1,P.marigoldDeep)+cn(-3,5,1,P.marigoldDeep)+cn(4,7,1,P.marigoldDeep),'s4-dip'),'','translate(150,56) rotate(10)')+
  biscuit(118,118,6)+biscuit(132,124,6));

// headache: hand to the forehead, pain flashing at both temples
reg('headache',PAL0.denimLight,P=>lane(118,{tone:[P.paperDeep,P.denimLight]})+ground(118)+
  who('nusrat',100,132,.94,{mood:'idle',mouth:'frown',eyes:'droop',arms:{l:[-16,-34],r:[17,-80]}})+
  g(zig(0,0,1.1,-1),'s4-tw','translate(70,46)')+g(zig(0,0,1.1,1),'s4-tw','translate(130,46)','animation-delay:.5s')+
  g(zig(0,0,.9,-1),'s4-tw','translate(66,62)','animation-delay:1s')+g(zig(0,0,.9,1),'s4-tw','translate(134,62)','animation-delay:1.5s'));

// doctor: a doctor's chamber with a green cross sign; stethoscope on the patient's chest
reg('doctor',PAL0.greenLight,P=>
  rn(0,0,200,120,P.paperLight)+rn(0,96,200,24,P.greenLight)+ln('M0,96 H200',P.inkSoft,1.2,'opacity=".5"')+
  g(rc(-24,-16,48,32,P.green,4)+p('M-5,-11 H5 V-5 H11 V5 H5 V11 H-5 V5 H-11 V-5 H-5 Z',P.paperLight,1.6),'','translate(40,34)')+
  g(rc(-18,-22,36,44,P.skyLight,3,1.5,'opacity=".9"')+ln('M0,-22 V22 M-18,0 H18',P.skyDeep,1.2),'','translate(160,40)')+
  ground(120)+
  who(look('s4doc','man',{top:P.white,pants:P.denim,glasses:1,coat:1}),82,134,.86,{mood:'talk',arms:{l:[-16,-34],r:[38,-50]}})+
  who('tuhin',140,134,.7,{mouth:'o'})+
  g(ln('M113,90 Q100,104 86,90 M86,90 Q78,84 77,76 M86,90 Q92,84 91,76',P.denim,2.2)+ci(116,90,3.6,P.steel,1.6),'',''));

// because: tea is good -> so I am happy (cause panel, arrow, effect panel)
reg('because',PAL0.leafLight,P=>{const panel=(x,inner)=>g(rc(-34,-40,68,80,P.paperLight,10)+inner,'',`translate(${x},70)`);
  return panel(46,rn(-33,16,66,23,P.wood)+p('M-34,16 H34','none',2)+glass(0,24,1.5,P.marigoldDeep)+steam(0,-10,1)+p('M-24,-40 H24 Q34,-40 34,-30 V30 Q34,40 24,40 H-24 Q-34,40 -34,30 V-30 Q-34,-40 -24,-40 Z','none',2))+
  g(p('M0,-7 H14 V-14 L28,0 L14,14 V7 H0 Z',P.green,2),'s4-give','translate(84,70)')+
  panel(154,'')+who('rina',154,106,.68,{mood:'happy'})+p('M130,30 H178 Q188,30 188,40 V100 Q188,110 178,110 H130 Q120,110 120,100 V40 Q120,30 130,30 Z','none',2)+
  heart(176,44,.55,'s4-pulse');});

// boishakh: Pohela Boishakh sunrise, red-white bunting, a folk owl mask held high, alpona on the road
const owl=(x,y,s=1)=>{const P=Q();return g(solid('M-20,6 Q-24,-18 -14,-26 L-10,-34 L-4,-26 H4 L10,-34 L14,-26 Q24,-18 20,6 Q0,16 -20,6 Z',P.marigold,P.marigoldDeep,10,2/s)+
  ci(-9,-12,7.5,P.paperLight,1.8/s)+ci(9,-12,7.5,P.paperLight,1.8/s)+cn(-9,-12,4,P.rose)+cn(9,-12,4,P.rose)+cn(-9,-12,2,P.ink)+cn(9,-12,2,P.ink)+p('M-3,-4 L3,-4 L0,3 Z',P.brick,1.4/s)+
  ln('M-14,2 q3,3 6,0 M-4,6 q4,3 8,0 M8,2 q3,3 6,0',P.rose,1.6/s)+ln('M-16,-22 l3,2 M16,-22 l-3,2',P.ink,1.2/s),'',`translate(${x},${y}) scale(${s})`);};
reg('boishakh',PAL0.marigoldLight,P=>
  g(Array.from({length:12},(_,i)=>{const a=Math.PI+i*Math.PI/11;return ln(`M${(Math.cos(a)*34).toFixed(1)},${(Math.sin(a)*34).toFixed(1)} L${(Math.cos(a)*46).toFixed(1)},${(Math.sin(a)*46).toFixed(1)}`,P.marigold,3);}).join('')+solid('M-28,0 A28,28 0 0 1 28,0 Z',P.marigold,P.marigoldDeep,12),'','translate(100,98)')+
  ground(98,P.brickLight)+ln('M0,98 H200',P.inkSoft,1.5,'opacity=".6"')+
  g([-60,0,60].map(x=>g(ci(0,0,10,'none',1.8,`stroke="${P.paperLight}"`)+[0,1,2,3,4,5].map(k=>{const a=k*Math.PI/3;return cn((Math.cos(a)*10).toFixed(1),(Math.sin(a)*10*.5).toFixed(1),2.4,P.paperLight);}).join('')+cn(0,0,3,P.rose),'',`translate(${x},0) scale(1,.45)`)).join(''),'','translate(100,130)')+
  bunting(-4,204,8,[P.rose,P.paperLight],12,5)+
  who('didi',60,126,.8,{mood:'happy',arms:{l:[-16,-34]}})+
  who('tuhin',142,126,.66,{mood:'happy',arms:{l:[-16,-34],r:[14,-92]}})+
  g(ln('M0,4 V-18',P.wood,3)+owl(0,-24,.72),'s4-sway','translate(151.2,66)'));

// fair: a Boishakhi mela: wooden nagordola wheel turning slowly, a toy stall, balloons
reg('fair',PAL0.skyLight,P=>lane(120,{tone:[P.paperDeep,P.leafLight]})+ground(120,P.creamDeep)+
  g(p('M-26,58 L0,0 L26,58','none',3.4,`stroke="${P.wood}"`)+p('M-26,58 L0,0 L26,58','none',1.2)+
    g(ci(0,0,36,'none',2)+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return ln(`M0,0 L${(Math.cos(a)*36).toFixed(1)},${(Math.sin(a)*36).toFixed(1)}`,P.woodDeep,1.6);}).join('')+
      Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return rc((Math.cos(a)*36-6).toFixed(1),(Math.sin(a)*36-3).toFixed(1),12,8,[P.rose,P.green,P.marigold,P.denim][i%4],2,1.6);}).join(''),'s4-turn')+ci(0,0,3.5,P.marigold,1.6),'','translate(58,62)')+
  g(rc(-34,-28,68,32,P.wood,2)+p(`M-40,-28 L-34,-46 H34 L40,-28 Z`,P.paperLight)+[0,1,2,3,4,5].map(i=>pn(`M${-34+i*11.3+(i?0:0)},-46 h5.6 l1,18 h-7.4 Z`,P.rose)).join('')+p('M-40,-28 L-34,-46 H34 L40,-28 Z','none',2)+
    swag(-38,38,-27,4,2.6)+
    [[-22,P.brick],[-8,P.marigold],[6,P.green],[20,P.rose]].map(([x,c])=>p(`M${x-5},-2 Q${x-6},-12 ${x},-13 Q${x+6},-12 ${x+5},-2 Z`,c,1.6)).join(''),'','translate(148,112)')+
  who('tuhin',112,132,.62,{mood:'happy',arms:{r:[14,-46]}})+
  g(ln('M0,0 Q-4,-20 -10,-38 M0,0 Q2,-20 4,-42 M0,0 Q6,-18 16,-34',P.inkSoft,1)+el(-10,-44,6,7,P.rose,1.6)+el(4,-48,6,7,P.marigold,1.6)+el(16,-40,6,7,P.green,1.6),'s4-float','translate(120.7,103.5)'));

// decorate: hanging a marigold garland across a shop front
reg('decorate',PAL0.marigoldLight,P=>lane(122)+ground(122)+
  g(rc(-56,-60,112,62,P.green,2)+ln('M-56,-44 H56 M-56,-30 H56 M-56,-16 H56',P.greenDeep,1.4)+rc(-62,-72,124,14,P.brick,2)+ln('M-50,-65 H50',P.brickLight,2.4,'opacity=".7"'),'','translate(84,122)')+
  g(swag(-52,30,0,9,3.4),'s4-sway','translate(84,52)')+
  strand(34,52,5,3.2)+strand(84,64,3,3.2)+
  stool(160,132,P.green)+
  who('nusrat',160,112,.72,{mood:'happy',arms:{l:[-30,-60],r:[16,-34]}}));

// red & white: Boishakh clothes: white shari with a red border, red panjabi with white pyjama
reg('red_white',PAL0.roseLight,P=>lane(120,{tone:[P.paperDeep,P.brickLight]})+ground(120)+
  bunting(-4,204,8,[P.rose,P.paperLight],12,5)+
  who(look('s4rw1','woman',{top:P.rose,wear:'sari',cloth:P.white,border:P.rose,hair:'bun',flower:P.marigold,dupatta:null}),74,132,.86,{mood:'happy',arms:{l:[-16,-34],r:[16,-34]}})+
  who(look('s4rw2','man',{top:P.rose,wear:'panjabi',pants:P.white,sleeve:'long'}),128,132,.86,{mood:'happy',arms:{l:[-16,-34],r:[16,-34]}})+
  [28,172].map((x,i)=>strand(x,8,5,3)).join(''));

// hilsa: a silver ilish on a banana leaf at the fish stall
reg('hilsa',PAL0.skyLight,P=>lane(100,{tone:[P.paperDeep,P.skyLight]})+counter(100)+
  g(p('M-78,6 Q-20,-16 78,-4 Q20,16 -78,6 Z',P.leaf,2)+ln('M-70,4 Q0,-3 72,-3',P.leafDeep,1.4)+ln('M-40,0 l-5,-7 M-16,-2 l-5,-7 M8,-3 l-4,-7 M32,-3 l-4,-7 M-30,1 l-4,6 M-6,-1 l-4,6 M18,-2 l-3,6',P.leafDeep,1),'','translate(100,108)')+
  g(p('M54,-2 L72,-16 Q66,-2 72,14 Z',P.steel,2)+
    solid('M-56,0 Q-40,-22 0,-22 Q36,-20 56,-2 Q36,18 0,18 Q-40,18 -56,0 Z',P.whiteDeep,null,0)+pn('M-54,-2 Q-40,-20 0,-20 Q34,-18 52,-4 Q30,-8 0,-8 Q-34,-8 -54,-2 Z',P.skyDeep)+
    pn('M-52,4 Q-30,14 0,14 Q30,14 50,2 Q30,8 0,8 Q-30,8 -52,4 Z',P.steel)+
    ln('M-36,-4 l5,-5 M-26,-4 l5,-5 M-16,-4 l5,-5 M-6,-4 l5,-5 M4,-4 l5,-5 M14,-4 l5,-5 M24,-3 l5,-5',P.denim,1,'opacity=".6"')+
    p('M-56,0 Q-40,-22 0,-22 Q36,-20 56,-2 Q36,18 0,18 Q-40,18 -56,0 Z','none',2)+
    p('M-38,-12 Q-33,-1 -38,10','none',1.6)+cn(-30,-6,3.6,P.denimDeep)+ci(-47,-3,3,P.paperLight,1.4)+cn(-46.6,-3,1.6,P.ink)+ln('M-56,1 h6',P.ink,1.4)+
    p('M-4,-21 Q4,-30 14,-20','none',1.6,`fill="${P.steel}"`),'s4-float','translate(96,82)')+
  g(p('M0,-5 L1.4,-1.4 L5,0 L1.4,1.4 L0,5 L-1.4,1.4 L-5,0 L-1.4,-1.4 Z',P.paperLight,1.2),'s4-tw','translate(60,52)')+
  g(p('M0,-5 L1.4,-1.4 L5,0 L1.4,1.4 L0,5 L-1.4,1.4 L-5,0 L-1.4,-1.4 Z',P.paperLight,1.2),'s4-tw','translate(132,50)','animation-delay:1.2s'));

// don't be afraid: Didi kneels a little and puts a hand on nervous Tuhin's shoulder (the stage mic waits)
reg('dont_fear',PAL0.roseLight,P=>lane(120)+ground(120)+
  g(ln('M0,0 V-46',P.steelDeep,2.6)+p('M-12,0 H12','none',2.6)+rc(-4,-60,8,14,P.denim,4,1.8)+ln('M-2,-56 h4 M-2,-52 h4',P.denimLight,1),'','translate(168,132)')+
  who('didi',70,132,.86,{mood:'talk',arms:{l:[-16,-34],r:[36,-62]}})+
  g(who('tuhin',122,132,.7,{mouth:'o',arms:{l:[-6,-42],r:[6,-42]}}),'s4-shiver')+
  sweat(140,54,1.1)+heart(86,28,.7));

// you can do it: Tuhin climbs the last step to the flag, Rina cheers him on
reg('can_do',PAL0.skyLight,P=>lane(122,{tone:[P.paperDeep,P.leafLight]})+ground(122)+
  [0,1,2].map(i=>solid(`M${86+i*30},122 V${104-i*18} H${116+i*30} V122 Z`,[P.leafLight,P.marigoldLight,P.roseLight][i],[P.leaf,P.marigold,P.rose][i],110+i*30)).join('')+
  ln('M170,68 V24',P.ink,2.4)+g(solid('M170,24 H196 V42 H170 Z',P.green,null)+ci(182,33,5,P.rose,1.4),'s4-sway','')+
  who('tuhin',146,86,.62,{mood:'happy',arms:{l:[-16,-34],r:[18,-88]}})+
  who('rina',50,134,.8,{mood:'happy',arms:{l:[-16,-34],r:[26,-82]}})+
  g(p('M0,-6 L1.6,-1.6 L6,0 L1.6,1.6 L0,6 L-1.6,1.6 L-6,0 L-1.6,-1.6 Z',P.marigold,1.2),'s4-tw','translate(118,30)'));

// song: Tuhin sings with a harmonium; notes drift up
reg('song',PAL0.leafLight,P=>lane(120)+ground(120)+
  who('tuhin',72,132,.8,{mood:'talk'})+
  g(shadow(0,2,30)+solid('M-26,-24 H26 V0 H-26 Z',P.wood,P.woodDeep,16)+rc(-24,-32,48,9,P.paperLight,2,1.6)+ln('M-18,-32 V-26 M-12,-32 V-26 M-6,-32 V-26 M0,-32 V-26 M6,-32 V-26 M12,-32 V-26 M18,-32 V-26',P.ink,1.2)+
    rc(-18,-18,36,10,P.marigold,2,1.6)+ln('M-12,-13 h24',P.marigoldDeep,1.2),'','translate(140,130)')+
  [[100,62,0],[118,48,1],[134,38,2]].map(([x,y,i])=>g(i===1?note2(0,0,1,P.rose):note(0,0,1.1,[P.green,P.rose,P.denim][i]),'s4-rise',`translate(${x},${y})`,dl(i*1.3))).join(''));

// phone number: a big phone, the digits being tapped, the number written on a paper slip
reg('phone_number',PAL0.skyLight,P=>
  g(shadow(0,46,30)+solid('M-28,-48 Q-28,-54 -22,-54 H22 Q28,-54 28,-48 V44 Q28,50 22,50 H-22 Q-28,50 -28,44 Z',P.denim,P.denimDeep,20)+rc(-22,-44,44,84,P.paperLight,4)+rn(-18,-40,36,14,P.greenLight,3)+tx(0,-29.5,'017…',10,P.green)+
    Array.from({length:12},(_,i)=>{const r=Math.floor(i/3),c=i%3;return g(rc(-17+c*12,-20+r*14,10,10,P.paper,3,1.4)+tx(-12+c*12,-12+r*14,['1','2','3','4','5','6','7','8','9','*','0','#'][i],7.5,P.ink),'','')+g(rc(-17+c*12,-20+r*14,10,10,'none',3,1.8,`stroke="${P.marigoldDeep}"`),'s4-key','',dl([0,6,10,1,7,4,1,1][i%8]*.4));}).join(''),'','translate(70,70)')+
  g(rc(-26,-16,52,32,P.paperLight,2)+ln('M-20,-6 H20 M-20,6 H10',P.sky,1)+tx(0,4,'01711',11,P.denimDeep),'s4-give','translate(146,92) rotate(-6)'));

// a beautiful name: a mother shows her baby; the name is written with a flourish and admired
reg('beautiful_name',PAL0.marigoldLight,P=>lane(120)+ground(120)+
  who('nusrat',60,132,.84,{mood:'happy',arms:{l:[-6,-46],r:[10,-48]}})+
  g(solid('M-13,0 Q-14,-9 -5,-10 H8 Q15,-8 13,0 Q10,7 0,7 Q-10,7 -13,0 Z',P.cream,P.creamDeep,4,1.8)+ci(-7,-4,5.4,P.skin?P.skin[1][0]:'#C08559',1.6)+ln('M-9,-4 h1.4 M-6,-4 h1.4',P.ink,1),'','translate(64,86)')+
  who('didi',160,132,.8,{mood:'talk'})+
  bubble(108,32,70,34,ln('M-24,4 q4,-14 8,0 q3,8 6,-4 q2,-8 5,2 q3,8 7,-2 q3,-10 6,2 q2,6 6,-2',P.rose,2.2,'class="s4-write"')+ln('M-24,10 Q0,14 26,9',P.marigoldDeep,1.4),'r')+
  g(p('M0,-5 L1.4,-1.4 L5,0 L1.4,1.4 L0,5 L-1.4,1.4 L-5,0 L-1.4,-1.4 Z',P.marigold,1.2),'s4-tw','translate(150,16)')+
  g(p('M0,-4 L1.1,-1.1 L4,0 L1.1,1.1 L0,4 L-1.1,1.1 L-4,0 L-1.1,-1.1 Z',P.marigold,1.2),'s4-tw','translate(70,18)','animation-delay:1s'));

// love: Khala, hands on her heart, hearts rising
reg('love',PAL0.roseLight,P=>lane(120,{tone:[P.paperDeep,P.brickLight]})+ground(120)+
  who('khala',100,132,.92,{mood:'happy',arms:{l:[-4,-52],r:[4,-50]}})+
  heart(140,44,1,'s4-rise',0)+heart(62,52,.7,'s4-rise',1.4)+heart(150,70,.55,'s4-rise',2.6));

// pay: a taka note passes from the customer to Babul over his vegetables
reg('pay',PAL0.leafLight,P=>lane(122)+ground(122)+
  who('nusrat',46,134,.8,{arms:{r:[28,-52]}})+
  who('babul',156,134,.8,{mood:'happy',arms:{l:[-28,-50]}})+
  g(taka(0,0,'20',-6),'s4-give','translate(78,90)')+
  g(shadow(0,10,26)+solid('M-24,-6 L24,-6 L19,10 L-19,10 Z',P.wood,P.woodDeep,8)+ln('M-20,0 H20 M-17,5 H17',P.woodDeep,1)+ci(-11,-9,5,P.brick,1.6)+ci(0,-11,5.4,P.leaf,1.6)+ci(11,-9,4.6,P.marigold,1.6),'','translate(104,128)'));

// take care: golden hour goodbye at the door; she waves, he leaves looking back
reg('take_care',PAL0.marigoldLight,P=>lane(120,{time:'evening',sky:true,seed:2})+ground(120)+
  g(rc(-30,-78,60,78,P.brickLight,0,2)+ln('M-30,-60 H30 M-30,-40 H30 M-30,-20 H30 M-14,-78 V-60 M14,-60 V-40 M-14,-40 V-20 M14,-20 V0',P.brick,1.2,'opacity=".7"')+rc(-14,-56,28,56,P.green,2)+cn(8,-28,1.8,P.marigold)+rc(-18,-60,36,4,P.wood,1,1.6),'','translate(40,120)')+
  who('didi',78,132,.8,{mood:'talk',arms:{r:[24,-80]}})+
  g(who('nusrat',0,0,.78,{mood:'happy',arms:{l:[-26,-60]}}),'s4-walk','translate(150,132)')+
  heart(112,40,.7,'s4-rise'));

// maybe: a shrug; the thought swaps between rain and sun
reg('maybe',PAL0.skyLight,P=>lane(120)+ground(120)+
  who('nusrat',72,132,.88,{mood:'think',arms:{l:[-30,-50],r:[30,-50]}})+
  bubble(146,40,64,48,
    g(cloud(0,-4,.9,P.paperDeep,P.creamDeep)+[-8,0,8].map((x,i)=>g(ln(`M${x},6 l-2,7`,P.denim,2),'s4-fall','',dl(i*.3))).join(''),'s4-a1')+
    g(sun(0,0,10),'s4-a2'),'l')+
  tx(178,26,'?',18,P.rose,`stroke="${P.ink}" stroke-width="1"`));

// can't hear: on the phone in a noisy lane; hand cupped, the sound is cut off by the horn
reg('cant_hear',PAL0.brickLight,P=>{return lane(118)+ground(118)+
  g(kitProp('rickshaw',[0,0,.66]),'ar-parked','translate(158,124)')+
  g(ln('M0,0 l8,-4 M2,8 l9,0 M0,16 l8,4',P.rose,2.4),'s4-tw','translate(128,74)')+
  who('rina',66,132,.86,{mouth:'frown',arms:{l:[-18,-76],r:[14,-74]}})+
  g(rc(-4,-8,8,16,P.denim,2.5,1.6)+rn(-2.5,-5.5,5,9,P.skyLight,1),'','translate(81.5,67) rotate(12)')+
  g(ln('M0,-6 Q5,0 0,6 M6,-11 Q14,0 6,11',P.green,2.2)+ln('M-2,-12 L14,12',P.rose,2.8),'s4-tw','translate(94,56)');});

})();

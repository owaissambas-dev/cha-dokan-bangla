(()=>{
/* art-scenes-3.js (SCENES-3): word scenes redrawn in the "Dhaka golden hour" style (STYLE-GUIDE.md v2).
   Loads after art.js. Each scene is registered with Art.register(key, bg, fn); fn runs lazily, so the
   shared kit (PAL, sp, G, lane...) is read at draw time. Outlines: 2px ink at the 200x140 scale; inner
   details 1.2px ink-soft; far layer pale and thin. Calm loops only; all off under reduced motion. */
if(typeof window==='undefined'||!window.Art||typeof window.Art.register!=='function')return;
const Art=window.Art;

/* ---------- calm animation classes (prefixed ar3-) ---------- */
const CSS=`
@keyframes ar3-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.015)}}
.ar3-breathe{animation:ar3-breathe 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes ar3-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.ar3-float{animation:ar3-float 3s ease-in-out infinite}
@keyframes ar3-nr{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}
@keyframes ar3-nl{0%,100%{transform:translateX(0)}50%{transform:translateX(-3px)}}
@keyframes ar3-nd{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
.ar3-nr{animation:ar3-nr 2.6s ease-in-out infinite}.ar3-nl{animation:ar3-nl 2.6s ease-in-out infinite}.ar3-nd{animation:ar3-nd 2.6s ease-in-out infinite}
@keyframes ar3-rise{0%{transform:translateY(4px);opacity:0}25%{opacity:1}100%{transform:translateY(-16px);opacity:0}}
.ar3-rise{animation:ar3-rise 4.2s ease-out infinite}
@keyframes ar3-tw{0%,100%{opacity:1}50%{opacity:.45}}
.ar3-tw{animation:ar3-tw 3.4s ease-in-out infinite}
@keyframes ar3-blink{0%,93%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.08)}}
.ar3-blink{animation:ar3-blink 4.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar3-look{0%,25%,100%{transform:translateX(0)}35%,55%{transform:translateX(-8px)}65%,88%{transform:translateX(7px)}}
.ar3-look{animation:ar3-look 7s ease-in-out infinite}
@keyframes ar3-ring{0%,34%,100%{transform:rotate(0)}4%{transform:rotate(-5deg)}9%{transform:rotate(5deg)}14%{transform:rotate(-4deg)}19%{transform:rotate(4deg)}25%{transform:rotate(-2deg)}}
.ar3-ring{animation:ar3-ring 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 60%}
@keyframes ar3-pulse{0%,100%{opacity:.25}35%{opacity:1}70%{opacity:.25}}
.ar3-pulse{animation:ar3-pulse 2.8s ease-in-out infinite}
@keyframes ar3-step{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}
.ar3-step{animation:ar3-step .6s ease-in-out infinite}
@keyframes ar3-walkL{0%{transform:translateX(46px);opacity:0}12%{opacity:1}68%,90%{transform:translateX(0);opacity:1}100%{transform:translateX(0);opacity:0}}
.ar3-walkL{animation:ar3-walkL 7s ease-out infinite}
@keyframes ar3-walkR{0%{transform:translateX(0);opacity:0}10%{opacity:1}78%{opacity:1}100%{transform:translateX(72px);opacity:0}}
.ar3-walkR{animation:ar3-walkR 7s ease-in-out infinite}
@keyframes ar3-roll{0%{transform:translateX(-96px);opacity:0}8%{opacity:1}45%,92%{transform:translateX(0);opacity:1}100%{transform:translateX(0);opacity:0}}
.ar3-roll{animation:ar3-roll 7s cubic-bezier(.25,.7,.35,1) infinite}
@keyframes ar3-wroll{0%{transform:rotate(-400deg)}45%,100%{transform:rotate(0)}}
.ar3-wroll{animation:ar3-wroll 7s cubic-bezier(.25,.7,.35,1) infinite;transform-box:fill-box;transform-origin:center}
@keyframes ar3-give{0%,18%{transform:translateX(0)}52%,82%{transform:translateX(58px)}100%{transform:translateX(0)}}
.ar3-give{animation:ar3-give 4.4s ease-in-out infinite}
@keyframes ar3-take{0%,18%{transform:translate(0,0)}52%,82%{transform:translate(-58px,6px)}100%{transform:translate(0,0)}}
.ar3-take{animation:ar3-take 4.4s ease-in-out infinite}
@keyframes ar3-zz{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(8px,-16px);opacity:0}}
.ar3-zz{animation:ar3-zz 4s ease-out infinite}
@keyframes ar3-hop{0%,55%,100%{transform:translateY(0)}28%{transform:translateY(-6px)}}
.ar3-hop{animation:ar3-hop 2.4s ease-in-out infinite}
@keyframes ar3-sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.ar3-sway{animation:ar3-sway 4s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
@media (prefers-reduced-motion:reduce){.ar-svg [class*="ar3-"]{animation:none!important}}
`;
(function inject(){if(typeof document==='undefined'||document.getElementById('ar3-css'))return;const s=document.createElement('style');s.id='ar3-css';s.textContent=CSS;(document.head||document.documentElement).appendChild(s);})();

/* ---------- drawing helpers, bound to the current kit at call time ---------- */
const FALLBACK={ink:'#2B2421',inkSoft:'#5E524A',paper:'#F6EFE3',paperDeep:'#E3D6C1',paperLight:'#FFFBF5',green:'#2F6F5E',greenDeep:'#22564A',greenLight:'#CFE3DA',marigold:'#E8A33D',marigoldDeep:'#C17F1F',marigoldLight:'#F8E2B6',rose:'#C9506A',roseDeep:'#A23A52',roseLight:'#F3D3DA',brick:'#B5603F',brickDeep:'#8E4630',brickLight:'#EBC9B8',leaf:'#6F8F4E',leafDeep:'#50703A',leafLight:'#D9E3C6',sky:'#A9C9CC',skyDeep:'#6E9EA3',skyLight:'#E1EEEE',denim:'#4E6A86',denimDeep:'#3A5068',denimLight:'#D3DCE6',cream:'#EFE4CF',creamDeep:'#D6C6A8',white:'#F8F4EC',whiteDeep:'#DCD3C4',steel:'#9AA3A3',steelDeep:'#737C7D',wood:'#8A5A3A',woodDeep:'#6B432A',skin:[['#D9A47C','#BE8660'],['#C08559','#A06A43'],['#9C6440','#7E4D30'],['#75472D','#5C3621']]};
const FONT="'Baloo Da 2','Hind Siliguri','Noto Sans Bengali',sans-serif";
let UID=0;
function H(){
  const k=Art.kit||{};
  const Pa=Object.assign({},FALLBACK,k.PAL||{});
  const I=Pa.ink,IS=Pa.inkSoft;
  const S=(w=2)=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const h={k,Pa,I,IS,S};
  h.p=(d,f='none',w=2,e='')=>`<path d="${d}" fill="${f}" ${S(w)} ${e}/>`;
  h.pn=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
  h.r=(x,y,w,ht,f,rx=0,sw=2,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="${rx}" fill="${f}" ${sw?S(sw):''} ${e}/>`;
  h.c=(x,y,R,f,sw=2,e='')=>`<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${sw?S(sw):''} ${e}/>`;
  h.el=(x,y,rx,ry,f,sw=2,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${sw?S(sw):''} ${e}/>`;
  h.ln=(x1,y1,x2,y2,w=2,c=I,e='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${e}/>`;
  h.dl=(d,c=IS,w=1.2,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  h.g=(inner,cls='',tr='',sty='')=>{cls=(cls||'').trim();if(cls&&tr)return `<g transform="${tr}"><g class="${cls}"${sty?` style="${sty}"`:''}>${inner}</g></g>`;return `<g${cls?` class="${cls}"`:''}${tr?` transform="${tr}"`:''}${sty?` style="${sty}"`:''}>${inner}</g>`;};
  h.t=(x,y,s,size=14,f=I,e='')=>`<text x="${x}" y="${y}" font-size="${size}" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${f}" ${e}>${s}</text>`;
  h.sh=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry||rx*.2}" fill="${I}" opacity=".12"/>`;
  h.dly=s=>`animation-delay:${s}s`;
  h.id=p=>'ar3'+p+(++UID);
  // people: always through kit.sp so story casting applies
  h.sp=(id,x,y,s,o={})=>typeof k.sp==='function'?k.sp(id,x,y,s,o):(typeof k.person==='function'?k.person(id,{x,y,s,...o}):'');
  return h;
}

/* ---------- shared scenery ---------- */
// far layer: pale Dhaka buildings with balconies and tangled wires (or the WORLD worker's kit.lane, clipped above the ground)
function far(h,gy=114,o={}){
  const {Pa}=h;let s='';
  if(typeof h.k.lane==='function'){
    try{const v=h.k.lane({w:200,h:140,y:gy,ground:gy,scale:.5,far:true,scene:true});
      if(typeof v==='string'&&v.length>40){const id=h.id('cl');s=`<defs><clipPath id="${id}"><rect width="200" height="${gy}"/></clipPath></defs><g clip-path="url(#${id})" opacity=".7">${v}</g>`;}}catch(e){s='';}
  }
  if(!s){
    const top=o.top||40;
    const B=[[-4,top+6,34,Pa.brickLight],[30,top-8,30,Pa.creamDeep],[60,top+10,40,Pa.paperDeep],[100,top-4,28,Pa.brickLight],[128,top+8,36,Pa.creamDeep],[164,top-10,40,Pa.brickLight]];
    let b='';
    B.forEach(([x,y,w,c],i)=>{
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${gy-y}" fill="${c}" stroke="${Pa.inkSoft}" stroke-width="1.2" stroke-opacity=".35"/>`;
      for(let wy=y+8;wy<gy-14;wy+=16)for(let wx=x+5;wx<x+w-8;wx+=11)b+=`<rect x="${wx}" y="${wy}" width="6" height="8" rx="1" fill="${Pa.skyDeep}" opacity=".35"/>`;
      if(i%2===0)b+=`<path d="M${x+2},${y+20} h${w-4}" stroke="${Pa.inkSoft}" stroke-width="1.2" opacity=".35"/>`;
    });
    s+=`<g opacity="${o.fade||.6}">${b}</g>`;
    if(o.wires!==false)s+=`<g fill="none" stroke="${Pa.inkSoft}" stroke-width="1" opacity=".4"><path d="M-2,${top-14} Q60,${top+2} 120,${top-10} T204,${top-6}"/><path d="M-2,${top-6} Q80,${top+8} 204,${top-16}"/></g>`;
  }
  if(o.tree) s+=tree(h,o.tree==='l'?-1:1);
  return s;
}
// rain-tree canopy edge in a top corner (TSC Chattar)
function tree(h,side=1){
  const {Pa}=h;const x=side>0?176:24;
  const blob=(cx,cy,r,c)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
  const inner=`<path d="M${x},${60} Q${x+side*-4},${34} ${x+side*6},${14}" fill="none" stroke="${Pa.woodDeep}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`+
    blob(x-20*side,8,20,Pa.leaf)+blob(x+2*side,-2,24,Pa.leaf)+blob(x-40*side,-4,16,Pa.leaf)+blob(x+16*side,22,14,Pa.leafDeep)+blob(x-8*side,22,12,Pa.leafDeep);
  return `<g opacity=".75">${inner}</g>`;
}
// near ground: pavement or road with a kerb
function ground(h,gy=114,kind='pave'){
  const {Pa}=h;
  const f=kind==='road'?Pa.creamDeep:kind==='grass'?Pa.leafLight:kind==='floor'?Pa.brickLight:Pa.paperDeep;
  let s=h.r(0,gy,200,140-gy,f,0,0)+`<path d="M0,${gy} H200" stroke="${Pa.inkSoft}" stroke-width="1.5"/>`;
  if(kind==='road')s+=`<path d="M14,${gy+16} h18 M62,${gy+16} h18 M110,${gy+16} h18 M158,${gy+16} h18" stroke="${Pa.paper}" stroke-width="2.4" stroke-linecap="round"/>`;
  if(kind==='pave')s+=h.dl(`M20,${gy+8} l3,-2 M70,${gy+14} l3,-2 M130,${gy+9} l3,-2 M176,${gy+15} l3,-2`);
  if(kind==='grass')s+=h.dl(`M18,${gy+10} l2,-3 l2,3 M80,${gy+16} l2,-3 l2,3 M150,${gy+9} l2,-3 l2,3`,Pa.leafDeep);
  return s;
}

/* ---------- props ---------- */
// cycle rickshaw like the TSC photo: green body, red seat, black frame, folded hood. Facing right.
// o.roll: wheels turn with ar3-wroll (only while it moves in). Parked = static spokes.
function rick(h,x,y,s=1,o={}){
  const {Pa,I,IS}=h;const sw=2/s;const S=w=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P=(d,f='none',w=sw)=>`<path d="${d}" fill="${f}" ${S(w)}/>`;
  const wheel=(cx,cy,R)=>{let sp='';for(let i=0;i<6;i++){const a=i*Math.PI/6;sp+=`M${(Math.cos(a)*(R-3)).toFixed(1)},${(Math.sin(a)*(R-3)).toFixed(1)} L${(-Math.cos(a)*(R-3)).toFixed(1)},${(-Math.sin(a)*(R-3)).toFixed(1)} `;}
    const spokes=`<g${o.roll?' class="ar3-wroll"':''}><path d="${sp}" stroke="${IS}" stroke-width="${1/s}" fill="none"/><circle r="${R-2.6}" fill="none" stroke="${Pa.steel}" stroke-width="${1.6/s}"/></g>`;
    return `<g transform="translate(${cx},${cy})"><circle r="${R}" fill="none" ${S(3.2/s)}/>${spokes}<circle r="2.6" fill="${Pa.steel}" ${S(1.2/s)}/></g>`;};
  let g='';
  // folded hood behind the seat
  g+=P('M-52,-36 Q-60,-70 -42,-86 Q-24,-94 -12,-80 L-18,-75 Q-28,-84 -40,-76 Q-50,-62 -46,-36 Z',Pa.green);
  g+=`<path d="M-50,-50 Q-44,-74 -26,-84 M-48,-62 Q-40,-80 -20,-82" fill="none" stroke="${Pa.greenDeep}" stroke-width="${1.4/s}"/>`;
  // frame: chain stay, seat strut, top tube, fork, handlebar
  g+=`<path d="M-28,-14 L-28,-34 M-28,-14 L22,-22 M-4,-30 L20,-34 L19,-48 M20,-34 L36,-14 M20,-44 L33,-46 M33,-46 L36,-14 M33,-46 L31,-56" fill="none" ${S(2.6/s)}/>`;
  g+=`<path d="M27,-57 L37,-58" ${S(3/s)}/>`+`<path d="M12,-50 Q19,-53 25,-50 Q19,-47 12,-50 Z" fill="${I}" ${S(1.4/s)}/>`;
  g+=`<circle cx="22" cy="-22" r="3.4" fill="${Pa.steel}" ${S(1.4/s)}/>`;
  // passenger body: back panel, box, footboard (green with a deep shadow band)
  g+=P('M-50,-74 L-40,-74 L-40,-32 L-50,-32 Z',Pa.green);
  g+=P('M-44,-44 H-10 V-30 H-44 Z',Pa.green)+`<rect x="-44" y="-34" width="34" height="4" fill="${Pa.greenDeep}"/>`+P('M-44,-44 H-10 V-30 H-44 Z');
  g+=P('M-10,-38 L8,-32 L8,-28 L-10,-32 Z',Pa.greenDeep);
  // red seat: back cushion and seat cushion, with a seam
  g+=P('M-47,-70 Q-47,-74 -43,-74 H-38 Q-35,-74 -35,-70 V-48 H-47 Z',Pa.rose);
  g+=P('M-44,-52 Q-44,-56 -40,-56 H-12 Q-8,-56 -8,-52 V-46 H-44 Z',Pa.rose)+`<path d="M-41,-62 h3 M-36,-51 h22" stroke="${Pa.roseDeep}" stroke-width="${1.2/s}" stroke-linecap="round"/>`;
  // a little painted panel on the back (marigold accent) and mudguard
  g+=`<rect x="-49" y="-42" width="6" height="7" rx="1.2" fill="${Pa.marigold}" ${S(1.2/s)}/>`;
  g+=`<path d="M-44,-16 A16,16 0 0 1 -12,-16" fill="none" stroke="${Pa.greenDeep}" stroke-width="${2.4/s}"/>`;
  g+=wheel(-28,-14,14)+wheel(36,-12,12);
  return `<g transform="translate(${x},${y}) scale(${s})">${h.sh(4,0,52,4)}${g}${o.extra||''}</g>`;
}
// glass of cha (Dhaka tea stall style): small glass, milky tea
function glass(h,x,y,s=1,steam=true){
  const {Pa}=h;const w=2/s;
  let g=`<path d="M-6,-14 L-5,0 H5 L6,-14 Z" fill="${Pa.paperLight}" stroke="${Pa.ink}" stroke-width="${w}" stroke-linejoin="round"/>`+
    `<path d="M-5.6,-10 L-5,-.9 H5 L5.6,-10 Z" fill="${Pa.marigoldDeep}"/><path d="M-6,-14 L-5,0 H5 L6,-14 Z" fill="none" stroke="${Pa.ink}" stroke-width="${w}" stroke-linejoin="round"/>`+
    `<path d="M-3.4,-8 V-3" stroke="${Pa.paperLight}" stroke-width="${1.2/s}" stroke-linecap="round" opacity=".8"/>`;
  if(steam)g+=[0,1].map(i=>`<g class="ar3-rise" style="animation-delay:${i*1.6}s"><path d="M${-2+i*4},-17 q-3,-4 0,-8 q3,-4 0,-8" fill="none" stroke="${Pa.white}" stroke-width="${1.8/s}" stroke-linecap="round"/></g>`).join('');
  return `<g transform="translate(${x},${y}) scale(${s})">${g}</g>`;
}
function qm(h,x,y,size=22,c,cls='ar3-float',dl=0){const {Pa}=h;return h.g(h.t(0,size*.35,'?',size,c||Pa.marigoldDeep,`stroke="${Pa.ink}" stroke-width="1" paint-order="stroke"`),cls,`translate(${x},${y})`,h.dly(dl));}
function sparkle(h,x,y,s=5,dl=0,c){const {Pa}=h;return h.g(`<path d="M0,${-s} Q${s*.18},${-s*.18} ${s},0 Q${s*.18},${s*.18} 0,${s} Q${-s*.18},${s*.18} ${-s},0 Q${-s*.18},${-s*.18} 0,${-s} Z" fill="${c||Pa.marigold}" stroke="${Pa.ink}" stroke-width="1.2" stroke-linejoin="round"/>`,'ar3-tw',`translate(${x},${y})`,h.dly(dl));}
function heart(h,x,y,s=1,c,cls='',dl=0){const {Pa}=h;return h.g(`<path d="M0,6 C-14,-4 -8,-14 0,-7 C8,-14 14,-4 0,6 Z" fill="${c||Pa.rose}" stroke="${Pa.ink}" stroke-width="${2/s}" stroke-linejoin="round"/>`,cls,`translate(${x},${y}) scale(${s})`,h.dly(dl));}
// flat arrow (filled), pointing right; flip with scale(-1,1)
function arrow(h,len=30,c,w=2){const {Pa}=h;return `<path d="M0,-4 H${len-9} V-10 L${len},0 L${len-9},10 V4 H0 Z" fill="${c||Pa.green}" stroke="${Pa.ink}" stroke-width="${w}" stroke-linejoin="round"/>`;}
function bubble(h,x,y,w,ht,inner,tail='l'){const {Pa}=h;const tx=tail==='l'?-w/2+14:w/2-14,td=tail==='l'?-7:7;
  return h.g(`<path d="M${-w/2+10},${-ht/2} H${w/2-10} Q${w/2},${-ht/2} ${w/2},${-ht/2+10} V${ht/2-10} Q${w/2},${ht/2} ${w/2-10},${ht/2} H${tx+6} L${tx+td},${ht/2+10} L${tx-4},${ht/2} H${-w/2+10} Q${-w/2},${ht/2} ${-w/2},${ht/2-10} V${-ht/2+10} Q${-w/2},${-ht/2} ${-w/2+10},${-ht/2} Z" fill="${Pa.paperLight}" stroke="${Pa.ink}" stroke-width="2" stroke-linejoin="round"/>`+inner,'',`translate(${x},${y})`);}

/* ---------- scenes ---------- */
const SC={};
const def=(key,bgKey,fn)=>{SC[key]=[bgKey,fn];};

// shop: a small shop front with a hand-painted sign, goods on shelves, the shopkeeper behind the counter
def('shop','skyLight',()=>{const h=H(),{Pa}=h;
  const keeper=h.sp('shafiq',100,120,.56,{mood:'talk',cls:' ',arms:{l:[-16,-30],r:[22,-46]}});
  let s=far(h,114,{top:34});
  // building
  s+=h.r(26,14,148,100,Pa.brick,2)+`<rect x="150" y="15" width="23" height="98" fill="${Pa.brickDeep}"/>`+h.r(26,14,148,100,'none',2);
  s+=h.dl('M32,22 h8 M48,30 h6 M158,24 h6 M34,104 h6',Pa.brickDeep);
  // signboard
  s+=h.r(38,20,124,22,Pa.green,4)+h.t(100,36,'dokan',14,Pa.paperLight)+[46,154].map(x=>h.c(x,31,3,Pa.marigold,1.2)).join('');
  // opening with shelves and goods
  s+=h.r(44,48,112,66,Pa.paperDeep,0)+`<path d="M44,70 H156 M44,90 H156" stroke="${Pa.wood}" stroke-width="3"/>`;
  const goods=(y,list)=>list.map(([x,kind,c])=>kind==='jar'?h.r(x,y-14,10,14,Pa.skyLight,2,1.5)+h.r(x+1,y-17,8,3,c,1,1.2)+`<rect x="${x+2}" y="${y-9}" width="6" height="7" fill="${c}" opacity=".7"/>`:kind==='box'?h.r(x,y-12,12,12,c,1.5,1.5)+h.dl(`M${x+3},${y-6} h6`):h.r(x,y-16,7,16,c,2,1.5)).join('');
  s+=goods(70,[[48,'jar',Pa.marigold],[60,'jar',Pa.rose],[124,'box',Pa.leaf],[138,'bottle',Pa.green],[147,'jar',Pa.marigold]]);
  s+=goods(90,[[48,'box',Pa.cream],[62,'box',Pa.marigoldLight],[126,'bottle',Pa.brick],[136,'box',Pa.skyLight],[148,'bottle',Pa.green]]);
  s+=keeper;
  // rolled-up shutter and counter
  s+=h.r(42,44,116,8,Pa.steel,2,2)+h.dl('M46,48 H154',Pa.steelDeep);
  s+=h.r(40,94,120,20,Pa.wood,2)+`<rect x="138" y="95" width="21" height="18" fill="${Pa.woodDeep}"/>`+h.r(40,94,120,20,'none',2)+h.dl('M46,104 H130',Pa.woodDeep);
  s+=glass(h,64,94,.9,false)+h.r(78,84,12,10,Pa.marigoldLight,2,1.5);
  // marigold garland across the top of the opening
  for(let i=0;i<9;i++){const x=48+i*13,y=55+Math.sin(i/8*Math.PI)*3;s+=h.c(x,y,3,i%2?Pa.marigold:Pa.marigoldDeep,1);}
  return s+ground(h,114)+h.sh(100,115,70,3);
});

// rickshaw: a parked green rickshaw under the rain tree, the puller beside it
def('rickshaw','skyLight',()=>{const h=H(),{Pa}=h;
  const puller=h.sp('rahim',40,120,.66,{cls:'ar3-breathe',arms:{r:[24,-44]}});
  return far(h,104,{top:42,tree:'r'})+ground(h,104,'road')+`<path d="M0,104 H200" stroke="${Pa.brick}" stroke-width="3"/>`+rick(h,122,122,.86)+puller;
});

// left_right: a signpost at a T-junction, green board pointing left, marigold board pointing right
def('left_right','paper',()=>{const h=H(),{Pa}=h;
  let s=far(h,96,{top:46,wires:true})+ground(h,96,'pave');
  // T-junction road: crossing lane plus the near road coming up the middle
  s+=h.r(-2,98,204,18,Pa.creamDeep,0,0)+`<path d="M-2,98 H202 M-2,116 H62 M138,116 H202 M62,116 L50,142 M138,116 L150,142" fill="none" stroke="${Pa.inkSoft}" stroke-width="1.5"/>`+h.pn('M62,116 H138 L150,142 H50 Z',Pa.creamDeep);
  s+=`<path d="M10,107 h14 M40,107 h14 M146,107 h14 M176,107 h14" stroke="${Pa.paper}" stroke-width="2.4" stroke-linecap="round"/>`;
  s+=h.r(97,30,6,80,Pa.wood,1.5)+h.sh(100,110,12,2.4);
  s+=h.g(h.g(arrow(h,56,Pa.green),'','translate(100,44) scale(-1,1)'),'ar3-nl');
  s+=h.g(h.g(arrow(h,56,Pa.marigold),'','translate(100,70)'),'ar3-nr','', h.dly(1.3));
  return s;
});

// stop: a rickshaw rolls in and halts at Nusrat's raised palm
def('stop','marigoldLight',()=>{const h=H(),{Pa}=h;
  const hailer=h.sp('nusrat',162,128,.68,{mood:'talk',cls:' ',arms:{l:[-24,-80]}});
  const rider=h.sp('rahim',0,0,.6,{sit:1,cls:' ',arms:{l:[16,-42],r:[20,-42]}});
  let s=far(h,104,{top:40})+ground(h,104,'road');
  const r=rick(h,0,0,.8,{roll:true,extra:`<g transform="translate(19,-22)">${rider}</g>`});
  s+=h.g(r,'ar3-roll','translate(70,128)');
  s+=hailer;
  // stop sign above the raised palm
  s+=h.g(h.c(0,0,11,Pa.rose)+h.r(-6.5,-2.2,13,4.4,Pa.white,1,1.2),'ar3-tw','translate(128,30)');
  return s;
});

// near_far: big Rina in front points down the road to a tiny house and person far away
def('near_far','skyLight',()=>{const h=H(),{Pa}=h;
  const near=h.sp('rina',52,138,.8,{cls:' ',arms:{r:[36,-74]}});
  const farP=h.sp('tourist',146,74,.17,{cls:' ',arms:{r:[24,-86]}});
  let s=far(h,66,{top:40,fade:.45,wires:false})+h.r(0,66,200,74,Pa.leafLight,0,0)+`<path d="M0,66 H200" stroke="${Pa.inkSoft}" stroke-width="1.5"/>`;
  s+=h.p('M92,66 L108,66 L178,142 L22,142 Z',Pa.creamDeep,1.5)+`<path d="M100,72 V78 M100,88 V98 M100,110 V126" stroke="${Pa.paper}" stroke-width="2.4" stroke-linecap="round"/>`;
  // far house and person
  s+=h.g(h.r(-9,-14,18,14,Pa.brickLight,0,1.4)+h.p('M-11,-14 L0,-22 L11,-14 Z',Pa.brick,1.4)+h.r(-2,-7,4,7,Pa.woodDeep,0,1),'','translate(128,68)')+farP;
  s+=h.g(h.g(arrow(h,30,Pa.marigold),'','translate(104,98) rotate(-38)'),'ar3-nr');
  return s+near;
});

// lost: the tourist with a map, puzzled, at a lane with signs pointing every way
def('lost','paper',()=>{const h=H(),{Pa}=h;
  const t=h.sp('tourist',104,128,.74,{mood:'think',cls:' '});
  let s=far(h,108,{top:40})+ground(h,108,'pave');
  s+=`<path d="M16,132 C40,112 70,136 84,120 M124,120 C140,110 170,136 186,116" fill="none" stroke="${Pa.inkSoft}" stroke-width="1.6" stroke-dasharray="4 5" stroke-linecap="round"/>`;
  // signpost with three boards pointing different ways
  s+=h.r(30,44,5,66,Pa.wood,1.5)+h.g(arrow(h,26,Pa.green,1.6),'','translate(33,52) scale(-1,1)')+h.g(arrow(h,26,Pa.marigold,1.6),'','translate(33,64)')+h.g(arrow(h,22,Pa.sky,1.6),'','translate(33,78) rotate(-30)');
  s+=t+qm(h,150,40,24,Pa.rose)+qm(h,172,62,17,Pa.green,'ar3-float',1);
  return s;
});

// where: a paper map with a bobbing pin and a big question mark
def('where','leafLight',()=>{const h=H(),{Pa}=h;
  let s=h.g(h.r(-64,-42,128,84,Pa.cream,4)+`<path d="M-64,-8 Q-20,-20 6,2 T64,12" fill="none" stroke="${Pa.sky}" stroke-width="6"/>`+
    `<path d="M-22,-42 Q-12,0 -32,42 M24,-42 Q32,0 44,42 M-64,22 H64" fill="none" stroke="${Pa.paperLight}" stroke-width="4"/><path d="M-22,-42 Q-12,0 -32,42 M24,-42 Q32,0 44,42 M-64,22 H64" fill="none" stroke="${Pa.creamDeep}" stroke-width="1"/>`+
    h.r(-50,-34,14,10,Pa.leafLight,1,1)+h.r(34,-34,18,12,Pa.leafLight,1,1)+h.r(-52,28,12,8,Pa.brickLight,1,1)+`<path d="M-21,-42 V42 M21,-42 V42" stroke="${Pa.creamDeep}" stroke-width="1.2"/>`+h.r(-64,-42,128,84,'none',4),'','translate(94,78) rotate(-3)');
  s+=h.sh(128,92,8,2.4)+h.g(h.p('M0,0 C-10,-12 -10,-26 0,-26 C10,-26 10,-12 0,0 Z',Pa.rose)+h.c(0,-17,4,Pa.paperLight,1.5),'ar3-float','translate(128,90)');
  s+=qm(h,58,64,34,Pa.marigoldDeep,'ar3-float',.8);
  return s;
});

// here_there: Didi points at the marked spot by her feet (here); a flag stands far off (there)
def('here_there','leafLight',()=>{const h=H(),{Pa}=h;
  const d=h.sp('didi',52,126,.76,{cls:' ',arms:{r:[30,-16],l:[-16,-33]}});
  let s=far(h,90,{top:44,fade:.45})+ground(h,90,'grass');
  // here: a marigold ring on the ground close to her
  s+=h.g(h.el(0,0,13,4.5,Pa.marigoldLight,2)+h.el(0,0,6,2,Pa.marigold,1.4),'ar3-tw','translate(90,124)');
  s+=h.g(h.p('M0,0 l-5,-8 h10 z',Pa.marigold,1.6),'ar3-nd','translate(90,112)');
  // there: a small green flag on a mound, far away; dashed path between
  s+=`<path d="M106,118 Q130,98 156,94" fill="none" stroke="${Pa.inkSoft}" stroke-width="1.5" stroke-dasharray="3 5" stroke-linecap="round"/>`;
  s+=h.el(166,94,16,4,Pa.leaf,1.5)+h.ln(166,94,166,62,2)+h.g(h.p('M0,0 L22,6 L0,13 Z',Pa.green,1.8)+h.c(8,6.5,2.6,Pa.rose,0),'ar3-sway','translate(166,62)');
  return s+d;
});

// come: Khala beckons; Tuhin walks in towards her
def('come','skyLight',()=>{const h=H(),{Pa}=h;
  const k=h.sp('khala',50,126,.78,{mood:'talk',cls:' ',arms:{r:[18,-80]},armCls:{r:'ar-wave'}});
  const t=h.sp('tuhin',0,0,.78,{cls:' '});
  let s=far(h,104,{top:40})+ground(h,104,'pave');
  s+=h.g(h.g(h.sh(0,0,14,3)+t,'ar3-step'),'ar3-walkL','translate(130,128)');
  s+=h.g(h.g(arrow(h,26,Pa.green),'','translate(108,40) scale(-1,1)'),'ar3-nl');
  return s+k;
});

// go: Rina walks off down the lane; arrow ahead
def('go','skyLight',()=>{const h=H(),{Pa}=h;
  const r=h.sp('rina',0,0,.74,{cls:' '});
  let s=far(h,104,{top:40,tree:'l'})+ground(h,104,'road');
  s+=h.g(h.g(h.sh(0,0,14,3)+r,'ar3-step'),'ar3-walkR','translate(66,126)');
  s+=h.g(h.g(arrow(h,30,Pa.green),'','translate(148,42)'),'ar3-nr');
  return s;
});

// phone: a ringing mobile phone
def('phone','skyLight',()=>{const h=H(),{Pa}=h;
  const ph=h.r(-20,-36,40,72,Pa.denimDeep,7)+h.r(-15,-28,30,50,Pa.skyLight,2,1.5)+h.r(-5,-33,10,2,Pa.inkSoft,1,0)+h.c(0,29,3,Pa.denim,1.4)+
    // call handset icon on the screen
    h.c(0,-3,10,Pa.green,1.5)+`<path d="M-4.5,-7.5 Q-6,-1 -1,3 Q3,6.5 5,2.5 L3,0.5 L1,2 Q-2,0.5 -3,-3 L-1.5,-5 Z" fill="${Pa.paperLight}"/>`+h.r(-10,12,20,2.4,Pa.sky,1,0);
  let s=h.el(100,124,30,4,Pa.ink,0,'opacity=".12"');
  s+=h.g(ph,'ar3-ring','translate(100,70) rotate(-8)');
  [1,2].forEach(i=>{s+=h.g(`<path d="M${26+i*9},-14 Q${33+i*11},0 ${26+i*9},14 M${-26-i*9},-14 Q${-33-i*11},0 ${-26-i*9},14" fill="none" stroke="${Pa.marigoldDeep}" stroke-width="3" stroke-linecap="round"/>`,'ar3-pulse','translate(100,66)',h.dly(i*.35));});
  return s;
});

// busy: Nusrat on the phone, papers in hand, a tall stack on the desk, the clock behind
def('busy','paper',()=>{const h=H(),{Pa}=h;
  const n=h.sp('nusrat',96,126,.74,{mood:'talk',cls:' ',arms:{r:[9,-72],l:[-30,-58]}});
  let s=h.r(0,0,200,96,Pa.cream,0,0)+`<path d="M0,96 H200" stroke="${Pa.inkSoft}" stroke-width="1.5"/>`+h.r(0,96,200,44,Pa.paperDeep,0,0);
  // wall clock
  s+=h.c(160,30,15,Pa.paperLight,2)+h.c(160,30,11,'none',1.2,`stroke="${Pa.creamDeep}"`)+h.ln(160,30,160,21,2)+h.g(h.ln(0,0,8,4,1.6,Pa.rose),'ar3-sway','translate(160,30)')+h.c(160,30,1.8,Pa.ink,0);
  s+=n;
  // phone at her ear and the paper in her other hand
  s+=h.r(98,62,6,11,Pa.denimDeep,1.5,1.5);
  s+=h.g(h.r(-8,-10,16,20,Pa.paperLight,1,1.6)+h.dl('M-4,-4 h8 M-4,0 h8 M-4,4 h5'),'ar3-sway','translate(70,72) rotate(-10)');
  // desk with a tall stack of files
  s+=h.r(20,100,160,8,Pa.wood,2)+h.ln(30,108,30,136,3,Pa.woodDeep)+h.ln(170,108,170,136,3,Pa.woodDeep);
  [Pa.cream,Pa.marigoldLight,Pa.skyLight,Pa.cream,Pa.roseLight,Pa.leafLight].forEach((c,i)=>{s+=h.r(136+(i%2?2:-1),92-i*8,30,8,c,1.5,1.6);});
  s+=glass(h,44,100,.8);
  // sweat drop
  s+=h.g(h.p('M0,0 Q-3,4 0,6 Q3,4 0,0 Z',Pa.skyLight,1.4),'ar3-tw','translate(118,40)');
  return s;
});

// tired: Shafiq slumped, droopy eyes, yawning; an almost empty battery above
def('tired','marigoldLight',()=>{const h=H(),{Pa}=h;
  const p=h.sp('shafiq',92,128,.84,{mouth:'o',eyes:'droop',cls:'ar3-breathe',arms:{l:[-14,-22],r:[14,-22]},headCls:'ar3-nd'});
  let s=far(h,106,{top:46,fade:.5})+ground(h,106,'pave');
  // low battery
  s+=h.g(h.r(-18,-9,34,18,Pa.paperLight,3)+h.r(16,-4,4,8,Pa.ink,1,0)+h.g(h.r(-14,-5,6,10,Pa.rose,1,1.2),'ar3-tw'),'','translate(152,34)');
  s+=h.g(h.p('M0,0 Q-3,4 0,6 Q3,4 0,0 Z',Pa.skyLight,1.4),'ar3-rise','translate(110,46)');
  return s+p;
});

// happy: Rina hops with both arms up; little marigold sparkles
def('happy','marigoldLight',()=>{const h=H(),{Pa}=h;
  const p=h.sp('rina',100,126,.84,{mood:'happy',cls:'ar3-hop'});
  let s=far(h,108,{top:48,fade:.45,tree:'r'})+ground(h,108,'grass')+h.sh(100,127,18,3);
  s+=sparkle(h,52,40,7)+sparkle(h,150,48,7,.9)+sparkle(h,156,92,5,1.7,Pa.rose)+sparkle(h,44,88,5,2.4,Pa.rose);
  return s+p;
});

// sick: wrapped in a blanket, thermometer in the mouth, heat squiggles over the head
def('sick','leafLight',()=>{const h=H(),{Pa}=h;
  const therm=`<g><path d="M1,-68 L19,-61" stroke="${Pa.ink}" stroke-width="5.4" stroke-linecap="round"/><path d="M1,-68 L19,-61" stroke="${Pa.white}" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="-61" r="3" fill="${Pa.rose}" stroke="${Pa.ink}" stroke-width="1.6"/></g>`;
  const blanket=`<path d="M-20,-60 Q0,-70 20,-60 L23,-16 Q0,-10 -23,-16 Z" fill="${Pa.denim}" stroke="${Pa.ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M6,-62 L10,-14" stroke="${Pa.denimDeep}" stroke-width="6" opacity=".9"/><path d="M-18,-26 Q0,-21 20,-26" fill="none" stroke="${Pa.denimLight}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
  const p=h.sp('tuhin',96,128,1.02,{mouth:'frown',eyes:'droop',cls:'ar3-breathe',extra:blanket+therm});
  let s=h.r(0,0,200,100,Pa.leafLight,0,0)+h.r(0,100,200,40,Pa.paperDeep,0,0)+`<path d="M0,100 H200" stroke="${Pa.inkSoft}" stroke-width="1.5"/>`;
  // window
  s+=h.r(20,22,40,40,Pa.skyLight,2,1.5)+`<path d="M40,22 V62 M20,42 H60" stroke="${Pa.inkSoft}" stroke-width="1.2"/>`;
  s+=h.sh(96,129,22,3)+p;
  s+=h.g(`<path d="M-14,0 q3.5,-5 7,0 t7,0 t7,0 t7,0" fill="none" stroke="${Pa.rose}" stroke-width="2.2" stroke-linecap="round"/>`,'ar3-tw','translate(97,24)');
  return s;
});

// think: Rina thinking, a thought cloud with a lit bulb
def('think','skyLight',()=>{const h=H(),{Pa}=h;
  const p=h.sp('rina',66,132,.84,{mood:'think',cls:'ar3-breathe'});
  let s=far(h,112,{top:56,fade:.4,wires:false})+ground(h,112,'pave')+h.sh(66,133,18,3)+p;
  s+=h.g(h.p('M-30,0 Q-34,-22 -12,-24 Q0,-38 18,-26 Q36,-26 32,-4 Q34,14 10,12 Q-6,20 -18,12 Q-36,14 -30,0 Z',Pa.paperLight)+
    h.g(h.c(0,-8,8,Pa.marigold,1.8)+h.r(-4,0,8,6,Pa.steel,1,1.6)+h.dl('M-2,-8 l2,3 l2,-3',Pa.marigoldDeep),'ar3-tw')+h.dl('M-14,-10 l-4,-2 M14,-10 l4,-2 M0,-22 v-4',Pa.marigoldDeep,1.6),'','translate(146,42)');
  return s;
});

// like: Rina enjoys her cha; hearts rise and a thumbs-up
def('like','roseLight',()=>{const h=H(),{Pa}=h;
  const cha=glass(h,15,-44,1.2);
  const p=h.sp('rina',84,128,.84,{mood:'happy',cls:'ar3-breathe',arms:{l:[-16,-33],r:[14,-44]},extra:cha});
  let s=far(h,110,{top:52,fade:.4})+ground(h,110,'pave')+h.sh(84,129,18,3)+p;
  s+=heart(h,132,52,.9,Pa.rose,'ar3-rise')+heart(h,148,38,.6,Pa.rose,'ar3-rise',1.4)+heart(h,122,34,.5,Pa.roseDeep,'ar3-rise',2.6);
  // thumbs-up badge
  s+=h.g(h.c(0,0,18,Pa.paperLight)+`<path d="M-8,8 V-2 Q-8,-5 -5,-6 L-2,-14 Q1,-16 3,-13 L2,-6 H9 Q12,-5 11,-1 L10,7 Q9,10 6,10 H-8 Z" fill="${Pa.marigold}" stroke="${Pa.ink}" stroke-width="1.6" stroke-linejoin="round"/>`+h.r(-13,-4,5,15,Pa.green,1,1.4),'ar3-float','translate(162,96)');
  return s;
});

// work: Shafiq at a desk working on a laptop, papers and a glass of cha
def('work','paper',()=>{const h=H(),{Pa}=h;
  const p=h.sp('shafiq',100,126,.84,{cls:'ar3-breathe',arms:{l:[-18,-40],r:[18,-40]}});
  let s=h.r(0,0,200,140,Pa.cream,0,0)+h.r(18,18,46,32,Pa.skyLight,2,1.5)+`<path d="M41,18 V50" stroke="${Pa.inkSoft}" stroke-width="1.2"/>`;
  s+=h.r(140,18,40,10,Pa.wood,1.5,1.5)+h.r(146,8,6,10,Pa.green,1,1.2)+h.r(154,10,6,8,Pa.marigold,1,1.2)+h.r(162,6,6,12,Pa.brick,1,1.2);
  s+=p;
  // desk
  s+=h.r(10,94,180,10,Pa.wood,2)+h.r(18,104,10,36,Pa.woodDeep,0,2)+h.r(172,104,10,36,Pa.woodDeep,0,2);
  // laptop seen from behind-ish: screen faces him; we see its back plus the keyboard edge
  s+=h.p('M78,94 L81,74 H119 L122,94 Z',Pa.steel)+h.c(100,84,3.4,Pa.paperLight,1.2)+h.r(70,92,60,4,Pa.steelDeep,1.5,1.6);
  s+=h.r(30,86,26,8,Pa.paperLight,1,1.5)+h.r(32,82,24,6,Pa.cream,1,1.4)+glass(h,156,94,1);
  return s;
});

// student: Tuhin in school uniform with backpack and book, walking to school (flag on the roof)
def('student','skyLight',()=>{const h=H(),{Pa}=h;
  const t=h.sp('tuhin',0,0,.9,{cls:' ',arms:{r:[17,-40]}});
  const book=h.r(13,-46,14,12,Pa.green,1.5,1.6)+h.dl('M16,-42 h8 M16,-39 h6',Pa.greenLight);
  let s=far(h,112,{top:50,fade:.4,wires:false})+ground(h,112,'pave');
  // school building with the Bangladesh flag
  s+=h.g(h.r(-36,-52,72,52,Pa.brickLight,2)+h.p('M-42,-50 L0,-70 L42,-50 Z',Pa.brick)+h.r(-8,-24,16,24,Pa.wood,1.5)+h.r(-28,-40,12,10,Pa.skyLight,1,1.5)+h.r(16,-40,12,10,Pa.skyLight,1,1.5)+
    h.ln(0,-70,0,-92,2)+h.g(h.r(0,-92,22,13,Pa.green,1,1.6)+h.c(10,-85.5,4,Pa.rose,0),'ar3-sway'),'','translate(150,112)');
  s+=h.g(h.g(h.sh(0,0,13,3)+t+`<g transform="scale(.9)">${book}</g>`,'ar3-step'),'','translate(66,126)');
  return s;
});

// what: Rahim shrugs, palms up, asking "ki?"
def('what','marigoldLight',()=>{const h=H(),{Pa}=h;
  const p=h.sp('rahim',64,128,.8,{mood:'talk',cls:'ar3-breathe',arms:{l:[-30,-50],r:[30,-50]}});
  let s=far(h,110,{top:56,fade:.4,wires:false})+ground(h,110,'pave')+h.sh(64,129,18,3)+p;
  s+=h.g(bubble(h,0,0,74,48,h.t(0,9,'ki?',26,Pa.roseDeep),'l'),'ar3-float','translate(140,44)');
  return s;
});

// who: someone stands in a doorway, only a dark shape; a big question mark
def('who','paper',()=>{const h=H(),{Pa}=h;
  let s=h.r(0,0,200,140,Pa.brickLight,0,0)+h.dl('M20,30 h10 M150,20 h8 M170,60 h10 M24,90 h8',Pa.brick);
  s+=ground(h,118,'floor');
  // door frame, dark doorway, opened door leaf
  s+=h.r(56,24,64,96,Pa.wood,2)+h.r(62,30,52,88,Pa.inkSoft,0,1.5);
  // silhouette (ink-soft shape, no face)
  s+=h.g(h.c(0,-60,12,Pa.ink,0,'opacity=".75"')+h.p('M-16,-46 Q0,-52 16,-46 L19,0 H-19 Z',Pa.ink,0,'opacity=".75"'),'ar3-breathe','translate(88,118)');
  s+=h.p('M114,30 L136,24 L136,124 L114,118 Z',Pa.green)+h.p('M118,40 L132,36 L132,66 L118,68 Z','none',1.2,`stroke="${Pa.greenDeep}"`)+h.c(130,78,2.4,Pa.marigold,1.2);
  // knock marks
  s+=h.g(h.dl('M150,56 l8,-4 M150,64 h9 M150,72 l8,4',Pa.ink,1.8),'ar3-tw','');
  s+=qm(h,88,18,30,Pa.marigoldDeep,'ar3-float');
  return s;
});

// this_that: a big near glass (eTa, this) and a small far glass on the shelf (oTa, that)
def('this_that','marigoldLight',()=>{const h=H(),{Pa}=h;
  let s=h.r(0,0,200,140,Pa.marigoldLight,0,0)+h.r(116,70,74,6,Pa.wood,1.5,1.5);
  s+=h.r(0,110,200,30,Pa.wood,0,0)+`<path d="M0,110 H200" stroke="${Pa.ink}" stroke-width="2"/>`+h.dl('M10,124 H70 M110,130 H180',Pa.woodDeep);
  s+=glass(h,70,110,2.6)+glass(h,160,70,1.1);
  s+=h.g(h.g(arrow(h,18,Pa.green),'','translate(70,32) rotate(90)'),'ar3-nd')+h.g(h.g(arrow(h,14,Pa.marigold),'','translate(160,36) rotate(90)'),'ar3-nd','',h.dly(1.3));
  s+=h.t(70,24,'eTa',16,Pa.greenDeep)+h.t(160,28,'oTa',16,Pa.marigoldDeep,`stroke="${Pa.paperLight}" stroke-width="3" paint-order="stroke"`);
  return s;
});

// give: Didi hands a glass of cha across to Rahim
def('give','leafLight',()=>{const h=H(),{Pa}=h;
  const a=h.sp('didi',46,128,.74,{cls:'ar3-breathe',arms:{r:[30,-50]}});
  const b=h.sp('rahim',154,128,.74,{cls:'ar3-breathe',arms:{l:[-30,-50]}});
  let s=far(h,108,{top:50,fade:.45})+ground(h,108,'pave')+a+b;
  s+=h.g(glass(h,0,0,1.1,false),'ar3-give','translate(70,92)');
  s+=h.g(h.g(arrow(h,30,Pa.green),'','translate(86,48)'),'ar3-nr');
  return s;
});

// take: Nusrat reaches and takes a box off the shelf towards herself
def('take','paper',()=>{const h=H(),{Pa}=h;
  const n=h.sp('nusrat',56,128,.74,{cls:'ar3-breathe',arms:{r:[34,-50]}});
  let s=h.r(0,0,200,108,Pa.cream,0,0)+ground(h,108,'floor');
  s+=h.r(118,92,76,6,Pa.wood,1.5,2)+h.ln(124,98,124,108,3,Pa.woodDeep)+h.ln(188,98,188,108,3,Pa.woodDeep);
  s+=h.r(166,78,16,14,Pa.leafLight,1.5,1.6)+h.r(150,86,10,6,Pa.cream,1,1.4);
  s+=n;
  s+=h.g(h.r(-11,-12,22,16,Pa.marigoldLight,1.5,2)+h.p('M-11,-12 L-8,-16 H14 L11,-12','none',1.6)+h.dl('M0,-12 V4',Pa.marigoldDeep),'ar3-take','translate(138,88)');
  s+=h.g(h.g(arrow(h,30,Pa.green),'','translate(126,50) scale(-1,1)'),'ar3-nl');
  return s;
});

// see: a big eye that blinks and looks left and right
def('see','skyLight',()=>{const h=H(),{Pa,I}=h;
  const id=h.id('eye');
  const shape='M-56,0 Q0,-44 56,0 Q0,44 -56,0 Z';
  let eye=`<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>`+h.pn(shape,Pa.paperLight)+
    `<g clip-path="url(#${id})"><g class="ar3-look">${h.c(0,0,18,Pa.wood,2)+h.c(0,0,8,I,0)+h.c(5,-5,3,Pa.paperLight,0)}</g><path d="M-56,-4 Q0,-46 56,-4 L56,-30 H-56 Z" fill="${Pa.skyLight}" opacity="0"/></g>`+h.p(shape,'none',2.4);
  eye+=h.dl('M-44,-14 l-6,-7 M-24,-24 l-3,-8 M0,-28 v-9 M24,-24 l3,-8 M44,-14 l6,-7',I,2);
  return h.g(h.g(eye,'ar3-blink'),'','translate(100,74)')+h.dl('M70,112 q30,8 60,0',Pa.inkSoft,1.5);
});

// hear: an ear, sound arcs travelling from a rickshaw bell
def('hear','roseLight',()=>{const h=H(),{Pa}=h;const [sk,skd]=(Pa.skin&&Pa.skin[1])||['#C08559','#A06A43'];
  let s=h.g(h.p('M-10,-30 Q20,-34 22,-6 Q22,10 6,16 Q4,28 -8,28 Q-16,26 -14,18 Q-22,-2 -10,-30 Z',sk,2/1.4)+h.p('M-2,-18 Q10,-18 10,-6 Q10,2 2,4 Q-4,6 -2,12','none',1.6/1.4,`stroke="${skd}"`)+h.pn('M-6,-14 Q4,-14 4,-6 Q0,-2 -4,-6 Z',skd),'','translate(62,72) scale(1.4)');
  // bell: steel dome with a lever
  s+=h.g(h.p('M-14,6 Q-14,-12 0,-12 Q14,-12 14,6 Z',Pa.steel)+h.r(-16,6,32,4,Pa.steelDeep,2,1.6)+h.c(0,-14,2.6,Pa.steelDeep,1.4)+h.p('M12,10 L22,16',Pa.marigold,2)+h.dl('M-8,-2 Q-6,-8 0,-8',Pa.paperLight,1.6),'ar3-ring','translate(166,76)');
  [0,1,2].forEach(i=>{s+=h.g(`<path d="M${-i*14},-16 Q${-8-i*14},0 ${-i*14},16" fill="none" stroke="${Pa.roseDeep}" stroke-width="3" stroke-linecap="round"/>`,'ar3-pulse','translate(140,74)',h.dly(1.2-i*.4));});
  return s;
});

// sit: Rahim sits on the tea-stall bench, a glass of cha beside him
def('sit','marigoldLight',()=>{const h=H(),{Pa}=h;
  const p=h.sp('rahim',0,0,.84,{sit:1,cls:'ar3-breathe'});
  let s=far(h,104,{top:44,fade:.5})+ground(h,104,'pave');
  // wooden bench
  const bench=h.r(-52,-26,104,7,Pa.wood,2)+`<rect x="-51" y="-21" width="102" height="2" fill="${Pa.woodDeep}"/>`+h.r(-46,-19,6,19,Pa.woodDeep,1,1.8)+h.r(40,-19,6,19,Pa.woodDeep,1,1.8);
  s+=h.sh(100,124,60,3.5)+h.g(bench,'','translate(100,124)')+h.g(p,'','translate(96,125)');
  s+=glass(h,138,98,1);
  return s;
});

// sleep: night; someone asleep in bed under a blanket, z's drifting up, moon in the window
def('sleep','#2E3247',()=>{const h=H(),{Pa}=h;
  const p=h.sp('rahim',0,0,.8,{mood:'sleep',cls:' ',arms:{l:[-12,-30],r:[12,-30]}});
  let s=h.r(0,98,200,42,'#4A4660',0,0);
  // window with the moon and stars
  s+=h.r(124,14,56,42,'#4A4660',3,2)+h.g(`<path d="M0,-9 A9,9 0 1 0 8,4 A7,7 0 0 1 0,-9 Z" fill="${Pa.marigoldLight}"/>`,'','translate(142,34)')+h.g(h.c(0,0,1.6,Pa.marigoldLight,0),'ar3-tw','translate(166,24)')+h.g(h.c(0,0,1.2,Pa.marigoldLight,0),'ar3-tw','translate(170,46)',h.dly(1.5))+`<path d="M152,14 V56 M124,35 H180" stroke="${Pa.ink}" stroke-width="2"/>`;
  // bed
  s+=h.r(16,92,170,20,Pa.wood,3)+h.r(12,66,12,58,Pa.woodDeep,3)+h.r(180,82,10,42,Pa.woodDeep,3)+h.r(26,86,150,8,Pa.white,3,1.6);
  s+=h.el(46,80,18,8,Pa.white,2);
  // sleeper lying on the back, head on the pillow
  s+=h.g(p,'','translate(118,88) rotate(-90)');
  s+=h.p('M60,100 Q58,70 84,70 H170 Q178,72 178,82 V100 H60 Z',Pa.denim)+h.dl('M76,84 H170 M90,74 V94 M120,74 V94 M150,74 V94',Pa.denimLight,1.2,'opacity=".7"');
  ['z','z','Z'].forEach((z,i)=>{s+=h.g(h.t(0,0,z,11+i*4,Pa.marigoldLight),'ar3-zz',`translate(${56+i*12},${60-i*12})`,h.dly(i*1.2));});
  return s;
});

// open_close: two doors side by side, one open with warm light inside, one shut with a padlock
def('open_close','paper',()=>{const h=H(),{Pa}=h;
  let s=h.r(0,0,200,140,Pa.brickLight,0,0)+h.dl('M10,20 h10 M90,12 h10 M180,30 h8 M96,90 h8',Pa.brick)+ground(h,118,'pave');
  // open door (left): warm lit interior, door leaf swung outward
  s+=h.r(24,34,54,84,Pa.wood,2)+h.r(30,40,42,78,Pa.marigoldLight,0,1.5)+h.pn('M30,118 L72,118 L84,138 L18,138 Z',Pa.marigoldLight,'opacity=".7"');
  s+=h.g(h.p('M72,40 L90,32 L90,126 L72,118 Z',Pa.green)+h.c(86,80,2.2,Pa.marigold,1.2),'ar3-sway','');
  // closed door (right) with a padlock
  s+=h.r(120,34,54,84,Pa.wood,2)+h.r(126,40,42,78,Pa.green,0,2)+h.dl('M147,40 V118',Pa.greenDeep,1.6)+h.r(130,46,13,26,'none',1,1.2,`stroke="${Pa.greenDeep}"`)+h.r(151,46,13,26,'none',1,1.2,`stroke="${Pa.greenDeep}"`);
  s+=h.p('M143,74 V69 Q147,63 151,69 V74','none',2)+h.r(141,73,12,10,Pa.marigold,2,1.8)+h.c(147,78,1.4,Pa.ink,0);
  return s;
});

/* ---------- register ---------- */
Object.keys(SC).forEach(key=>{const [bgKey,fn]=SC[key];
  const bg=bgKey.charAt(0)==='#'?bgKey:(((Art.kit&&Art.kit.PAL)||FALLBACK)[bgKey]||FALLBACK[bgKey]);
  Art.register(key,bg,fn);
});
})();

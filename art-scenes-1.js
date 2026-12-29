/* art-scenes-1.js: SCENES-1 word scenes in the "Dhaka golden hour" style (STYLE-GUIDE.md v2).
   Loaded after art.js. Every scene is 200x140 and registered with Art.register(key, bg, fn).
   People come from Art.kit.sp (respects story casting); props here are drawn with PAL colours,
   a uniform 2px ink outline, 1.2px ink-soft inner detail and 1.5px low-contrast background lines. */
(()=>{
const A=window.Art;if(!A||typeof A.register!=='function')return;
const K=()=>A.kit||{};
const FB={ink:'#2B2421',inkSoft:'#5E524A',paper:'#F6EFE3',paperDeep:'#E3D6C1',paperLight:'#FFFBF5',green:'#2F6F5E',greenDeep:'#22564A',greenLight:'#CFE3DA',marigold:'#E8A33D',marigoldDeep:'#C17F1F',marigoldLight:'#F8E2B6',rose:'#C9506A',roseDeep:'#A23A52',roseLight:'#F3D3DA',brick:'#B5603F',brickDeep:'#8E4630',brickLight:'#EBC9B8',leaf:'#6F8F4E',leafDeep:'#50703A',leafLight:'#D9E3C6',sky:'#A9C9CC',skyDeep:'#6E9EA3',skyLight:'#E1EEEE',denim:'#4E6A86',denimDeep:'#3A5068',denimLight:'#D3DCE6',cream:'#EFE4CF',creamDeep:'#D6C6A8',white:'#F8F4EC',whiteDeep:'#DCD3C4',steel:'#9AA3A3',steelDeep:'#737C7D',wood:'#8A5A3A',woodDeep:'#6B432A',skin:[['#D9A47C','#BE8660'],['#C08559','#A06A43'],['#9C6440','#7E4D30'],['#75472D','#5C3621']]};
const Q=()=>({...FB,...(K().PAL||{})});
let N=0;const uid=p=>(typeof K().uid==='function'?K().uid('s1'+p):'s1'+p+(++N));
const INK=()=>Q().ink,SOFT=()=>Q().inkSoft;
const font=()=>K().F||"'Baloo Da 2','Hind Siliguri',sans-serif";
/* ---- primitives (explicit stroke widths so the line stays uniform whatever art.js does) ---- */
const sk=(w=2,c)=>`stroke="${c||INK()}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const pa=(d,f='none',w=2,e='')=>`<path d="${d}" fill="${f}" ${w?sk(w):''} ${e}/>`;
const pc=(d,f,c,w=1.5,e='')=>`<path d="${d}" fill="${f}" ${sk(w,c)} ${e}/>`;
const rc=(x,y,w,h,f,rx=0,sw=2,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${sw?sk(sw):''} ${e}/>`;
const ci=(x,y,r,f,sw=2,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${sw?sk(sw):''} ${e}/>`;
const el=(x,y,rx,ry,f,sw=2,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${sw?sk(sw):''} ${e}/>`;
const th=(d,c,w=1.2,e='')=>`<path d="${d}" fill="none" ${sk(w,c||SOFT())} ${e}/>`;
const g=(inner,cls='',tr='',sty='')=>{cls=(cls||'').trim();if(cls&&tr)return `<g transform="${tr}"><g class="${cls}"${sty?` style="${sty}"`:''}>${inner}</g></g>`;return `<g${cls?` class="${cls}"`:''}${tr?` transform="${tr}"`:''}${sty?` style="${sty}"`:''}>${inner}</g>`;};
const dl=s=>`animation-delay:${s}s`;
const tx=(x,y,s,size=13,f,e='')=>`<text x="${x}" y="${y}" font-size="${size}" font-family="${font()}" font-weight="700" text-anchor="middle" fill="${f||INK()}" ${e}>${s}</text>`;
const shade=(x,y,rx,ry=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK()}" opacity=".12"/>`;
/* people: always through kit.sp so story casting works; calm idle instead of a bounce */
// (a person helper that throws mid-rewrite falls back to a plain pose rather than breaking the whole scene)
const sp=(id,x,y,s,o={})=>{const k=K();if(typeof k.sp!=='function')return '';const oo={cls:'ar-breathe',...o};
  try{return k.sp(id,x,y,s,oo);}catch(e){try{return k.sp(id,x,y,s,{...oo,mood:oo.mood==='think'?'idle':oo.mood});}catch(e2){return '';}}};

/* ---- backgrounds ---- */
const sky=(top,bot,y2=140)=>{const id=uid('g');return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="200" height="${y2}" fill="url(#${id})"/>`;};
// far row of plaster/brick buildings with balconies, faded toward the sky (1.5px, low-contrast line)
const town=(y=96,fills,line,win,wcls='')=>{const p=Q();fills=fills||[p.brickLight,p.paperDeep,p.cream,p.brickLight,p.paperDeep];line=line||p.skyDeep;
  const B=[[-4,30,34],[26,26,24],[52,34,40],[86,24,30],[110,30,22],[140,28,36],[168,36,28]];let s='';
  B.forEach(([x,w,h],i)=>{const top=y-h,f=fills[i%fills.length];
    s+=pc(`M${x},${y+30} V${top} H${x+w} V${y+30}`,f,line,1.5);
    s+=pc(`M${x-2},${top} H${x+w+2}`,'none',line,1.5);
    for(let r=0;r<Math.floor((h-6)/11);r++)for(let c=0;c<Math.floor((w-6)/9);c++){const wx=x+5+c*9,wy=top+6+r*11;
      s+=win?`<rect x="${wx}" y="${wy}" width="4.5" height="5.5" rx="1" fill="${win}" ${(r+c+i)%3?'':`class="${wcls}" style="${dl(((r*3+c+i)%5)*.5)}"`} ${(r+c+i)%2?'opacity=".55"':''}/>`
        :`<rect x="${wx}" y="${wy}" width="4.5" height="5.5" rx="1" fill="${line}" opacity=".35"/>`;}
    if(i%2===0&&h>26)s+=pc(`M${x+3},${top+h*.45} H${x+w-3}`,'none',line,1.2,'opacity=".7"');});
  return s;};
const wires=(y=40,c)=>th(`M-4,${y} Q50,${y+14} 104,${y+2} T204,${y+6} M-4,${y+8} Q70,${y+24} 140,${y+10} T204,${y+12}`,c||SOFT(),1.2,'opacity=".45"');
// the lane surface: dusty paving with a kerb line and a few ticks
const street=(y=112,f,line)=>{const p=Q();f=f||p.paperDeep;return `<rect x="0" y="${y}" width="200" height="${140-y}" fill="${f}"/>`+pc(`M-2,${y} H202`,'none',line||p.creamDeep,1.5)+th(`M18,${y+9} l4,0 M70,${y+15} l5,0 M128,${y+8} l4,0 M172,${y+16} l5,0`,line||p.creamDeep,1.2);};
// the shared lane: WORLD's kit.lane when it exists, else a simple local one
const lane=(o={})=>{const k=K();if(typeof k.lane==='function'){try{const s=k.lane({y:o.y||112,time:o.time||'day',people:true});if(typeof s==='string'&&s)return s;}catch(e){}}
  const p=Q();return sky(o.top||p.skyLight,o.bot||p.paper)+town((o.y||112)-8)+wires(30)+street(o.y||112);};
const birds=(x,y,cls='ar-float')=>g(th('M0,0 q3.5,-3.5 7,0 q3.5,-3.5 7,0 M16,6 q2.5,-2.5 5,0 q2.5,-2.5 5,0',SOFT(),1.5),cls,`translate(${x},${y})`);

/* ---- props ---- */
const sun=(x,y,r=13,cls='',halo=true)=>{const p=Q();return g((halo?`<circle r="${r+8}" fill="${p.marigoldLight}" opacity=".75"/>`:'')+ci(0,0,r,p.marigold)+`<path d="M${r*.3},${-r*.9} A${r},${r} 0 0 1 ${r*.3},${r*.9} A${r*.85},${r*.85} 0 0 0 ${r*.3},${-r*.9} Z" fill="${p.marigoldDeep}" opacity=".55"/>`+th(`M${-r*.5},${-r*.35} q${r*.2},${-r*.3} ${r*.5},${-r*.35}`,p.paperLight,1.2,'opacity=".8"'),cls,`translate(${x},${y})`);};
const rays=(x,y,r)=>{const p=Q();return g(Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<path d="M${(Math.cos(a)*(r+5)).toFixed(1)},${(Math.sin(a)*(r+5)).toFixed(1)} L${(Math.cos(a)*(r+11)).toFixed(1)},${(Math.sin(a)*(r+11)).toFixed(1)}" ${sk(2,p.marigoldDeep)}/>`;}).join(''),'ar-glow',`translate(${x},${y})`);};
const moon=(x,y,r=13)=>{const p=Q();return g(`<circle r="${r+7}" fill="${p.paperLight}" opacity=".06"/>`+pa(`M0,${-r} A${r},${r} 0 1 0 ${r*.9},${r*.45} A${r*.78},${r*.78} 0 0 1 0,${-r} Z`,p.paperLight)+ci(-r*.45,r*.15,r*.13,p.paperDeep,0)+ci(-r*.05,r*.6,r*.09,p.paperDeep,0),'',`translate(${x},${y})`);};
const star=(x,y,s=3.5,d=0)=>g(`<path d="M0,${-s} L${s*.3},${-s*.3} L${s},0 L${s*.3},${s*.3} L0,${s} L${-s*.3},${s*.3} L${-s},0 L${-s*.3},${-s*.3} Z" fill="${Q().marigoldLight}"/>`,'ar-twinkle',`translate(${x},${y})`,dl(d));
const sparkle=(x,y,s=5,d=0,c)=>g(pa(`M0,${-s} L${s*.28},${-s*.28} L${s},0 L${s*.28},${s*.28} L0,${s} L${-s*.28},${s*.28} L${-s},0 L${-s*.28},${-s*.28} Z`,c||Q().marigold,1.5),'ar-pop',`translate(${x},${y})`,dl(d));
const heart=(x,y,s=1,d=0)=>g(g(pa('M0,6 C-13,-3 -8,-13 0,-6 C8,-13 13,-3 0,6 Z',Q().rose,2/s),'','',`transform:scale(${s})`),'ar-zz',`translate(${x},${y})`,dl(d));
// speech bubble with a tail toward the speaker ('l' bottom-left, 'r' bottom-right)
const bubble=(x,y,w,h,inner='',tail='l',cls='ar-pop',d=0)=>{const t=tail==='l'?-w/2+12:w/2-12,dd=tail==='l'?-7:7;
  return g(pa(`M${-w/2+8},${-h/2} H${w/2-8} Q${w/2},${-h/2} ${w/2},${-h/2+8} V${h/2-8} Q${w/2},${h/2} ${w/2-8},${h/2} H${t+6} L${t+dd},${h/2+9} L${t-3},${h/2} H${-w/2+8} Q${-w/2},${h/2} ${-w/2},${h/2-8} V${-h/2+8} Q${-w/2},${-h/2} ${-w/2+8},${-h/2} Z`,Q().paperLight)+inner,cls,`translate(${x},${y})`,dl(d));};
const smiley=(s=1,c)=>{c=c||INK();return `<g transform="scale(${s})"><circle cx="-5" cy="-3" r="1.9" fill="${c}"/><circle cx="5" cy="-3" r="1.9" fill="${c}"/><path d="M-7,2 Q0,9 7,2" fill="none" ${sk(2.2/s,c)}/></g>`;};
const qm=(x,y,size=20,d=0,c)=>g(tx(0,size*.35,'?',size,c||Q().rose,`stroke="${INK()}" stroke-width="1" paint-order="stroke"`),'ar-pop',`translate(${x},${y})`,dl(d));
const tick=(x,y,r=13,cls='ar-pop',d=0)=>{const p=Q();return g(ci(0,0,r,p.green)+pa(`M${-r*.45},0 L${-r*.12},${r*.36} L${r*.5},${-r*.38}`,'none',0,`stroke="${p.paperLight}" stroke-width="${(r*.26).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`),cls,`translate(${x},${y})`,dl(d));};
const cross=(x,y,r=13,cls='ar-pop',d=0)=>{const p=Q(),a=r*.38;return g(ci(0,0,r,p.brick)+`<path d="M${-a},${-a} L${a},${a} M${a},${-a} L${-a},${a}" ${sk((r*.26).toFixed(1),p.paperLight)}/>`,cls,`translate(${x},${y})`,dl(d));};
const steam=(x,y,n=3,gap=7)=>g(Array.from({length:n},(_,i)=>g(th(`M${(i-(n-1)/2)*gap},0 q-4,-6 0,-11 q4,-5 0,-11`,Q().paperLight,2.4,'opacity=".95"'),'ar-steam','',dl(i*.8))).join(''),'',`translate(${x},${y})`);
// cha glass on a saucer (milky tea)
const glass=(x,y,s=1)=>{const p=Q(),w=2/s,id=uid('c');return g(el(0,3,19,4.5,p.white,w)+`<clipPath id="${id}"><path d="M-12,-22 L-9,2 L9,2 L12,-22 Z"/></clipPath>`+`<path d="M-12,-22 L-9,2 L9,2 L12,-22 Z" fill="${p.skyLight}"/>`+`<g clip-path="url(#${id})"><rect x="-14" y="-15" width="28" height="18" fill="${p.marigoldDeep}"/><ellipse cx="0" cy="-15" rx="12" ry="2" fill="${p.marigold}"/><rect x="4" y="-24" width="10" height="28" fill="${p.brickDeep}" opacity=".25"/></g>`+th('M-8,-19 L-6.4,-2',p.paperLight,1.4/s)+pa('M-12,-22 L-9,2 L9,2 L12,-22',`none`,w)+el(0,-22,12,2.3,'none',w),'',`translate(${x},${y}) scale(${s})`);};
// dented aluminium kettle (spout to the right)
const kettle=(x,y,s=1,rot=0)=>{const p=Q(),w=2/s;return g(pa('M13,-9 Q21,-12 25,-21 L28.5,-19 Q25,-7 15,-2',p.steel,w)+pa('M-9,-20 Q0,-34 9,-20','none',w*1.4)+pa('M-15,0 Q-18,-17 -8,-20 H8 Q18,-17 15,0 Q0,3 -15,0 Z',p.steel,w)+`<path d="M5,-20 Q16,-16 15,0 Q10,2 5,1.6 Z" fill="${p.steelDeep}" opacity=".6"/>`+th('M-15.6,-9 Q0,-6 15.6,-9',p.steelDeep,1.2/s)+th('M-10,-15 Q-12,-10 -10,-5',p.white,1.4/s)+el(0,-20.5,7.5,2.4,p.steelDeep,w*.8)+ci(0,-23.5,2.2,p.woodDeep,w*.8),'',`translate(${x},${y}) rotate(${rot}) scale(${s})`);};
// wooden table top / counter
const table=(y=104,c)=>{const p=Q();c=c||p.wood;return `<rect x="0" y="${y}" width="200" height="${140-y}" fill="${c}"/>`+pa(`M-2,${y} H202`,'none',2)+th(`M10,${y+12} H64 M84,${y+10} H140 M150,${y+19} H194 M22,${y+25} H92`,p.woodDeep,1.2);};
// tear-off day calendar page with a big number
const page=(x,y,num,head,o={})=>{const p=Q(),w=o.w||40,h=o.h||46,f=o.dim?p.paper:p.paperLight;
  let s=`<rect x="${-w/2+3}" y="${-h/2+3}" width="${w}" height="${h}" rx="4" fill="${INK()}" opacity=".12"/>`+rc(-w/2,-h/2,w,h,f,4)+pa(`M${-w/2},${-h/2+13} V${-h/2+4} Q${-w/2},${-h/2} ${-w/2+4},${-h/2} H${w/2-4} Q${w/2},${-h/2} ${w/2},${-h/2+4} V${-h/2+13} Z`,head)+
    rc(-w/4-1.5,-h/2-5,3,8,p.steel,1.5,'stroke-width="1.5"')+rc(w/4-1.5,-h/2-5,3,8,p.steel,1.5,'stroke-width="1.5"')+
    tx(0,h/2-9,num,o.size||20,o.dim?p.steelDeep:INK());
  if(o.icon)s+=g(o.icon,'',`translate(0,${-h/2+6.5})`);
  return g(s,o.cls||'',`translate(${x},${y})`,o.sty||'');};
const plate=(x,y,s=1,food='')=>{const p=Q(),w=2/s;return g(el(0,0,26,8,p.white,w)+el(0,0,22,6,'none',0,`stroke="${p.green}" stroke-width="${1.4/s}"`)+el(0,-.6,16,4.4,p.paperLight,1.2/s)+food,'',`translate(${x},${y}) scale(${s})`);};
const brickWall=(y0=0,y1=140)=>{const p=Q();let s=`<rect x="0" y="${y0}" width="200" height="${y1-y0}" fill="${p.brickLight}"/>`;let d='';
  for(let r=0,y=y0+10;y<y1;r++,y+=12){d+=`M0,${y} H200 `;for(let x=(r%2)*14;x<200;x+=28)d+=`M${x},${y} v12 `;}
  return s+th(d,p.brick,1.2,'opacity=".35"');};
const stool=(x,y,c)=>{const p=Q();c=c||p.rose;return g(pa('M-11,-16 H11 L9,-12 H-9 Z',c)+pa('M-8,-12 L-11,0 M8,-12 L11,0 M-9,-6 H9','none',2)+`<path d="M-8,-12 L-11,0 M8,-12 L11,0" ${sk(1.2,c)}/>`,'',`translate(${x},${y})`);};
const bulbs=(y=20)=>{const p=Q();let s=th(`M-4,${y} Q50,${y+12} 100,${y+2} T204,${y+4}`,SOFT(),1.2);
  [16,40,64,88,112,136,160,184].forEach((x,i)=>{const yy=y+(x<100?Math.sin(x/100*Math.PI)*8:3+Math.sin((x-100)/100*Math.PI)*4)+3;s+=g(ci(0,0,2.6,i%3?p.marigold:p.rose,1.2),'ar-twinkle',`translate(${x},${yy.toFixed(1)})`,dl((i%4)*.6));});return s;};

const R=(key,bg,fn)=>A.register(key,bg,fn);

/* ===== time of day ===== */
R('morning','#BFD8D6',()=>{const p=Q();
  return sky('#BFD8D6','#EEF0E4')+sun(100,50,14,'ar-rise')+birds(30,30)+town(98,[p.cream,p.paperDeep,p.brickLight])+wires(34)+street(112)+
    stool(150,124,p.green)+glass(150,104,.55)+steam(150,88,2,6)+
    sp('didi',62,128,.7,{mood:'happy'});});

R('noon','#A9C9CC',()=>{const p=Q();
  return sky('#A9C9CC','#E1EEEE')+rays(100,24,12)+sun(100,24,12,'',true)+town(100,[p.paperDeep,p.cream,p.brickLight])+street(108,p.marigoldLight,p.creamDeep)+
    `<ellipse cx="100" cy="126" rx="13" ry="3.2" fill="${INK()}" opacity=".3"/>`+
    g(th('M52,104 q3,-4 0,-8 q-3,-4 0,-8 M148,104 q3,-4 0,-8 q-3,-4 0,-8',p.marigoldDeep,1.5),'ar-float')+
    sp('rahim',100,126,.7,{arms:{r:[6,-84]}});});

R('evening','#C9826A',()=>{const p=Q();
  return sky('#C9826A','#E8A33D')+sun(64,72,16,'ar-set')+birds(120,30)+birds(150,44,'ar-float')+
    town(100,[p.brickDeep,p.brick,p.woodDeep],p.brickDeep,p.marigoldLight,'ar-glow')+bulbs(20)+street(114,p.brickDeep,p.woodDeep);});

R('night','#2E3247',()=>{const p=Q();
  return sky('#2E3247','#4A4660')+moon(150,32,14)+star(28,22,3.5)+star(70,40,2.6,.7)+star(108,16,3,1.2)+star(186,62,2.6,.4)+star(46,62,2.2,1)+
    town(100,[p.denimDeep,'#4A4660',p.greenDeep],p.denim,p.marigold,'ar-glow')+street(114,'#2E3247','#4A4660');});

/* ===== days: one set of three tear-off pages; the highlighted one is the answer ===== */
const DAY=(hi,arrow)=>{const p=Q(),sunI=g(ci(0,0,4,p.marigoldLight,1.2),''),moonI=pa('M0,-4 A4,4 0 1 0 3.6,1.8 A3.1,3.1 0 0 1 0,-4 Z',p.paperLight,1.2);
  const cfg=[{n:'14',head:p.denim,icon:moonI},{n:'15',head:p.marigold,icon:sunI},{n:'16',head:p.green,icon:sunI}];
  let s=sky(p.paper,p.paperDeep)+table(112,p.wood);
  cfg.forEach((c,i)=>{const on=i===hi,x=[36,100,164][i];
    s+=page(x,on?66:72,c.n,on?c.head:p.whiteDeep,{w:on?50:36,h:on?58:42,size:on?26:16,dim:!on,icon:on?c.icon:'',cls:on?'ar-pulse':'',sty:on?'animation-duration:3s':''});});
  if(arrow==='down')s+=g(pa('M-7,-9 H7 L0,2 Z',p.rose),'ar-nu','translate(100,22)');
  if(arrow==='r')s+=g(pa('M0,-4 H14 V-9 L24,0 L14,9 V4 H0 Z',p.green,2),'ar-nr','translate(122,104)');
  if(arrow==='l')s+=g(pa('M0,-4 H-14 V-9 L-24,0 L-14,9 V4 H0 Z',p.denim,2),'ar-nl','translate(78,104)');
  return s;};
R('today','#F6EFE3',()=>DAY(1,'down'));
R('tomorrow','#F6EFE3',()=>DAY(2,'r'));
R('yesterday','#F6EFE3',()=>DAY(0,'l'));

// at: the hour the clock shows, hands still (for "It's five o'clock"); without it the minute hand runs
const CLOCK=at=>{const p=Q(),r=36,ha=(at||2.1)*Math.PI/6;let ticks='';
  for(let i=0;i<12;i++){const a=i*Math.PI/6,l=i%3?4:7;ticks+=`<path d="M${(Math.cos(a)*(r-4)).toFixed(1)},${(Math.sin(a)*(r-4)).toFixed(1)} L${(Math.cos(a)*(r-4-l)).toFixed(1)},${(Math.sin(a)*(r-4-l)).toFixed(1)}" ${sk(i%3?1.2:2,i%3?SOFT():INK())}/>`;}
  return brickWall()+`<ellipse cx="104" cy="76" rx="${r+6}" ry="${r+6}" fill="${INK()}" opacity=".12"/>`+
    g(ci(0,0,r+6,p.wood)+ci(0,0,r,p.paperLight)+ticks+pa(`M0,0 L${(Math.sin(ha)*r*.48).toFixed(1)},${(-Math.cos(ha)*r*.48).toFixed(1)}`,'none',0,sk(3.2))+
      g(`<path d="M0,0 L0,${-(r*.72).toFixed(1)}" ${sk(2.2,p.rose)}/>`,at?'':'ar-spin-o','',at?'':'animation-duration:8s')+ci(0,0,3,p.marigold,1.5),'','translate(100,70)')+
    th('M100,22 L100,30',INK(),2)+ci(100,21,2,p.steel,1.2);};
R('clock','#EBC9B8',()=>CLOCK());
R('clock_five','#EBC9B8',()=>CLOCK(5));
// every other hour, for the "What time is it?" questions in the Numbers game
for(let h=1;h<=12;h++)if(h!==5)R('clock_'+h,'#EBC9B8',()=>CLOCK(h));

R('week','#CFE3DA',()=>{const p=Q();let s=sky(p.greenLight,p.paper);
  const xs=Array.from({length:7},(_,i)=>22+i*26);
  xs.forEach((x,i)=>{s+=page(x,52,String(i+1),i===6?p.rose:p.green,{w:22,h:28,size:12});s+=tick(x,82,6.5,'ar-pop',i*.4);});
  s+=pa('M12,94 V100 H188 V94','none',2)+pa('M100,100 V105','none',2)+g(ci(0,0,13,p.marigold)+tx(0,5.5,'7',16),'','translate(100,118)');
  return s;});

/* ===== greetings and small talk ===== */
R('hello','#CFE3DA',()=>lane()+sp('rahim',58,128,.72,{mood:'talk',arms:{r:[5,-82]},armCls:{r:'ar-salam'}})+
  sp('nusrat',142,128,.72,{mood:'happy',arms:{l:[-17,-33],r:[24,-86]},armCls:{r:'ar-wave'}})+bubble(92,28,58,24,tx(0,5,'salam',13),'l'));

R('hello_reply','#CFE3DA',()=>lane()+sp('rahim',58,128,.72,{mood:'happy',arms:{l:[-17,-33],r:[17,-33]}})+
  sp('nusrat',142,128,.72,{mood:'talk',arms:{l:[-17,-33],r:[-2,-54]}})+bubble(118,26,86,24,tx(0,5,'walaikum',13),'r')+heart(100,64,.5,.8));

R('thank_god','#E1EEEE',()=>{const p=Q();
  return sky(p.skyLight,p.paper)+rays(100,26,11)+sun(100,26,11)+town(104,[p.cream,p.paperDeep])+street(112)+
    sp('khala',100,128,.8,{mood:'happy',arms:{l:[-9,-54],r:[9,-54]}})+sparkle(56,54,6)+sparkle(146,50,6,.6)+sparkle(150,90,4.5,1.2)+sparkle(48,92,4.5,1.8);});

R('goodbye','#E1EEEE',()=>{const p=Q();
  return lane()+g(`<rect x="-4" y="-4" width="40" height="60" fill="${p.brick}"/>`+th('M-4,6 H36 M-4,18 H36 M-4,30 H36 M-4,42 H36 M10,-4 V6 M24,6 V18 M6,30 V42 M30,42 V54',p.brickDeep,1.2,'opacity=".6"')+rc(5,8,24,42,p.green,2)+th('M17,10 V48',p.greenDeep,1.2)+ci(24,30,1.6,p.marigold,0)+pa('M-4,-4 H36 V54','none',1.5),'','translate(0,62)')+
    sp('khala',58,128,.7,{arms:{r:[24,-86]},armCls:{r:'ar-wave'}})+
    sp('shafiq',124,128,.7,{arms:{l:[-24,-86]},armCls:{l:'ar-wave'},wrap:'ar-walkoff',cls:'ar-bob'});});

R('how_are_you','#F3D3DA',()=>lane()+sp('didi',58,128,.72,{mood:'talk'})+sp('babul',142,128,.72,{arms:{l:[-5,-45],r:[5,-45]},headCls:'ar-nod'})+
  bubble(82,28,36,28,tx(0,8,'?',22,Q().rose),'l')+bubble(150,28,38,28,smiley(1),'r','ar-pop',1.2));

R('fine','#F8E2B6',()=>{const p=Q();
  return lane({top:p.marigoldLight,bot:p.paper})+sp('rina',96,128,.78,{mood:'happy',arms:{l:[-17,-33],r:[24,-70]}})+
    bubble(156,32,38,28,smiley(1,p.greenDeep),'l')+sparkle(54,50,6)+sparkle(140,82,4.5,.8);});

R('name','#F8E2B6',()=>{const p=Q();
  const card=rc(-16,-10,32,20,p.paperLight,3)+pa('M-16,-4 V-7 Q-16,-10 -13,-10 H13 Q16,-10 16,-7 V-4 Z',p.green)+th('M-10,3 H10 M-10,7 H3',SOFT(),1.5);
  return lane({top:p.marigoldLight,bot:p.paper})+sp('rina',84,128,.8,{mood:'talk',arms:{r:[2,-50]}})+g(card,'ar-wiggle','translate(88,80) scale(.7)')+
    bubble(150,34,58,30,g(card,'','scale(.9)'),'l');});

R('thanks','#F3D3DA',()=>{const p=Q();
  return lane()+sp('didi',54,128,.7,{arms:{r:[26,-50]}})+glass(76,94,.42)+
    sp('tourist',140,128,.72,{mood:'happy',arms:{l:[-2,-56],r:[3,-58]},cls:'ar-bow'})+heart(118,40,.7)+heart(160,34,.55,1.1)+heart(146,56,.45,.5);});

R('sorry','#D3DCE6',()=>{const p=Q();
  const shard=(x,y,r)=>g(pa('M-7,0 L-2,-8 L3,0 Z',p.skyLight,1.5)+pa('M5,0 L9,-6 L13,0 Z',p.skyLight,1.5),'',`translate(${x},${y}) rotate(${r})`);
  return lane({top:p.denimLight,bot:p.paper})+el(142,126,15,3.5,p.marigoldDeep,1.5)+shard(132,126,0)+shard(150,127,-8)+
    sp('tuhin',92,128,.95,{mouth:'frown',eyes:'droop',arms:{l:[-3,-46],r:[3,-46]},headCls:'ar-bow'})+
    g(pa('M0,0 Q-4,6 0,8 Q4,6 0,0Z',p.sky,1.5),'ar-fall','translate(104,56)');});

R('confused','#E1EEEE',()=>{const p=Q();
  return lane()+sp('tourist',100,128,.8,{mood:'think',arms:{r:[9,-90]}})+qm(60,46,24)+qm(146,38,28,.6)+qm(154,80,18,1.2,p.marigoldDeep);});

R('slow','#D9E3C6',()=>{const p=Q();
  const snail=pa('M-30,0 Q-30,-8 -20,-8 L10,-8 Q16,-8 18,0 Z',p.cream)+pa('M-26,-8 L-30,-20 M-22,-8 L-23,-20','none',1.5)+ci(-30,-21,2,INK(),0)+ci(-23,-21,2,INK(),0)+
    ci(0,-18,14,p.marigold)+th('M0,-18 m-7,0 a7,7 0 1 1 7,7 a4,4 0 1 1 -4,-4',p.marigoldDeep,2)+th('M-6,-27 l2,1 M7,-9 l1,2',SOFT(),1.2);
  return lane({top:p.leafLight,bot:p.paper})+g(g(snail,'','','animation:ar-nudgeR 5s ease-in-out infinite'),'','translate(84,120)')+
    th('M30,114 h12 M24,120 h14',p.creamDeep,1.5)+bubble(140,42,56,28,`<circle cx="-14" cy="0" r="3" fill="${INK()}"/><circle cx="0" cy="0" r="3" fill="${INK()}" opacity=".6"/><circle cx="14" cy="0" r="3" fill="${INK()}" opacity=".3"/>`,'l','ar-float');});

R('again','#F8E2B6',()=>{const p=Q();
  return sky(p.marigoldLight,p.paper)+bubble(100,70,62,38,tx(0,5,'abar',15),'l','')+
    g(pa('M-44,-8 A46,46 0 0 1 30,-35','none',0,`stroke="${p.green}" stroke-width="6" stroke-linecap="round"`)+pa('M22,-44 L38,-33 L20,-26 Z',p.green,1.5)+
      pa('M44,8 A46,46 0 0 1 -30,35','none',0,`stroke="${p.rose}" stroke-width="6" stroke-linecap="round"`)+pa('M-22,44 L-38,33 L-20,26 Z',p.rose,1.5),'ar-spin-o','translate(100,70)','animation-duration:9s');});

R('learn','#F8E2B6',()=>{const p=Q();
  const w=2/1.5,bk=(d,f)=>pa(d,f,w);
  const book=bk('M0,-14 Q-14,-20 -30,-14 L-30,12 Q-14,6 0,12 Z',p.paperLight)+bk('M0,-14 Q14,-20 30,-14 L30,12 Q14,6 0,12 Z',p.white)+
    bk('M-30,12 Q-14,6 0,12 Q14,6 30,12 L30,16 Q14,10 0,16 Q-14,10 -30,16 Z',p.green)+th('M-24,-8 Q-14,-12 -6,-8 M-24,-2 Q-14,-6 -6,-2 M-24,4 Q-14,0 -6,4 M6,-8 Q14,-12 24,-8 M6,-2 Q14,-6 24,-2 M6,4 Q14,0 24,4',SOFT(),.9)+
    pa('M14,-17 V-4 L17,-7 L20,-4 V-17',p.rose,w);
  return sky(p.marigoldLight,p.paper)+table(112,p.wood)+g(book,'','translate(100,100) scale(1.5)')+
    ['অ','আ','ক'].map((c,i)=>g(tx(0,0,c,24,[p.rose,p.green,p.denim][i]),'ar-zz',`translate(${70+i*30},62)`,dl(i*.9))).join('');});

R('dont_know','#D3DCE6',()=>{const p=Q();
  return lane({top:p.denimLight,bot:p.paper})+sp('tuhin',96,128,1,{mouth:'frown',arms:{l:[-26,-60],r:[26,-60]}})+
    bubble(150,34,36,30,tx(0,8,'?',22,p.denim),'l');});

R('yes','#CFE3DA',()=>{const p=Q();
  return sky(p.greenLight,p.paper)+sp('didi',82,150,1.12,{mood:'happy',headCls:'ar-nod',arms:{l:[-17,-33],r:[17,-33]}})+tick(156,48,16);});

R('no','#F3D3DA',()=>{const p=Q();
  return sky(p.roseLight,p.paper)+sp('shafiq',82,150,1.12,{mouth:'frown',headCls:'ar-shake',arms:{r:[24,-66]},armCls:{r:'ar-wave'}})+cross(156,48,16);});

R('ok','#F8E2B6',()=>{const p=Q(),sk1=p.skin[1];
  const hand=pa('M-10,10 V-8 Q-10,-14 -4,-16 L0,-30 Q6,-32 7,-24 L5,-12 H18 Q24,-11 22,-4 L20,12 Q18,18 12,18 H-10 Z',sk1[0],2/1.4)+
    `<path d="M10,-11 Q20,-10 21,-4 L20,4 Q14,6 9,4 Z" fill="${sk1[1]}" opacity=".7"/>`+th('M6,-2 H20 M6,5 H19 M6,11 H17',sk1[1],1.2/1.4)+rc(-24,-10,14,30,p.green,3,2/1.4)+th('M-17,-8 V18',p.greenDeep,1.2/1.4);
  return sky(p.marigoldLight,p.paper)+g(hand,'ar-pulse','translate(80,78) scale(1.4)','animation-duration:2.6s')+tick(150,50,13);});

/* ===== food and drink at the stall ===== */
R('tea','#F8E2B6',()=>{const p=Q();
  const biscuit=(x,y)=>g(ci(0,0,8,p.marigoldLight)+ci(-3,-2,1.1,p.marigoldDeep,0)+ci(3,2,1.1,p.marigoldDeep,0)+ci(2,-3,1.1,p.marigoldDeep,0),'',`translate(${x},${y})`);
  return brickWall(0,104)+g(th('M0,0 Q4,22 2,44',p.marigoldDeep,3),'ar-glow','translate(84,40)')+table(104)+kettle(60,30,1.1,28)+glass(108,100,1.4)+steam(108,62,3)+biscuit(158,110)+biscuit(176,116);});

R('water','#E1EEEE',()=>{const p=Q(),id=uid('w');
  const gl=`<clipPath id="${id}"><path d="M-14,-30 L-11,20 L11,20 L14,-30 Z"/></clipPath><path d="M-14,-30 L-11,20 L11,20 L14,-30 Z" fill="${p.paperLight}"/>`+
    `<g clip-path="url(#${id})">${g(`<rect x="-15" y="-16" width="30" height="37" fill="${p.sky}"/><rect x="5" y="-16" width="10" height="37" fill="${p.skyDeep}" opacity=".5"/>`,'ar-fillup')}</g>`+
    th('M-9,-24 L-7,14',p.white,1.4/1.3)+pa('M-14,-30 L-11,20 L11,20 L14,-30',`none`,2/1.3);
  const jug=pa('M-12,-16 Q-16,8 0,10 Q16,8 12,-16 Z',p.steel)+`<path d="M4,-16 Q14,-6 10,6 Q6,9 3,9.6 Z" fill="${p.steelDeep}" opacity=".6"/>`+pa('M-12,-16 L-20,-22','none',3.4)+pa('M12,-10 Q22,-8 16,4','none',2.6);
  return sky(p.skyLight,p.paper)+table(116,p.wood)+g(th('M0,0 V40',p.skyDeep,3),'ar-glow','translate(106,38)')+g(jug,'','translate(70,36) rotate(35)')+g(gl,'','translate(108,92) scale(1.3)');});

R('rice','#EBC9B8',()=>{const p=Q();
  const rice=pa('M-14,-1 Q-13,-15 0,-16 Q13,-15 14,-1 Q0,1 -14,-1 Z',p.white,2/1.7)+th('M-8,-8 l1.6,-.6 M-3,-11 l1.6,.5 M2,-6 l1.5,-.7 M6,-11 l1.4,.6 M-9,-3.5 l1.5,.4 M8,-4 l1.4,.6',p.creamDeep,1.2/1.7)+
    pa('M9,-3 Q16,-9 20,-4 Q15,0 9,-3 Z',p.leaf,1.2/1.7)+pa('M-20,-2 Q-17,-9 -11,-6 L-14,-1 Z',p.leafLight,1.2/1.7);
  const bowl=el(0,0,15,5.5,p.white,2/1.2)+el(0,-1,11,3.4,p.marigold,1.2/1.2)+th('M-5,-1 h2 M2,-2 h2',p.marigoldDeep,1);
  const chilli=pa('M0,0 Q14,3 24,-8 Q18,6 0,5 Z',p.rose,2)+th('M0,2.5 l-5,-4',p.leaf,2.4);
  return brickWall(0,98)+table(98)+plate(84,108,1.7,rice)+steam(84,66,3)+g(bowl,'','translate(156,110) scale(1.2)')+g(chilli,'','translate(142,88) rotate(-10)');});
})();

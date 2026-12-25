/* art-world.js — WORLD: the Dhaka lane (STYLE-GUIDE.md v2 "Dhaka golden hour").
   Runs after art.js and extends window.Art:
   - Art.stall(opts)          the tea stall in a Dhaka lane (viewBox 0 0 400 250)
   - Art.lessonCard(day)      400x160 lesson banner
   - Art.lessonThumb(day)     96x96 lesson thumbnail
   - Art.kit.lane(time,opts)  reusable 200x140 lane backdrop (sky, far buildings, wires, ground)
   - Art.kit.flowerStall(x,y,s) small flower-stall prop (origin = bottom centre)
   Characters come from Art.kit.person, read at call time (CHARACTERS owns them). */
(()=>{
if(typeof window==='undefined'||!window.Art)return;
const A=window.Art;
const KIT=()=>(window.Art&&window.Art.kit)||{};

/* ---------- palette (STYLE-GUIDE §1; falls back to the guide values) ---------- */
const P0={ink:'#2B2421',inkSoft:'#5E524A',paper:'#F6EFE3',paperDeep:'#E3D6C1',paperLight:'#FFFBF5',green:'#2F6F5E',greenDeep:'#22564A',greenLight:'#CFE3DA',marigold:'#E8A33D',marigoldDeep:'#C17F1F',marigoldLight:'#F8E2B6',rose:'#C9506A',roseDeep:'#A23A52',roseLight:'#F3D3DA',brick:'#B5603F',brickDeep:'#8E4630',brickLight:'#EBC9B8',leaf:'#6F8F4E',leafDeep:'#50703A',leafLight:'#D9E3C6',sky:'#A9C9CC',skyDeep:'#6E9EA3',skyLight:'#E1EEEE',denim:'#4E6A86',denimDeep:'#3A5068',denimLight:'#D3DCE6',cream:'#EFE4CF',creamDeep:'#D6C6A8',white:'#F8F4EC',whiteDeep:'#DCD3C4',steel:'#9AA3A3',steelDeep:'#737C7D',wood:'#8A5A3A',woodDeep:'#6B432A'};
const Q=Object.assign({},P0);
try{const kp=KIT().PAL;if(kp)for(const k in P0)if(typeof kp[k]==='string'&&/^#[0-9a-f]{6}$/i.test(kp[k]))Q[k]=kp[k];}catch(e){}
const INK=Q.ink;
const SKYT={dawn:['#F2C3A0','#F8E2C8'],morning:['#BFD8D6','#EEF0E4'],noon:['#A9C9CC','#E1EEEE'],afternoon:['#E9C58F','#F5E3C2'],evening:['#C9826A','#E8A33D'],night:['#2E3247','#4A4660']};
const FONT="'Baloo Da 2','Hind Siliguri','Noto Sans Bengali',sans-serif";

/* ---------- small helpers ---------- */
let N=0;const uid=p=>'aw'+p+(++N);
const f1=v=>Math.round(v*10)/10;
const mix=(a,b,t)=>{const pa=/^#([0-9a-f]{6})$/i.exec(a||''),pb=/^#([0-9a-f]{6})$/i.exec(b||'');if(!pa||!pb)return a;const x=parseInt(pa[1],16),y=parseInt(pb[1],16);
  const ch=s=>Math.round(((x>>s)&255)*(1-t)+((y>>s)&255)*t);return '#'+[16,8,0].map(s=>ch(s).toString(16).padStart(2,'0')).join('');};
const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,'');
let SW=2.8; // current outline width in local units (set by each top-level drawer)
const sk=(w)=>`stroke="${INK}" stroke-width="${f1(w==null?SW:w)}" stroke-linejoin="round" stroke-linecap="round"`;
const r=(x,y,w,h,f,rx=0,sw,ex='')=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${f}" ${sk(sw)} ${ex}/>`;
const rn=(x,y,w,h,f,rx=0,ex='')=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${f}" ${ex}/>`;
const p=(d,f='none',sw,ex='')=>`<path d="${d}" fill="${f}" ${sk(sw)} ${ex}/>`;
const pn=(d,f,ex='')=>`<path d="${d}" fill="${f}" ${ex}/>`;
const ps=(d,col,w,ex='')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
const c=(x,y,R,f,sw,ex='')=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="${f}" ${sk(sw)} ${ex}/>`;
const cn=(x,y,R,f,ex='')=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R)}" fill="${f}" ${ex}/>`;
const e=(x,y,rx,ry,f,sw,ex='')=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${sk(sw)} ${ex}/>`;
const en=(x,y,rx,ry,f,ex='')=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${ex}/>`;
const g=(inner,tr='',cls='',sty='')=>{if(cls&&tr)return `<g transform="${tr}"><g class="${cls}"${sty?` style="${sty}"`:''}>${inner}</g></g>`;return `<g${cls?` class="${cls}"`:''}${tr?` transform="${tr}"`:''}${sty?` style="${sty}"`:''}>${inner}</g>`;};
const tx=(x,y,s,size,fill,ex='')=>`<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${fill}" ${ex}>${s}</text>`;
const shadow=(x,y,rx,ry)=>en(x,y,rx,ry,INK,'opacity=".12"');
const dl=s=>`animation-delay:${s}s`;
const sag=(x1,x2,y1,y2,s,t)=>[x1+(x2-x1)*t,y1+(y2-y1)*t+s*4*t*(1-t)];
const curve=(x1,y1,x2,y2,s)=>`M${f1(x1)},${f1(y1)} Q${f1((x1+x2)/2)},${f1((y1+y2)/2+s*2)} ${f1(x2)},${f1(y2)}`;
const timeOf=t=>SKYT[t]?t:'morning';
const isNight=t=>t==='night';

/* time-of-day tones for background layers */
function tones(t){
  t=timeOf(t);const sk2=SKYT[t];const night=isNight(t);
  const toward=night?'#3C3B55':sk2[1];
  return {t,night,sky:sk2,
    far:(col)=>mix(col,toward,night?.62:.55),      // far layer: desaturated toward the sky
    mid:(col)=>night?mix(col,'#3C3B55',.42):(t==='evening'?mix(col,Q.marigold,.08):t==='dawn'?mix(col,Q.roseLight,.08):col),
    win:night?Q.marigoldLight:null,
    ground:night?mix(Q.creamDeep,'#4A4660',.5):(t==='evening'||t==='afternoon'?mix(Q.cream,Q.marigoldLight,.45):t==='dawn'?mix(Q.cream,Q.roseLight,.25):Q.cream)};
}

/* ---------- sky ---------- */
function skyRect(W,H,t,id){
  const s=SKYT[timeOf(t)];
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}
// sun / moon by time; (cx,cy) is the position, R the radius
function skyBody(t,cx,cy,R){
  t=timeOf(t);
  if(t==='night'){
    return cn(cx,cy,R,Q.paperLight,'opacity=".95"')+cn(cx+R*.38,cy-R*.22,R*.86,SKYT.night[0])+
      [[-3.2,-.6,.9],[2.6,-1.4,.7],[-1.6,1.3,.6],[3.6,.9,.6],[-4.6,.6,.5]].map(([a,b,s],i)=>g(cn(cx+a*R*1.3,cy+b*R*1.6,R*.09*s*2,Q.paperLight),'','ar-twinkle',dl(i*.9)+';animation-duration:4.5s')).join('');
  }
  const col={dawn:Q.marigoldLight,morning:Q.paperLight,noon:Q.paperLight,afternoon:Q.marigoldLight,evening:Q.marigoldLight}[t];
  const halo={dawn:Q.marigoldLight,morning:Q.paperLight,noon:Q.paperLight,afternoon:Q.marigoldLight,evening:Q.marigold}[t];
  return cn(cx,cy,R*1.9,halo,'opacity=".28"')+cn(cx,cy,R*1.4,halo,'opacity=".35"')+cn(cx,cy,R,col);
}
function cloudShape(x,y,s,col){return pn(`M${x-22*s},${y} Q${x-24*s},${y-9*s} ${x-12*s},${y-9*s} Q${x-6*s},${y-18*s} ${x+6*s},${y-12*s} Q${x+18*s},${y-15*s} ${x+20*s},${y-4*s} Q${x+26*s},${y} ${x+20*s},${y} Z`,col,'opacity=".75"');}

/* ---------- far layer: pale old-Dhaka skyline (buildings, tanks, a dome, trees) ---------- */
// x0..x1 span, gy ground, k scale, T tones
function farLayer(x0,x1,gy,k,T,seed=0){
  const cols=[Q.brickLight,Q.cream,Q.skyLight,Q.paperDeep,Q.roseLight,Q.leafLight,Q.creamDeep];
  const lw=f1(1.1*k);const line=T.far(Q.inkSoft);
  let s='',x=x0-6*k,i=(seed|0);
  // a few trees first (behind)
  for(let tx0=x0+20*k;tx0<x1;tx0+=95*k){s+=pn(`M${f1(tx0-20*k)},${gy} q-2,${-20*k} ${14*k},${-26*k} q${8*k},${-16*k} ${24*k},${-6*k} q${14*k},${2*k} ${10*k},${32*k} Z`,T.far(Q.leaf));}
  while(x<x1){
    const w=(26+((i*37)%22))*k, h=(40+((i*53)%46))*k, col=T.far(cols[i%cols.length]);
    const top=gy-h;
    s+=rn(x,top,w,h,col,0)+pn(`M${f1(x)},${f1(top)} h${f1(w)}`,'none',`stroke="${line}" stroke-width="${lw}"`);
    s+=rn(x+w-5*k,top,5*k,h,T.far(Q.creamDeep),0,'opacity=".55"');
    // windows in rows
    for(let yy=top+7*k;yy<gy-10*k;yy+=13*k){for(let xx=x+4*k;xx<x+w-9*k;xx+=10*k){const lit=T.win&&((xx+yy+i)%3<1.2);s+=rn(xx,yy,5*k,6*k,lit?T.win:T.far(Q.inkSoft),0,lit?'':'opacity=".28"');}}
    // a balcony ledge on some
    if(i%2===0) s+=rn(x-1*k,top+h*.45,w+2*k,2.2*k,T.far(Q.inkSoft),0,'opacity=".35"');
    // water tank on the roof
    if(i%3===1) s+=rn(x+6*k,top-6*k,9*k,6*k,T.far(Q.steel),1)+pn(`M${f1(x+4*k)},${f1(top)} h${f1(13*k)}`,'none',`stroke="${line}" stroke-width="${lw}"`);
    // a small mosque dome + minaret once
    if(i%7===3){s+=pn(`M${f1(x+w*.2)},${f1(top)} q${f1(w*.3)},${f1(-w*.55)} ${f1(w*.6)},0 Z`,T.far(Q.paperLight))+rn(x+w*.5-.6*k,top-w*.42-5*k,1.2*k,5*k,T.far(Q.inkSoft),0,'opacity=".5"')+rn(x+w+1*k,top-18*k,4*k,18*k+h,T.far(Q.paperLight))+pn(`M${f1(x+w+1*k)},${f1(top-18*k)} l${f1(2*k)},${f1(-6*k)} l${f1(2*k)},${f1(6*k)} Z`,T.far(Q.paperLight));}
    x+=w+(i%4===2?6*k:0);i++;
  }
  return s;
}

/* ---------- tangled overhead wires ---------- */
function wires(list,col,w,op=.85){return `<g fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${op}">`+list.map(d=>`<path d="${d}"/>`).join('')+`</g>`;}

/* ---------- rain-tree canopy edge (hangs in from the top) ---------- */
function canopy(x0,x1,y,k,T){
  const lf=T.mid(Q.leaf),lfd=T.mid(Q.leafDeep),lfl=T.mid(Q.leafLight);
  let s='';
  // branch silhouettes reaching down
  // back foliage mass
  let d=`M${x0},${y-40*k} V${y}`;
  const n=Math.max(4,Math.round((x1-x0)/(34*k)));
  for(let i=0;i<n;i++){const xa=x0+(x1-x0)*i/n,xb=x0+(x1-x0)*(i+1)/n,dip=(i%2?14:22)*k;d+=` Q${f1((xa+xb)/2)},${f1(y+dip)} ${f1(xb)},${f1(y+(i%3?2:-4)*k)}`;}
  d+=` V${y-40*k} Z`;
  s+=pn(d,lfd);
  // front lobes
  for(let i=0;i<n;i++){const cx=x0+(x1-x0)*(i+.5)/n,cy=y-(i%2?6:12)*k;s+=en(cx,cy,22*k,12*k,lf)+en(cx-8*k,cy-3*k,10*k,6*k,mix(lf,lfl,.25))+en(cx+10*k,cy+4*k,9*k,5*k,lfd,'opacity=".55"');}
  // leaf ticks and a few light clusters
  for(let i=0;i<n*2;i++){const cx=x0+(x1-x0)*(i+.3)/(n*2),cy=y-10*k+((i*7)%9)*k;s+=ps(`M${f1(cx)},${f1(cy)} l${f1(3*k)},${f1(2*k)}`,lfl,1.2*k,'opacity=".8"');}
  return s;
}

/* ---------- marigold garland swag / strand ---------- */
function garlandSwag(x1,y1,x2,y2,sg,n,k=1){
  let s=ps(curve(x1,y1,x2,y2,sg),Q.leafDeep,1.2*k);
  for(let i=0;i<=n;i++){const [px,py]=sag(x1,x2,y1,y2,sg,i/n);s+=c(px,py,3.3*k,i%4===2?Q.rose:(i%2?Q.marigoldDeep:Q.marigold),1*k);}
  return s;
}
function garlandStrand(x,y,len,k=1,cls=''){
  let s=ps(`M${x},${y} V${y+len}`,Q.leafDeep,1.1*k);
  const n=Math.floor(len/(6*k));
  for(let i=0;i<n;i++)s+=c(x,y+3*k+i*6*k,3.1*k,i%2?Q.marigoldDeep:Q.marigold,.9*k);
  s+=c(x,y+len+2*k,2.2*k,Q.rose,.9*k);
  return cls?g(s,'',cls,`transform-origin:${x}px ${y}px;transform-box:view-box;animation-duration:5s`):s;
}

/* ---------- string of small bulbs = lamps ---------- */
function bulbString(x1,x2,y,sg,total,lit,k=1){
  const tot=Math.max(0,total|0),n=Math.min(tot,12);
  if(!n)return '';
  const nl=tot?Math.round(Math.min(Math.max(lit|0,0),tot)/tot*n):0;
  let s=ps(curve(x1,y,x2,y,sg),INK,1.3*k);
  for(let i=0;i<n;i++){
    const t=n===1?.5:(i+.5)/n;const [bx,by]=sag(x1,x2,y,y,sg,t);const on=i<nl;
    s+=ps(`M${f1(bx)},${f1(by)} v${f1(3*k)}`,INK,1.2*k);
    if(on) s+=g(cn(bx,by+8*k,10*k,Q.marigold,'opacity=".28"')+cn(bx,by+8*k,6*k,Q.marigoldLight,'opacity=".55"'),'','ar-glow',dl((i*.53)%3)+';animation-duration:4s');
    s+=r(bx-2*k,by+2.5*k,4*k,2.5*k,Q.steelDeep,1,1*k)+e(bx,by+8*k,3.4*k,4.2*k,on?Q.marigoldLight:Q.paperDeep,1.2*k,on?`stroke="${Q.marigoldDeep}"`:'')+(on?cn(bx-1*k,by+7*k,1.1*k,Q.paperLight):'');
  }
  return s;
}

/* ---------- parked rickshaw (side view, facing left, green with red seat) ---------- */
// origin: ground under the rear wheel's centre-left; about 112 wide, 104 tall at k=1
function rickshawSide(k=1,T){
  const m=T?T.mid:(c0=>c0);
  const W=k*2.2;
  const wheel=(cx,cy,R)=>{let sp='';for(let i=0;i<8;i++){const a=i*Math.PI/8;sp+=`M${f1(cx+Math.cos(a)*R*.85)},${f1(cy+Math.sin(a)*R*.85)} L${f1(cx-Math.cos(a)*R*.85)},${f1(cy-Math.sin(a)*R*.85)}`;}
    return c(cx,cy,R,'none',W)+c(cx,cy,R-2.6*k,'none',1.1*k,`stroke="${m(Q.steelDeep)}"`)+ps(sp,m(Q.steelDeep),.9*k)+c(cx,cy,2.6*k,m(Q.steel),1.2*k);};
  let s='';
  s+=shadow(0,0,62*k,4*k);
  // far rear wheel peeking
  s+=c(26*k,-21*k,21*k,'none',1.4*k,`stroke="${m(Q.inkSoft)}" opacity=".6"`);
  // frame: front fork + bar to the seat
  s+=ps(`M${-46*k},${-18*k} L${-38*k},${-62*k} M${-38*k},${-55*k} L${-8*k},${-40*k} L${18*k},${-40*k} M${-8*k},${-40*k} L${-20*k},${-60*k}`,INK,4.2*k)+ps(`M${-46*k},${-18*k} L${-38*k},${-62*k} M${-38*k},${-55*k} L${-8*k},${-40*k} L${18*k},${-40*k} M${-8*k},${-40*k} L${-20*k},${-60*k}`,m(Q.greenDeep),2*k);
  // driver's saddle and handlebar
  s+=p(`M${-28*k},${-62*k} q8,${-4*k} ${14*k},0 q-6,${4*k} -14,0 Z`,m(Q.inkSoft),1.6*k)+ps(`M${-44*k},${-64*k} l${8*k},${-4*k} l${6*k},${2*k}`,INK,2.4*k);
  // passenger box with footboard
  s+=p(`M${-2*k},${-40*k} L${2*k},${-30*k} L${40*k},${-30*k} L${44*k},${-56*k} L${6*k},${-56*k} Z`,m(Q.green),W)+pn(`M${30*k},${-30*k} L${40*k},${-30*k} L${44*k},${-56*k} L${34*k},${-56*k} Z`,m(Q.greenDeep));
  s+=ps(`M${4*k},${-36*k} H${38*k}`,m(Q.marigold),1.6*k)+ps(`M${12*k},${-44*k} l2,2 M${22*k},${-44*k} l2,2`,m(Q.greenLight),1.1*k);
  // red seat cushion and backrest
  s+=p(`M${4*k},${-56*k} Q${4*k},${-63*k} ${12*k},${-63*k} L${42*k},${-63*k} Q${46*k},${-63*k} ${44*k},${-56*k} Z`,m(Q.rose),W)+pn(`M${30*k},${-63*k} L${42*k},${-63*k} Q${46*k},${-63*k} ${44*k},${-56*k} L${32*k},${-56*k} Z`,m(Q.roseDeep));
  s+=p(`M${36*k},${-62*k} L${42*k},${-88*k} Q${46*k},${-92*k} ${50*k},${-86*k} L${46*k},${-58*k} Z`,m(Q.rose),W);
  // folded hood (accordion canopy, folded back behind the seat)
  s+=p(`M${40*k},${-58*k} C${38*k},${-80*k} ${48*k},${-90*k} ${58*k},${-88*k} C${66*k},${-78*k} ${64*k},${-64*k} ${58*k},${-56*k} Z`,m(Q.greenDeep),W)+
    ps(`M${45*k},${-59*k} Q${46*k},${-78*k} ${56*k},${-86*k} M${51*k},${-58*k} Q${54*k},${-74*k} ${61*k},${-80*k}`,m(Q.green),1.3*k)+
    ps(`M${40*k},${-64*k} C${39*k},${-80*k} ${48*k},${-88*k} ${57*k},${-87*k}`,m(Q.marigold),1.5*k);
  // wheels
  s+=wheel(-46*k,-18*k,18*k)+wheel(24*k,-22*k,22*k);
  // little reflector
  s+=c(48*k,-40*k,2.4*k,m(Q.rose),1*k);
  return s;
}

/* ---------- plastic stool ---------- */
function stool(x,y,col,colD,k=1){
  return g(shadow(0,0,13*k,2.4*k)+p(`M${-11*k},${-22*k} L${-13*k},0 L${-8*k},0 L${-5*k},${-14*k} L${5*k},${-14*k} L${8*k},0 L${13*k},0 L${11*k},${-22*k} Z`,col,2.2*k)+
    pn(`M${5*k},${-14*k} L${8*k},0 L${13*k},0 L${11*k},${-22*k} Z`,colD)+p(`M${-11*k},${-22*k} L${-13*k},0 L${-8*k},0 L${-5*k},${-14*k} L${5*k},${-14*k} L${8*k},0 L${13*k},0 L${11*k},${-22*k} Z`,'none',2.2*k)+
    r(-14*k,-26*k,28*k,5*k,col,2*k,2.2*k)+pn(`M${6*k},${-25*k} h${7*k} v3 h-${7*k} Z`,colD),`translate(${x},${y})`);
}

/* ---------- wooden bench ---------- */
function benchW(x,y,w,k=1){
  return g(shadow(w/2,0,w/2+4,3*k)+r(6*k,-17*k,6*k,17*k,Q.woodDeep,1,2*k)+r(w-12*k,-17*k,6*k,17*k,Q.woodDeep,1,2*k)+ps(`M${9*k},${-8*k} H${w-9*k}`,Q.woodDeep,2.4*k)+
    r(0,-22*k,w,7*k,Q.wood,2,2.4*k)+ps(`M${8*k},${-18.5*k} H${w*.4} M${w*.55},${-18.5*k} H${w-10*k}`,Q.woodDeep,1.1*k),`translate(${x},${y})`);
}

/* ---------- glass jar with biscuits ---------- */
function jar(x,y,k,lid,fill){
  return g(r(-10*k,-24*k,20*k,24*k,Q.skyLight,5*k,2*k,'fill-opacity=".75"')+
    cn(-4*k,-6*k,4*k,fill)+cn(4*k,-8*k,4*k,mix(fill,Q.woodDeep,.2))+cn(-1*k,-14*k,4*k,fill)+cn(5*k,-17*k,3.4*k,mix(fill,Q.woodDeep,.2))+
    ps(`M${-6*k},${-20*k} V${-6*k}`,Q.paperLight,1.4*k,'opacity=".9"')+r(-10*k,-24*k,20*k,24*k,'none',5*k,2*k)+r(-8*k,-29*k,16*k,5.5*k,lid,1.5,2*k),`translate(${x},${y})`);
}
/* small glass of tea */
function teaGlass(x,y,k){return g(p(`M${-5*k},${-12*k} L${-4*k},0 H${4*k} L${5*k},${-12*k} Z`,Q.skyLight,1.6*k,'fill-opacity=".85"')+pn(`M${-4.6*k},${-8*k} L${-4*k},0 H${4*k} L${4.6*k},${-8*k} Z`,Q.marigoldDeep)+p(`M${-5*k},${-12*k} L${-4*k},0 H${4*k} L${5*k},${-12*k} Z`,'none',1.6*k),`translate(${x},${y})`);}

/* ---------- kettle on a clay chula ---------- */
function chulaKettle(x,y,k,steamOn){
  let s='';
  // clay chula (stove)
  s+=p(`M${-20*k},0 L${-17*k},${-24*k} Q0,${-28*k} ${17*k},${-24*k} L${20*k},0 Z`,Q.brick,2.4*k)+pn(`M${8*k},0 L${10*k},${-25.5*k} Q${15*k},${-25*k} ${17*k},${-24*k} L${20*k},0 Z`,Q.brickDeep);
  s+=p(`M${-9*k},0 Q${-9*k},${-12*k} 0,${-12*k} Q${9*k},${-12*k} ${9*k},0 Z`,INK,1.6*k)+g(p(`M${-6*k},0 Q${-5*k},${-7*k} ${-1*k},${-10*k} Q${0},${-5*k} ${3*k},${-8*k} Q${6*k},${-4*k} ${6*k},0 Z`,Q.marigold,1.2*k)+pn(`M${-2*k},0 Q${-1*k},${-4*k} ${1*k},${-6*k} Q${2*k},${-3*k} ${3*k},0 Z`,Q.marigoldLight),'','ar-glow','animation-duration:3s');
  s+=ps(`M${-12*k},${-18*k} l3,1 M${11*k},${-14*k} l2,2`,Q.brickDeep,1.2*k);
  // kettle
  const ky=-26*k;
  s+=p(`M${-14*k},${ky-8*k} Q${-24*k},${ky-12*k} ${-27*k},${ky-22*k} L${-23*k},${ky-24*k} Q${-20*k},${ky-15*k} ${-11*k},${ky-14*k}`,Q.steel,2.2*k);
  s+=p(`M${-15*k},${ky} Q${-18*k},${ky-22*k} 0,${ky-24*k} Q${18*k},${ky-22*k} ${15*k},${ky} Z`,Q.steel,2.4*k)+pn(`M${5*k},${ky-23.5*k} Q${18*k},${ky-22*k} ${15*k},${ky} L${6*k},${ky} Z`,Q.steelDeep);
  s+=p(`M${-8*k},${ky-23*k} Q0,${ky-31*k} ${8*k},${ky-23*k}`,'none',2.4*k)+c(0,ky-27*k,2.4*k,Q.steelDeep,1.6*k)+p(`M${-10*k},${ky-24*k} Q0,${ky-40*k} ${10*k},${ky-24*k}`,'none',2*k);
  s+=ps(`M${-9*k},${ky-12*k} q2,-3 5,-4`,Q.paperLight,1.6*k,'opacity=".8"');
  if(steamOn!==false){
    s+=[0,1,2].map(i=>g(ps(`M${f1(-26*k+i*5*k)},${f1(ky-30*k)} q${f1(-4*k)},${f1(-6*k)} 0,${f1(-11*k)} q${f1(4*k)},${f1(-5*k)} 0,${f1(-11*k)}`,Q.paperLight,2.4*k,'opacity=".9"'),'','ar-steam',dl(i*1.1)+';animation-duration:3.4s')).join('');
  }
  return g(s,`translate(${x},${y})`);
}

/* ---------- small flower-stall prop (Shahbag) — origin bottom centre, ~70 wide x 62 tall ---------- */
function flowerStall(x=0,y=0,s=1,o={}){
  const k=1;const w=2/(s||1)>3?3:2;
  let q='';
  q+=shadow(0,0,38,3);
  // tarp roof on two poles
  q+=r(-32,-60,3.5,60,Q.wood,1,w)+r(28.5,-60,3.5,60,Q.wood,1,w);
  q+=p('M-38,-58 L38,-58 L34,-48 L-34,-48 Z',Q.denim,w)+pn('M10,-58 L38,-58 L34,-48 L10,-48 Z',Q.denimDeep)+p('M-38,-58 L38,-58 L34,-48 L-34,-48 Z','none',w);
  // garland strands from the roof
  q+=[-24,-12,0,12,24].map((gx,i)=>{let t=ps(`M${gx},-48 v${16+(i%2)*6}`,Q.leafDeep,1);for(let j=0;j<3+(i%2);j++)t+=c(gx,-45+j*5.5,2.6,j%2?Q.marigoldDeep:Q.marigold,1);return t;}).join('');
  // bench/table with buckets of flowers
  q+=r(-30,-16,60,6,Q.wood,1.5,w)+r(-26,-10,4,10,Q.woodDeep,0,w*.8)+r(22,-10,4,10,Q.woodDeep,0,w*.8);
  const bucket=(bx,c1,c2)=>p(`M${bx-8},-16 L${bx-6},-2 H${bx+6} L${bx+8},-16 Z`,Q.steel,w*.8)+[[-5,-19],[0,-22],[5,-19],[-2,-17],[3,-17]].map(([fx,fy],j)=>c(bx+fx,fy,3.4,j%2?c2:c1,1)).join('')+ps(`M${bx-6},-15 l-2,-3 M${bx+6},-15 l2,-3`,Q.leaf,1.4);
  q+=g(bucket(-17,Q.rose,Q.roseDeep)+bucket(1,Q.marigold,Q.marigoldDeep)+bucket(19,Q.roseLight,Q.rose),'translate(0,-0)');
  return g(q,`translate(${x},${y}) scale(${s})`);
}

/* ---------- the lane backdrop (any size; kit.lane uses 200x140) ---------- */
function laneLayer(W,H,t,o={}){
  const T=tones(t);const k=o.k||W/200;const gy=o.ground==null?H*.8:o.ground;
  let s='';
  if(o.sky!==false) s+=skyRect(W,H,T.t,uid('ls'));
  if(o.sun!==false) s+=skyBody(T.t,W*(o.sunX==null?.62:o.sunX),T.t==='noon'?H*.16:T.t==='night'?H*.2:T.t==='evening'||T.t==='dawn'?gy-28*k:H*.3,(T.t==='evening'?12:9)*k);
  if(!T.night&&o.clouds!==false) s+=cloudShape(W*.22,H*.18,.8*k,Q.paperLight)+cloudShape(W*.84,H*.12,.6*k,Q.paperLight);
  s+=farLayer(-4,W+4,gy,k*.8,T,o.seed||0);
  // nearer row: left + right facades framing the lane (mid layer, lower contrast)
  if(o.sides!==false){
    const sideB=(x,w,top,col)=>{let b=rn(x,top,w,gy-top,mix(T.mid(col),T.sky[1],.3))+ps(`M${f1(x)},${f1(top)} h${f1(w)}`,T.far(Q.inkSoft),1.2*k);
      for(let yy=top+10*k;yy<gy-16*k;yy+=22*k){b+=rn(x+5*k,yy,9*k,11*k,T.win||T.mid(Q.green),1,'opacity=".85"')+rn(x+w-15*k,yy,9*k,11*k,T.win&&yy%3<1?Q.paperDeep:(T.win||T.mid(Q.green)),1,'opacity=".85"')+rn(x+2*k,yy+12*k,w-4*k,2.4*k,T.mid(Q.woodDeep),0,'opacity=".6"')+ps(`M${f1(x+3*k)},${f1(yy+12*k)} v${f1(-5*k)} H${f1(x+w-3*k)} v${f1(5*k)}`,T.mid(Q.inkSoft),1*k,'opacity=".7"');}
      return b;};
    s+=sideB(-2,30*k,gy-96*k,Q.brick)+sideB(W-28*k,30*k,gy-84*k,Q.brickLight);
  }
  // wires
  if(o.wires!==false){const wc=T.night?Q.creamDeep:Q.inkSoft;
    s+=wires([curve(-2,H*.16,W+2,H*.1,10*k),curve(-2,H*.2,W+2,H*.15,12*k),curve(-2,H*.13,W*.55,H*.28,8*k),curve(W*.4,H*.3,W+2,H*.18,6*k)],wc,1.1*k,T.night?.5:.6);}
  // ground
  if(o.groundOn!==false){s+=rn(0,gy,W,H-gy,T.ground)+ps(`M0,${f1(gy)} H${W}`,T.far(Q.inkSoft),1.2*k)+ps(`M${f1(W*.1)},${f1(gy+(H-gy)*.5)} h${f1(6*k)} M${f1(W*.46)},${f1(gy+(H-gy)*.35)} h${f1(5*k)} M${f1(W*.78)},${f1(gy+(H-gy)*.6)} h${f1(6*k)}`,mix(T.ground,Q.inkSoft,.3),1*k);}
  return s;
}

/* =====================================================================
   Art.stall — tea stall in a Dhaka lane at golden hour (400 x 250)
   ===================================================================== */
const KIDS={tuhin:1,boy:1,girl:1};
function personSafe(id,o){try{const kp=KIT().person;if(typeof kp==='function')return kp(id,o)||'';}catch(e){}return '';}

function stall(o){
  o=o||{};
  const T=tones(o.time);const t=T.t;
  SW=2.8;
  const gid=uid('sk');
  let s=skyRect(400,250,t,gid);
  // sun / moon in the gap down the lane
  const sunPos={dawn:[170,150,15],morning:[150,92,13],noon:[176,62,13],afternoon:[156,108,14],evening:[168,150,20],night:[156,84,12]}[t];
  s+=skyBody(t,sunPos[0],sunPos[1],sunPos[2]);
  if(!T.night) s+=cloudShape(130,70,.9,Q.paperLight)+cloudShape(228,46,.7,Q.paperLight);
  // ---- far layer (pale skyline at the end of the lane)
  s+=farLayer(86,262,198,1,T);
  // far end of the lane: tiny far rickshaw & people as soft shapes
  s+=g(c(0,-5,4.6,'none',1.2,`stroke="${T.far(Q.inkSoft)}"`)+c(13,-5,4.6,'none',1.2,`stroke="${T.far(Q.inkSoft)}"`)+rn(2,-17,11,7,T.far(Q.rose),2)+rn(9,-25,6,9,T.far(Q.green),2),'translate(196,198)')+
    rn(226,178,5,20,T.far(Q.denim),2)+cn(228.5,175,3.2,T.far(Q.brickDeep));

  // ---- mid layer
  // utility pole + tangled wires
  const mP=T.mid(Q.steelDeep);
  s+=r(100,26,7,174,T.mid(Q.steel),1,2)+pn('M104,26 h3 v174 h-3 Z',mP)+r(90,36,28,4,T.mid(Q.steel),1,1.8)+r(108,58,12,12,T.mid(Q.steelDeep),2,1.8);
  const wc=T.night?mix(Q.creamDeep,'#4A4660',.2):Q.inkSoft;
  s+=wires([curve(0,30,103,38,10),curve(0,42,103,40,12),curve(0,52,104,44,16),curve(104,38,400,30,26),curve(104,40,400,44,30),curve(104,44,320,22,20),curve(104,62,400,62,14),
    'M104,44 q10,14 -2,22 q-12,8 2,16','M92,40 q-6,12 4,18','M118,40 c20,10 -10,20 8,28 c10,6 6,14 -2,16',curve(60,46,130,30,8)],wc,1.4,T.night?.55:.75);

  // left building: plaster over brick, balconies, a shop shutter
  const pl=T.mid(Q.brickLight),pld=T.mid(Q.creamDeep),br=T.mid(Q.brick),brd=T.mid(Q.brickDeep);
  s+=r(-4,-4,94,204,pl,0,2.2)+pn('M78,-4 H90 V200 H78 Z',pld);
  // exposed brick patches
  const brickPatch=(x,y,w,h)=>rn(x,y,w,h,br,3)+ps(Array.from({length:Math.floor(h/5)},(_,i)=>`M${x+1},${y+3+i*5} H${x+w-1}`).join(' ')+' '+Array.from({length:Math.floor(h/5)*3},(_,i)=>{const row=i%Math.floor(h/5),col=Math.floor(i/Math.floor(h/5));return `M${x+5+col*9+(row%2)*4},${y+row*5+.5} v4`;}).join(' '),brd,1);
  s+=brickPatch(8,8,30,20)+brickPatch(50,96,26,16)+brickPatch(4,150,22,14);
  // windows with green shutters
  const win=(x,y)=>r(x,y,16,22,T.win||T.mid(Q.inkSoft),1.5,2)+r(x-7,y,7,22,T.mid(Q.green),1,1.8)+r(x+16,y,7,22,T.mid(Q.green),1,1.8)+ps(`M${x-5},${y+6} h3 M${x-5},${y+12} h3 M${x+18},${y+6} h3 M${x+18},${y+12} h3`,T.mid(Q.greenDeep),1)+ps(`M${x-2},${y-3} H${x+18}`,INK,2.2);
  s+=win(46,12)+win(14,62)+win(52,62);
  // balconies (slab + railing + plant + cloth)
  const balc=(x,y,w)=>r(x,y,w,5,T.mid(Q.paperDeep),1,2)+ps(`M${x+2},${y} V${y-16} H${x+w-2} V${y}`+Array.from({length:Math.floor(w/7)},(_,i)=>` M${x+5+i*7},${y} V${y-16}`).join(''),T.mid(Q.greenDeep),1.6);
  s+=balc(4,48,74);
  s+=p('M12,31 q4,-8 8,0 Z',T.mid(Q.leaf),1.4)+r(13,31,6,6,T.mid(Q.brick),1,1.4);
  // gamchha hanging on the railing
  s+=r(40,33,16,16,T.mid(Q.rose),1,1.6)+ps('M40,38 h16 M40,43 h16 M45,33 v16 M51,33 v16',T.mid(Q.leaf),1.2);
  s+=balc(4,110,74)+r(26,94,14,16,T.mid(Q.skyLight),1,1.6)+ps('M26,99 h14',T.mid(Q.denim),1.4);
  // painted signboard (simple shapes, no text)
  s+=r(10,124,62,16,T.mid(Q.marigoldLight),2,2)+r(14,128,10,8,T.mid(Q.rose),1,1.2)+ps('M30,130 H64 M30,134 H56',T.mid(Q.green),2.2);
  // shop shutter at street level
  s+=r(8,148,64,52,T.mid(Q.steel),1,2)+ps(Array.from({length:9},(_,i)=>`M10,${153+i*5} H70`).join(' '),T.mid(Q.steelDeep),1)+rn(10,186,60,13,T.night?Q.marigoldDeep:T.mid(Q.inkSoft),0,'opacity=".75"')+ps('M8,186 H72',INK,2);

  // rain-tree canopy edge across the top right
  s+=canopy(150,404,18,1,T);

  // ---- ground (lane)
  const gc=T.ground;
  s+=rn(0,196,400,54,gc)+ps('M0,198 H400',T.far(Q.inkSoft),1.4)+rn(0,198,400,4,mix(gc,Q.inkSoft,.12));
  s+=ps('M30,222 h8 M120,240 h10 M200,214 h7 M280,246 h9 M350,214 h6 M62,246 h6',mix(gc,Q.inkSoft,.35),1.4);
  // warm light pool from the stall
  s+=en(300,236,120,16,T.night?Q.marigold:Q.marigoldLight,`opacity="${T.night?.22:.35}"`);

  // parked rickshaw + stools (mid layer)
  s+=g(rickshawSide(.92,T),'translate(64,226)','ar-parked');
  s+=stool(118,226,T.mid(Q.skyDeep),T.mid(mix(Q.skyDeep,Q.denimDeep,.5)),.9);

  // ---- near layer: the stall
  const X0=244,X1=398;
  // back wall + shelf
  s+=r(X0+6,68,X1-X0-10,118,T.night?mix(Q.wood,'#3C3B55',.25):Q.wood,0,2.4)+ps(Array.from({length:6},(_,i)=>`M${X0+30+i*22},70 V184`).join(' '),Q.woodDeep,1.4);
  if(T.night) s+=en(320,130,80,50,Q.marigold,'opacity=".18"');
  s+=r(X0+8,118,X1-X0-14,5,Q.woodDeep,1,2.2);
  s+=jar(262,118,.85,Q.rose,Q.marigold)+jar(284,118,.85,Q.green,Q.brickLight)+r(354,102,14,16,Q.marigold,2,2)+r(370,104,14,14,Q.rose,2,2)+ps('M356,108 h10 M372,110 h10',Q.paperLight,1.2);
  // hanging packets (chips) on a string
  s+=ps('M300,76 Q326,82 352,76',INK,1.1)+[0,1,2,3].map(i=>r(304+i*12,78+(i%2),8,11,[Q.marigold,Q.rose,Q.skyDeep,Q.leaf][i],1,1.4)).join('');
  // a bunch of bananas
  s+=g(ps('M0,-6 V0',INK,1.4)+p('M0,0 Q-8,6 -5,16 Q-2,8 0,4 Q2,8 5,16 Q8,6 0,0 Z',Q.marigoldLight,1.6)+ps('M0,3 Q-1,10 0,17',Q.marigoldDeep,1.2),'translate(376,82)','ar-sway','animation-duration:5s');

  // Didi behind the counter (unless she is today's customer)
  const cust=o.customer||null;
  if(cust!=='didi'){
    s+=personSafe('didi',{x:320,y:226,s:.98,mood:o.state==='happy'?'happy':'idle',cls:'ar-breathe'});
  }

  // bamboo posts
  const post=(x)=>r(x,52,7,190,Q.marigoldLight,2,2.4)+ps(`M${x},90 h7 M${x},140 h7 M${x},190 h7`,Q.creamDeep,1.6);
  s+=post(X0)+post(X1-4);
  // tarp roof
  s+=p(`M${X0-10},64 L${X1+6},52 L${X1+6},66 L${X0-10},76 Z`,Q.green)+pn(`M${X0+60},59 L${X1+6},52 L${X1+6},66 L${X0+60},71 Z`,Q.greenDeep)+ps(`M${X0+20},63 l2,10 M${X0+90},57 l2,10`,Q.greenLight,1.2,'opacity=".7"')+p(`M${X0-10},64 L${X1+6},52 L${X1+6},66 L${X0-10},76 Z`,'none');
  // signboard on the roof: "cha"
  s+=r(X0+28,20,98,34,Q.paperLight,4,2.6)+rn(X0+32,24,90,26,'none',2,`stroke="${Q.green}" stroke-width="2"`)+tx(X0+68,45,'cha',24,Q.green)+
    g(c(0,0,5,Q.marigold,1.6)+cn(0,0,1.8,Q.marigoldDeep),`translate(${X0+104},37)`)+g(p('M-5,-1 Q0,-8 5,-1 Q0,4 -5,-1 Z',Q.leaf,1.4),`translate(${X0+40},38) rotate(-20)`)+
    ps(`M${X0+40},54 V62 M${X0+114},54 V60`,INK,2.4);
  // garlands along the roof edge + strands at the posts
  s+=garlandSwag(X0-6,76,X0+76,70,8,11)+garlandSwag(X0+76,70,X1+4,66,8,11);
  s+=garlandStrand(X0+3,76,44,1,'ar-sway')+garlandStrand(X1,66,48,1,'ar-sway');
  // string of small bulbs = the lamps
  const lp=o.lamps||{};
  s+=bulbString(X0+12,X1-8,84,10,lp.total,lp.lit,1);

  // counter
  s+=r(X0-4,180,X1-X0+12,9,Q.wood,2,2.6)+ps(`M${X0+6},184.5 H${X0+60} M${X0+80},184.5 H${X0+140}`,Q.woodDeep,1.1);
  s+=r(X0,189,X1-X0+4,52,Q.cream,1,2.6)+pn(`M${X1-20},190 H${X1+3} V240 H${X1-20} Z`,Q.creamDeep)+rn(X0+2,198,X1-X0,6,Q.green)+rn(X0+2,204,X1-X0,2,Q.marigold)+ps(`M${X0},198 H${X1+4} M${X0},206 H${X1+4}`,INK,1.4);
  s+=ps(`M${X0+20},216 l3,2 M${X0+90},226 l3,1 M${X0+128},214 l2,3`,Q.inkSoft,1.2);
  // on the counter: jars, glasses of tea, the chula + kettle
  s+=jar(264,180,1,Q.rose,Q.marigold)+jar(290,180,1,Q.green,mix(Q.brickLight,Q.marigold,.3))+teaGlass(310,180,1)+teaGlass(322,180,1);
  s+=chulaKettle(368,180,1,o.steam!==false);

  // front: bench + red stool
  s+=benchW(204,242,70,1);
  s+=stool(306,249,Q.rose,Q.roseDeep,.95);

  // flower bucket by the counter (Shahbag touch)
  s+=g(p('M-9,-18 L-7,0 H7 L9,-18 Z',Q.steel,2)+[[-6,-22,Q.rose],[0,-25,Q.marigold],[6,-22,Q.rose],[-3,-19,Q.marigoldDeep],[4,-19,Q.roseDeep]].map(([fx,fy,cc])=>c(fx,fy,3.6,cc,1.2)).join('')+ps('M-7,-17 l-3,-4 M7,-17 l3,-4',Q.leaf,1.6)+shadow(0,1,11,2),'translate(388,246)');

  // the customer
  if(cust){
    const stt=['arrive','idle','happy','leave'].includes(o.state)?o.state:'idle';
    const mood=stt==='happy'?'happy':(stt==='idle'?'talk':'idle');
    const wrapCls={arrive:'ar-arrive ar-walking',leave:'ar-leave ar-walking',happy:'',idle:''}[stt];
    const sc=KIDS[cust]?.98:1.04;
    const fig=shadow(0,0,24,4)+personSafe(cust,{x:0,y:0,s:sc,mood,cls:stt==='happy'?'ar-breathe':(stt==='idle'?'ar-breathe':'ar-bob')});
    s+=g(fig,'translate(166,238)',wrapCls);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" class="ar-svg ar-stall" role="img" aria-label="Tea stall in a Dhaka lane">${s}</svg>`;
}

/* =====================================================================
   Lesson topics — small illustrations drawn at origin = bottom centre.
   w = outline width in local units.
   ===================================================================== */
const TP={};
const bubbleT=(x,y,bw,bh,inner,w,fill=Q.paperLight,tail='l')=>{const hx=bw/2,hy=bh/2,tx0=tail==='l'?-hx+10:hx-16;
  return g(p(`M${-hx+8},${-hy} H${hx-8} Q${hx},${-hy} ${hx},${-hy+8} V${hy-8} Q${hx},${hy} ${hx-8},${hy} H${tx0+10} L${tx0+(tail==='l'?-2:14)},${hy+9} L${tx0+3},${hy} H${-hx+8} Q${-hx},${hy} ${-hx},${hy-8} V${-hy+8} Q${-hx},${-hy} ${-hx+8},${-hy} Z`,fill,w)+inner,`translate(${x},${y})`);};
const cupT=(x,y,k,w)=>g(e(0,2,18,4,Q.paperLight,w)+pn('M-13,-16 Q-13,2 0,2 Q13,2 13,-16 Z',Q.paperLight)+pn('M3,-16 Q13,-16 13,-16 Q13,2 0,2 Q6,-4 6,-16 Z',Q.whiteDeep)+p('M-13,-16 Q-13,2 0,2 Q13,2 13,-16 Z','none',w)+e(0,-16,13,3.5,Q.marigoldDeep,w*.8)+p('M13,-12 q8,0 6,7 q-2,4 -7,3','none',w)+ps('M-8,-8 h4',Q.rose,1.6),`translate(${x},${y}) scale(${k})`);
const steamT=(x,y,k,w)=>[0,1].map(i=>g(ps(`M${i*8-4},0 q-4,-6 0,-11 q4,-5 0,-11`,Q.inkSoft,w*.8,'opacity=".55"'),`translate(${x},${y}) scale(${k})`,'ar-steam',dl(i*1.2)+';animation-duration:3.4s')).join('');
const plaque=(x,y,n,col,w)=>g(r(-11,-13,22,26,col,4,w)+tx(0,6,n,16,col===Q.marigold||col===Q.marigoldLight||col===Q.paperLight?INK:Q.paperLight),`translate(${x},${y})`);
const coinT=(x,y,w)=>g(e(0,0,9,9,Q.marigold,w)+e(0,0,5.5,5.5,'none',w*.6,`stroke="${Q.marigoldDeep}"`),`translate(${x},${y})`);
const noteT=(x,y,val,w,col=Q.leafLight)=>g(r(-20,-11,40,22,col,2,w)+rn(-16,-7,32,14,'none',1,`stroke="${Q.leaf}" stroke-width="1.2"`)+tx(0,5,val,11,INK),`translate(${x},${y})`);
const tagT=(x,y,val,w,col=Q.marigoldLight)=>g(p('M-28,-11 H8 L18,0 L8,11 H-28 Z',col,w)+c(9,0,2.2,Q.paperLight,w*.6)+tx(-10,4.5,val,12,INK),`translate(${x},${y})`);
const plateT=(x,y,k,w,food=true)=>g(e(0,0,30,8,Q.paperLight,w)+e(0,-1,22,5,'none',1.2,`stroke="${Q.whiteDeep}"`)+(food?p('M-18,-3 Q-14,-16 0,-17 Q14,-16 18,-3 Q0,1 -18,-3 Z',Q.white,w)+ps('M-8,-9 l2,-1 M2,-12 l2,1 M7,-7 l2,-1 M-3,-6 l2,0',Q.creamDeep,1.2):''),`translate(${x},${y}) scale(${k})`);
const bowlT=(x,y,k,w,f=Q.marigold)=>g(p('M-15,-6 Q-14,8 0,9 Q14,8 15,-6 Z',Q.paperLight,w)+e(0,-6,15,4,f,w*.9)+ps('M-11,2 Q0,6 11,2',Q.denim,1.2),`translate(${x},${y}) scale(${k})`);
const houseT=(x,y,k,w,lit)=>g(r(-26,-34,52,34,Q.brickLight,1,w)+pn('M-32,-32 L0,-56 L32,-32 Z',Q.brick)+pn('M0,-56 L32,-32 L14,-32 Z',Q.brickDeep)+p('M-32,-32 L0,-56 L32,-32 Z','none',w)+r(-18,-26,12,12,lit?Q.marigoldLight:Q.skyLight,1,w*.8)+r(6,-24,12,24,Q.green,1,w*.8)+cn(9,-12,1.4,INK),`translate(${x},${y}) scale(${k})`);
const calT=(x,y,k,w,mark,col=Q.green)=>{let s=rn(-26,-24,52,48,Q.paperLight,4)+rn(-26,-24,52,12,col,4)+rn(-26,-16,52,4,col)+r(-26,-24,52,48,'none',4,w)+ps('M-14,-28 v8 M14,-28 v8',INK,w);
  for(let i=0;i<12;i++){const cx=-18+(i%4)*12,cy=-3+Math.floor(i/4)*9;s+=rn(cx-3,cy-2.5,6,5,i===mark?Q.rose:Q.paperDeep,1);}
  if(mark!=null&&mark>=0){const cx=-18+(mark%4)*12,cy=-3+Math.floor(mark/4)*9;s+=c(cx,cy,6,'none',w*.7,`stroke="${Q.rose}"`);}
  return g(s,`translate(${x},${y}) scale(${k})`);};
const clockT=(x,y,R,w)=>g(c(0,0,R+3,Q.wood,w)+c(0,0,R,Q.paperLight,w*.7)+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return ps(`M${f1(Math.cos(a)*(R-2))},${f1(Math.sin(a)*(R-2))} L${f1(Math.cos(a)*(R-(i%3?4:6)))},${f1(Math.sin(a)*(R-(i%3?4:6)))}`,Q.inkSoft,1.4);}).join('')+ps(`M0,0 L${f1(R*.35)},${f1(-R*.35)} M0,0 V${f1(-R*.7)}`,INK,w)+c(0,0,2.4,Q.rose,1),`translate(${x},${y})`);
const bookT=(x,y,k,w,col=Q.green)=>g(p('M0,-14 Q-14,-20 -30,-14 L-30,12 Q-14,6 0,12 Z',Q.paperLight,w)+p('M0,-14 Q14,-20 30,-14 L30,12 Q14,6 0,12 Z',Q.white,w)+pn('M0,-14 Q14,-20 30,-14 L30,12 Q14,6 0,12 Z',Q.whiteDeep,'opacity=".6"')+p('M0,-14 Q14,-20 30,-14 L30,12 Q14,6 0,12 Z','none',w)+p('M-30,12 Q-14,6 0,12 Q14,6 30,12 L30,16 Q14,10 0,16 Q-14,10 -30,16 Z',col,w)+ps('M-24,-8 Q-14,-12 -6,-8 M-24,-2 Q-14,-6 -6,-2 M-24,4 Q-16,1 -10,4 M6,-8 Q16,-12 24,-8 M6,-2 Q16,-6 24,-2',Q.creamDeep,1.4),`translate(${x},${y}) scale(${k})`);
const heartT=(x,y,k,w,col=Q.rose)=>g(p('M0,6 C-14,-4 -8,-14 0,-7 C8,-14 14,-4 0,6 Z',col,w/k),`translate(${x},${y}) scale(${k})`);
const marigoldT=(x,y,R,w)=>{let s='';for(let i=0;i<8;i++){const a=i*Math.PI/4;s+=c(Math.cos(a)*R*.6,Math.sin(a)*R*.6,R*.5,i%2?Q.marigoldDeep:Q.marigold,w*.6);}return g(s+c(0,0,R*.45,Q.marigold,w*.6)+cn(0,0,R*.18,Q.marigoldDeep),`translate(${x},${y})`);};
const mangoT=(x,y,k,w)=>g(p('M0,-12 Q14,-12 13,2 Q10,12 -2,10 Q-12,6 -10,-4 Q-8,-12 0,-12 Z',Q.marigold,w/k)+pn('M-9,-2 Q-6,8 2,9 Q-4,4 -9,-2 Z',Q.marigoldDeep)+p('M0,-12 Q4,-18 10,-17 Q6,-12 0,-12',Q.leaf,w*.7/k),`translate(${x},${y}) scale(${k})`);
const qmarkT=(x,y,size,col)=>tx(x,y,'?',size,col);
const signpostT=(x,y,w)=>{const arr=(yy,dir,col,len)=>{const d=dir>0?`M0,${yy-8} H${len} L${len+10},${yy} L${len},${yy+8} H0 Z`:`M0,${yy-8} H${-len} L${-len-10},${yy} L${-len},${yy+8} H0 Z`;return p(d,col,w);};
  return g(shadow(0,0,16,3)+r(-3.5,-96,7,96,Q.wood,1,w)+arr(-80,1,Q.green,34)+arr(-58,-1,Q.marigold,32)+g(p('M-8,0 H8 V-20 H14 L0,-32 L-14,-20 H-8 Z',Q.skyDeep,w),'translate(0,-92) scale(.7)')+ps('M8,-80 h16 M-8,-58 h-14',Q.paperLight,1.6),`translate(${x},${y})`);};
const mapT=(x,y,k,w)=>g(p('M-40,-26 L-14,-30 L14,-26 L40,-30 V26 L14,30 L-14,26 L-40,30 Z',Q.paperLight,w)+pn('M-14,-30 L14,-26 V30 L-14,26 Z',Q.paperDeep)+ps('M-14,-30 V26 M14,-26 V30',Q.inkSoft,1.2)+ps('M-30,14 Q-20,-4 -4,4 T30,-12',Q.rose,2.4,'stroke-dasharray="4 4"')+p('M30,-22 q-7,0 -7,7 q0,5 7,12 q7,-7 7,-12 q0,-7 -7,-7 Z',Q.rose,w*.8)+cn(30,-15,2.4,Q.paperLight)+rn(-36,-20,14,10,Q.leafLight,2)+rn(18,8,16,12,Q.skyLight,2),`translate(${x},${y}) scale(${k})`);
const phoneT=(x,y,k,w)=>g(r(-12,-22,24,44,Q.denimDeep,5,w)+r(-9,-17,18,28,Q.skyLight,2,w*.6)+cn(0,16,2.2,Q.marigold)+ps('M-4,-6 h8 M-4,-1 h5',Q.denim,1.6),`translate(${x},${y}) scale(${k})`);
const lanternT=(x,y,k,w,cls='ar-glow')=>g(ps('M0,-24 V-16',INK,w)+p('M-8,-16 H8 L6,-12 H-6 Z',Q.steelDeep,w*.8)+g(cn(0,0,14,Q.marigold,'opacity=".25"')+e(0,0,7.5,10,Q.marigoldLight,w,`stroke="${INK}"`)+pn('M-2,4 Q0,-6 2,4 Z',Q.marigold),'',cls,'animation-duration:4s')+p('M-8,12 H8 L6,15 H-6 Z',Q.steelDeep,w*.8),`translate(${x},${y}) scale(${k})`);
const bulbT=(x,y,k,w)=>g(cn(0,-6,18,Q.marigoldLight,'opacity=".6"')+p('M-10,-6 Q-10,-19 0,-19 Q10,-19 10,-6 Q10,0 5,5 V9 H-5 V5 Q-10,0 -10,-6 Z',Q.marigoldLight,w)+r(-5,9,10,7,Q.steel,1,w*.8)+ps('M-3,2 L0,-6 L3,2',Q.marigoldDeep,1.4),`translate(${x},${y}) scale(${k})`);
const crossBoxT=(x,y,k,w)=>g(r(-24,-30,48,30,Q.paperLight,4,w)+rn(-24,-30,48,8,Q.green,3)+r(-24,-30,48,30,'none',4,w)+p('M-4,-18 H4 V-14 H8 V-6 H4 V-2 H-4 V-6 H-8 V-14 H-4 Z',Q.rose,w*.7)+g(r(-14,-4,28,9,Q.skyLight,4,w*.8)+ps('M0,-4 v9',INK,w*.6),'translate(34,-4) rotate(-20)'),`translate(${x},${y}) scale(${k})`);
const fishT=(x,y,k,w)=>g(p('M-24,0 Q-6,-14 14,0 Q-6,14 -24,0 Z',Q.skyLight,w/k)+p('M14,0 L26,-9 L24,0 L26,9 Z',Q.skyDeep,w*.8/k)+pn('M-20,2 Q-6,10 12,1 Q-6,5 -20,2 Z',Q.sky)+cn(-15,-2,1.8,INK)+ps('M-8,-6 Q-4,0 -8,6',Q.skyDeep,1.2/k),`translate(${x},${y}) scale(${k})`);
const leafT=(x,y,k,w)=>g(p('M-46,4 Q-14,-18 46,-4 Q14,14 -46,4 Z',Q.leaf,w/k)+ps('M-40,3 Q0,-4 42,-3',Q.leafDeep,1.2/k),`translate(${x},${y}) scale(${k})`);
const harmT=(x,y,k,w)=>g(r(-30,-14,60,26,Q.wood,3,w/k)+r(-28,-22,56,8,Q.paperLight,1,w*.8/k)+ps(Array.from({length:9},(_,i)=>`M${-22+i*5.5},-22 V-15`).join(' '),INK,1/k)+ps(Array.from({length:6},(_,i)=>`M${-26+i*4},-8 v16`).join(' '),Q.woodDeep,1.2/k)+r(-4,-8,30,14,Q.marigoldLight,2,w*.7/k),`translate(${x},${y}) scale(${k})`);
const noteMus=(x,y,k,col,cls,d0)=>g(ps('M4,-16 V0 M4,-16 L12,-13',INK,2/k)+e(0,0,4.6,3.6,col,1.6/k),`translate(${x},${y}) scale(${k})`,cls,dl(d0||0));
const sweetboxT=(x,y,k,w)=>g(r(-20,-14,40,24,Q.paperLight,3,w/k)+rn(-20,-14,40,7,Q.rose,2)+r(-20,-14,40,24,'none',3,w/k)+ps('M-2,-14 V10 M2,-14 V10',Q.roseDeep,1.2)+[-12,-6,8,14].map(px=>c(px,2,3,Q.marigoldLight,1)).join(''),`translate(${x},${y}) scale(${k})`);
const newsT=(x,y,k,w)=>g(r(-26,-34,52,34,Q.paperLight,1,w/k)+rn(-22,-30,44,6,Q.inkSoft)+r(-22,-20,18,14,Q.skyLight,0,1/k)+ps('M0,-19 H22 M0,-14 H22 M0,-9 H18 M-22,-3 H22',Q.creamDeep,1.6/k),`translate(${x},${y}) scale(${k})`);
const shaplaT=(x,y,k,w)=>{let s='';[-50,-25,0,25,50].forEach((a,i)=>{s+=g(p('M0,0 Q-6,-12 0,-24 Q6,-12 0,0 Z',i%2?Q.roseLight:Q.rose,w/k),`rotate(${a})`);});return g(e(0,4,24,4.5,Q.leaf,w/k)+s+c(0,-2,3.5,Q.marigold,1/k),`translate(${x},${y}) scale(${k})`);};
const checkT=(x,y,k,w)=>g(c(0,0,12,Q.green,w/k)+ps('M-6,0 L-2,5 L7,-6',Q.paperLight,2.6/k),`translate(${x},${y}) scale(${k})`);
const listT=(x,y,k,w)=>g(r(-28,-36,56,72,Q.paperLight,4,w/k)+r(-10,-40,20,8,Q.wood,2,w*.8/k)+[0,1,2].map(i=>r(-20,-22+i*18,10,10,Q.paperLight,2,1.4/k)+ps(`M-18,${-17+i*18} l3,3 l6,-7`,Q.green,2.2/k)+ps(`M-4,${-17+i*18} H20`,Q.creamDeep,2.4/k)).join(''),`translate(${x},${y}) scale(${k})`);
const familyT=(x,y,k,w)=>g(r(-36,-30,72,48,Q.wood,3,w/k)+rn(-30,-24,60,36,Q.roseLight)+[[-16,0,Q.brickLight,9],[0,-2,Q.marigoldLight,10],[16,2,Q.skyLight,7]].map(([hx,hy,col,rr])=>c(hx,hy-6,rr*.55,'#C08559',1.2/k)+p(`M${hx-rr},${hy+12} Q${hx-rr},${hy+1} ${hx},${hy+1} Q${hx+rr},${hy+1} ${hx+rr},${hy+12} Z`,col,1.2/k)).join('')+r(-30,-24,60,36,'none',0,1.4/k),`translate(${x},${y}) scale(${k})`);
const scalesT=(x,y,k,w)=>g(r(-2,-34,4,34,Q.wood,1,w/k)+r(-14,-3,28,5,Q.wood,1,w/k)+ps('M-24,-32 H24',INK,w/k)+ps('M-24,-32 L-30,-18 M-24,-32 L-18,-18 M24,-32 L18,-18 M24,-32 L30,-18',Q.inkSoft,1/k)+p('M-32,-18 Q-24,-10 -16,-18 Z',Q.steel,w*.8/k)+p('M16,-18 Q24,-10 32,-18 Z',Q.steel,w*.8/k)+c(0,-33,2.2,Q.marigold,1/k),`translate(${x},${y}) scale(${k})`);
const basketT=(x,y,k,w)=>g(p('M-30,-8 L30,-8 L24,14 L-24,14 Z',Q.marigoldDeep,w/k)+ps('M-28,0 H28 M-26,7 H26',Q.woodDeep,1.2/k)+c(-14,-12,7,Q.brick,w*.8/k)+c(0,-14,7,Q.leaf,w*.8/k)+c(14,-12,6.5,Q.marigold,w*.8/k)+ps('M0,-21 l2,-4',Q.leafDeep,1.6/k),`translate(${x},${y}) scale(${k})`);
const cradleT=(x,y,k,w)=>g(p('M-26,-14 Q0,16 26,-14 Z',Q.marigoldLight,w/k)+c(-12,-16,6,'#C08559',w*.7/k)+p('M-6,-16 Q8,-24 20,-14 Q8,-8 -6,-12 Z',Q.roseLight,w*.7/k),`translate(${x},${y}) scale(${k})`);
const alpanaT=(x,y,k)=>g(e(0,0,46,7,'none',2.2/k,`stroke="${Q.paperLight}"`)+e(0,0,30,4.4,'none',2/k,`stroke="${Q.paperLight}"`)+[-38,-19,0,19,38].map(px=>cn(px,0,2.2,Q.rose)).join(''),`translate(${x},${y}) scale(${k})`);
const penT=(x,y,k,w)=>g(p('M0,0 L8,-30 L14,-28 L6,2 Z',Q.marigold,w/k)+p('M0,0 L6,2 L2,7 Z',Q.paperLight,1/k),`translate(${x},${y}) scale(${k})`);
const shopT=(x,y,k,w)=>g(r(-40,-60,80,60,Q.cream,2,w/k)+r(-34,-46,68,40,Q.wood,1,w/k)+ps('M-34,-28 H34',Q.woodDeep,w/k)+[0,1,2,3].map(i=>r(-28+i*15,-42,10,12,[Q.rose,Q.marigold,Q.skyDeep,Q.leaf][i],1.5,1.4/k)).join('')+r(-44,-70,88,14,Q.green,3,w/k)+tx(0,-59,'dokan',10,Q.paperLight),`translate(${x},${y}) scale(${k})`);
const stallMiniT=(x,y,k,w)=>g(r(-46,-78,6,78,Q.marigoldLight,1,w/k)+r(40,-78,6,78,Q.marigoldLight,1,w/k)+r(-40,-62,80,34,Q.wood,0,w/k)+jar(-20,-40,.6,Q.rose,Q.marigold)+jar(-4,-40,.6,Q.green,Q.brickLight)+p('M-54,-78 L54,-84 L54,-74 L-54,-68 Z',Q.green,w/k)+garlandSwag(-52,-68,52,-74,5,12,.8)+r(-48,-30,96,6,Q.wood,1,w/k)+r(-44,-24,88,24,Q.cream,1,w/k)+rn(-43,-18,86,4,Q.green)+chulaKettle(26,-30,.55,false),`translate(${x},${y}) scale(${k})`);

// each topic: draw(w) at origin bottom-centre, ~170 wide x 110 tall max
const TOPIC={
  hello:w=>stallMiniT(30,0,1,w)+bubbleT(-50,-80,64,28,tx(0,5,'salam',14,INK),w),
  tea:w=>cupT(-10,-4,1.9,w/1.9)+steamT(-12,-44,1.2,w)+bubbleT(50,-78,60,28,tx(0,5,'nam?',13,Q.green),w,Q.paperLight,'l'),
  count5:w=>[1,2,3,4,5].map((n,i)=>plaque(-64+i*32,-62+(i%2)*6,String(n),[Q.green,Q.marigold,Q.rose,Q.skyDeep,Q.leaf][i],w)).join('')+[0,1,2,3,4].map(i=>coinT(-64+i*32,-14,w)).join(''),
  intro:w=>g(r(-40,-28,80,56,Q.paperLight,5,w)+rn(-40,-28,80,12,Q.green,5)+rn(-40,-20,80,4,Q.green)+r(-40,-28,80,56,'none',5,w)+c(-20,4,10,'#C08559',w*.8)+p('M-30,24 Q-30,12 -20,12 Q-10,12 -10,24 Z',Q.marigold,w*.8)+ps('M2,0 H30 M2,8 H24 M2,16 H28',Q.creamDeep,2.4)+tx(0,-19,'ami',9,Q.paperLight),'translate(-6,-50)')+penT(48,-14,1,w),
  family:w=>familyT(-10,-52,1.3,w)+heartT(62,-90,1.1,w),
  like:w=>heartT(-40,-70,2.2,w)+mangoT(20,-26,1.6,w)+cupT(66,-4,1.2,w/1.2),
  review:w=>listT(-30,-46,1.05,w)+checkT(40,-84,1.2,w)+marigoldT(54,-26,12,w),
  price:w=>cupT(-50,-4,1.3,w/1.3)+cupT(-8,-4,1.3,w/1.3)+noteT(54,-18,'10 Tk',w)+g(tagT(0,0,'dam?',w/1.2),'translate(40,-72) scale(1.2)'),
  bargain:w=>basketT(-30,-14,1.4,w)+g(tagT(0,0,'25',w/1.2)+ps('M-22,-1 L2,1',Q.rose,3),'translate(40,-88) scale(1.2)')+g(tagT(0,0,'20',w/1.2,Q.leafLight),'translate(46,-52) scale(1.2)'),
  count10:w=>[6,7,8,9,10].map((n,i)=>plaque(-64+i*32,-70+(i%2)*6,String(n),[Q.green,Q.marigold,Q.rose,Q.skyDeep,Q.leaf][i],w)).join('')+jar(-20,0,1.3,Q.rose,Q.marigold)+jar(20,0,1.3,Q.green,Q.brickLight),
  hungry:w=>plateT(-36,-8,1.2,w/1.2,false)+g(p('M-14,-30 L-11,20 L11,20 L14,-30',Q.skyLight,w,'fill-opacity=".8"')+pn('M-12.6,-10 L-10.6,19 L10.6,19 L12.6,-10 Z',Q.sky)+p('M-14,-30 L-11,20 L11,20 L14,-30','none',w),'translate(34,-22) scale(.9)')+g(tx(0,0,'z',22,Q.denim)+tx(14,-16,'z',16,Q.denim),'translate(70,-70)'),
  lunch:w=>plateT(-30,-8,1.5,w/1.5)+bowlT(36,-10,1.2,w/1.2)+g(r(-12,0,24,34,Q.paperLight,2,w*.9)+ps('M-7,8 H7 M-7,15 H5 M-7,22 H7',Q.creamDeep,1.8),'translate(66,-84)'),
  elders:w=>houseT(28,0,1.5,w/1.5,true)+cupT(-34,-2,1.1,w/1.1)+marigoldT(-60,-40,9,w),
  market:w=>scalesT(-40,0,1.5,w)+basketT(40,-14,1.2,w),
  directions:w=>signpostT(0,0,w)+ps('M-70,0 Q-40,-8 -20,0',Q.creamDeep,2.4),
  news:w=>newsT(-30,0,1.3,w)+sweetboxT(40,-12,1.3,w)+marigoldT(50,-60,10,w),
  rickshaw:w=>g(rickshawSide(.95),'translate(10,0)'),
  time:w=>clockT(-34,-54,30,w)+calT(44,-40,1.1,w,6,Q.denim),
  unwell:w=>crossBoxT(-14,0,1.5,w/1.5)+g(tx(0,0,'?',36,Q.rose),'translate(52,-56)'),
  story:w=>bubbleT(-30,-70,66,44,g(skyBody('night',0,0,8),'translate(-14,0)')+g(cn(0,0,6,Q.marigold),'translate(16,0)'),w)+lanternT(52,-30,1.4,w),
  around:w=>mapT(-12,-42,1.3,w/1.3)+g(rickshawSide(.42),'translate(56,0)'),
  plans:w=>calT(-30,-40,1.3,w/1.3,9,Q.rose)+g(p('M0,-8 H22 L22,-16 L36,0 L22,16 L22,8 H0 Z',Q.green,w),'translate(16,-40)')+marigoldT(64,-14,10,w),
  need:w=>leafT(-20,-12,1.1,w)+fishT(-22,-20,1.4,w)+noteT(52,-62,'100',w),
  encourage:w=>harmT(-10,-12,1.4,w)+noteMus(-40,-74,1.1,Q.rose,'ar-float',0)+noteMus(10,-88,1.2,Q.green,'ar-float',.6)+noteMus(52,-70,1,Q.marigold,'ar-float',1.2),
  phone:w=>phoneT(-10,-44,1.6,w/1.6)+[1,2].map(i=>g(ps(`M${18+i*8},-14 Q${26+i*10},0 ${18+i*8},14 M${-18-i*8},-14 Q${-26-i*10},0 ${-18-i*8},14`,Q.green,2.6),'translate(-10,-44)','ar-twinkle',dl(i*.6)+';animation-duration:3s')).join('')+clockT(62,-80,14,w),
  blessing:w=>shaplaT(-30,-14,1.6,w)+heartT(40,-74,1.6,w)+marigoldT(44,-20,12,w),
  why:w=>bulbT(-30,-40,1.8,w/1.8)+qmarkT(36,-46,44,Q.rose)+[0,1,2].map(i=>coinT(50+i*2,-10-i*7,w)).join(''),
  ownstory:w=>bookT(-14,-20,1.6,w/1.6,Q.rose)+penT(36,-26,1.3,w/1.3),
  festival:w=>lanternT(-60,-60,1.3,w)+lanternT(60,-60,1.3,w,'ar-glow')+garlandSwag(-60,-92,60,-92,10,14)+sweetboxT(0,-14,1.5,w)+alpanaT(0,-1,.9),
  convo:w=>bubbleT(-34,-74,60,30,tx(0,5,'. . .',14,INK),w)+bubbleT(34,-34,60,30,tx(0,5,'. . .',14,Q.green),w,Q.greenLight,'r'),
};
// day -> topic: keyword match on the lesson/episode text, then a per-day fallback
const DAYTOPIC=[null,'hello','tea','count5','intro','family','like','review','price','bargain','count10','hungry','lunch','elders','market','directions','news','rickshaw','time','unwell','story','around','plans','need','encourage','phone','blessing','why','ownstory','festival','convo'];
const TKW=[[/hello|greet|salam/i,'hello'],[/counting to five|count.*five|1 to 5/i,'count5'],[/6 to 10|six to ten/i,'count10'],[/introduc/i,'intro'],[/family/i,'family'],[/what you like|\blike\b/i,'like'],
  [/bargain/i,'bargain'],[/price|cost/i,'price'],[/hungry|thirsty|tired/i,'hungry'],[/lunch|order/i,'lunch'],[/elder|age\b/i,'elders'],[/market/i,'market'],[/direction|left|right/i,'directions'],
  [/news|past/i,'news'],[/rickshaw/i,'rickshaw'],[/time|yesterday/i,'time'],[/well|sick|ill\b/i,'unwell'],[/story going|keeping a story/i,'story'],[/getting around/i,'around'],[/plan|future/i,'plans'],
  [/need/i,'need'],[/encourag|\bif\b/i,'encourage'],[/phone/i,'phone'],[/blessing|opinions/i,'blessing'],[/why/i,'why'],[/own story/i,'ownstory'],[/getting ready|tui|festival/i,'festival'],
  [/conversation/i,'convo'],[/review/i,'review'],[/tea|names/i,'tea']];
function topicFor(n){
  if(DAYTOPIC[n]) return DAYTOPIC[n];
  try{const ls=Array.isArray(window.LESSONS)?window.LESSONS[n-1]:null;const ep=Array.isArray(window.EPISODES)?window.EPISODES[n-1]:null;
    const txt=[ls&&ls.title,ep&&ep.title,ep&&ep.theme].filter(Boolean).join(' ');for(const [re,k] of TKW)if(re.test(txt))return k;}catch(e){}
  return 'tea';
}
// the customer's pose on each card (default: talking)
const POSE={1:{mood:'talk',arms:{r:[5,-82]},armCls:{r:'ar-salam'}},6:{mood:'happy'},11:{mood:'idle',eyes:'droop'},16:{mood:'happy'},19:{mood:'idle',mouth:'frown',eyes:'droop'},22:{mood:'happy'},24:{mood:'happy'},27:{mood:'think'},28:{mood:'happy'},29:{mood:'happy'},30:{mood:'happy'}};

function epFor(n){try{return (Array.isArray(window.EPISODES)&&window.EPISODES[n-1])||null;}catch(e){return null;}}
function lsFor(n){try{return (Array.isArray(window.LESSONS)&&window.LESSONS[n-1])||null;}catch(e){return null;}}
const IDOK=id=>{try{const ids=KIT().IDS||A.characters||[];return ids.includes(id);}catch(e){return false;}};

/* =====================================================================
   Art.lessonCard(day) — 400 x 160 banner
   ===================================================================== */
function lessonCard(day){
  const n=Math.floor(+day)||0;
  const ok=n>=1&&n<=30;
  try{
    SW=2.4;
    const ep=epFor(n),ls=lsFor(n);
    const t=timeOf(ep&&ep.time);
    const T=tones(t);
    const cid=uid('cc');
    let s=`<defs><clipPath id="${cid}"><rect width="400" height="160" rx="14"/></clipPath></defs><g clip-path="url(#${cid})">`;
    // backdrop: the lane, spread across the card (sky, far skyline, wires, ground)
    s+=skyRect(400,160,t,uid('cs'));
    const sp={dawn:[176,112,10],morning:[170,42,10],noon:[200,26,10],afternoon:[176,56,10],evening:[176,112,14],night:[168,34,9]}[t];
    s+=skyBody(t,sp[0],sp[1],sp[2]);
    if(!T.night) s+=cloudShape(316,30,.7,Q.paperLight);
    s+=farLayer(-4,404,132,.9,T,ok?n%7:0);
    s+=wires([curve(-2,20,404,14,14),curve(-2,28,404,22,18),curve(120,10,300,40,8)],T.night?Q.creamDeep:Q.inkSoft,1.2,T.night?.45:.55);
    s+=canopy(-10,140,4,.7,T);
    // ground
    s+=rn(0,132,400,28,T.ground)+ps('M0,132 H400',T.far(Q.inkSoft),1.4)+ps('M140,146 h8 M250,152 h9 M340,142 h7 M20,154 h6',mix(T.ground,Q.inkSoft,.35),1.4);
    // topic illustration on the right
    const tk=ok?topicFor(n):'tea';
    const draw=TOPIC[tk]||TOPIC.tea;
    let topic='';try{topic=draw(2.4/1.12);}catch(e){topic=TOPIC.tea(2.4/1.12);}
    s+=en(276,140,92,5,INK,'opacity=".1"')+g(topic,'translate(276,140) scale(1.12)');
    // the day's customer on the left
    const cust=ep&&IDOK(ep.customer)?ep.customer:'didi';
    const po=POSE[n]||{mood:'talk'};
    s+=shadow(84,146,26,4)+personSafe(cust,Object.assign({x:84,y:146,s:KIDS[cust]?.9:1.0,cls:'ar-breathe'},po));
    s+=`</g>`;
    // clean frame + day tag
    s+=`<rect x="5" y="5" width="390" height="150" rx="10" fill="none" stroke="${Q.paperLight}" stroke-width="1.2" opacity=".55"/>`;
    if(ok) s+=g(r(0,0,56,22,Q.paperLight,11,2)+tx(28,15.5,'din '+n,12,Q.green),'translate(14,12)');
    s+=`<rect x="1.25" y="1.25" width="397.5" height="157.5" rx="13" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    const label=esc(ls&&ls.title?ls.title:'Lesson');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" class="ar-svg ar-lcard" style="width:100%;height:auto;display:block" role="img" aria-label="${label}">${s}</svg>`;
  }catch(err){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" class="ar-svg ar-lcard" style="width:100%;height:auto;display:block" role="img" aria-label="Lesson"><rect x="1.25" y="1.25" width="397.5" height="157.5" rx="13" fill="${Q.cream}" stroke="${INK}" stroke-width="2.5"/></svg>`;
  }
}

/* =====================================================================
   Art.lessonThumb(day) — 96 x 96
   ===================================================================== */
const THUMB_FIT={rickshaw:[.56,-2,0],market:[.6,0,0],around:[.6,0,0],lunch:[.58,-6,0],news:[.62,-2,0],directions:[.68,0,0],why:[.62,-2,0],festival:[.64,0,0],count5:[.66,0,0],count10:[.66,0,0],convo:[.66,0,6],hello:[.62,0,0],story:[.68,0,6],time:[.7,0,0],phone:[.66,0,0],encourage:[.62,0,0]};
const THUMB_OVR={hello:w=>bubbleT(0,-56,64,30,tx(0,5,'salam',15,INK),w)+cupT(0,-2,1.3,w/1.3),tea:w=>cupT(0,-6,2,w/2)+steamT(0,-48,1.3,w),
  price:w=>cupT(-28,-4,1.4,w/1.4)+noteT(28,-16,'10 Tk',w),phone:w=>phoneT(0,-44,1.7,w/1.7)+[1].map(i=>ps(`M${26},-58 Q${36},-44 ${26},-30 M${-26},-58 Q${-36},-44 ${-26},-30`,Q.green,2.6)).join(''),
  encourage:w=>harmT(0,-12,1.5,w)+noteMus(-30,-66,1.2,Q.rose)+noteMus(18,-80,1.2,Q.green),count5:w=>[1,2,3].map((n,i)=>plaque(-36+i*36,-30+(i%2)*6,String(n),[Q.green,Q.marigold,Q.rose][i],w)).join(''),
  count10:w=>[8,9,10].map((n,i)=>plaque(-36+i*36,-30+(i%2)*6,String(n),[Q.green,Q.marigold,Q.rose][i],w)).join(''),bargain:w=>basketT(-20,-14,1.4,w)+g(tagT(0,0,'20',w/1.2,Q.leafLight),'translate(30,-62) scale(1.2)'),
  why:w=>bulbT(-18,-40,2,w/2)+qmarkT(34,-36,46,Q.rose),convo:w=>bubbleT(-22,-70,56,30,tx(0,5,'. . .',14,INK),w)+bubbleT(22,-26,56,30,tx(0,5,'. . .',14,Q.green),w,Q.greenLight,'r'),
  around:w=>mapT(0,-42,1.4,w/1.4),story:w=>bubbleT(0,-60,70,46,g(skyBody('night',0,0,9),'translate(-14,0)')+g(cn(0,0,7,Q.marigold),'translate(16,0)'),w),hungry:w=>plateT(-26,-8,1.2,w/1.2,false)+g(p('M-14,-30 L-11,20 L11,20 L14,-30',Q.skyLight,w,'fill-opacity=".8"')+pn('M-12.6,-10 L-10.6,19 L10.6,19 L12.6,-10 Z',Q.sky)+p('M-14,-30 L-11,20 L11,20 L14,-30','none',w),'translate(30,-22) scale(.9)'),
  time:w=>clockT(0,-44,36,w),unwell:w=>crossBoxT(0,0,1.7,w/1.7),ownstory:w=>bookT(0,-20,1.6,w/1.6,Q.rose),need:w=>leafT(0,-12,1.1,w)+fishT(0,-20,1.4,w),festival:w=>lanternT(-36,-44,1.4,w)+lanternT(36,-44,1.4,w)+garlandSwag(-50,-80,50,-80,8,12)+sweetboxT(0,-14,1.4,w),
  lunch:w=>plateT(-20,-8,1.5,w/1.5)+bowlT(40,-10,1.2,w/1.2),like:w=>heartT(-26,-56,2.4,w)+mangoT(28,-20,1.8,w),review:w=>listT(0,-46,1.1,w),family:w=>familyT(0,-46,1.4,w),news:w=>newsT(-24,0,1.3,w)+sweetboxT(34,-12,1.2,w),plans:w=>calT(0,-40,1.4,w/1.4,9,Q.rose),
  intro:w=>g(r(-40,-28,80,56,Q.paperLight,5,w)+rn(-40,-28,80,12,Q.green,5)+rn(-40,-20,80,4,Q.green)+r(-40,-28,80,56,'none',5,w)+c(-20,4,10,'#C08559',w*.8)+p('M-30,24 Q-30,12 -20,12 Q-10,12 -10,24 Z',Q.marigold,w*.8)+ps('M2,0 H30 M2,8 H24 M2,16 H28',Q.creamDeep,2.4),'translate(0,-40)'),
  blessing:w=>shaplaT(0,-14,1.8,w)+heartT(34,-70,1.4,w),elders:w=>houseT(0,0,1.6,w/1.6,true),market:w=>scalesT(-30,0,1.4,w)+basketT(34,-14,1,w)};
function lessonThumb(day){
  const n=Math.floor(+day)||0;
  const ok=n>=1&&n<=30;
  try{
    const ep=epFor(n);
    const t=timeOf(ep&&ep.time);const T=tones(t);
    const cid=uid('tc');
    const tk=ok?topicFor(n):null;
    const fit=(tk&&THUMB_FIT[tk])||[.64,0,0];
    const k=fit[0];
    SW=1.6/k;
    let s=`<defs><clipPath id="${cid}"><rect width="96" height="96" rx="16"/></clipPath></defs><g clip-path="url(#${cid})">`;
    s+=skyRect(96,96,t,uid('ts'));
    s+=farLayer(-4,100,80,.42,T,ok?n%5:0);
    s+=rn(0,80,96,16,T.ground)+ps('M0,80 H96',T.far(Q.inkSoft),1);
    if(tk){let inner='';try{inner=(THUMB_OVR[tk]||TOPIC[tk]||TOPIC.tea)(1.6/k);}catch(e){inner=TOPIC.tea(1.6/k);}
      s+=en(48+fit[1],86,30,3,INK,'opacity=".1"')+g(inner,`translate(${48+fit[1]},${86+fit[2]}) scale(${k})`);}
    else s+=g(marigoldT(0,0,14,1.6),'translate(48,50)');
    s+=`</g><rect x="4.5" y="4.5" width="87" height="87" rx="12" fill="none" stroke="${Q.paperLight}" stroke-width="1" opacity=".5"/><rect x="1" y="1" width="94" height="94" rx="15" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="ar-svg ar-lthumb" style="width:100%;height:auto;display:block" role="img" aria-hidden="true">${s}</svg>`;
  }catch(err){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="ar-svg ar-lthumb" role="img" aria-hidden="true"><rect x="1" y="1" width="94" height="94" rx="15" fill="${Q.cream}" stroke="${INK}" stroke-width="1.6"/></svg>`;
  }
}

/* ---------- kit additions for scene workers (200 x 140 user space) ---------- */
// Art.kit.lane(time, opts) -> markup for a full 200x140 backdrop: sky, sun/moon, pale far skyline,
// side facades, tangled wires and the lane ground. opts: {ground:112, sky:true, sun:true, sunX:.62,
// clouds:true, sides:true, wires:true, groundOn:true, seed:0}. Draw your people/props after it.
function lane(time,opts){try{SW=2;return laneLayer(200,140,time,Object.assign({ground:112},opts||{}));}catch(e){return '';}}
function flowerStallSafe(x,y,s,o){try{SW=2;return flowerStall(x,y,s,o);}catch(e){return '';}}

A.stall=function(o){try{return stall(o);}catch(err){try{if(typeof console!=='undefined')console.warn('Art.stall (world) failed',err);}catch(e){}return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" class="ar-svg ar-stall" role="img" aria-label="Tea stall in a Dhaka lane"><rect width="400" height="250" fill="${Q.cream}"/></svg>`;}};
A.lessonCard=lessonCard;
A.lessonThumb=lessonThumb;
if(A.kit){A.kit.lane=lane;A.kit.flowerStall=flowerStallSafe;A.kit.mixColor=mix;A.kit.skyTimes=SKYT;}
})();

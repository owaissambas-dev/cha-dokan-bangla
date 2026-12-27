(()=>{
/* art-scenes-2.js: word scenes in the "Dhaka golden hour" style (STYLE-GUIDE.md v2).
   Food, money and shopping, numbers, family and home. Loads after art.js; every scene
   reads Art.kit at draw time so it always uses the latest palette and people. */
if(typeof window==='undefined'||!window.Art||typeof Art.register!=='function')return;

// scene backgrounds (light tints from the guide)
const BGC={sky:'#E1EEEE',gold:'#F8E2B6',paper:'#F6EFE3',leaf:'#D9E3C6',rose:'#F3D3DA',brick:'#EBC9B8',green:'#CFE3DA',denim:'#D3DCE6'};

/* ---------- local drawing helpers (built per call from the live kit) ---------- */
function H(){
  const K=Art.kit,A=K.PAL,I=A.ink,IS=A.inkSoft;
  const o=(d,f='none',w=2,e='')=>`<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${e}/>`;
  const f=(d,c,e='')=>`<path d="${d}" fill="${c}" ${e}/>`;
  const ln=(d,c=IS,w=1.2,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const cp=(x,y,r)=>`M${x-r},${y} a${r},${r} 0 1 0 ${2*r},0 a${r},${r} 0 1 0 ${-2*r},0 Z`;
  const ep=(x,y,rx,ry)=>`M${x-rx},${y} a${rx},${ry} 0 1 0 ${2*rx},0 a${rx},${ry} 0 1 0 ${-2*rx},0 Z`;
  // a flat shape with its shadow side (deep partner) on the lower right, then one clean outline
  const S=(d,base,deep,w=2,off='-3,-2')=>{const id=K.uid('z');return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${deep}"/><path d="${d}" fill="${base}" transform="translate(${off})"/></g>`+o(d,'none',w);};
  const g=(inner,cls='',tr='',sty='')=>K.G(inner,cls,tr,sty);
  const tx=(x,y,s,size=12,c=I,e='')=>`<text x="${x}" y="${y}" font-size="${size}" font-family="'Baloo Da 2','Hind Siliguri',system-ui,sans-serif" font-weight="800" text-anchor="middle" fill="${c}" ${e}>${s}</text>`;
  const shadow=(x,y,rx,ry=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${I}" opacity=".12"/>`;
  // the taka sign drawn as a path (no font needed), centred on x, baseline-ish at y
  const taka=(x,y,s=1,c=I)=>g(ln('M-3.2,-7.6 Q-5.4,-8.2 -5,-6.2 Q-4.6,-4.8 -2.6,-5 V2.2 Q-2.6,5.6 1,5.6 Q4.6,5.6 4.8,2 Q5,-.6 2.6,-.8 M-5.4,-2.4 H1.6',c,1.7),'',`translate(${x},${y-3}) scale(${s})`);
  // price text with the drawn taka sign in front of the digits
  // (x, y) = centre of the whole price, on the digits' baseline
  const price=(x,y,val,size=12,c=I)=>{const k=size/13*.74,tw=10*k,w=String(val).length*size*.58,l=x-(tw+size*.12+w)/2;return taka(l+tw*.54,y,k,c)+tx(l+tw+size*.12+w/2,y,val,size,c);};
  const people=(id,x,y,s,op)=>K.sp(id,x,y,s,op||{}); // person() draws its own ground shadow
  // paper speech/thought cloud with two trailing dots toward (tx,ty)
  const think=(x,y,w,h,inner,tx2,ty2,cls='ar-float')=>{const r=Math.min(w,h)/2;
    const body=`M${x-w/2+r},${y-h/2} H${x+w/2-r} A${r},${r} 0 0 1 ${x+w/2-r},${y+h/2} H${x-w/2+r} A${r},${r} 0 0 1 ${x-w/2+r},${y-h/2} Z`;
    const mx=(x+tx2)/2,my=(y+h/2+ty2)/2;
    return g(o(body,A.paperLight)+o(cp(mx,my,3.4),A.paperLight,1.6)+o(cp(tx2,ty2,2.2),A.paperLight,1.4)+inner,cls);};
  const star4=(x,y,s=5,dl=0,c=A.marigold)=>g(o(`M0,${-s} Q${s*.18},${-s*.18} ${s},0 Q${s*.18},${s*.18} 0,${s} Q${-s*.18},${s*.18} ${-s},0 Q${-s*.18},${-s*.18} 0,${-s} Z`,c,1.4),'ar-twinkle',`translate(${x},${y})`,K.d(dl));
  const heart=(x,y,s=1,cls='ar-float',dl=0)=>g(S('M0,7 C-15,-3 -9,-14 0,-6 C9,-14 15,-3 0,7 Z',A.rose,A.roseDeep,2/s,'-2,-1.5'),cls,`translate(${x},${y}) scale(${s})`,K.d(dl));
  /* ---- setting ---- */
  // far layer of a Dhaka lane: pale plaster/brick blocks, a balcony, tangled wires; then the pavement
  const lane=(gy=116,o2={})=>{
    if(typeof K.lane==='function'&&o2.kit!==false){try{const s=K.lane(o2.time||'afternoon',{ground:gy,wires:o2.wires!==false,sun:!!o2.sun,clouds:o2.clouds!==false});if(typeof s==='string'&&s.length>40)return s;}catch(e){}}
    const blds=[[-4,40,46,A.paperDeep],[34,34,60,A.brickLight],[66,44,40,A.skyLight],[108,36,64,A.paperDeep],[142,30,44,A.brickLight],[170,40,56,A.skyLight]];
    let s='';
    blds.forEach(([x,w,h,c],i)=>{const y=gy-h;s+=`<rect x="${x}" y="${y}" width="${w}" height="${h+2}" fill="${c}" stroke="${IS}" stroke-width="1.2" opacity=".75"/>`;
      for(let r=0;r<Math.floor((h-10)/16);r++)for(let q=0;q<Math.floor((w-8)/12);q++)s+=`<rect x="${x+6+q*12}" y="${y+7+r*16}" width="6" height="8" fill="${o2.night?A.marigoldLight:A.paper}" stroke="${IS}" stroke-width=".8" opacity=".6"/>`;
      if(i===3)s+=`<path d="M${x+2},${y+26} h${w-4} M${x+2},${y+31} h${w-4} M${x+8},${y+26} v5 M${x+16},${y+26} v5 M${x+24},${y+26} v5" stroke="${IS}" stroke-width="1" fill="none" opacity=".5"/>`;});
    if(o2.wires!==false)s+=`<path d="M0,${gy-70} Q60,${gy-56} 120,${gy-66} T200,${gy-62} M0,${gy-62} Q80,${gy-50} 200,${gy-58}" fill="none" stroke="${IS}" stroke-width="1" opacity=".45"/>`;
    return s+ground(gy);};
  const ground=(gy=116,c=A.paperDeep)=>`<rect x="0" y="${gy}" width="200" height="${140-gy}" fill="${c}"/>`+`<path d="M0,${gy} H200" stroke="${I}" stroke-width="1.5"/>`+ln(`M18,${gy+8} h6 M70,${gy+13} h4 M128,${gy+7} h6 M172,${gy+14} h5`,IS,1.1,'opacity=".6"');
  // tea-stall wooden counter across the front
  const counter=(y=104)=>`<rect x="0" y="${y}" width="200" height="${140-y}" fill="${A.wood}"/><rect x="0" y="${y}" width="200" height="5" fill="${A.woodDeep}"/><path d="M0,${y} H200" stroke="${I}" stroke-width="2"/>`+ln(`M10,${y+15} H54 M78,${y+13} H128 M146,${y+21} H192 M24,${y+27} H86`,A.woodDeep,1.2);
  // green tarp edge with a scallop (market roof)
  const tarp=(y=14,c=A.green,cd=A.greenDeep)=>{let sc='';for(let i=10;i>0;i--)sc+=` Q${i*20-10},${y+9} ${i*20-20},${y}`;return S(`M-2,-2 H202 V${y} H200${sc} H-2 Z`,c,cd,2,'0,-3')+ln(Array.from({length:9},(_,i)=>`M${i*20+20},${y} V${y-6}`).join(' '),cd,1);};
  const garland=(x,y,len=30,n=7)=>{let s=ln(`M${x},${y} V${y+len}`,A.leafDeep,1.2);for(let i=0;i<n;i++){const yy=y+3+i*(len-3)/(n-1);s+=`<circle cx="${x}" cy="${yy.toFixed(1)}" r="3.2" fill="${i%2?A.marigold:A.marigoldDeep}" stroke="${I}" stroke-width="1"/>`;}return s+`<circle cx="${x}" cy="${y+len+4}" r="2.4" fill="${A.rose}" stroke="${I}" stroke-width="1"/>`;};
  const bulbs=(x1,x2,y,sag=6,n=8)=>{let s=ln(`M${x1},${y} Q${(x1+x2)/2},${y+sag*2} ${x2},${y}`,IS,1);for(let i=1;i<n;i++){const t=i/n,px=x1+(x2-x1)*t,py=y+sag*4*t*(1-t);s+=g(`<circle cx="${px.toFixed(1)}" cy="${(py+2.5).toFixed(1)}" r="2.2" fill="${A.marigoldLight}" stroke="${I}" stroke-width="1"/>`,'ar-glow','',K.d((i*.37)%2));}return s;};
  const stool=(x,y,c,cd)=>g(S('M-11,-16 H11 L9,-12 H-9 Z',c,cd,1.6,'0,-1')+o('M-8,-12 L-10,0 M8,-12 L10,0 M-9,-6 H9','none',1.6)+`<path d="M-9,-12 L-10,0 M9,-12 L10,0" stroke="${c}" stroke-width="2.4"/>`+o('M-8,-12 L-10,0 M8,-12 L10,0','none',.8),'',`translate(${x},${y})`);
  /* ---- props ---- */
  const plateP=(x,y,s=1,food='')=>g(shadow(0,5,28,4)+S(ep(0,0,26,7.5),A.steel,A.steelDeep,2/s,'-2,-1.5')+o(ep(0,-.8,18,4.6),A.whiteDeep,1.2/s)+food,'',`translate(${x},${y}) scale(${s})`);
  const riceP=()=>S('M-15,-1 Q-14,-15 0,-16 Q14,-15 15,-1 Q0,2 -15,-1 Z',A.white,A.whiteDeep,1.8,'-2,-1')+ln('M-8,-8 l1.6,-.6 M-2,-11 l1.6,.5 M3,-6 l1.5,-.7 M7,-10 l1.4,.6 M-6,-4 l1.6,.3',IS,1);
  const fishP=(x,y,s=1)=>g(S('M24,0 L42,-14 Q37,0 42,14 Z',A.steelDeep,A.steelDeep,2/s,'0,0')+S('M-12,-14 Q0,-25 12,-13 Z',A.roseLight,A.rose,1.6/s,'-1,-1')+
    S('M-40,0 C-28,-21 10,-22 27,-4 L27,4 C10,22 -28,21 -40,0 Z',A.steel,A.steelDeep,2/s,'-3,-4')+f('M-36,4 C-24,15 8,16 25,5 C8,12 -24,11 -36,4 Z',A.white,'opacity=".8"')+
    ln('M-24,-10 Q-19,0 -24,10',I,1.6/s)+ln('M-12,-6 q3,3 0,6 M-4,-9 q3,3.5 0,7 M4,-8 q3,3 0,6 M12,-5 q2.6,2.6 0,5 M-4,2 q3,3 0,6 M6,2 q2.6,2.6 0,5',A.steelDeep,1.1/s)+
    S('M-6,13 Q2,22 9,12 Z',A.roseLight,A.rose,1.4/s,'-1,-1')+`<circle cx="-31" cy="-3" r="3.2" fill="${I}"/><circle cx="-31.8" cy="-4" r="1" fill="${A.paperLight}"/>`+ln('M-40,0 l4,2',I,1.4/s),'',`translate(${x},${y}) scale(${s})`);
  const mangoP=(x,y,s=1,rot=0)=>g(S('M0,-12 Q14,-12 13,2 Q10,12 -2,10 Q-12,6 -10,-4 Q-8,-12 0,-12 Z',A.marigold,A.marigoldDeep,2/s)+f('M-7,-6 Q-9,-2 -7,1',A.marigoldLight)+ln('M-6,-7 Q-8,-3 -7,0',A.marigoldLight,1.6)+S('M0,-12 Q4,-18 10,-17 Q6,-12 0,-12 Z',A.leaf,A.leafDeep,1.4/s,'-1,-1'),'',`translate(${x},${y}) scale(${s}) rotate(${rot})`);
  const chilliP=(x,y,s=1,rot=0,c=A.rose,cd=A.roseDeep)=>g(S('M-16,-4 Q0,10 18,-6 Q22,-10 18,-12 Q4,0 -14,-10 Z',c,cd,2/s,'0,-2')+ln('M-9,-5 Q2,0 11,-6',A.roseLight,1.3,'opacity=".8"')+o('M-15,-7 Q-20,-12 -18,-16','none',4/s)+`<path d="M-15,-7 Q-20,-12 -18,-16" fill="none" stroke="${A.leaf}" stroke-width="${2.2/s}" stroke-linecap="round"/>`+S('M-16,-9 Q-12,-13 -9,-9 Q-12,-6 -16,-9 Z',A.leaf,A.leafDeep,1.3/s,'0,-1'),'',`translate(${x},${y}) scale(${s}) rotate(${rot})`);
  const glassP=(x,y,s=1,fill=A.sky,cls='')=>{const id=K.uid('q');const d='M-10,-22 L-8,2 L8,2 L10,-22 Z';return g(shadow(0,3,11,2.4)+`<clipPath id="${id}"><path d="${d}"/></clipPath>`+f(d,A.skyLight)+`<g clip-path="url(#${id})">${g(`<rect x="-12" y="-14" width="24" height="18" fill="${fill}"/>`,cls)}<rect x="3" y="-24" width="10" height="28" fill="${A.skyDeep}" opacity=".35"/></g>`+ln('M-6,-18 L-5,-3',A.paperLight,1.6)+o(d,'none',2/s)+o(ep(0,-22,10,2),'none',1.4/s),'',`translate(${x},${y}) scale(${s})`);};
  const cupP=(x,y,s=1)=>{const id=K.uid('q');const d='M-9,-18 L-7,2 L7,2 L9,-18 Z';return g(o(ep(0,3,15,3.4),A.white,1.6/s)+`<clipPath id="${id}"><path d="${d}"/></clipPath>`+f(d,A.skyLight)+`<g clip-path="url(#${id})"><rect x="-12" y="-12" width="24" height="16" fill="${A.brick}"/><rect x="-12" y="-12" width="24" height="2.4" fill="${A.brickLight}"/><rect x="3" y="-20" width="10" height="24" fill="${A.brickDeep}" opacity=".35"/></g>`+o(d,'none',2/s)+o(ep(0,-18,9,1.8),'none',1.3/s),'',`translate(${x},${y}) scale(${s})`);};
  const steamP=(x,y,s=1)=>g([0,1,2].map(i=>g(`<path d="M${(i-1)*7},0 q-4,-6 0,-11 q4,-5 0,-11" fill="none" stroke="${A.paperLight}" stroke-width="3" stroke-linecap="round" opacity=".95"/>`+`<path d="M${(i-1)*7},0 q-4,-6 0,-11 q4,-5 0,-11" fill="none" stroke="${IS}" stroke-width=".8" stroke-linecap="round" opacity=".35"/>`,'ar-steam','',K.d(i*.8))).join(''),'',`translate(${x},${y}) scale(${s})`);
  // taka note: colour by value, a watermark oval with the drawn taka sign, the value in two corners
  const noteP=(x,y,val='100',rot=0,cls='',dl=0)=>{const c={10:[A.roseLight,A.rose],20:[A.leafLight,A.leaf],50:[A.marigoldLight,A.marigoldDeep],100:[A.denimLight,A.denim],500:[A.greenLight,A.green]}[val]||[A.leafLight,A.leaf];
    return g(g(o('M-22,-12 H22 V12 H-22 Z',c[0],2)+`<rect x="-19" y="-9" width="38" height="18" fill="none" stroke="${c[1]}" stroke-width="1" stroke-dasharray="2 1.5" rx="1"/>`+o(ep(7,0,6.5,7),A.paperLight,1.1)+taka(7,4.2,.75,c[1])+tx(-12,-1,val,7,I)+tx(13,10.4,val,5.5,IS)+ln('M-17,4 H-4 M-17,7.5 H-8',c[1],1),'',`rotate(${rot})`),cls,`translate(${x},${y})`,K.d(dl));};
  const coinP=(x,y,val='5',s=1,cls='',dl=0)=>g(o(ep(0,2.2,10,3.4),A.steelDeep,1.6)+S(cp(0,0,10),A.steel,A.steelDeep,1.8,'-1.5,-1.5')+`<circle cx="0" cy="0" r="7.2" fill="none" stroke="${A.steelDeep}" stroke-width="1" stroke-dasharray="1.2 1.6"/>`+tx(0,4.2,val,11,I),cls,`translate(${x},${y}) scale(${s})`,K.d(dl));
  const basketP=(x,y,w=40,s=1)=>g(S(`M${-w},-4 Q${-w+2},22 0,24 Q${w-2},22 ${w},-4 Z`,A.creamDeep,A.wood,2/s,'-3,-3')+ln(`M${-w+4},4 Q0,12 ${w-4},4 M${-w+8},12 Q0,19 ${w-8},12 M${-w*.5},-3 L${-w*.45},21 M0,-3 V23 M${w*.5},-3 L${w*.45},21`,A.woodDeep,1.1)+o(`M${-w-2},-5 Q0,-9 ${w+2},-5`,'none',3/s),'',`translate(${x},${y}) scale(${s})`);
  const tagP=(x,y,inner,s=1)=>g(S('M-20,-12 H12 L22,0 L12,12 H-20 Z',A.paperLight,A.paperDeep,2/s,'-2,-2')+`<circle cx="14" cy="0" r="2.4" fill="${A.paper}" stroke="${I}" stroke-width="1.2"/>`+inner,'',`translate(${x},${y}) scale(${s})`);
  const flowersBucket=(x,y,c=A.rose,cd=A.roseDeep)=>g(shadow(0,1,14,3)+S('M-12,-16 H12 L9,0 H-9 Z',A.steel,A.steelDeep,1.8)+[-8,-2,4,9,-5,3].map((px,i)=>S(cp(px,i>3?-26:-20,i>3?4.4:5),i%3===2?A.marigold:c,i%3===2?A.marigoldDeep:cd,1.4,'-1,-1')).join('')+ln('M-10,-12 H10',A.steelDeep,1),'',`translate(${x},${y})`);
  return {K,A,I,IS,o,f,ln,cp,ep,S,g,tx,shadow,taka,price,people,think,star4,heart,lane,ground,counter,tarp,garland,bulbs,stool,plateP,riceP,fishP,mangoP,chilliP,glassP,cupP,steamP,noteP,coinP,basketP,tagP,flowersBucket};
}

// a person's hand/shoulder point in scene coords: x + px*s, y + py*s
const at=(x,y,s,px,py)=>[+(x+px*s).toFixed(1),+(y+py*s).toFixed(1)];

/* painted tin number plate hanging from its nail at (0,0); a plain round biscuit; plates with that many biscuits below */
const plateP=(h,n,c,cd,ink)=>h.ln('M0,0 V8',h.I,1.4)+h.S('M-17,8 H17 V42 H-17 Z',c,cd,2,'-2,-2')+h.tx(0,33,String(n),String(n).length>1?19:22,ink||h.A.paperLight);
const biscuitP=(h,x,y,r)=>h.g(h.S(h.cp(0,0,r),h.A.marigold,h.A.marigoldDeep,1.5,'-1,-1')+h.f(h.cp(-r*.35,-r*.2,r*.14),h.A.marigoldDeep)+h.f(h.cp(r*.35,r*.2,r*.14),h.A.marigoldDeep)+h.f(h.cp(r*.1,-r*.45,r*.14),h.A.marigoldDeep),'',`translate(${x},${y})`);
const countPlates=ns=>{const h=H(),A=h.A,cols=[[A.green,A.greenDeep],[A.brick,A.brickDeep],[A.denim,A.denimDeep]];
  let s=h.counter(84)+h.ln('M0,14 H200',h.I,1.4);
  ns.forEach((n,i)=>{const x=200*(i+.5)/ns.length,per=n>6?4:3,step=ns.length>2?14:16;
    s+=h.g(plateP(h,n,cols[i][0],cols[i][1]),'ar-sway',`translate(${x},14)`,`animation-duration:${4+i*.4}s;animation-delay:${-i*.7}s`);
    for(let k=0;k<n;k++){const row=Math.floor(k/per),inRow=Math.min(per,n-row*per);s+=biscuitP(h,x+(k%per-(inRow-1)/2)*step,95+row*15,6);}});
  return s;};
const SCN={
/* ---------- food ---------- */
fish:[BGC.sky,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  // a village pond with brick ghat steps; a big rui fish swimming
  let s=`<path d="M0,40 Q30,26 60,36 Q90,24 120,34 Q160,22 200,34 V52 H0 Z" fill="${A.leafLight}" stroke="${IS}" stroke-width="1.2" opacity=".9"/>`;
  s+=`<rect x="0" y="50" width="200" height="90" fill="${A.sky}"/>`+`<path d="M0,50 H200" stroke="${I}" stroke-width="1.5"/>`;
  s+=S('M0,50 H34 L40,62 H0 Z',A.brick,A.brickDeep,1.6,'0,-1')+S('M0,62 H40 L46,76 H0 Z',A.brick,A.brickDeep,1.6,'0,-1')+ln('M10,56 h8 M22,68 h10 M6,70 h6',A.brickDeep,1)+f('M0,76 H46 L50,84 H0 Z',A.skyDeep,'opacity=".45"');
  s+=ln('M60,70 q8,-3 16,0 M150,64 q8,-3 16,0 M120,120 q8,-3 16,0 M30,110 q8,-3 16,0 M168,104 q6,-2 12,0',A.skyDeep,1.4);
  s+=g(h.fishP(0,0,1.45),'ar-float','translate(112,92)');
  s+=[0,1,2].map(i=>g(o(h.cp(0,0,2.4+i*.5),A.skyLight,1.2),'ar-zz',`translate(${56-i*3},${84-i*8})`,Art.kit.d(i*.7))).join('');
  s+=g(S('M-10,0 Q0,-6 10,0 Q0,4 -10,0 Z',A.leaf,A.leafDeep,1.4,'-1,-1')+ln('M-8,0 H8',A.leafDeep,1),'','translate(172,54)');
  return s;}],
egg:[BGC.leaf,()=>{const h=H(),{A,I,IS,o,f,ln,S,g,ep}=h;
  let s=h.counter(100);
  // a basket of desi eggs, one big egg in front, a fried egg on a plate
  const egg=(x,y,s2,c,cd)=>S(`M${x},${y-11*s2} C${x+9*s2},${y-11*s2} ${x+9.5*s2},${y+9*s2} ${x},${y+9*s2} C${x-9.5*s2},${y+9*s2} ${x-9*s2},${y-11*s2} ${x},${y-11*s2} Z`,c,cd,2,'-1.5,-1.5');
  s+=h.shadow(70,122,40,4);
  s+=[[-26,-4],[-10,-8],[6,-6],[22,-4],[-18,4],[0,2],[16,4]].map(([x,y],i)=>egg(70+x,100+y,1,i%3===1?A.brickLight:A.white,i%3===1?A.brick:A.whiteDeep)).join('');
  s+=h.basketP(70,108,40,1);
  s+=h.shadow(150,103,18,3.5)+g(g(egg(0,0,2,A.white,A.whiteDeep)+ln('M-7,-8 Q-9,-2 -7,3',A.paperLight,2.2)+ln('M5,8 l1.5,-1 M8,-2 l1,1.2',IS,1),'ar-wiggle'),'','translate(150,84)');
  s+=h.plateP(152,124,.95,f('M-14,-2 Q-17,-8 -9,-9 Q-4,-13 3,-10 Q12,-11 12,-4 Q9,2 -2,1 Q-12,2 -14,-2 Z',A.white)+o('M-14,-2 Q-17,-8 -9,-9 Q-4,-13 3,-10 Q12,-11 12,-4 Q9,2 -2,1 Q-12,2 -14,-2 Z','none',1.6)+S(h.cp(-2,-5,4.6),A.marigold,A.marigoldDeep,1.6,'-1,-1'));
  return s;}],
fruit:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g,cp}=h;
  let s=h.tarp(16)+h.garland(30,20,26)+h.garland(170,20,26)+h.counter(108);
  s+=h.shadow(100,124,52,4);
  // bananas, guavas, lychees and mangoes heaped in a wide basket
  const banana=(x,y,r)=>g(S('M-16,-6 Q-4,10 16,-4 Q18,0 15,3 Q-4,16 -18,-3 Z',A.marigoldLight,A.marigold,1.8,'-1,-2')+ln('M-12,-2 Q-2,7 12,0',A.marigoldDeep,1)+`<path d="M-16,-6 l-3,-2 l0,4 Z" fill="${A.leafDeep}" stroke="${I}" stroke-width="1"/>`,'',`translate(${x},${y}) rotate(${r})`);
  s+=banana(78,86,-18)+banana(84,93,-6);
  s+=S(cp(112,90,8),A.leafLight,A.leaf,1.8,'-1.5,-1.5')+S(cp(126,92,8),A.leafLight,A.leaf,1.8,'-1.5,-1.5')+ln('M110,84 l2,-3 M124,86 l2,-3',A.leafDeep,1.4);
  s+=[[136,84],[142,90],[132,92],[146,84]].map(([x,y])=>S(cp(x,y,4),A.rose,A.roseDeep,1.4,'-1,-1')).join('')+ln('M136,80 Q140,72 146,74',A.leafDeep,1.2);
  s+=g(h.mangoP(0,0,1.5,-10),'ar-float','translate(56,90)')+h.mangoP(100,92,1.3,8);
  s+=h.basketP(100,108,52,1);
  return s;}],
spicy:[BGC.rose,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h,K=h.K;
  let s=h.lane(118,{time:'afternoon'});
  const x=72,y=130,sc=.84;
  s+=h.people('rahim',x,y,sc,{mouth:'tongue',eyes:'droop',arms:{r:[20,-72],l:[-24,-80]},armCls:{l:'ar-wave'}});
  const [hx,hy]=at(x,y,sc,20,-72);
  s+=h.chilliP(hx+6,hy-2,.55,-70);
  // heat: three soft flames over the head and sweat drops
  const fl=(fx,fy,s2,dl)=>g(g(S('M0,0 Q-9,-6 -4,-16 Q-2,-10 0,-20 Q3,-11 6,-14 Q9,-5 0,0 Z',A.marigold,A.marigoldDeep,1.6/s2,'-1,0')+f('M0,-3 Q-4,-6 -2,-10 Q0,-8 1,-12 Q4,-6 0,-3 Z',A.marigoldLight),'ar-glow','',K.d(dl)),'',`translate(${fx},${fy}) scale(${s2})`);
  s+=fl(x-14,y-90,.8,0)+fl(x+2,y-96,1,.5)+fl(x+18,y-90,.8,1);
  s+=g(o('M0,0 Q-3,5 0,7 Q3,5 0,0 Z',A.skyLight,1.2),'ar-fall',`translate(${x-16},${y-80})`);
  s+=h.shadow(150,120,30,4)+h.chilliP(150,100,2.2,-14);
  return s;}],
sweet:[BGC.rose,()=>{const h=H(),{A,I,IS,o,f,ln,S,g,cp,ep}=h;
  let s=h.counter(104);
  // sweet-shop box behind, a clay bowl of roshogolla in syrup, chomchom on a leaf
  s+=g(S('M-26,-18 H26 V12 H-26 Z',A.paperLight,A.paperDeep,2,'-3,-2')+`<rect x="-26" y="-18" width="52" height="8" fill="${A.rose}" stroke="${I}" stroke-width="2"/>`+ln('M-2,-18 V12 M2,-18 V12',A.roseDeep,1.1)+ln('M-20,2 h10 M-20,6 h6',IS,1),'','translate(150,86)');
  s+=h.shadow(86,122,44,4);
  s+=S('M-40,-6 Q-38,20 0,22 Q38,20 40,-6 Z'.replace(/(-?\d+),(-?\d+)/g,(m,a,b)=>`${+a+86},${+b+104}`),A.brick,A.brickDeep,2,'-4,-3');
  s+=o(ep(86,98,40,7),A.marigoldLight,2);
  s+=[[-22,-2],[-8,-4],[8,-4],[22,-2],[0,-12],[-15,-11],[15,-11]].map(([x,y])=>S(cp(86+x,98+y,8),A.white,A.whiteDeep,1.6,'-1.5,-1.5')+f(ep(86+x-3,98+y-3,2,1.4),A.paperLight)).join('');
  s+=ln('M54,104 Q86,114 118,104',A.brickDeep,1.2);
  s+=g(S('M-22,0 Q0,-12 24,0 Q0,10 -22,0 Z',A.leaf,A.leafDeep,1.6,'-1,-2')+ln('M-18,0 H20',A.leafDeep,1)+S(ep(-6,-3,8,4),A.brickLight,A.brick,1.4,'-1,-1')+S(ep(9,-2,8,4),A.creamDeep,A.wood,1.4,'-1,-1'),'','translate(158,120)');
  s+=h.star4(48,44,6)+h.star4(128,40,5,.8)+h.star4(108,60,3.5,1.6);
  return s;}],
hungry:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(118,{time:'afternoon'});
  const x=66,y=132,sc=.98;
  s+=h.people('tuhin',x,y,sc,{mouth:'frown',eyes:'droop',arms:{l:[-5,-38],r:[5,-38]}});
  // tummy rumble
  s+=g(ln('M-12,0 l3,-3 l3,3 l3,-3 l3,3 l3,-3 l3,3 l3,-3 l3,3',A.roseDeep,1.8),'ar-glow',`translate(${x+18},${y-36})`);
  // dreaming of a plate of rice and fish
  s+=h.think(142,44,64,42,h.plateP(142,52,.8,h.riceP()+g(h.fishP(0,0,.28),'','translate(13,-6)')),x+16,y-96);
  return s;}],
thirsty:['#F5E3C2',()=>{const h=H(),{A,I,IS,o,f,ln,S,g,cp}=h;
  let s=h.lane(118,{wires:false,time:'noon'});
  // hot noon sun with still rays
  s+=g(Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return ln(`M${(Math.cos(a)*17).toFixed(1)},${(Math.sin(a)*17).toFixed(1)} L${(Math.cos(a)*24).toFixed(1)},${(Math.sin(a)*24).toFixed(1)}`,A.marigoldDeep,2.2);}).join('')+S(cp(0,0,13),A.marigold,A.marigoldDeep,2,'-2,-2'),'ar-glow','translate(30,30)');
  s+=ln('M64,30 q3,-4 0,-8 q-3,-4 0,-8 M78,38 q3,-4 0,-8 q-3,-4 0,-8',A.marigoldDeep,1.4,'opacity=".7"');
  const x=78,y=132,sc=.84;
  s+=h.people('babul',x,y,sc,{mouth:'tongue',eyes:'droop',arms:{r:[8,-84],l:[-16,-34]}});
  s+=g(o('M0,0 Q-3,5 0,7 Q3,5 0,0 Z',A.skyLight,1.2),'ar-fall',`translate(${x-12},${y-72})`)+g(o('M0,0 Q-3,5 0,7 Q3,5 0,0 Z',A.skyLight,1.2),'ar-fall',`translate(${x+14},${y-80})`,Art.kit.d(.5));
  // a cool glass of water on a stool, glinting
  s+=h.stool(158,118,A.green,A.greenDeep)+h.glassP(158,100,1.4,A.sky,'ar-fillup')+h.star4(176,72,4,.4,A.skyLight);
  return s;}],
full:[BGC.leaf,()=>{const h=H(),{A,I,IS,o,f,ln,S,g,ep}=h;
  let s=h.lane(116,{time:'evening'});
  const x=78,y=128,sc=.84;
  // a wooden bench, sitting back, hands on a full belly; an empty plate beside
  const by=Math.round(y-26*sc);
  s+=h.K.sp('shafiq',x,y,sc,{sit:1,eyes:'closed',mouth:'smile',arms:{l:[-6,-44],r:[8,-42]},cls:'ar-breathe'});
  s+=S(`M48,${by} H170 V${by+6} H48 Z`,A.wood,A.woodDeep,2,'0,-1.5')+o(`M56,${by+6} V${y-2} M162,${by+6} V${y-2}`,'none',2.4);
  s+=h.plateP(124,by-3,.8,ln('M-12,-2 H8 M-8,-5 l-2,-3 M-4,-5 l-1,-3 M0,-5 l0,-3 M4,-5 l1,-3 M-8,1 l-2,3 M-4,1 l-1,3 M0,1 l0,3 M4,1 l1,3',IS,1.3)+o('M8,-2 l6,-4 v8 Z',A.whiteDeep,1.1)+o(h.cp(-14,-2,2.6),A.whiteDeep,1.1));
  s+=h.glassP(152,by,.7,A.sky);
  s+=g(ln('M0,0 q6,-3 10,0 M2,-7 q6,-3 10,0',IS,1.6),'ar-float',`translate(${x+14},${y-74*sc})`);
  return s;}],
delicious:[BGC.rose,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(118,{time:'afternoon'});
  const x=74,y=132,sc=.86;
  s+=h.people('rina',x,y,sc,{mood:'happy',eyes:'happy',mouth:'big',arms:{r:[5,-68],l:[-16,-34]},cls:' '});
  s+=h.heart(x+24,y-92,.55,'ar-zz',0)+h.heart(x+34,y-78,.42,'ar-zz',1.2);
  s+=h.star4(x-26,y-94,5,.3)+h.star4(x-34,y-70,3.5,1);
  // a small table with a plate of rice, fish curry and a chilli
  s+=S('M118,104 H186 V110 H118 Z',A.wood,A.woodDeep,2,'0,-1.5')+o('M124,110 V128 M180,110 V128','none',2.4);
  s+=h.plateP(152,98,.95,h.riceP()+g(h.fishP(0,0,.26),'','translate(12,-4)'));
  s+=h.steamP(146,80,.7);
  return s;}],
eat:[BGC.paper,()=>{const h=H(),{A,I,IS,o,f,ln,S,g,ep}=h;
  let s=h.lane(110,{time:'afternoon'});
  const x=84,y=134,sc=.86;
  // eating rice by hand at a table: right hand to the mouth
  s+=h.K.sp('rahim',x,y,sc,{mouth:'o',arms:{l:[-6,-36],r:[3,-68]},armCls:{r:'ar-gest'}});
  s+=`<rect x="20" y="102" width="160" height="38" fill="${A.wood}"/><rect x="20" y="102" width="160" height="5" fill="${A.woodDeep}"/>`+o('M20,102 H180','none',2)+o('M20,102 V140 M180,102 V140','none',2)+ln('M30,118 H80 M110,124 H170',A.woodDeep,1.2);
  s+=h.plateP(108,104,1,h.riceP())+h.steamP(108,82,.6);
  s+=g(h.S(h.ep(0,0,12,4),A.white,A.whiteDeep,1.6,'-1,-1')+h.o(h.ep(0,-1,8,2.4),A.marigold,1.2),'','translate(152,102)');
  s+=h.glassP(46,104,.8,A.sky);
  return s;}],
cook:[BGC.brick,()=>{const h=H(),{A,I,IS,o,f,ln,S,g,ep}=h,K=h.K;
  let s=h.lane(116,{time:'evening',wires:false});
  const x=58,y=132,sc=.84;
  const hand=[38,-42];
  s+=h.people('didi',x,y,sc,{mood:'idle',arms:{r:hand,l:[-16,-34]}});
  const [hx,hy]=at(x,y,sc,...hand);
  // clay chula with a fire, a karai on top, steam
  s+=h.shadow(136,120,34,4);
  s+=S('M106,84 H166 L162,118 H110 Z',A.brick,A.brickDeep,2,'-3,0')+o('M126,118 V104 Q136,96 146,104 V118 Z',A.ink,1.6);
  s+=g(f('M136,118 Q128,112 131,104 Q134,108 136,100 Q139,108 141,104 Q144,112 136,118 Z',A.marigold)+f('M136,118 Q132,114 134,108 Q136,111 137,106 Q139,112 136,118 Z',A.marigoldLight),'ar-glow');
  s+=ln('M112,94 h8 M150,100 h8',A.brickDeep,1.1);
  s+=S('M104,78 Q106,96 136,96 Q166,96 168,78 Z',A.steelDeep,A.ink,2,'-2,-3')+o('M100,78 H172','none',3)+o('M100,78 q-6,0 -6,-4 M172,78 q6,0 6,-4','none',2);
  s+=o(`M${hx},${hy} L126,76`,'none',3.4)+`<path d="M${hx},${hy} L126,76" stroke="${A.wood}" stroke-width="1.6" stroke-linecap="round"/>`+S(ep(128,77,5,2.4),A.steel,A.steelDeep,1.4,'-1,-1');
  s+=h.steamP(146,64,.9);
  return s;}],
/* ---------- money and shopping ---------- */
bill:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.counter(108);
  // the bill: three items, a line, the total in taka (Latin digits)
  const b=S('M-26,-48 H26 V40 L20,36 L14,40 L8,36 L2,40 L-4,36 L-10,40 L-16,36 L-22,40 L-26,36 Z',A.paperLight,A.paperDeep,2,'-3,-2')+
    ln('M-18,-36 h18 M-18,-22 h14 M-18,-8 h16',IS,2)+h.tx(14,-32.5,'30',10,I)+h.tx(14,-18.5,'40',10,I)+h.tx(14,-4.5,'50',10,I)+
    `<path d="M-20,4 H22" stroke="${I}" stroke-width="1.6" stroke-dasharray="3 2"/>`+h.price(2,22,'120',15,I)+`<path d="M-18,28 H22" stroke="${A.rose}" stroke-width="2" stroke-linecap="round"/>`;
  s+=h.shadow(92,118,40,4);
  s+=g(b,'ar-float','translate(92,64)');
  s+=h.cupP(156,116,1.05)+h.steamP(156,86,.6);
  s+=g(S('M-2,-24 H2 L2,6 L0,10 L-2,6 Z',A.marigold,A.marigoldDeep,1.4,'-1,0'),'', 'translate(40,114) rotate(70)');
  return s;}],
money:[BGC.green,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.counter(104);
  // a fan of taka notes and a few steel coins
  s+=h.shadow(92,112,52,5);
  s+=g(h.noteP(0,0,'20',-16),'','translate(62,78) scale(1.4)')+g(h.noteP(0,0,'50',-4),'','translate(94,70) scale(1.4)')+g(g(h.noteP(0,0,'100',10),'','scale(1.4)'),'ar-float','translate(126,78)');
  s+=g(h.noteP(0,0,'10',4),'','translate(70,106) scale(1.3)');
  s+=h.coinP(150,112,'5')+h.coinP(150,104,'5')+h.coinP(150,96,'5')+h.coinP(170,114,'2')+h.coinP(132,118,'1',.9);
  return s;}],
price:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.tarp(14)+h.counter(110);
  // a basket of mangoes with a hanging price tag
  s+=h.shadow(72,124,46,4);
  s+=[[-22,-6],[0,-10],[22,-6],[-11,-18],[11,-18]].map(([x,y])=>h.mangoP(72+x,104+y,1.05,x*.4)).join('');
  s+=h.basketP(72,108,40);
  s+=g(ln('M0,-20 V12',I,1.4)+h.tagP(-17.5,15,h.price(-4,4,'?',13),1.25),'ar-sway','translate(146,34)');
  s+=h.mangoP(150,96,1.2,10)+h.tx(150,130,'1 kg',9,A.paperLight);
  return s;}],
bargain:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h,K=h.K;
  let s=h.tarp(14)+h.bulbs(0,200,16,5,10)+h.garland(16,22,22)+h.garland(184,22,22);
  s+=h.ground(120);
  s+=h.flowersBucket(98,118,A.rose,A.roseDeep);
  s+=h.people('tourist',40,134,.74,{mood:'talk'})+h.people('babul',162,134,.74,{mood:'think',flip:true});
  // 25 is struck out, 20 appears below (the day 9 bargain): the price comes down
  s+=g(h.tagP(0,0,h.price(-4,4,'25',11)),'','translate(100,42)');
  s+=g(ln('M-20,0 H16',A.roseDeep,3),'ar-cross','translate(98,43)');
  s+=g(h.tagP(0,0,h.price(-4,4,'20',11)),'ar-later','translate(100,76)');
  s+=g(o('M0,0 l-5,-6 h10 Z',A.green,1.4),'ar-nu','translate(128,64)');
  return s;}],
buy:[BGC.rose,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h,K=h.K;
  let s=h.tarp(14)+h.bulbs(0,200,16,5,10);
  s+=h.ground(122);
  const x=52,y=132,sc=.84;
  const cust=h.people('nusrat',x,y,sc,{mood:'talk',arms:{r:[30,-48],l:[-18,-34]}});
  s+=h.K.sp('babul',156,122,.74,{mood:'happy',eyes:'happy',mouth:'smile',arms:{l:[-28,-48],r:[16,-34]}});
  // seller behind a vegetable stall, customer hands over a note and holds a full bag
  s+=S('M118,92 H200 V124 H118 Z',A.wood,A.woodDeep,2,'0,-2')+ln('M124,104 H196 M124,114 H196',A.woodDeep,1.2);
  s+=[[130,86,A.leaf,A.leafDeep],[142,84,A.rose,A.roseDeep],[154,86,A.leaf,A.leafDeep],[184,86,A.marigold,A.marigoldDeep],[172,84,A.leafLight,A.leaf]].map(([x,y,c,cd])=>S(h.cp(x,y,6),c,cd,1.6,'-1,-1')).join('');
  s+=cust;
  const [lx,ly]=at(x,y,sc,-18,-34);
  s+=g(S('M-12,0 H12 L14,22 H-14 Z',A.cream,A.creamDeep,2,'-2,-2')+o('M-7,0 Q0,-10 7,0','none',2)+S(h.cp(-5,-3,4),A.leaf,A.leafDeep,1.3,'-1,-1')+S('M2,-2 L10,-12 L12,-10 L6,0 Z',A.marigold,A.marigoldDeep,1.3,'-1,0')+ln('M-8,10 H8',A.creamDeep,1.2),'',`translate(${lx},${ly+2})`);
  const [rx,ry]=at(x,y,sc,30,-48);
  s+=g(h.noteP(0,0,'50',0),'ar-give',`translate(${rx+4},${ry-4}) scale(.7)`);
  return s;}],
/* ---------- numbers ---------- */
numbers:[BGC.sky,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h,K=h.K;
  let s=h.lane(118,{time:'noon',wires:false});
  // five painted tin number plates hanging from a wire
  s+=ln('M0,26 Q100,40 200,26',I,1.4);
  const cols=[[A.green,A.greenDeep],[A.brick,A.brickDeep],[A.denim,A.denimDeep],[A.marigold,A.marigoldDeep],[A.leaf,A.leafDeep]];
  s+=['1','2','3','4','5'].map((n,i)=>{const x=24+i*38,y=30+(i===2?4:i%4===0?0:3);const c=cols[i];
    return g(ln('M0,0 V10',I,1.4)+S('M-16,10 H16 V44 H-16 Z',c[0],c[1],2,'-2,-2')+`<rect x="-12" y="14" width="24" height="26" rx="2" fill="none" stroke="${A.paperLight}" stroke-width="1" opacity=".7"/>`+h.tx(0,36,n,22,i===3?I:A.paperLight),'ar-sway',`translate(${x},${y})`,`animation-duration:${4+i*.4}s;animation-delay:${-i*.7}s`);}).join('');
  return s;}],
count:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h,K=h.K;
  let s=h.counter(98);
  // a child counts five mangoes on the counter: the numbers appear one by one
  const x=26,y=134,sc=.7;
  s+=h.K.sp('tuhin',x,y,sc,{mood:'talk',arms:{r:[32,-54],l:[-14,-34]}});
  s+=[0,1,2,3,4].map(i=>h.mangoP(58+i*29,90,1.05,(i%2?8:-8))).join('');
  s+=[0,1,2,3,4].map(i=>g(o(h.cp(0,0,9),A.paperLight,1.6)+h.tx(0,4.6,String(i+1),13,I),'ar-pop',`translate(${58+i*29},118)`,`animation-duration:5s;animation-delay:${i*.6}s`)).join('');
  return s;}],
/* the plates show exactly the numbers the word says, with that many biscuits under each */
numbers_1_3:[BGC.sky,()=>countPlates([1,2,3])],
numbers_4_5:[BGC.sky,()=>countPlates([4,5])],
numbers_6_8:[BGC.sky,()=>countPlates([6,7,8])],
numbers_9_10:[BGC.sky,()=>countPlates([9,10])],
seven_biscuits:[BGC.gold,()=>{const h=H();
  let s=h.counter(98)+h.K.sp('tuhin',26,134,.7,{mood:'talk',arms:{r:[32,-54],l:[-14,-34]}});
  for(let i=0;i<7;i++)s+=h.g(biscuitP(h,0,0,9),'ar-pop',`translate(${i<4?72+i*29:86+(i-4)*29},${i<4?92:117})`,`animation-duration:5s;animation-delay:${i*.4}s`);
  return s;}],
age_80:[BGC.gold,()=>{const h=H();
  return h.lane(118,{time:'afternoon'})+h.people('dadu',62,134,.92,{mood:'happy'})+h.g(plateP(h,'80',h.A.green,h.A.greenDeep),'ar-sway','translate(142,34) scale(1.35)');}],
/* ---------- family and people ---------- */
family:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(116,{time:'afternoon'});
  s+=h.people('dadu',38,132,.62)+h.people('shafiq',80,132,.68,{mood:'happy',eyes:'happy',mouth:'smile',arms:{r:[22,-36],l:[-16,-34]},cls:' '})+h.people('didi',122,132,.66,{mood:'happy',eyes:'happy',mouth:'smile',arms:{l:[-22,-36],r:[16,-34]},cls:' '})+h.people('tuhin',164,132,.54,{mood:'happy',arms:{l:[-18,-40],r:[16,-34]},cls:' '});
  s+=h.heart(100,26,1.1);
  return s;}],
mother:[BGC.rose,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(118,{time:'morning'});
  const x=84,y=132,sc=.86,cx=128,csc=.56;
  const [gx,gy]=at(cx,y,csc,-16,-36);
  s+=h.people('didi',x,y,sc,{mood:'happy',eyes:'happy',mouth:'smile',arms:{l:[-16,-34],r:[(gx-x)/sc,(gy-y)/sc]},cls:' '});
  s+=h.people('girl',cx,y,csc,{mood:'happy',arms:{l:[-16,-36],r:[16,-34]},cls:' '});
  s+=h.heart(150,40,.9);
  return s;}],
father:[BGC.sky,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(118,{time:'morning'});
  const x=82,y=132,sc=.88,cx=128,csc=.56;
  const [bx,by]=at(cx,y,csc,-10,-60);
  s+=h.people('man',x,y,sc,{mood:'happy',eyes:'happy',mouth:'smile',arms:{l:[-16,-34],r:[(bx-x)/sc,(by-y)/sc]},cls:' '});
  s+=h.people('boy',cx,y,csc,{mood:'happy',arms:{l:[-16,-36],r:[16,-34]},cls:' '});
  s+=h.heart(154,40,.9);
  return s;}],
brother:[BGC.sky,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(118,{time:'noon'});
  // two brothers, the older one's arm round the younger
  const x=80,y=132,sc=.74,cx=118,csc=.62;
  const [bx,by]=at(cx,y,csc,-8,-60);
  s+=h.people('boy',cx,y,csc,{mood:'happy',arms:{l:[-16,-36],r:[22,-50]},cls:' '});
  s+=h.people('man',x,y,sc,{mood:'happy',eyes:'happy',mouth:'big',arms:{l:[-16,-34],r:[(bx-x)/sc,(by-y)/sc]},cls:' '});
  // cricket bat
  s+=g(S('M-3,-30 H3 V4 Q0,7 -3,4 Z',A.cream,A.creamDeep,1.6,'-1,0')+o('M0,-30 V-40','none',2.6),'',`translate(${at(cx,y,csc,22,-50)[0]+4},${at(cx,y,csc,22,-50)[1]+4}) rotate(30)`);
  return s;}],
sister:[BGC.rose,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(118,{time:'noon'});
  const x=80,y=132,sc=.74,cx=118,csc=.62;
  const [bx,by]=at(cx,y,csc,-8,-60);
  s+=h.people('girl',cx,y,csc,{mood:'happy',arms:{l:[-16,-36],r:[18,-36]},cls:' '});
  s+=h.people('woman',x,y,sc,{mood:'happy',eyes:'happy',mouth:'big',arms:{l:[-16,-34],r:[(bx-x)/sc,(by-y)/sc]},cls:' '});
  s+=h.star4(150,40,6)+h.star4(44,38,4,1);
  return s;}],
child:[BGC.sky,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  // a child flying a kite from a Dhaka rooftop
  let s=`<path d="M0,96 H40 V82 H78 V92 H120 V76 H160 V88 H200 V120 H0 Z" fill="${A.paperDeep}" stroke="${IS}" stroke-width="1.2" opacity=".8"/>`+S('M128,70 H146 V80 H128 Z',A.skyLight,A.sky,1.4,'0,-1');
  s+=`<rect x="0" y="116" width="200" height="24" fill="${A.brickLight}"/><path d="M0,116 H200" stroke="${I}" stroke-width="1.5"/>`+ln('M0,122 H200',A.brick,1);
  const x=64,y=134,sc=.74;
  s+=h.people('girl',x,y,sc,{mood:'happy',arms:{r:[20,-84],l:[-16,-34]},cls:' '});
  const [hx,hy]=at(x,y,sc,20,-84);
  s+=ln(`M${hx},${hy} Q${hx+40},${hy-6} 148,40`,I,1);
  s+=g(S('M0,-16 L13,0 L0,16 L-13,0 Z',A.rose,A.roseDeep,2,'-2,-2')+o('M0,-16 V16 M-13,0 H13','none',1.2)+ln('M0,16 q-4,6 0,10 q4,5 0,10',I,1.2)+o('M-3,22 l3,2 l3,-2 Z M-3,32 l3,2 l3,-2 Z',A.marigold,1),'ar-sway','translate(148,28)');
  return s;}],
friend:[BGC.green,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(118,{time:'noon'});
  s+=h.people('rina',74,132,.8,{mood:'happy',arms:{r:[31,-90],l:[-16,-34]},armCls:{r:'ar-h5r'},cls:' '})+h.people('nusrat',126,132,.8,{mood:'happy',arms:{l:[-31,-90],r:[16,-34]},armCls:{l:'ar-h5l'},cls:' '});
  s+=h.star4(100,22,6)+h.star4(84,30,3.5,.8)+h.star4(116,30,3.5,1.4);
  return s;}],
married:[BGC.rose,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s='';
  // a wedding stage: marigold strings, the couple with flower garlands
  s+=`<rect x="0" y="0" width="200" height="118" fill="${A.marigoldLight}" opacity=".6"/>`;
  for(let i=0;i<9;i++)s+=h.garland(12+i*22,0,i%2?30:22,i%2?8:6);
  s+=h.ground(118,A.brickLight);
  const gar=(x,y,sc)=>{const [ax,ay]=at(x,y,sc,-11,-60),[bx,by]=at(x,y,sc,11,-60),[cx,cy]=at(x,y,sc,0,-38);let r=ln(`M${ax},${ay} Q${cx},${cy+6} ${bx},${by}`,A.leafDeep,1.2);for(let i=0;i<=8;i++){const t=i/8,px=(1-t)*(1-t)*ax+2*t*(1-t)*cx+t*t*bx,py=(1-t)*(1-t)*ay+2*t*(1-t)*(cy+6)+t*t*by;r+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.8" fill="${i%2?A.marigold:A.paperLight}" stroke="${I}" stroke-width="1"/>`;}return r;};
  s+=h.people('bride',74,134,.82,{mood:'happy',eyes:'happy',mouth:'smile',arms:{l:[-16,-34],r:[16,-36]},cls:' '})+gar(74,134,.82);
  s+=h.people('shafiq',126,134,.84,{mood:'happy',eyes:'happy',mouth:'smile',arms:{l:[-16,-36],r:[16,-34]},cls:' '})+gar(126,134,.84);
  s+=h.heart(100,44,.7,'ar-float');
  return s;}],
age:[BGC.denim,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.lane(112,{time:'morning',wires:false});
  // the same family at three ages, each with a number
  s+=h.people('tuhin',38,112,.6,{mood:'happy',arms:{l:[-16,-36],r:[16,-36]},cls:' '})+h.people('shafiq',100,112,.74)+h.people('dadu',162,112,.72);
  s+=g(ln('M40,128 H160',A.denimDeep,2)+o('M160,124 l6,4 l-6,4 Z',A.denimDeep,1.2),'','');
  s+=[[38,'8'],[100,'35'],[162,'70']].map(([x,n])=>g(S('M-13,-9 H13 V9 H-13 Z',A.paperLight,A.paperDeep,1.8,'-1.5,-1.5')+h.tx(0,5,n,14,I),'',`translate(${x},127)`)).join('');
  return s;}],
home:[BGC.sky,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  let s=h.ground(116);
  // a Dhaka house: plaster storey on brick, green balcony, plants, lit door
  s+=`<path d="M164,116 Q150,60 182,40 Q206,30 206,116 Z" fill="${A.leafLight}" stroke="${IS}" stroke-width="1.2" opacity=".9"/>`;
  s+=S('M38,64 H142 V116 H38 Z',A.brick,A.brickDeep,2,'-4,0')+ln('M42,74 h12 M60,84 h14 M118,78 h12 M44,100 h10 M124,102 h12',A.brickDeep,1.1);
  s+=S('M42,26 H138 V64 H42 Z',A.cream,A.creamDeep,2,'-4,0')+S('M34,20 H146 V27 H34 Z',A.paperDeep,A.creamDeep,2,'0,-1');
  s+=o('M54,34 H74 V54 H54 Z',A.marigoldLight,1.6)+o('M64,34 V54',  'none',1.2)+o('M106,34 H126 V54 H106 Z',A.marigoldLight,1.6)+o('M116,34 V54','none',1.2);
  s+=S('M46,60 H134 V66 H46 Z',A.green,A.greenDeep,1.6,'0,-1')+ln('M52,60 V54 M60,60 V54 M68,60 V54 M112,60 V54 M120,60 V54 M128,60 V54 M48,54 H132',A.greenDeep,1.4);
  s+=g(S('M-5,0 H5 L4,6 H-4 Z',A.brick,A.brickDeep,1.2,'0,0')+S(h.cp(0,-4,5),A.leaf,A.leafDeep,1.2,'-1,-1'),'','translate(84,54)')+g(S('M-5,0 H5 L4,6 H-4 Z',A.brick,A.brickDeep,1.2,'0,0')+S(h.cp(0,-4,5),A.leaf,A.leafDeep,1.2,'-1,-1')+`<circle cx="2" cy="-6" r="1.6" fill="${A.rose}"/>`,'','translate(96,54)');
  s+=o('M78,116 V86 Q90,76 102,86 V116 Z',A.marigoldLight,2)+S('M78,116 V86 Q84,81 88,80 V116 Z',A.wood,A.woodDeep,1.6,'-1,0');
  s+=o('M48,80 H66 V96 H48 Z',A.marigoldLight,1.6)+o('M114,80 H132 V96 H114 Z',A.marigoldLight,1.6)+ln('M57,80 V96 M123,80 V96',I,1.2);
  s+=g(h.people('nusrat',0,0,.6,{arms:{l:[-16,-34],r:[16,-34]}}),'ar-walkin','translate(150,132)');
  return s;}],
market:[BGC.gold,()=>{const h=H(),{A,I,IS,o,f,ln,S,g}=h;
  // Shahbag flower market at dusk: tarp roof, bulbs, marigold strings, flower buckets, plastic stools
  let s=`<path d="M0,10 Q40,0 80,8 Q120,-2 160,6 Q190,0 200,6 V40 H0 Z" fill="${A.leafLight}" stroke="${IS}" stroke-width="1.2" opacity=".8"/>`;
  s+=h.tarp(30,A.green,A.greenDeep)+h.bulbs(0,200,32,5,12);
  s+=h.ground(114);
  s+=`<rect x="0" y="40" width="200" height="74" fill="${A.brickLight}" opacity=".6"/>`;
  for(let i=0;i<8;i++)s+=h.garland(14+i*25,36,i%2?30:24,i%2?8:7);
  s+=S('M118,84 H196 V110 H118 Z',A.wood,A.woodDeep,2,'0,-2');
  s+=h.flowersBucket(132,84,A.rose,A.roseDeep)+h.flowersBucket(156,84,A.marigold,A.marigoldDeep)+h.flowersBucket(180,84,A.paperLight,A.paperDeep);
  s+=h.flowersBucket(18,124,A.rose,A.roseDeep)+h.stool(48,128,A.rose,A.roseDeep)+h.stool(178,130,A.green,A.greenDeep);
  s+=h.people('woman',92,132,.72,{mood:'talk',arms:{l:[-16,-34],r:[30,-52]}});
  return s;}],
};

for(const k in SCN)Art.register(k,SCN[k][0],SCN[k][1]);
Art.scenes2=Object.keys(SCN);
})();

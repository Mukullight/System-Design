/* System design notes — shared behaviour: sidebar, table of contents, copy buttons,
   previous/next links, card art, and the animated flow-diagram player (window.Flow). */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const body=document.body, root=body.dataset.root||'', cur=body.dataset.post||'';
const P=window.POSTS||[], C=window.CATS||[];
const href=s=>`${root}posts/${s}.html`;
const num=i=>String(i+1).padStart(2,'0');
window.B={$, $$, esc, rm, href, num};

/* ---------- sidebar ---------- */
const side=$('#side');
if(side){
  let i=0;
  const groups=C.map(c=>`<div class="sg"><p class="label sg-l">${esc(c)}</p>${P.filter(p=>p.c===c).map(p=>{const n=P.indexOf(p);return `<a class="pl" href="${href(p.s)}"${p.s===cur?' aria-current="page"':''} data-q="${esc((p.t+' '+p.d+' '+p.c+' '+(p.k||'')).toLowerCase())}"><span class="n">${num(n)}</span><span>${esc(p.t)}</span></a>${p.s===cur?'<nav class="toc" id="toc" aria-label="On this page"></nav>':''}`}).join('')}</div>`).join('');
  side.innerHTML=`<label class="label" for="sq">Search posts</label><input id="sq" type="search" placeholder="Try payments, DNS, cache" autocomplete="off"><a class="pl home" href="${root}index.html">All ${P.length} posts</a>${groups}<div class="side-foot">Notes on system design, built from ByteByteGo newsletter topics.</div>`;
  const q=$('#sq');
  q.addEventListener('input',()=>{const v=q.value.trim().toLowerCase();$$('.pl[data-q]',side).forEach(a=>{const ok=!v||a.dataset.q.includes(v);a.hidden=!ok;const t=a.nextElementSibling;if(t&&t.id==='toc')t.hidden=!!v});$$('.sg',side).forEach(g=>{g.hidden=!$$('.pl[data-q]',g).some(a=>!a.hidden)})});
  const toc=$('#toc');
  if(toc){
    const hs=$$('main h2[id]');
    toc.innerHTML=hs.map(h=>`<a href="#${h.id}">${esc(h.dataset.toc||h.textContent)}</a>`).join('');
    const links=$$('a',toc);
    const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}})},{rootMargin:'-20% 0px -70% 0px'});
    hs.forEach(h=>io.observe(h));
  }
  const a=$('.pl[aria-current]',side); if(a) setTimeout(()=>{a.scrollIntoView({block:'center'})},50);
  const btn=$('#menu'), scrim=$('#scrim');
  const set=o=>{side.classList.toggle('open',o);scrim&&scrim.classList.toggle('open',o);btn&&btn.setAttribute('aria-expanded',String(o))};
  btn&&btn.addEventListener('click',()=>set(!side.classList.contains('open')));
  scrim&&scrim.addEventListener('click',()=>set(false));
  side.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
}

/* ---------- reading progress ---------- */
const prog=$('.prog');
if(prog){const f=()=>{const h=document.documentElement;const p=h.scrollTop/((h.scrollHeight-h.clientHeight)||1);prog.style.width=(Math.min(1,Math.max(0,p))*100)+'%'};addEventListener('scroll',f,{passive:true});f()}

/* ---------- previous / next ---------- */
const pn=$('#pn');
if(pn&&cur){
  const i=P.findIndex(p=>p.s===cur), pv=P[i-1], nx=P[i+1];
  pn.innerHTML=(pv?`<a href="${href(pv.s)}"><span class="label">Previous · ${esc(pv.c)}</span><span class="t">${esc(pv.t)}</span></a>`:'<span></span>')+(nx?`<a class="nx" href="${href(nx.s)}"><span class="label">Next · ${esc(nx.c)}</span><span class="t">${esc(nx.t)}</span></a>`:`<a class="nx" href="${root}index.html"><span class="label">All posts</span><span class="t">Back to the index</span></a>`);
}

/* ---------- copy buttons ---------- */
function addCopy(){$$('.cmd:not(.has)').forEach(d=>{d.classList.add('has');d.insertAdjacentHTML('beforeend','<button type="button" class="cp" aria-label="Copy">Copy</button>')})}
window.B.addCopy=addCopy;
document.addEventListener('click',async e=>{
  const b=e.target.closest('.cp');if(!b)return;
  const c=b.parentElement.querySelector('code');
  try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}catch(err){const r=document.createRange();r.selectNodeContents(c);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected'}
  setTimeout(()=>{b.textContent='Copy'},1400);
});

/* ---------- card art: a tiny four-node flow per post ---------- */
window.B.cardArt=(labels,dark)=>{
  const ink=dark?'#fff':'#0F0F0F', st=dark?'rgba(255,255,255,.55)':'rgba(15,15,15,.35)', ln=dark?'#83FF89':'#1018EB', fl=dark?'rgba(255,255,255,.08)':'#fff', hi=dark?'#83FF89':'#E9EAFE';
  const xs=[52,148,244,340], ys=[60,118,60,118];
  let s=`<svg viewBox="0 0 392 180" role="img" aria-label="${esc(labels.join(', '))}">`;
  for(let i=0;i<3;i++)s+=`<path d="M${xs[i]+38} ${ys[i]} C${xs[i]+70} ${ys[i]} ${xs[i+1]-70} ${ys[i+1]} ${xs[i+1]-38} ${ys[i+1]}" fill="none" stroke="${ln}" stroke-width="1.4" stroke-dasharray="${i===1?'none':'4 4'}"/>`;
  labels.forEach((l,i)=>{s+=`<rect x="${xs[i]-40}" y="${ys[i]-17}" width="80" height="34" fill="${i===1?hi:fl}" stroke="${i===1?ln:st}"/><text x="${xs[i]}" y="${ys[i]+4}" text-anchor="middle" font-family="Geist Mono, monospace" font-size="10.5" fill="${i===1&&!dark?'#0615C8':ink}">${esc(l)}</text>`});
  return s+`<circle cx="196" cy="89" r="5" fill="#83FF89" stroke="${ink}" stroke-width="1.2"/></svg>`;
};

/* ---------- Flow: animated system-design walkthrough ----------
   spec = {w,h,minw, regions:[{x,y,w,h,t,fill}], notes:[{x,y,t,a,c}],
           nodes:{id:{x,y (centre),w,h,t:'Label\nline 2',s:'sub',k:'box|svc|db|user|queue|doc|app|ext|dark|pink|txt'}},
           edges:{id:{a,b,t,c(curve),o(offset),via:[[x,y]],ap:[x,y],bp:[x,y],lx,ly,both,solid}},
           steps:[{e:['edgeId','-edgeId'],n:['nodeId'],t:'Title',d:'HTML text',p:'packet label'}]} */
let uid=0;
function Flow(fig,S){
  const id='fl'+(++uid), N=S.nodes, E=S.edges||{}, ST=S.steps||[];
  for(const k in N){const n=N[k];n.k=n.k||'box';if(n.w==null)n.w=n.k==='user'?46:(n.k==='txt'?10:150);if(n.h==null)n.h=n.k==='user'?54:(n.k==='db'?66:(n.k==='txt'?10:52))}
  const f1=v=>Math.round(v*10)/10;
  const anchor=(n,tx,ty)=>{const u=n.k==='user',cy=u?n.y+16:n.y,hh=u?n.h/2+20:n.h/2,dx=tx-n.x,dy=ty-cy;if(!dx&&!dy)return[n.x,cy];const s=Math.min(dx?(n.w/2+3)/Math.abs(dx):1e9,dy?(hh+3)/Math.abs(dy):1e9);return[n.x+dx*s,cy+dy*s]};
  const geo=e=>{const A=N[e.a],B=N[e.b];let d,lp;
    if(e.via){const v=e.via,s=e.ap||anchor(A,v[0][0],v[0][1]),t=e.bp||anchor(B,v[v.length-1][0],v[v.length-1][1]);d='M'+[s,...v,t].map(p=>f1(p[0])+' '+f1(p[1])).join(' L');const m=v[Math.floor((v.length-1)/2)];lp=[m[0],m[1]]}
    else{const ax=A.x,ay=A.y,bx=B.x,by=B.y,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
      if(e.c){const cx=(ax+bx)/2+nx*e.c,cy=(ay+by)/2+ny*e.c,s=e.ap||anchor(A,cx,cy),t=e.bp||anchor(B,cx,cy);d=`M${f1(s[0])} ${f1(s[1])} Q${f1(cx)} ${f1(cy)} ${f1(t[0])} ${f1(t[1])}`;lp=[.25*s[0]+.5*cx+.25*t[0],.25*s[1]+.5*cy+.25*t[1]]}
      else{const o=e.o||0,s=(e.ap||anchor(A,bx+nx*o,by+ny*o)).slice(),t=(e.bp||anchor(B,ax+nx*o,ay+ny*o)).slice();if(!e.ap){s[0]+=nx*o;s[1]+=ny*o}if(!e.bp){t[0]+=nx*o;t[1]+=ny*o}d=`M${f1(s[0])} ${f1(s[1])} L${f1(t[0])} ${f1(t[1])}`;lp=[(s[0]+t[0])/2,(s[1]+t[1])/2]}}
    lp[0]+=e.lx||0;lp[1]+=e.ly||0;return{d,lp}};
  const lines=(t,x,y,cls)=>{const ls=String(t).split('\n'),h=15;return ls.map((l,i)=>`<text class="${cls||''}" x="${f1(x)}" y="${f1(y+(i-(ls.length-1)/2)*h+4.5)}" text-anchor="middle">${esc(l)}</text>`).join('')};
  const shape=(k,n)=>{const l=n.x-n.w/2,t=n.y-n.h/2,r=n.x+n.w/2,b=n.y+n.h/2;let s='',ty=n.y;
    if(k==='db'){const ry=8;s=`<path class="b" d="M${l} ${t+ry} V${b-ry} A${n.w/2} ${ry} 0 0 0 ${r} ${b-ry} V${t+ry}"/><ellipse class="b" cx="${n.x}" cy="${t+ry}" rx="${n.w/2}" ry="${ry}"/>`;ty=n.y+5}
    else if(k==='user'){s=`<circle class="b" cx="${n.x}" cy="${t+11}" r="10"/><path class="b" d="M${n.x-18} ${b} Q${n.x-18} ${t+24} ${n.x} ${t+24} Q${n.x+18} ${t+24} ${n.x+18} ${b} Z"/>`;return s+lines(n.t,n.x,b+16)+(n.s?`<text class="sub" x="${n.x}" y="${b+32+((String(n.t).split('\n').length-1)*15)}" text-anchor="middle">${esc(n.s)}</text>`:'')}
    else if(k==='txt'){return lines(n.t,n.x,n.y,'fl-t')}
    else if(k==='queue'){s=`<rect class="b" x="${l}" y="${t}" width="${n.w}" height="${n.h}"/>`+[1,2,3].map(i=>`<line class="ln" x1="${r-i*10}" y1="${t}" x2="${r-i*10}" y2="${b}"/>`).join('')}
    else if(k==='doc'){s=`<path class="b" d="M${l} ${t} H${r-12} L${r} ${t+12} V${b} H${l} Z"/><path class="ln" d="M${r-12} ${t} V${t+12} H${r}"/>`}
    else if(k==='app'){s=`<rect class="b" x="${l}" y="${t}" width="${n.w}" height="${n.h}"/><line class="ln" x1="${l}" y1="${t+12}" x2="${r}" y2="${t+12}"/>`+[0,1,2].map(i=>`<circle class="ln" cx="${l+8+i*8}" cy="${t+6}" r="2"/>`).join('');ty=n.y+5}
    else s=`<rect class="b" x="${l}" y="${t}" width="${n.w}" height="${n.h}"/>`;
    const sub=n.s?`<text class="sub" x="${n.x}" y="${f1(ty+(String(n.t).split('\n').length)*7.5+10)}" text-anchor="middle">${esc(n.s)}</text>`:'';
    return s+lines(n.t,n.x,n.s?ty-7:ty)+sub};
  let svg=`<svg viewBox="0 0 ${S.w} ${S.h}" role="img" aria-label="${esc(S.label||'System diagram')}"><defs><marker id="${id}-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#1018EB"/></marker><marker id="${id}-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="#12a51f"/></marker></defs>`;
  (S.regions||[]).forEach(r=>{svg+=`<g class="fl-r${r.fill?' fill':''}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>${r.t?`<text x="${r.x+10}" y="${r.y+18}">${esc(r.t)}</text>`:''}</g>`});
  for(const k in E){const e=E[k],g=geo(e);svg+=`<g class="fl-e${e.solid?' solid':''}" data-e="${k}"><path id="${id}-e-${k}" d="${g.d}" marker-end="url(#${id}-a)"${e.both?` marker-start="url(#${id}-a)"`:''}/>${e.t?lines(e.t,g.lp[0],g.lp[1]):''}</g>`}
  for(const k in N){const n=N[k];svg+=`<g class="fl-n ${n.k}" data-n="${k}">${shape(n.k,n)}</g>`}
  (S.notes||[]).forEach(t=>{svg+=`<text class="fl-t ${t.c||''}" x="${t.x}" y="${t.y}" text-anchor="${t.a||'middle'}">${esc(t.t)}</text>`});
  svg+=`<g class="fl-pk" opacity="0"><circle r="7"/><text y="-13" text-anchor="middle"></text></g></svg>`;
  const has=ST.length>0;
  fig.classList.add('flow');
  fig.innerHTML=`<div class="fl-art"><div class="fl-scroll" style="--minw:${S.minw||720}px">${svg}</div><p class="fl-hint">Swipe the diagram to see all of it</p></div>`+(has?`<div class="fl-bar"><button type="button" class="tb" data-a="prev" aria-label="Previous step">Back</button><button type="button" class="tb pri" data-a="play">Play</button><button type="button" class="tb" data-a="next" aria-label="Next step">Next</button><div class="fl-segs">${ST.map((s,i)=>`<button type="button" data-i="${i}" aria-label="Step ${i+1}: ${esc(s.t)}"></button>`).join('')}</div><span class="fl-count"></span></div><ol class="fl-list">${ST.map((s,i)=>`<li><button type="button" data-i="${i}"><b>${esc(s.t)}</b><span>${s.d}</span></button></li>`).join('')}</ol>`:'')+(S.cap?`<figcaption>${S.cap}</figcaption>`:'');
  if(!has)return{};
  const pk=$('.fl-pk',fig), pkt=$('text',pk), segs=$$('.fl-segs button',fig), lis=$$('.fl-list li',fig), cnt=$('.fl-count',fig), playB=$('[data-a=play]',fig);
  const nodeEls={},edgeEls={};$$('.fl-n',fig).forEach(g=>nodeEls[g.dataset.n]=g);$$('.fl-e',fig).forEach(g=>edgeEls[g.dataset.e]=g);
  const ends=s=>{const n=new Set(s.n||[]);if(!s.n)(s.e||[]).forEach(x=>{const e=E[x.replace(/^-/,'')];if(e){n.add(e.a);n.add(e.b)}});return n};
  let i=-1,timer=null,raf=0,playing=false,visible=false,started=false;
  function mark(){
    Object.values(nodeEls).forEach(g=>g.classList.remove('on','seen'));
    Object.entries(edgeEls).forEach(([k,g])=>{g.classList.remove('on','seen');g.querySelector('path').setAttribute('marker-end',`url(#${id}-a)`);if(E[k].both)g.querySelector('path').setAttribute('marker-start',`url(#${id}-a)`)});
    for(let j=0;j<=i;j++){const s=ST[j],c=j===i?'on':'seen';
      (s.e||[]).forEach(x=>{const g=edgeEls[x.replace(/^-/,'')];if(!g)return;if(c==='on'){g.classList.remove('seen');g.classList.add('on');g.querySelector('path').setAttribute('marker-end',`url(#${id}-g)`);if(E[x.replace(/^-/,'')].both)g.querySelector('path').setAttribute('marker-start',`url(#${id}-g)`)}else if(!g.classList.contains('on'))g.classList.add('seen')});
      ends(s).forEach(k=>{const g=nodeEls[k];if(!g)return;if(c==='on'){g.classList.remove('seen');g.classList.add('on')}else if(!g.classList.contains('on'))g.classList.add('seen')})}
    segs.forEach((b,j)=>{b.classList.toggle('done',j<i);b.classList.toggle('cur',j===i)});
    lis.forEach((l,j)=>l.classList.toggle('cur',j===i));
    cnt.textContent=`Step ${i+1} of ${ST.length}`;
  }
  function animate(s){
    cancelAnimationFrame(raf);pk.setAttribute('opacity','0');
    const es=(s.e||[]).map(x=>({p:document.getElementById(`${id}-e-${x.replace(/^-/,'')}`),r:x[0]==='-'})).filter(x=>x.p);
    if(!es.length||rm)return 0;
    const per=Math.max(700,Math.min(1300,2600/es.length)),total=per*es.length,t0=performance.now();
    pkt.textContent=s.p||'';
    const tick=now=>{const el=Math.max(0,now-t0);if(el>=total){pk.setAttribute('opacity','0');return}
      const k=Math.floor(el/per),u=(el-k*per)/per,e=es[k],L=e.p.getTotalLength(),pt=e.p.getPointAtLength((e.r?1-u:u)*L);
      pk.setAttribute('opacity','1');pk.setAttribute('transform',`translate(${f1(pt.x)},${f1(pt.y)})`);raf=requestAnimationFrame(tick)};
    raf=requestAnimationFrame(tick);return total;
  }
  function go(j,auto){
    i=Math.max(0,Math.min(ST.length-1,j));mark();const d=animate(ST[i]);
    clearTimeout(timer);
    if(playing){if(i>=ST.length-1){timer=setTimeout(()=>setPlay(false),d+400)}else timer=setTimeout(()=>go(i+1,true),Math.max(3400,d+2200))}
  }
  function setPlay(p){playing=p;playB.textContent=p?'Pause':(i>=ST.length-1?'Replay':'Play');clearTimeout(timer);if(p){if(i>=ST.length-1)i=-1;go(i+1,true)}}
  fig.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!fig.contains(b))return;
    if(b.dataset.i!=null){setPlay(false);go(+b.dataset.i);playB.textContent='Play';return}
    const a=b.dataset.a;if(a==='play')setPlay(!playing);else if(a==='next'){setPlay(false);go(i+1);playB.textContent=i>=ST.length-1?'Replay':'Play'}else if(a==='prev'){setPlay(false);go(i-1);playB.textContent='Play'}});
  go(0);playB.textContent='Play';
  const io=new IntersectionObserver(es=>{es.forEach(e=>{visible=e.isIntersecting;if(visible&&!started&&!rm&&!S.manual){started=true;setPlay(true)}else if(!visible&&playing){setPlay(false);playB.textContent='Play'}})},{threshold:.35});
  io.observe($('.fl-art',fig));
  return{go,setPlay};
}
window.Flow=Flow;
/* ---------- Cloud: one architecture drawn for AWS and for Azure ----------
   Flow spec, plus on each node aws:['Name','sub','Full name'], az:[...] or any:[...] (same on both clouds),
   r: the part of the original design it implements, n: a note. Those become rows of the mapping table.
   Region t, step t, step d and cap may be {aws,az}. In step text {nodeId} becomes that cloud's full service name.
   extra:[[part,aws,azure,note]] adds table rows. */
const CP=[['aws','AWS'],['az','Azure']];
function Cloud(root,S){
  const pv=(v,p)=>v&&typeof v==='object'&&!Array.isArray(v)?v[p]:v;
  const nm=(n,p)=>{const a=n[p]||n.any;return a?(Array.isArray(a)?a:[a]):[n.t||'',n.s]};
  const full=(n,p)=>{const a=nm(n,p);return String(a[2]||a[0]).replace(/\n/g,' ')};
  const fill=(t,p)=>String(pv(t,p)??'').replace(/\{(\w+)\}/g,(m,k,o,str)=>{if(!S.nodes[k])return m;let f=full(S.nodes[k],p);if(o===0||/[.!?]\s+$/.test(str.slice(0,o)))f=f.charAt(0).toUpperCase()+f.slice(1);return esc(f)});
  let pref='aws';try{pref=localStorage.getItem('sdn-cloud')||'aws'}catch(e){}
  if(!CP.some(c=>c[0]===pref))pref='aws';
  root.classList.add('cloud');
  root.innerHTML=`<div class="ctl cl-tabs" role="group" aria-label="Cloud provider">${CP.map(([p,l])=>`<button type="button" class="tb" data-cp="${p}" aria-pressed="${p===pref}">${l}</button>`).join('')}</div>`+CP.map(([p])=>`<figure data-cp="${p}"${p===pref?'':' hidden'}></figure>`).join('')+`<div class="cl-map"></div>`;
  CP.forEach(([p])=>{const nodes={};for(const k in S.nodes){const n=S.nodes[k],a=nm(n,p);nodes[k]={...n,t:a[0],s:a[1]}}
    Flow($(`figure[data-cp="${p}"]`,root),{...S,label:pv(S.label,p),cap:S.cap?fill(S.cap,p):'',regions:(S.regions||[]).map(r=>({...r,t:pv(r.t,p)})),nodes,edges:Object.fromEntries(Object.entries(S.edges||{}).map(([k,e])=>[k,{...e,t:pv(e.t,p)}])),steps:(S.steps||[]).map(s=>({...s,t:fill(s.t,p),d:fill(s.d,p)}))})});
  const rows=Object.values(S.nodes).filter(n=>n.r).map(n=>[n.r,full(n,'aws'),full(n,'az'),n.n||'']).concat(S.extra||[]);
  $('.cl-map',root).innerHTML=`<table class="stack"><thead><tr><th>Part of the design</th><th>AWS</th><th>Azure</th><th>Notes</th></tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i?esc(c):`<b>${esc(c)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  stack();
  root.addEventListener('click',e=>{const b=e.target.closest('button[data-cp]');if(!b)return;const p=b.dataset.cp;
    $$('.cl-tabs .tb',root).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$$('figure[data-cp]',root).forEach(f=>f.hidden=f.dataset.cp!==p);
    try{localStorage.setItem('sdn-cloud',p)}catch(err){}});
}
window.Cloud=Cloud;
/* label table cells so narrow screens can stack rows */
function stack(){$$('table.stack').forEach(t=>{const hd=[...(t.rows[0]?.cells||[])].map(c=>c.textContent);$$('td:not([data-l])',t).forEach(c=>{let k=0,p=c;while(p=p.previousElementSibling)k+=p.colSpan;c.dataset.l=hd[k]||''})})}
window.B.stack=stack;
const ready=()=>{addCopy();stack()};
document.addEventListener('DOMContentLoaded',ready);ready();
})();

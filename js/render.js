// SVG drawing and fit-to-screen
const el=(name,attrs,parent)=>{ const x=document.createElementNS(NS,name); for(const k in attrs) x.setAttribute(k,attrs[k]); if(parent) parent.appendChild(x); return x; };

function colorOf(){
  const m=st.color, out=new Map();
  if(m==='level') for(const [u,d] of forest.depth) out.set(u,d%8);
  if(m==='comp') for(const [u,c] of components(g).comp) out.set(u,c%8);
  if(m==='bip') for(const [u,s] of bipartite(g).side) out.set(u,s?2:0);
  if(m==='branch'){
    let next=0;
    for(const u of forest.order){
      const p=forest.parent.get(u);
      if(p===undefined) continue;
      out.set(u, forest.parent.has(p) ? out.get(p) : next++%8);
    }
  }
  return out;
}

function build(){
  world.textContent=''; nodeEls=new Map(); edgeEls=[];
  bandLayer=el('g',{},world);
  const eLayer=el('g',{},world), nLayer=el('g',{},world);
  ghost=el('line',{class:'e extra',visibility:'hidden','pointer-events':'none'},world);
  const seen=new Map(), pairKey=e=>JSON.stringify([e.u,e.v].sort());
  const total=new Map(); g.edges.forEach(e=>total.set(pairKey(e),(total.get(pairKey(e))||0)+1));
  g.edges.forEach((e,i)=>{
    const k=pairKey(e), n=total.get(k), j=seen.get(k)||0; seen.set(k,j+1);
    let bend=n>1 ? (j-(n-1)/2)*34 : 0; if(e.u>e.v) bend=-bend;
    const grp=el('g',{'data-edge':i},eLayer);
    const extra=(mode==='rooted'||mode==='binary'||mode==='levels') && !forest.treeEdges.has(i) ? ' extra':'';
    const on=sel && sel.type==='edge' && sel.i===i ? ' sel':'';
    edgeEls.push({
      e,bend,
      hit:el('path',{class:'ehit'},grp),
      line:el('path',{class:'e'+extra+on},grp),
      head:st.directed ? el('path',{class:'head'+on},grp) : null,
      w:st.weighted && e.w!==undefined ? el('text',{class:'w'},grp) : null
    });
    if(edgeEls[i].w) edgeEls[i].w.textContent=e.w;
  });
  const col=colorOf();
  for(const [id,n] of g.nodes){
    const isRoot=(mode!=='free') && forest.depth.get(id)===0;
    const grp=el('g',{class:'n'+(sel&&sel.type==='node'&&sel.id===id?' sel':'')+(edgeFrom===id?' from':'')+(isRoot?' root':''),'data-node':id},nLayer);
    const label=String(n.label), r=Math.max(18,Math.min(30,label.length*4.2+6));
    if(isRoot) el('circle',{class:'ring',r:r+5,style:'stroke:var(--accent);fill:none'},grp);
    const c=col.get(id);
    el('circle',{r,style:'fill:'+(c===undefined?'var(--node)':'var(--c'+c+')')},grp);
    const t=el('text',{style:'fill:'+(c===undefined?'var(--ink)':'#172033')+(label.length>6?';font-size:10px':'')},grp);
    t.textContent=label.length>8?label.slice(0,7)+'…':label;
    if(st.valuesOn && valueMap.has(id)){
      const s=String(valueMap.get(id)), w=s.length*7+10, v=el('g',{class:'val',transform:'translate('+(r*.55)+','+(-r-7)+')'},grp);
      el('rect',{width:w,height:17,rx:4},v);
      el('text',{x:w/2,y:9,'text-anchor':'middle','dominant-baseline':'central',style:'fill:var(--panel);font-size:11px'},v).textContent=s;
    }
    nodeEls.set(id,{g:grp,r});
  }
  paint();
}

function draw(){
  for(const [id,o] of nodeEls){ const p=pos.get(id); o.g.setAttribute('transform','translate('+p.x+','+p.y+')'); }
  for(const o of edgeEls){
    const {e,bend}=o, a=pos.get(e.u), b=pos.get(e.v), ra=nodeEls.get(e.u).r, rb=nodeEls.get(e.v).r;
    let d, tip, from, mid;
    if(e.u===e.v){
      const s={x:a.x-ra*.6,y:a.y-ra*.8}, t={x:a.x+ra*.6,y:a.y-ra*.8}, c1={x:a.x-ra*2.4,y:a.y-ra*3}, c2={x:a.x+ra*2.4,y:a.y-ra*3};
      d=`M${s.x} ${s.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${t.x} ${t.y}`; tip=t; from=c2; mid={x:a.x,y:a.y-ra*2.6};
    } else {
      const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy)||1;
      const c={x:(a.x+b.x)/2-dy/len*bend*2, y:(a.y+b.y)/2+dx/len*bend*2};
      const toward=(p,q,r)=>{ const l=Math.hypot(q.x-p.x,q.y-p.y)||1; return {x:p.x+(q.x-p.x)/l*r,y:p.y+(q.y-p.y)/l*r}; };
      const s=toward(a,c,ra), t=toward(b,c,rb);
      d=`M${s.x} ${s.y}Q${c.x} ${c.y} ${t.x} ${t.y}`; tip=t; from=c;
      mid={x:.25*s.x+.5*c.x+.25*t.x, y:.25*s.y+.5*c.y+.25*t.y};
    }
    o.line.setAttribute('d',d); o.hit.setAttribute('d',d);
    if(o.head){
      const ang=Math.atan2(tip.y-from.y,tip.x-from.x), q=s=>(tip.x-10*Math.cos(ang+s))+' '+(tip.y-10*Math.sin(ang+s));
      o.head.setAttribute('d',`M${tip.x} ${tip.y}L${q(.42)}L${q(-.42)}Z`);
    }
    if(o.w){ o.w.setAttribute('x',mid.x); o.w.setAttribute('y',mid.y); }
  }
  bandLayer.textContent='';
  if(st.bands && mode!=='free' && g.nodes.size){
    const xs=[...pos.values()].map(p=>p.x), x0=Math.min(...xs)-110, x1=Math.max(...xs)+40;
    levelGroups(forest).forEach((row,d)=>{
      if(d%2===0) el('rect',{class:'band',x:x0,y:d*GY-GY/2,width:x1-x0,height:GY},bandLayer);
      el('text',{class:'lv',x:x0+10,y:d*GY+4},bandLayer).textContent='Level '+d;
    });
  }
}

const applyView=()=>world.setAttribute('transform',`translate(${view.x},${view.y}) scale(${view.k})`);
function fit(){
  const W=svg.clientWidth, H=svg.clientHeight;
  if(!g.nodes.size || !W){ view={x:W/2,y:H/2,k:1}; return applyView(); }
  const P=[...pos.values()], xs=P.map(p=>p.x), ys=P.map(p=>p.y);
  const x0=Math.min(...xs)-(st.bands&&mode!=='free'?110:36), x1=Math.max(...xs)+40, y0=Math.min(...ys)-44, y1=Math.max(...ys)+40;
  const top=W<520?84:48, k=Math.min(1.5,(W-16)/(x1-x0),(H-top-28)/(y1-y0));
  view={k, x:W/2-k*(x0+x1)/2, y:top+(H-top-28)/2-k*(y0+y1)/2}; applyView();
}

// Drag, pan, pinch, zoom and click handling
const local=ev=>{ const r=svg.getBoundingClientRect(); return {x:ev.clientX-r.left,y:ev.clientY-r.top}; };
const toWorld=p=>({x:(p.x-view.x)/view.k,y:(p.y-view.y)/view.k});
const pointers=new Map(); let drag=null, pinch=null, lastTap={id:null,t:0};
function zoomAt(p,k){
  k=Math.max(.08,Math.min(4,k));
  view.x=p.x-(p.x-view.x)*k/view.k; view.y=p.y-(p.y-view.y)*k/view.k; view.k=k; autoFit=false; applyView();
}
svg.addEventListener('pointerdown',ev=>{
  ev.preventDefault();
  try{ svg.setPointerCapture(ev.pointerId); }catch(e){}
  const p=local(ev); pointers.set(ev.pointerId,p);
  if(pointers.size===2){ const [a,b]=[...pointers.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:view.k}; drag=null; return; }
  const nodeEl=ev.target.closest('[data-node]'), edgeEl=ev.target.closest('[data-edge]');
  drag={node:nodeEl&&nodeEl.getAttribute('data-node'), edge:edgeEl?Number(edgeEl.getAttribute('data-edge')):null, start:p, last:p, moved:false};
});
svg.addEventListener('pointermove',ev=>{
  if(!pointers.has(ev.pointerId)) return;
  const p=local(ev); pointers.set(ev.pointerId,p);
  if(pinch && pointers.size===2){
    const [a,b]=[...pointers.values()];
    return zoomAt({x:(a.x+b.x)/2,y:(a.y+b.y)/2},pinch.k*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d);
  }
  if(!drag) return;
  if(Math.hypot(p.x-drag.start.x,p.y-drag.start.y)>5) drag.moved=true;
  if(!drag.moved) return;
  const w=toWorld(p);
  if(drag.node!==null && tool==='move'){
    const q=pos.get(drag.node); q.x=w.x; q.y=w.y; q.pinned=true; autoFit=false;
    draw();
  } else if(drag.node!==null && tool==='edge'){
    const a=pos.get(drag.node);
    for(const [k,v] of Object.entries({x1:a.x,y1:a.y,x2:w.x,y2:w.y,visibility:'visible'})) ghost.setAttribute(k,v);
  } else {
    view.x+=p.x-drag.last.x; view.y+=p.y-drag.last.y; autoFit=false; applyView();
  }
  drag.last=p;
});
function endPointer(ev){
  const p=local(ev); pointers.delete(ev.pointerId);
  if(pointers.size<2) pinch=null;
  const d=drag; drag=null;
  if(ghost) ghost.setAttribute('visibility','hidden');
  if(!d || ev.type==='pointercancel') return;
  if(tool==='edge' && d.node!==null && d.moved){
    const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-node]');
    if(hit) addEdgeBetween(d.node,hit.getAttribute('data-node'));
    return;
  }
  if(d.moved) return;
  if(tool==='move'){
    if(d.node!==null){
      const now=Date.now();
      if(lastTap.id===d.node && now-lastTap.t<350){ sel={type:'node',id:d.node}; makeRoot(); }
      else select({type:'node',id:d.node});
      lastTap={id:d.node,t:now};
    } else select(d.edge!==null?{type:'edge',i:d.edge}:null);
  } else if(tool==='node' && d.node===null && canEdit()){
    let k=1; while(g.nodes.has(String(k))) k++;
    const w=toWorld(p); pos.set(String(k),{x:w.x,y:w.y,pinned:true}); autoFit=false;
    commit(n=>{ n.push(String(k)); });
  } else if(tool==='edge' && d.node!==null){
    if(edgeFrom===null){ edgeFrom=d.node; build(); draw(); }
    else { const u=edgeFrom; edgeFrom=null; addEdgeBetween(u,d.node); build(); draw(); }
  } else if(tool==='del' && (d.node!==null||d.edge!==null) && canEdit()){
    sel=null;
    commit((n,E)=>{
      if(d.node!==null){ n.splice(n.indexOf(d.node),1); for(let i=E.length-1;i>=0;i--) if(E[i].u===d.node||E[i].v===d.node) E.splice(i,1); }
      else E.splice(d.edge,1);
    });
  }
}
svg.addEventListener('pointerup',endPointer);
svg.addEventListener('pointercancel',endPointer);
svg.addEventListener('wheel',ev=>{ ev.preventDefault(); zoomAt(local(ev),view.k*Math.exp(-ev.deltaY*.0015)); },{passive:false});

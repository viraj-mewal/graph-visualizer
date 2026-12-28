// Adjacency list, BFS forest, components, bipartite and cycle checks
function sortedIds(g){ return [...g.nodes.keys()].sort(natural); }

function adjacency(g, directed){
  const adj = new Map([...g.nodes.keys()].map(k=>[k,[]]));
  g.edges.forEach((e,i)=>{
    adj.get(e.u).push({to:e.v,i,side:e.side});
    if(!directed && e.u!==e.v) adj.get(e.v).push({to:e.u,i,side:undefined});
  });
  return adj;
}

/* BFS forest: levels, parents, children, subtree order */
function buildForest(g, directed, rootLabel){
  const adj = adjacency(g,directed), ids = sortedIds(g);
  const indeg = new Map(ids.map(k=>[k,0]));
  g.edges.forEach(e=>indeg.set(e.v,indeg.get(e.v)+1));
  const starts = [];
  const want = ids.find(k=>g.nodes.get(k).label===rootLabel);
  if(want!==undefined) starts.push(want);
  if(directed) starts.push(...ids.filter(k=>!indeg.get(k)));
  if(g.nodes.has('^')) starts.push('^');
  if(g.nodes.has('t0')) starts.push('t0');
  starts.push(...ids);
  const depth=new Map(), parent=new Map(), kids=new Map(ids.map(k=>[k,[]])), roots=[], order=[], treeEdges=new Set();
  for(const s of starts){
    if(depth.has(s)) continue;
    roots.push(s); depth.set(s,0);
    const q=[s];
    for(let h=0;h<q.length;h++){
      const u=q[h]; order.push(u);
      for(const a of adj.get(u)) if(!depth.has(a.to)){
        depth.set(a.to,depth.get(u)+1); parent.set(a.to,u); kids.get(u).push({id:a.to,side:a.side});
        treeEdges.add(a.i); q.push(a.to);
      }
    }
  }
  return {depth,parent,kids,roots,order,treeEdges,rootFound:want!==undefined};
}

// connected components with a disjoint-set union (direction ignored)
function components(g){
  const up=new Map([...g.nodes.keys()].map(k=>[k,k]));
  const find=x=>{ while(up.get(x)!==x){ up.set(x,up.get(up.get(x))); x=up.get(x); } return x; };
  for(const e of g.edges) up.set(find(e.u),find(e.v));
  const ids=new Map(), comp=new Map();
  for(const k of up.keys()){ const r=find(k); if(!ids.has(r)) ids.set(r,ids.size); comp.set(k,ids.get(r)); }
  return {comp,count:ids.size};
}
function bipartite(g){
  const adj=adjacency(g,false), side=new Map(); let ok=true;
  for(const s of g.nodes.keys()){
    if(side.has(s)) continue;
    side.set(s,0); const q=[s];
    for(let h=0;h<q.length;h++) for(const a of adj.get(q[h])){
      if(!side.has(a.to)){ side.set(a.to,1-side.get(q[h])); q.push(a.to); }
      else if(side.get(a.to)===side.get(q[h])) ok=false;
    }
  }
  return {ok,side};
}
function hasDirectedCycle(g){
  const adj=adjacency(g,true), indeg=new Map([...g.nodes.keys()].map(k=>[k,0]));
  g.edges.forEach(e=>indeg.set(e.v,indeg.get(e.v)+1));
  const q=[...indeg].filter(x=>!x[1]).map(x=>x[0]);
  for(let h=0;h<q.length;h++) for(const a of adj.get(q[h])){ indeg.set(a.to,indeg.get(a.to)-1); if(!indeg.get(a.to)) q.push(a.to); }
  return q.length<g.nodes.size;
}

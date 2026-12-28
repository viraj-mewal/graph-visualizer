// Graph facts and selection panel
function dl(target,rows){
  target.textContent='';
  for(const [k,v] of rows){ const a=document.createElement('dt'), b=document.createElement('dd'); a.textContent=k; b.textContent=v; target.append(a,b); }
}
function facts(){
  if(!g.nodes.size){ dl($('facts'),[['Graph','empty']]); $('levelText').textContent=''; return; }
  const c=components(g).count, rows=[['Nodes',g.nodes.size],['Edges',g.edges.length],['Components',c]];
  const acyclic=g.edges.length===g.nodes.size-c;
  if(st.directed) rows.push(['Directed cycle',hasDirectedCycle(g)?'yes':'no (DAG)']);
  rows.push(['Shape', acyclic ? (c===1?'tree':'forest') : (st.directed?'not a tree':'has a cycle')]);
  rows.push(['Bipartite',bipartite(g).ok?'yes':'no']);
  rows.push(['Deepest level',Math.max(...forest.depth.values())]);
  dl($('facts'),rows);
  $('levelText').textContent=levelGroups(forest).map((r,d)=>'L'+d+': '+r.map(u=>g.nodes.get(u).label).join(' ')).join('\n');
}
function inspect(){
  const rows=[]; $('selActions').hidden=!sel; $('noSel').hidden=!!sel;
  if(sel && sel.type==='node'){
    const id=sel.id, p=forest.parent.get(id), sub=[id];
    for(let h=0;h<sub.length;h++) sub.push(...forest.kids.get(sub[h]).map(c=>c.id));
    rows.push(['Node',g.nodes.get(id).label]);
    if(valueMap.has(id)) rows.push(['Value',valueMap.get(id)]);
    rows.push(['Level',forest.depth.get(id)],['Parent',p===undefined?'none':g.nodes.get(p).label]);
    if(st.directed) rows.push(['In / out',g.edges.filter(e=>e.v===id).length+' / '+g.edges.filter(e=>e.u===id).length]);
    else rows.push(['Degree',g.edges.reduce((n,e)=>n+(e.u===id)+(e.v===id),0)]);
    rows.push(['Subtree size',sub.length]);
    if(st.valuesOn && valueMap.size) rows.push(['Subtree sum',sub.reduce((s,u)=>s+(Number(valueMap.get(u))||0),0)]);
    $('mkRoot').hidden=false; $('wRow').hidden=true;
  } else if(sel){
    const e=g.edges[sel.i];
    rows.push(['Edge',g.nodes.get(e.u).label+(st.directed?' → ':' — ')+g.nodes.get(e.v).label]);
    if(e.w!==undefined) rows.push(['Weight',e.w]);
    $('mkRoot').hidden=true;
    $('wRow').hidden=!st.weighted || st.format==='level' || st.format==='trie';
    $('wInput').value=e.w??'';
  }
  dl($('info'),rows);
}
const select=s=>{ sel=s; build(); draw(); inspect(); };

// update(): parse, lay out and redraw
let g, forest, tool='move', sel=null, edgeFrom=null, undoStack=[], autoFit=true, seed=1;
let pos=new Map(), view={x:0,y:0,k:1}, mode='free', valueMap=new Map();
let nodeEls=new Map(), edgeEls=[], bandLayer, ghost;

function syncControls(){
  for(const k of ['format','text','root','color','values']) $(k).value=st[k];
  for(const k of ['header','directed','weighted','valuesOn','bands']) $(k).checked=st[k];
  document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.view));
}

function update(relayout){
  g=parseInput(st.format,st.text,st);
  forest=buildForest(g, st.directed && st.view==='levels' || st.directed && st.view==='free', st.root.trim());
  const warns=[...g.warns];
  if(st.root.trim() && g.nodes.size && !forest.rootFound) warns.push('No node "'+st.root.trim()+'" to use as root.');

  valueMap=new Map();
  if(st.format!=='level' && st.format!=='trie'){
    const vals=st.values.split(/[\s,]+/).filter(Boolean);
    sortedIds(g).forEach((id,i)=>{ if(vals[i]!==undefined && vals[i]!=='-') valueMap.set(id,vals[i]); });
  }
  if(!st.weighted && g.edges.some(e=>e.w!==undefined) && st.format!=='matrix') warns.push('Weights are in the input. Tick Weighted to show them.');

  mode=st.view;
  let target=null;
  if(mode==='binary'){
    const r=layoutBinary(forest);
    if(r.bad!==undefined){ warns.push('Node '+g.nodes.get(r.bad).label+' has '+r.count+' children, so this is not a binary tree. Showing the rooted view.'); mode='rooted'; }
    else target=r.pos;
  }
  if(mode==='free') target=layoutFree(g);
  if(mode==='rooted') target=layoutRooted(forest);
  if(mode==='levels') target=layoutLevels(forest);
  if((mode==='rooted'||mode==='binary') && g.edges.length>forest.treeEdges.size) warns.push('This is not a tree. Dashed edges are outside the spanning tree.');

  if(relayout) autoFit=true;
  for(const [id,p] of target){
    const old=pos.get(id);
    pos.set(id, !relayout && old && (mode==='free' || old.pinned) ? old : {x:p.x,y:p.y});
  }
  for(const id of [...pos.keys()]) if(!g.nodes.has(id)) pos.delete(id);
  if(sel && (sel.type==='node' ? !g.nodes.has(sel.id) : !g.edges[sel.i])) sel=null;

  $('warn').textContent=warns.slice(0,4).join('\n');
  $('help').textContent=HELP[st.format];
  $('headerRow').hidden=st.format!=='edges';
  $('valuesBox').hidden=!st.valuesOn || st.format==='level' || st.format==='trie';
  resetTraversal(); build(); facts(); inspect();
  draw(); if(autoFit) fit();
  save();
}

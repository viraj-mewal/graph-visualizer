// Canvas edits, written back to the input box
/* canvas edits are written back into the input box as an edge list */
function canEdit(){
  if(st.format==='level'||st.format==='trie'){ say('Drawing works with edge list, parent array and matrix input.'); return false; }
  return true;
}
function commit(change){
  const nodes=[...g.nodes.keys()], edges=g.edges.map(e=>({...e})), vals=new Map(valueMap);
  if(change(nodes,edges)===false) return;
  undoStack.push({format:st.format,text:st.text,header:st.header,values:st.values});
  const used=new Set(edges.flatMap(e=>[e.u,e.v]));
  const lines=edges.map(e=>[e.u,e.v,e.w,e.side].filter(x=>x!==undefined).join(' '));
  lines.push(...nodes.filter(n=>!used.has(n)));
  st.format='edges'; st.header=false; st.text=lines.join('\n');
  if(vals.size) st.values=[...nodes].sort(natural).map(n=>vals.get(n)??'-').join(' ');
  syncControls(); update(false);
}
let sayTimer;
function say(t){ $('msg').textContent=t; clearTimeout(sayTimer); sayTimer=setTimeout(()=>$('msg').textContent='',3500); }

function setTool(t){
  tool=t; edgeFrom=null;
  document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  if(g){ build(); draw(); }
  say({move:'Drag a node to move it, drag the board to pan, scroll or pinch to zoom.',node:'Click the board to add a node.',edge:'Drag from one node to another, or click two nodes.',del:'Click a node or edge to delete it.'}[t]);
}
function addEdgeBetween(u,v){
  if(!canEdit()) return;
  commit((n,E)=>{ E.push({u,v,w:st.weighted?'1':undefined}); });
}

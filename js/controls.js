// Buttons, inputs and keyboard shortcuts
function makeRoot(){
  if(!sel||sel.type!=='node') return;
  st.root=String(g.nodes.get(sel.id).label);
  if(st.view==='free') st.view='rooted';
  syncControls(); update(true);
}

let typing;
for(const id of ['text','values','root']) $(id).addEventListener('input',ev=>{
  st[id]=ev.target.value; clearTimeout(typing); typing=setTimeout(()=>update(id!=='values'),250);
});
for(const id of ['header','directed','weighted','valuesOn','bands']) $(id).addEventListener('change',ev=>{ st[id]=ev.target.checked; update(false); });
$('color').addEventListener('change',ev=>{ st.color=ev.target.value; update(false); });
$('format').addEventListener('change',ev=>{
  const f=ev.target.value;
  const starter={edges:EXAMPLES.tree.text,parent:'1 1 2 2 2 3 3',matrix:'0 4 1 0\n4 0 2 5\n1 2 0 8\n0 5 8 0',level:EXAMPLES.binary.text,trie:EXAMPLES.trie.text};
  st.format=f; st.text=starter[f]; st.header=false; st.root=''; st.values=''; undoStack=[]; sel=null; pos.clear();
  if(f==='level') st.view='binary'; if(f==='trie') st.view='rooted'; if(f==='matrix') st.weighted=true;
  syncControls(); update(true);
});
$('example').addEventListener('change',ev=>{
  if(!ev.target.value) return;
  Object.assign(st,EXAMPLES[ev.target.value]); ev.target.value=''; undoStack=[]; sel=null; pos.clear();
  syncControls(); update(true);
});
document.querySelectorAll('#views button').forEach(b=>b.addEventListener('click',()=>{ st.view=b.dataset.v; syncControls(); update(true); }));
document.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.t)));
$('fit').addEventListener('click',()=>{ autoFit=true; fit(); });
$('relayout').addEventListener('click',()=>{ seed++; update(true); });
$('mkRoot').addEventListener('click',makeRoot);
$('wInput').addEventListener('change',ev=>{
  const v=ev.target.value.trim(), i=sel&&sel.i;
  if(!sel||sel.type!=='edge'||/\s/.test(v)) return;
  commit((n,E)=>{ E[i].w=v||undefined; });
});
$('undo').addEventListener('click',()=>{
  const h=undoStack.pop(); if(!h) return say('No canvas edit to undo.');
  Object.assign(st,h); sel=null; syncControls(); update(false);
});
$('copy').addEventListener('click',()=>{
  const fallback=()=>{ $('text').select(); say('Input selected. Copy it with Ctrl+C.'); };
  try{ navigator.clipboard.writeText(st.text).then(()=>say('Copied'),fallback); }catch(e){ fallback(); }
});
document.addEventListener('keydown',ev=>{
  if(/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)||ev.ctrlKey||ev.metaKey||ev.altKey) return;
  const t={v:'move',n:'node',e:'edge',d:'del'}[ev.key.toLowerCase()]; if(t) setTool(t);
});
new ResizeObserver(()=>{ if(g && autoFit) fit(); }).observe(svg);

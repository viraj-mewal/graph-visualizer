// Step-by-step BFS / DFS animation
let visited=new Set(), current=null, timer=null;

function paint(){
  for(const [id,o] of nodeEls){
    o.g.classList.toggle('visited',visited.has(id));
    o.g.classList.toggle('current',id===current);
  }
}
function visitOrder(start, useDfs){
  const adj=adjacency(g,st.directed);
  for(const list of adj.values()) list.sort((a,b)=>natural(a.to,b.to));
  const seen=new Set([start]), order=[start];
  if(useDfs){
    order.length=0; seen.clear();
    const go=u=>{ seen.add(u); order.push(u); for(const a of adj.get(u)) if(!seen.has(a.to)) go(a.to); };
    go(start);
  } else {
    for(let h=0;h<order.length;h++) for(const a of adj.get(order[h])) if(!seen.has(a.to)){ seen.add(a.to); order.push(a.to); }
  }
  return order;
}
function resetTraversal(){
  clearInterval(timer); visited=new Set(); current=null; $('order').textContent=''; paint();
}
function runTraversal(){
  resetTraversal();
  const ids=sortedIds(g); if(!ids.length) return;
  const want=$('start').value.trim(), found=ids.find(k=>String(g.nodes.get(k).label)===want);
  if(want && found===undefined) return say('No node "'+want+'" to start from.');
  const name=$('algo').value.toUpperCase(), order=visitOrder(found??ids[0], name==='DFS');
  let i=0;
  const tick=()=>{
    if(i===order.length){ clearInterval(timer); current=null; paint(); return; }
    current=order[i++]; visited.add(current); paint();
    $('order').textContent=name+': '+order.slice(0,i).map(k=>g.nodes.get(k).label).join(' → ');
  };
  tick(); timer=setInterval(tick,650);
}
$('run').addEventListener('click',runTraversal);
$('reset').addEventListener('click',resetTraversal);

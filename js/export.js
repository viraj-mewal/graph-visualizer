// Download the drawing as a standalone SVG (computed styles are copied inline)
function downloadSvg(){
  if(!g.nodes.size) return;
  const box=world.getBBox(), pad=20, w=box.width+2*pad, h=box.height+2*pad;
  const copy=svg.cloneNode(true), from=svg.querySelectorAll('*'), to=copy.querySelectorAll('*');
  const props=['fill','stroke','stroke-width','stroke-dasharray','opacity','visibility','paint-order','font-family','font-size','font-weight','text-anchor','dominant-baseline'];
  from.forEach((node,i)=>{ const cs=getComputedStyle(node); for(const p of props) to[i].style.setProperty(p,cs.getPropertyValue(p)); });
  copy.querySelectorAll('.ehit').forEach(x=>x.remove());
  copy.querySelector('#world').removeAttribute('transform');
  copy.setAttribute('xmlns',NS); copy.setAttribute('width',w); copy.setAttribute('height',h);
  copy.setAttribute('viewBox',[box.x-pad,box.y-pad,w,h].join(' '));
  const bg=el('rect',{x:box.x-pad,y:box.y-pad,width:w,height:h,fill:getComputedStyle(svg.parentNode).backgroundColor});
  copy.prepend(bg);
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}));
  const a=document.createElement('a'); a.href=url; a.download='graph.svg'; a.click();
  URL.revokeObjectURL(url);
}
$('download').addEventListener('click',downloadSvg);
svg.addEventListener('dblclick',ev=>{ if(tool==='move' && !ev.target.closest('[data-node]')){ autoFit=true; fit(); } });

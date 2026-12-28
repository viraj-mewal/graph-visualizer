// Free view: Fruchterman-Reingold per connected component, components packed in rows
function random(a){ return ()=>{ a=(a*16807)%2147483647; return a/2147483647; }; }

function springLayout(g, members, rand){
  const n=members.length, local=new Map(members.map((id,i)=>[id,i]));
  const edges=g.edges.filter(e=>e.u!==e.v && local.has(e.u)).map(e=>[local.get(e.u),local.get(e.v)]);
  const k=n<=12?100:n<=60?80:60;
  const p=members.map((_,i)=>{ const a=2*Math.PI*i/n+rand()*.5, r=k*Math.sqrt(n)/2*(.6+rand()*.8); return {x:r*Math.cos(a),y:r*Math.sin(a)}; });
  let temp=Math.max(60,k*Math.sqrt(n)*.35);
  for(let it=0; it<350 && n>1; it++){
    const d=p.map(()=>({x:0,y:0}));
    const push=(i,j,force)=>{   // positive force repels, negative attracts
      const dx=p[i].x-p[j].x, dy=p[i].y-p[j].y, len=Math.hypot(dx,dy)||.01, f=force(len)/len;
      d[i].x+=dx*f; d[i].y+=dy*f; d[j].x-=dx*f; d[j].y-=dy*f;
    };
    for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) push(i,j,len=>k*k/len);
    for(const [u,v] of edges) push(u,v,len=>-len*len/k);
    p.forEach((q,i)=>{
      const x=d[i].x-q.x*.05, y=d[i].y-q.y*.05, len=Math.hypot(x,y)||.01, s=Math.min(len,temp);
      q.x+=x/len*s; q.y+=y/len*s;
    });
    temp=Math.max(1,temp*.985);
  }
  const minX=Math.min(...p.map(q=>q.x)), minY=Math.min(...p.map(q=>q.y));
  const pts=p.map(q=>({x:q.x-minX,y:q.y-minY}));
  return {members,pts,w:Math.max(...pts.map(q=>q.x)),h:Math.max(...pts.map(q=>q.y))};
}

function layoutFree(g){
  const {comp}=components(g), groups=[], rand=random(seed), GAP=90, out=new Map();
  for(const [id,c] of comp) (groups[c] ||= []).push(id);
  const blocks=groups.map(m=>springLayout(g,m,rand)).sort((a,b)=>b.members.length-a.members.length);
  const rowWidth=Math.max(700,Math.sqrt(blocks.reduce((s,b)=>s+(b.w+GAP)*(b.h+GAP),0))*1.5);
  let x=0, y=0, rowH=0;
  for(const b of blocks){
    if(x>0 && x+b.w>rowWidth){ x=0; y+=rowH+GAP; rowH=0; }
    b.members.forEach((id,i)=>out.set(id,{x:x+b.pts[i].x,y:y+b.pts[i].y}));
    x+=b.w+GAP; rowH=Math.max(rowH,b.h);
  }
  return out;
}

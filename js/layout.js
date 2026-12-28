// Node positions for the rooted, binary and level views
const GX=56, GY=82;
function layoutRooted(f){
  const pos=new Map(); let slot=0;
  const place=u=>{
    const ch=f.kids.get(u).map(c=>place(c.id));
    const x = ch.length ? (ch[0]+ch[ch.length-1])/2 : GX*slot++;
    pos.set(u,{x,y:f.depth.get(u)*GY}); return x;
  };
  f.roots.forEach(r=>{ place(r); slot+=.6; });
  return pos;
}
function binaryChildren(list){
  if(list.length>2) return null;
  let L=null,R=null; const rest=[];
  for(const c of list){
    if(c.side==='L' && !L) L=c.id; else if(c.side==='R' && !R) R=c.id; else rest.push(c.id);
  }
  for(const id of rest){ if(!L) L=id; else R=id; }
  return [L,R];
}
/* x = inorder position, so a lone left or right child leans the correct way */
function layoutBinary(f){
  for(const [u,list] of f.kids) if(list.length>2) return {bad:u,count:list.length};
  const pos=new Map(); let slot=0;
  const walk=u=>{
    const [L,R]=binaryChildren(f.kids.get(u));
    if(L!==null) walk(L);
    pos.set(u,{x:slot++*44,y:f.depth.get(u)*GY});
    if(R!==null) walk(R);
  };
  f.roots.forEach(r=>{ walk(r); slot+=1; });
  return {pos};
}
function levelGroups(f){
  const rows=[];
  for(const u of f.order) (rows[f.depth.get(u)] ||= []).push(u);
  return rows;
}
function layoutLevels(f){
  const pos=new Map();
  levelGroups(f).forEach((row,d)=>row.forEach((u,i)=>pos.set(u,{x:(i-(row.length-1)/2)*GX,y:d*GY})));
  return pos;
}

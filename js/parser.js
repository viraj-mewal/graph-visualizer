// Turns each input format into {nodes, edges, warns}
const MAX_NODES = 500;
const natural = (a,b) => String(a).localeCompare(String(b), undefined, {numeric:true});

function parseInput(format, text, opts){
  const nodes = new Map(), edges = [], warns = [];
  const addNode = (id,label) => {
    if(!nodes.has(id)){
      if(nodes.size >= MAX_NODES) return false;
      nodes.set(id,{id,label:label===undefined?id:label});
    }
    return true;
  };
  const addEdge = (u,v,w,side) => { if(nodes.has(u) && nodes.has(v)) edges.push({u,v,w,side}); };
  const lines = text.split('\n').map((s,i)=>({s:s.replace(/(\/\/|#\s).*$/,'').trim(), i:i+1})).filter(l=>l.s);
  const toks = s => s.split(/[\s,\[\]]+/).filter(Boolean);

  if(format==='edges'){
    let body = lines, n = null;
    if(opts.header && lines.length){ n = Number(toks(lines[0].s)[0]); body = lines.slice(1); }
    if(n!==null){
      if(Number.isInteger(n) && n>=0){
        const zero = body.some(l=>toks(l.s).slice(0,2).includes('0'));
        for(let k=0;k<Math.min(n,MAX_NODES);k++) addNode(String(zero?k:k+1));
      } else warns.push('The first line should start with the number of nodes.');
    }
    for(const l of body){
      const t = toks(l.s);
      if(t.length===1){ addNode(t[0]); continue; }
      let side; if(t.length>2 && /^[lr]$/i.test(t[t.length-1])) side = t.pop().toUpperCase();
      if(t.length>3){ warns.push('Line '+l.i+': expected "u v" or "u v w".'); continue; }
      if(opts.weighted && t.length===3 && !Number.isFinite(Number(t[2]))){ warns.push('Line '+l.i+': the weight must be a number.'); t.pop(); }
      addNode(t[0]); addNode(t[1]); addEdge(t[0],t[1],t[2],side);
    }
    const m=opts.header && lines.length ? toks(lines[0].s)[1] : undefined;
    if(m!==undefined && Number(m)!==edges.length) warns.push('Header says '+m+' edges but found '+edges.length+'.');
  }
  else if(format==='parent'){
    const a = toks(lines.map(l=>l.s).join(' '));
    if(a.some(x=>!/^-?\d+$/.test(x))) warns.push('Line '+lines.find(l=>toks(l.s).some(x=>!/^-?\d+$/.test(x))).i+': a parent array can only contain integers.');
    else if(a.length){
      const p = a.map(Number), zeroBased = p.includes(-1), full = zeroBased || p.includes(0);
      const first = zeroBased?0:1, count = full?p.length:p.length+1;
      for(let k=0;k<Math.min(count,MAX_NODES);k++) addNode(String(first+k));
      p.forEach((par,k)=>{
        const child = String(full?first+k:k+2);
        if(par === (zeroBased?-1:0)) return;
        if(!nodes.has(String(par))) warns.push('Parent '+par+' of node '+child+' is out of range.');
        else addEdge(String(par),child);
      });
    }
  }
  else if(format==='matrix'){
    let rows = lines.map(l=>toks(l.s));
    if(rows.length && rows[0].length===1 && rows.length===Number(rows[0][0])+1) rows = rows.slice(1);
    const n = rows.length;
    const bad=rows.findIndex(r=>r.length!==n);
    if(bad>=0) warns.push('Line '+lines[lines.length-n+bad].i+': The matrix must be square: '+n+' rows need '+n+' numbers each.');
    else {
      for(let k=0;k<Math.min(n,MAX_NODES);k++) addNode(String(k+1));
      const on = x => x!==undefined && Number(x)!==0;
      for(let i=0;i<n;i++) for(let j=0;j<n;j++){
        if(!on(rows[i][j])) continue;
        if(!opts.directed && j<i && on(rows[j][i])) continue;
        addEdge(String(i+1),String(j+1),rows[i][j]);
      }
    }
  }
  else if(format==='level'){
    const a = toks(lines.map(l=>l.s).join(' '));
    const isNull = x => x===undefined || /^(null|nil|n|#)$/i.test(x);
    if(a.length && !isNull(a[0])){
      addNode('t0',a[0]);
      const q=['t0']; let k=1;
      for(let h=0;h<q.length && k<a.length;h++) for(const side of ['L','R']){
        const x=a[k], id='t'+k; k++;
        if(!isNull(x) && addNode(id,x)){ addEdge(q[h],id,undefined,side); q.push(id); }
      }
    }
  }
  else if(format==='trie'){
    const words = toks(lines.map(l=>l.s).join(' '));
    if(words.length) addNode('^','root');
    for(const word of words){
      let cur='^';
      for(const ch of [...word,'$']){
        const id = cur+'/'+ch;
        if(!nodes.has(id)){ if(!addNode(id,ch)) break; addEdge(cur,id); }
        cur=id;
      }
    }
  }
  if(nodes.size>=MAX_NODES) warns.push('Only the first '+MAX_NODES+' nodes are shown.');
  return {nodes,edges,warns};
}

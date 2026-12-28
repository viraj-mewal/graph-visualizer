// DOM handles, examples and saved state
const $ = id => document.getElementById(id);
const svg=$('svg'), world=$('world'), NS='http://www.w3.org/2000/svg';
const EXAMPLES={
  tree:{format:'edges',text:'1 2\n1 3\n2 4\n2 5\n2 6\n3 7\n3 8\n5 9\n5 10\n7 11\n11 12',view:'rooted',color:'branch',directed:false,weighted:false,valuesOn:false,values:'',root:'1',header:false},
  dag:{format:'edges',text:'6 8\n1 2 7\n1 3 2\n3 2 3\n2 4 1\n3 5 8\n4 5 2\n4 6 5\n5 6 1',view:'free',color:'none',directed:true,weighted:true,valuesOn:false,values:'',root:'1',header:true},
  binary:{format:'level',text:'[8,3,10,1,6,null,14,null,null,4,7,13]',view:'binary',color:'level',directed:false,weighted:false,valuesOn:false,values:'',root:'',header:false},
  trie:{format:'trie',text:'ball bat bear bell bore\nstack stock stot',view:'rooted',color:'branch',directed:true,weighted:false,valuesOn:false,values:'',root:'',header:false}
};
const HELP={
  edges:'One per line: "u" adds a node, "u v" an edge, "u v w" a weighted edge. For binary trees, end a line with L or R to fix the side.',
  parent:'p2 … pn as on Codeforces (parent of node 2 onwards). A full array with -1 (0-indexed) or 0 (1-indexed) marking the root also works.',
  matrix:'n rows of n numbers. A non-zero entry is an edge, and the number is its weight.',
  level:'Level order, with null for a missing child.',
  trie:'Words separated by spaces or new lines. $ marks the end of a word.'
};
const st=Object.assign({},EXAMPLES.tree,{bands:true});
try{ const s=JSON.parse(localStorage.getItem('gv-state')); if(s && typeof s.text==='string') Object.assign(st,s); }catch(e){}
const save=()=>{ try{ localStorage.setItem('gv-state',JSON.stringify(st)); }catch(e){} };

# Graph Visualizer

Live: https://graph-visualizer-viraj.netlify.app/

Draws graphs and trees from competitive programming input. Plain HTML, CSS, JavaScript and SVG, with no JS libraries.

## Features
- Input: edge list, parent array, adjacency matrix, LeetCode binary tree array, words (trie)
- Views: free (Fruchterman-Reingold per component, packed in rows), rooted, binary, level by level
- Step-by-step BFS / DFS animation and SVG download
- Line-numbered input warnings
- Add, delete, drag, zoom, pan and undo on the canvas
- Components (DSU), directed cycle (Kahn), bipartite check, subtree size and sum

## Run locally
Open `index.html` in a browser.

## Structure
`js/parser.js`, `graph.js` and `layout.js` hold the logic with no DOM code. The other files in `js/` handle the UI; `main.js` starts the app.

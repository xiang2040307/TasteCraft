"""Build dependency-free standalone HTML from reviewed local source."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/'workspace/index.html').read_text(encoding='utf-8');css=(root/'workspace/style.css').read_text(encoding='utf-8')
core=(root/'engine/core.mjs').read_text(encoding='utf-8').replace('export ','');demo=(root/'workspace/demos.mjs').read_text(encoding='utf-8').replace('export ','');app=(root/'workspace/app.mjs').read_text(encoding='utf-8').split('\n',1)[1]
shim="const temp=new Map();const localStorage={getItem(k){try{return window.localStorage.getItem(k)}catch{return temp.get(k)??null}},setItem(k,v){try{window.localStorage.setItem(k,v)}catch{temp.set(k,v)}},removeItem(k){try{window.localStorage.removeItem(k)}catch{temp.delete(k)}}};"
output=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script type="module" src="app.mjs"></script>','<script>'+shim+core+demo+app+'</script>')
(root/'workspace/standalone.html').write_text(output,encoding='utf-8');print('Built workspace/standalone.html')

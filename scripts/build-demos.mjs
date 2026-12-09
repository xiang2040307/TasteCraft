import { build } from 'esbuild';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
// Resolve project files without walking restricted parent directories.
const project=fileURLToPath(new URL('../',import.meta.url));
const licenses=[await readFile(new URL('../vendor/magicui/LICENSE.md',import.meta.url),'utf8')];
for(const pkg of ['react','react-dom','scheduler','motion','framer-motion','motion-dom','motion-utils','clsx','tailwind-merge']){
  let found=false;for(const filename of ['LICENSE','LICENSE.md','license']){try{licenses.push(pkg+'\n'+await readFile(resolve(project,'node_modules',pkg,filename),'utf8'));found=true;break;}catch(e){if(e.code!=='ENOENT')throw e;}}
  if(!found)throw new Error('Missing license for bundled dependency '+pkg);
}
const localResolver={name:'project-files',setup(build){
  build.onResolve({filter:/.*/},args=>{
    const base=args.importer?dirname(args.importer):project;
    const path=args.path==='@/lib/utils'?resolve(project,'workspace/demos/utils.js'):
      (isAbsolute(args.path)?args.path:createRequire(resolve(base,'__resolver.cjs')).resolve(args.path.startsWith('.')?resolve(base,args.path):args.path));
    return {path,namespace:'project-files'};
  });
  build.onLoad({filter:/.*/,namespace:'project-files'},async args=>({contents:await readFile(args.path,'utf8'),loader:({'.tsx':'tsx','.jsx':'jsx','.json':'json','.ts':'ts'})[extname(args.path)]||'js'}));
}};
await mkdir(new URL('../workspace/generated/',import.meta.url),{recursive:true});
await build({entryPoints:[new URL('../workspace/demos/entry.jsx',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')],
  outfile:new URL('../workspace/generated/demos.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'),
  bundle:true,preserveSymlinks:true,tsconfigRaw:{},minify:true,format:'iife',platform:'browser',jsx:'automatic',legalComments:'inline',
  alias:{'@/lib/utils':new URL('../workspace/demos/utils.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')},
  plugins:[localResolver],banner:{js:'/*! Third-party license notices\n'+licenses.join('\n\n').replaceAll('*/','* /')+'\n*/'},define:{'process.env.NODE_ENV':'"production"'},logLevel:'info'});

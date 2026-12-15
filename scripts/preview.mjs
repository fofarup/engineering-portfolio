// Preview the published files on loopback, with byte-range support for MP4 seeking.
import {createServer} from 'node:http';
import {realpathSync, createReadStream, statSync} from 'node:fs';
import {resolve, relative, extname, isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=realpathSync(fileURLToPath(new URL('../docs/',import.meta.url)));
const port=Number(process.argv[2] || 8428);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
createServer((req,res)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return}
  try{
    let path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if(path.endsWith('/'))path+='index.html';
    const file=realpathSync(resolve(root,'.'+path));
    const scope=relative(root,file),mime=types[extname(file)];
    if(!mime||scope.startsWith('..')||isAbsolute(scope)){res.writeHead(404).end();return}
    const stat=statSync(file);
    if(!stat.isFile()){res.writeHead(404).end();return}
    const size=stat.size;
    res.setHeader('Content-Type',mime);
    res.setHeader('Cache-Control','no-cache');
    res.setHeader('Accept-Ranges','bytes');
    let start=0,end=size-1;
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
    if(range){
      start=Number(range[1]);
      if(range[2])end=Math.min(size-1,Number(range[2]));
      if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
      res.statusCode=206;
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
    }
    res.setHeader('Content-Length',end-start+1);
    if(req.method==='HEAD'){res.end();return}
    const contents=createReadStream(file,{start,end});
    contents.on('error',()=>res.destroy());
    res.on('close',()=>contents.destroy());
    contents.pipe(res);
  }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));

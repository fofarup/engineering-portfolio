// Validate the deployable site offline, including Linux case-sensitive paths.
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve, posix} from 'node:path';
import assert from 'node:assert/strict';
import {projects} from '../projects.mjs';
const root=fileURLToPath(new URL('../docs/', import.meta.url));
function paths(dir=''){
  return readdirSync(resolve(root,dir),{withFileTypes:true}).flatMap(entry=>{
    const name=posix.join(dir,entry.name);
    return entry.isDirectory()?paths(name):[name];
  });
}
const files=new Set(paths());
const read=f=>readFileSync(resolve(root,f),'utf8');
const site=new URL('https://fofarup.github.io/engineering-portfolio/');
const pages=['index.html',...projects.map(p=>'projects/'+p.slug+'.html')];
const used=new Set(pages);
const links=new Set();
const ids=new Map();
const map=read('sitemap.xml');
assert(files.has('.nojekyll'));
assert.deepEqual([...files].filter(f=>f.endsWith('.html')).sort(),[...pages].sort(),'Unexpected or missing HTML page');
for(const page of pages){
  const html=read(page);
  const seen=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  ids.set(page,new Set(seen));
  assert.equal(ids.get(page).size,seen.length,page+' duplicate element id');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,page+' main title');
  const canonical=site.href+(page==='index.html'?'':page);
  assert(html.includes('rel="canonical" href="'+canonical+'"'),page+' canonical');
  assert(map.includes('<loc>'+canonical+'</loc>'),page+' sitemap');
  for(const [img] of html.matchAll(/<img\b[^>]*>/g))assert(img.includes(' alt='),page+' missing alt');
}
function check(page,href){
  const url=new URL(href,new URL(page,site));
  if(url.origin!==site.origin){
    assert.equal(url.protocol,'https:',page+' invalid external path '+href);
    links.add(url.href);
    return;
  }
  assert(url.pathname.startsWith(site.pathname),page+' outside deployment root '+href);
  const file=decodeURIComponent(url.pathname.slice(site.pathname.length))||'index.html';
  assert(files.has(file),page+' missing file '+file);
  if(url.hash)assert(ids.get(file)?.has(decodeURIComponent(url.hash.slice(1))),page+' missing fragment '+href);
  used.add(file);
}
for(const page of pages){
  const html=read(page);
  for(const m of html.matchAll(/\s(?:href|src|data-src|data-poster|property="og:image" content)="([^"]+)"/g))
    check(page,m[1].replaceAll('&amp;','&'));
}
for(const m of read('style.css').matchAll(/url\(["']?([^"')]+)["']?\)/g))check('style.css',m[1]);
for(const file of files){
  if(file.startsWith('media/')||file.startsWith('art/'))assert(used.has(file),'Unused asset '+file);
  if(file!=='.nojekyll')assert(statSync(resolve(root,file)).size>0,'Empty file '+file);
}
const home=read('index.html');
for(const p of projects){
  const html=read('projects/'+p.slug+'.html');
  assert(home.includes('href="projects/'+p.slug+'.html"'),p.slug+' index link');
  if(p.award)assert(home.includes(p.award)&&html.includes('团队获'+p.award),p.slug+' award');
  if(p.movie){
    const [min,sec]=p.movie.length.split(':').map(Number);
    let last=-1;
    for(const [start] of p.movie.chapters){
      assert(Number.isInteger(start)&&start>last&&start<min*60+sec,p.slug+' invalid chapter');
      last=start;
    }
  }
}
console.log('Checked '+pages.length+' pages, '+files.size+' files and internal links. '+links.size+' external URLs listed (network not used).');

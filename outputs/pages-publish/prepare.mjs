import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
const root=process.cwd(),files=[];
async function add(path){const content=(await readFile(resolve(root,path),'utf8')).replace(/\r\n/g,'\n'),data=Buffer.from(content);files.push({path,mode:'100644',type:'blob',content,sha:createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex')});}
async function walk(path,pattern){for(const entry of await readdir(resolve(root,path),{withFileTypes:true})){if(['dist','node_modules','outputs'].includes(entry.name))continue;const p=path+'/'+entry.name;if(entry.isDirectory())await walk(p,pattern);else if(pattern.test(entry.name))await add(p);}}
for(const path of ['10_Reglas','20_Contenido'])await walk(path,/\.md$/);
await add('GideonCompanion/index.html');
for(const path of ['js','css','content','sql'])await walk('GideonCompanion/'+path,path==='sql'?/\.(mjs|sql)$/:/\.(js|css|json|xml)$/);
await walk('GideonCompanion/pages',/\.(js|mjs|css|json|md)$|^\.gitignore$/);
await add('.github/workflows/gideon-pages.yml');
files.sort((a,b)=>a.path.localeCompare(b.path));
await writeFile('outputs/pages-publish/files.json',JSON.stringify(files));
const packets=[];let packet=[],size=0;
for(const file of files){const length=JSON.stringify(file).length;if(size+length>40000&&packet.length){packets.push(packet);packet=[];size=0;}packet.push(file);size+=length;}
if(packet.length)packets.push(packet);
for(let i=0;i<packets.length;i++)await writeFile('outputs/pages-publish/packet-'+i+'.json',JSON.stringify(packets[i]));
console.log(JSON.stringify({files:files.length,packets:packets.length,total:JSON.stringify(files).length,max:Math.max(...packets.map(x=>JSON.stringify(x).length))}));

import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {resolve,relative,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {distancesToUnits,distanceDataToUnits,metricDistancesToUnits} from '../GideonCompanion/js/distance-units.js';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const skip=new Set(['.git','.codex','.agents','.aws','node_modules','outputs']);
const changes=[];
function walk(dir){for(const e of readdirSync(dir,{withFileTypes:true})){
 if(skip.has(e.name)||e.name==='README.md')continue;
 const path=resolve(dir,e.name),name=relative(root,path).replaceAll('\\','/');
 if(e.isDirectory()){walk(path);continue;}
 if(name==='GideonWiki/data.js'||name==='10_Reglas/Distancias.md'||/distance-units(?:\.test)?\.m?js$/.test(name)||name==='50_Herramientas/normalizar_distancias.mjs')continue;
 if(!['.md','.html','.xml','.json','.js','.mjs','.sql','.csv'].includes(extname(path))&&!/\.md\.bak/.test(name))continue;
 const original=readFileSync(path,'utf8');if(original.includes('\u0000'))continue;
 let updated=distancesToUnits(original);
 if(extname(path)==='.json')try{const value=JSON.parse(original),changed=distanceDataToUnits(value);if(JSON.stringify(value)!==JSON.stringify(changed))updated=JSON.stringify(changed,null,2)+'\n';}catch{}
 // No convertir estaturas de ambientación ni distancias geográficas.
 if(!name.startsWith('40_Mundo/'))updated=updated.split(/\r?\n/).map(line=>/(?:ca[ií]da|metros totales ca[ií]dos|cuerda de c[aá][ñn]amo)/i.test(line)&&!/(?:^import |assert\.|\.test\.)/.test(line)?metricDistancesToUnits(line):line).join(original.includes('\r\n')?'\r\n':'\n');
 if(updated!==original){writeFileSync(path,updated);changes.push(name);}
}}
walk(root);console.log(JSON.stringify({archivos:changes.length,modificados:changes},null,2));

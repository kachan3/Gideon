import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,mkdtemp,copyFile,unlink,rmdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes} from 'node:crypto';
import {build,output} from './build.mjs';
import * as browserCrypto from './runtime/crypto.js';
import {canUpgradeSchema} from './runtime/schema.js';
import {bytesToBase64,validateArchive} from './runtime/library.js';
import {FIXED_VALUES,ATTRIBUTE_ORDER} from '../js/creation-rules.js';

test('SHA-256 del navegador coincide con Node para tokens y textos de distintos tamaños',()=>{
 for(const length of [0,1,43,55,56,63,64,65,127,256,2048]){
  const data=randomBytes(length),expected=createHash('sha256').update(data).digest('hex');
  assert.equal(browserCrypto.createHash('sha256').update(data).digest('hex'),expected);
 }
 assert.equal(browserCrypto.createHash('sha256').update('Gideon · energía').digest('hex'),createHash('sha256').update('Gideon · energía').digest('hex'));
 assert.match(browserCrypto.randomBytes(32).toString('base64url'),/^[A-Za-z0-9_-]{43}$/);
});

test('el sitio se construye desde cero sin fichas, accesos, datos de sesión ni aventuras privadas',async()=>{
 await build();const db=new DatabaseSync(join(output,'catalogue.sqlite'),{readOnly:true});
 try{
  const manifest=JSON.parse(await readFile(join(output,'catalogue-manifest.json'),'utf8'));
  for(const t of manifest.personalTables)assert.equal(db.prepare(`SELECT COUNT(*) n FROM "${t}"`).get().n,0,t);
  assert(db.prepare('SELECT COUNT(*) n FROM linajes').get().n>0);
  assert(db.prepare('SELECT COUNT(*) n FROM reglas_atomicas').get().n>0);
  assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  const files=await readFile(join(output,'runtime/files.js'),'utf8');
  assert(!files.includes('dm-access.local'));
  assert(!files.includes('Kor-Zath'));
  const html=await readFile(join(output,'index.html'),'utf8');assert(html.includes('src="runtime/bootstrap.js"'));
  for(const e of await readdir(join(output,'engine/sql'))){const source=await readFile(join(output,'engine/sql',e),'utf8');assert(!/from ['"]node:/.test(source),e);}
 }finally{db.close();}
});

test('las copias comprueban formato y versión antes de tocar las fichas actuales',async()=>{
 const bytes=new Uint8Array(await readFile(join(output,'catalogue.sqlite'))),manifest=JSON.parse(await readFile(join(output,'catalogue-manifest.json'),'utf8'));
 const archive={format:'gideon-pages-backup',version:1,manifest,characters:[],database:bytesToBase64(bytes)};
 assert.deepEqual(validateArchive(archive,manifest),bytes);
 assert.throws(()=>validateArchive({...archive,manifest:{schemaVersion:-1}},manifest),/compatible/);
 assert.throws(()=>validateArchive({...archive,database:btoa('not SQLite')},manifest),/SQLite/);
 assert.throws(()=>validateArchive({...archive,characters:[{id:1,nombre:'Prueba',token:'incorrecto'}]},manifest),/accesos/);
});

test('el motor publicado crea fichas con las mismas reglas, sin un servidor HTTP',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'gideon-pages-test-')),file=join(folder,'sheets.sqlite');await copyFile(join(output,'catalogue.sqlite'),file);const db=new DatabaseSync(file);
 try{
  db.exec('PRAGMA foreign_keys=ON');
  const {makeServer}=await import('./dist/engine/sql/server.mjs');const handler=makeServer(db,{catalogueToken:'',dmToken:'local-test'});
  async function request(path,method='GET',body,token){let status,result;await handler.handle({url:'/api/'+path,method,headers:{authorization:token?'Bearer '+token:''},socket:{remoteAddress:'test'},async *[Symbol.asyncIterator](){if(body)yield JSON.stringify(body);}},{writeHead(s){status=s;},end(text){result=JSON.parse(text);}});assert(status<400,JSON.stringify(result));return result;}
  const c=await request('catalogo'),attrs=c.skills.filter(s=>s.tipo==='Atributo').sort((a,b)=>ATTRIBUTE_ORDER.indexOf(a.nombre)-ATTRIBUTE_ORDER.indexOf(b.nombre));
  const martial=c.elecciones_rasgos.find(e=>e.codigo==='entrenamiento_superior');
  for(const name of ['Golpe Insistente','Multi Ataque','Golpe Poderoso','Danza Dragón']){
   assert(martial.opciones.some(o=>o.nombre===name),name);
   assert.equal(c.dotes.find(d=>d.nombre===name).costo_xp,2);
  }
  const draft={nombre:'Visitante de Pages',linaje_id:c.linajes[0].id,clase_id:c.clases.find(s=>s.nombre==='Senda del Berserker').id,dedicacion_id:c.dedicaciones[0].id,nacimiento_id:c.nacimientos[0].id,atributos:Object.fromEntries(attrs.map((a,i)=>[a.id,FIXED_VALUES[i]])),pools:{}};
  c.skills.filter(s=>s.tipo==='Habilidad'&&s.combate).slice(0,4).forEach((s,i)=>draft.pools[s.id]=[20,15,10,5][i]);c.skills.filter(s=>s.tipo==='Habilidad'&&!s.combate).slice(0,3).forEach((s,i)=>draft.pools[s.id]=[20,20,10][i]);
  const created=await request('personajes','POST',draft);assert.equal(created.nombre,draft.nombre);assert.match(created.token_acceso,/^PJ_/);
  const saved=await request('personajes/'+created.id,'GET',undefined,created.token_acceso);assert.equal(saved.nombre,draft.nombre);assert(saved.skills.length>10);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM personajes').get().n,1);assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();await unlink(file);await rmdir(folder);}
});


test('guardados 40 a 43 reciben el catálogo devocional sin reemplazar fichas, accesos, XP ni equipo',async()=>{
 const {openDatabase}=await import('../sql/server.mjs');
 const {upgradeStoredDatabase}=await import('./dist/runtime/migrations.js');
 const manifest=JSON.parse(await readFile(join(output,'catalogue-manifest.json'),'utf8'));
 const copy=JSON.parse(await readFile(join(output,'player-copy.json'),'utf8'));
 const personal=['personajes','personajes_accesos','personajes_skills','progresion','inventario','personajes_elecciones_rasgos'];
 for(const from of [40,41,42,43]){
  const db=openDatabase(':memory:');try{
   db.exec('DELETE FROM schema_migrations WHERE version>'+from);
   db.exec('DROP TABLE capacidades_devocionales');
   if(from<42)db.exec('DROP TABLE rasgos_tags; DROP TABLE opciones_rasgos_concesiones;');
   if(from===40)db.exec('DROP TABLE personajes_juramento; DROP TABLE personajes_ordenes;');
   db.exec("UPDATE dotes SET solo_concesion_inicial=1,costo_xp=0 WHERE nombre IN ('Golpe Insistente','Multi Ataque','Golpe Poderoso','Danza Dragón'); DELETE FROM dotes_acciones WHERE dote_id IN (SELECT id FROM dotes WHERE nombre IN ('Golpe Insistente','Multi Ataque','Golpe Poderoso','Danza Dragón'));");
   const before=personal.map(t=>JSON.stringify(db.prepare('SELECT * FROM '+t).all()));
   const stored={...manifest,schemaVersion:from};
   const archive={format:'gideon-pages-backup',version:1,manifest:stored,characters:[],database:bytesToBase64(new Uint8Array(await readFile(join(output,'catalogue.sqlite'))))};
   assert.doesNotThrow(()=>validateArchive(archive,manifest));
   const next=upgradeStoredDatabase(db,stored,manifest,copy);
   assert.equal(next.schemaVersion,44);assert.equal(stored.schemaVersion,from);
   for(let i=0;i<personal.length;i++)assert.equal(JSON.stringify(db.prepare('SELECT * FROM '+personal[i]).all()),before[i],personal[i]);
   assert.equal(db.prepare('SELECT MAX(version) n FROM schema_migrations').get().n,44);
   assert.equal(db.prepare('SELECT COUNT(*) n FROM capacidades_devocionales').get().n,17);
   const combos=db.prepare("SELECT d.costo_xp,d.solo_concesion_inicial,a.coste_stamina FROM dotes d JOIN dotes_acciones da ON da.dote_id=d.id JOIN acciones a ON a.id=da.accion_id WHERE d.nombre IN ('Golpe Insistente','Multi Ataque','Golpe Poderoso','Danza Dragón')").all();
   assert.equal(combos.length,4);assert(combos.every(c=>c.costo_xp===2&&c.solo_concesion_inicial===0&&c.coste_stamina===1));
   assert(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='rasgos_tags'").get());
   assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  }finally{db.close();}
 }
 assert(!canUpgradeSchema(39,42));assert(!canUpgradeSchema(43,42));assert(!canUpgradeSchema(42,41));
});

test('una migración fallida revierte los cambios de la base',async()=>{
 const {openDatabase}=await import('../sql/server.mjs'),{upgradeStoredDatabase}=await import('./dist/runtime/migrations.js');
 const db=openDatabase(':memory:');try{
  db.exec('DELETE FROM schema_migrations WHERE version>=41; DROP TABLE personajes_juramento; DROP TABLE personajes_ordenes;');
  const before=JSON.stringify(db.prepare('SELECT * FROM personajes').all());
  assert.throws(()=>upgradeStoredDatabase(db,{schemaVersion:40},{schemaVersion:42},{version:999}),/incompatible/);
  assert.equal(db.prepare('SELECT MAX(version) n FROM schema_migrations').get().n,40);
  assert(!db.prepare("SELECT 1 FROM sqlite_schema WHERE name='personajes_ordenes'").get());
  assert.equal(JSON.stringify(db.prepare('SELECT * FROM personajes').all()),before);
 }finally{db.close();}
});

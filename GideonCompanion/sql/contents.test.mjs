import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase,catalogue,character} from './server.mjs';
import {contentReader} from './contents.mjs';
import {contentCard} from '../js/content.js';
import {pathSummary} from '../js/path-ui.js';
import {devotionCard,dogmaPreview} from '../js/devotion-ui.js';
import {epiphanyDetails} from '../js/epiphany-card.js';
import {componentInfo,trickCard} from '../js/spellcasting.js';

test('la franja de tags muestra solo Etiquetas vinculadas en SQL, sin clasificaciones internas inferidas',()=>{
 const db=openDatabase(':memory:');try{
  const getTrait=name=>db.prepare('SELECT * FROM rasgos WHERE nombre=?').get(name);
  const premonition=getTrait('Premonición'),origin=getTrait('Origen'),martial=getTrait('Marcial'),shadow=getTrait('Sombra');
  const read=(table,id)=>contentReader(db).model(table,db.prepare('SELECT * FROM '+table+' WHERE id=?').get(id));
  const before=read('rasgos',premonition.id);
  assert.equal(before.tipo,'Capacidad');assert.equal(before.contenido.tipo,'Rasgo');assert.deepEqual(before.contenido.etiquetas,[]);
  assert(!contentCard(before).includes('content-traits'));
  db.prepare('INSERT INTO rasgos_tags VALUES(?,?)').run(premonition.id,origin.id);
  db.prepare('INSERT INTO rasgos_tags VALUES(?,?)').run(premonition.id,premonition.id);
  const updated=catalogue(db).rasgos.find(r=>r.id===premonition.id);
  assert.deepEqual(updated.contenido.etiquetas,['Origen']);
  const html=contentCard(updated);assert(html.includes('<span class="content-trait">Origen</span>'));assert(!html.includes('<span class="content-trait">Capacidad</span>'));
  const feat=db.prepare("SELECT * FROM dotes WHERE nombre='Mano del Juez'").get();
  db.prepare('UPDATE dotes SET rasgo_id=? WHERE id=?').run(martial.id,feat.id);
  db.prepare('INSERT INTO dotes_tags VALUES(?,?)').run(feat.id,shadow.id);
  db.prepare('INSERT INTO dotes_tags VALUES(?,?)').run(feat.id,premonition.id);
  const f=read('dotes',feat.id);
  assert.deepEqual(new Set(f.contenido.etiquetas),new Set(['Marcial','Sombra']));
  assert(f.contenido.datos.some(d=>d.nombre==='Senda'));assert(!f.contenido.etiquetas.includes(f.tipo));
  const effect=db.prepare("SELECT * FROM efectos WHERE escuela IS NOT NULL AND escuela<>'' LIMIT 1").get();
  db.prepare('UPDATE efectos SET rasgo_id=? WHERE id=?').run(origin.id,effect.id);
  const e=read('efectos',effect.id);assert.deepEqual(e.contenido.etiquetas,['Origen']);
  assert(e.contenido.datos.some(d=>d.nombre==='Flujo'&&d.valor===effect.escuela));
  assert.equal(getTrait('Premonición').tipo,'Capacidad');assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

test('todos los tipos de Contenido usan el mismo contrato y reflejan cambios directos del SQL',()=>{
 const db=openDatabase(':memory:');try{
<<<<<<< HEAD
  for(const [table,type,where] of [['rasgos','Rasgo',"tipo='Capacidad'"],['dotes','Dote',"tipo<>'Combo'"],['dotes','Combo',"tipo='Combo'"],['all_skills','Habilidad',"tipo='Habilidad'"],['acciones','Acción',"tipo='Generica'"],['acciones','Intervención',"tipo='Intervención'"],['acciones','Milagro',"tipo='Milagro'"],['efectos','Efecto mágico','1'],['trucos','Truco','1'],['misticas','Mística','1'],['hierophant_passives','Plegaria','1']]){
=======
  for(const [table,type,where] of [['rasgos','Rasgo',"tipo='Capacidad'"],['dotes','Dote','1'],['all_skills','Habilidad',"tipo='Habilidad'"],['acciones','Acción',"tipo='Generica'"],['acciones','Intervención',"tipo='Intervención'"],['acciones','Milagro',"tipo='Milagro'"],['efectos','Efecto mágico','1'],['trucos','Truco','1'],['misticas','Mística','1'],['hierophant_passives','Plegaria','1']]){
>>>>>>> db6edc9596054db82638d858741f56996623ff74
   const row=db.prepare('SELECT * FROM '+table+' WHERE '+where+' LIMIT 1').get(),field=table==='efectos'?'efecto_base':'descripcion';
   const text='Contenido SQL de '+type;
   db.prepare('UPDATE '+table+' SET '+field+'=? WHERE id=?').run(text,row.id);
   const entry=contentReader(db).model(table,db.prepare('SELECT * FROM '+table+' WHERE id=?').get(row.id));
   assert.equal(entry.contenido.tipo,type);assert.equal(entry.contenido.texto,text);
   const html=contentCard(entry);assert(html.includes('class="content-card'));assert(html.includes('data-content-type="'+type+'"'));assert(html.includes(text));
  }
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

test('creador, ficha y magia leen los textos y campos del SQL con requisitos completos',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),trait=c.rasgos.find(r=>r.nombre==='Eficiencia');
  db.prepare('UPDATE rasgos SET descripcion=? WHERE id=?').run('Rasgo actualizado solo en SQL',trait.id);
  let next=catalogue(db),p=character(db,1);
  assert(pathSummary(next,{clase_id:next.clases.find(c=>c.nombre==='Senda del Arcanista').id}).includes('Rasgo actualizado solo en SQL'));
  assert.equal(p.rasgos.find(r=>r.id===trait.id).contenido.texto,'Rasgo actualizado solo en SQL');
  const ep=next.epifanias.find(e=>e.efectos.length),effect=ep.efectos[0];
  db.prepare('UPDATE efectos SET efecto_base=?,pl_minimo=8,escalado_texto=? WHERE id=?').run('Base SQL única','Escalado SQL único',effect.id);
  next=catalogue(db);const updated=next.epifanias.find(e=>e.id===ep.id);
  for(const html of [epiphanyDetails(updated),componentInfo(updated.efectos[0],8,8)]){assert(html.includes('8 PL'));assert(html.includes('Base SQL única'));assert(html.includes('Escalado SQL único'));}
  const judge=next.dotes.find(d=>d.nombre==='Mano del Juez');assert(judge.contenido.requisitos.includes('Dogma de la Justicia'));
  const q=next.preguntas_senda.find(q=>q.opciones.some(o=>o.repertorio));
  for(const option of q.opciones){
   const html=dogmaPreview(option);assert(html.includes('data-content-type="Plegaria"'));assert(html.includes('data-content-type="Milagro"'));assert(html.includes('data-content-type="Intervención"'));
   assert(devotionCard(option.repertorio.milagros[0]).includes('5 PM'));
  }
  const trick=p.componentes.trucos[0];if(trick)assert(trickCard(trick,p).includes('data-content-type="Truco"'));
 }finally{db.close();}
});

<<<<<<< HEAD
test('Contenido oculta la adquisición de 0 XP y conserva precios, requisitos y otros costes',()=>{
 const db=openDatabase(':memory:');try{
  const original=db.prepare("SELECT * FROM dotes WHERE nombre='Mano del Juez'").get();
  const project=xp=>contentReader(db).model('dotes',{...original,costo_xp:xp,xp_clase_requerida:10});
  const free=project(0);
  assert.equal(free.costo_xp,0);
  assert(!free.contenido.datos.some(f=>f.nombre==='Adquisición'));
  assert.match(contentCard(free),/10 XP en la Senda/);
  for(const row of [free,{costo_xp:0},{contenido:{datos:[{nombre:'Adquisición',valor:'0 XP'}]}}]){
   const html=contentCard(row,{facts:[['Adquisición','0 XP'],['Coste','0 PM']]});
   assert.doesNotMatch(html,/Adquisición|>0 XP</);
   assert.match(html,/0 PM/);
  }
  for(const row of [project(10),{costo_xp:10}]){
   const html=contentCard(row);
   assert.match(html,/Adquisición/);
   assert.match(html,/>10 XP</);
  }
 }finally{db.close();}
});

=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
test('Contenido omite campos ausentes, conserva controles e impide HTML de reglas ejecutable',()=>{
 const html=contentCard({id:1,nombre:'<script>título</script>',descripcion:'<img src=x onerror=alert(1)>\n\n**Efecto:** [[Aturdimiento]]'},{type:'Rasgo',footer:'<button data-test>Usar</button>'});
 assert(!html.includes('<script>'));assert(!html.includes('<img src=x'));assert(!html.includes('content-facts'));assert(html.includes('[[Aturdimiento]]'));assert(html.includes('<button data-test>Usar</button>'));
 const db=openDatabase(':memory:');try{
  character(db,1);
  const tables=['personajes','progresion','inventario','personajes_elecciones_senda','personajes_skills'],snapshot=()=>tables.map(t=>JSON.stringify(db.prepare('SELECT * FROM '+t).all()));
  const before=snapshot();catalogue(db);contentReader(db).character(character(db,1));assert.deepEqual(snapshot(),before);
 }finally{db.close();}
});
<<<<<<< HEAD

test('la galería conserva la dirección de las referencias y distingue las etiquetas del tipo, flujo y acceso',async()=>{
 const {assetSamples}=await import('./asset-samples.mjs');
 const {syncLineageTags}=await import('./lineages.mjs');
 const db=openDatabase(':memory:');
 try{
  syncLineageTags(db);syncLineageTags(db);
  const c=catalogue(db),samples=assetSamples(db,c);
  const sample=tipo=>samples.find(r=>r.tipo===tipo);
  assert.deepEqual(c.rasgos.find(r=>r.nombre==='Brillo Solar').contenido.etiquetas,['Hijos del Sol']);
  assert.ok(!sample('Rasgo').datos.some(d=>d.nombre==='Linaje'));
  assert.ok(!sample('Estado').datos.some(d=>d.nombre==='Graduado'));
  for(const tipo of ['Habilidad','Atributo']){
   assert.ok(!sample(tipo).datos.some(d=>['Mínimo de','Habilidades','Progresión'].includes(d.nombre)));
  }
  assert.ok(sample('Habilidad').datos.some(d=>d.nombre==='Atributo'));
  for(const [tipo,campo] of [['Efecto mágico','Flujo'],['Plegaria','Acceso'],['Intervención','Acceso']]){
   const entry=sample(tipo),html=contentCard({contenido:entry});
   assert.ok(html.includes('title="'+campo+'"'));
   assert.ok(!html.includes('<dt>'+campo+'</dt>'));
   assert.ok(!entry.etiquetas.includes(entry.datos.find(d=>d.nombre===campo).valor));
  }
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});
=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74

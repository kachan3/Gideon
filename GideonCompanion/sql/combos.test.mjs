import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase,catalogue,createCharacter,character,transaction,addProgress} from './server.mjs';
import {ensureCombos,comboDefinitions} from './combos.mjs';
import {initialTraitChoices,validateInitialTraitChoices} from '../js/trait-choices-ui.js';
import {ATTRIBUTE_ORDER,FIXED_VALUES} from '../js/creation-rules.js';

const basic=['Golpe Insistente','Multi Ataque','Golpe Poderoso','Danza Dragón'];
function draft(c,path='Senda del Berserker'){
 const attrs=c.skills.filter(s=>s.tipo==='Atributo').sort((a,b)=>ATTRIBUTE_ORDER.indexOf(a.nombre)-ATTRIBUTE_ORDER.indexOf(b.nombre));
 const b={nombre:'Prueba de Combos',clase_id:c.clases.find(p=>p.nombre===path).id,
  linaje_id:c.linajes.find(l=>l.codigo==='hijos_del_sol').id,dedicacion_id:c.dedicaciones[0].id,
  nacimiento_id:c.nacimientos[0].id,atributos:Object.fromEntries(attrs.map((a,i)=>[a.id,FIXED_VALUES[i]])),pools:{}};
 c.skills.filter(s=>s.tipo==='Habilidad'&&s.combate).slice(0,4).forEach((s,i)=>b.pools[s.id]=[20,15,10,5][i]);
 c.skills.filter(s=>s.tipo==='Habilidad'&&!s.combate).slice(0,3).forEach((s,i)=>b.pools[s.id]=[20,20,10][i]);
 return b;
}

test('Valor puede elegir gratis cada Combo básico; la ficha muestra sólo sus acciones y conserva requisitos de Golpe Dual',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),b=draft(c,'Senda del Valor');
  const choice=initialTraitChoices(c,b).find(e=>e.codigo==='entrenamiento_superior');
  for(const name of basic){
   const option=choice.opciones.find(o=>o.nombre===name);assert(option,name);assert.equal(option.bloqueada,false);
   const body={...b,elecciones_rasgos:{entrenamiento_superior:option.id}};
   validateInitialTraitChoices(c,body);
   const p=transaction(db,()=>createCharacter(db,body));
   assert.equal(p.xp_gastada,0);assert.equal(p.adquisiciones.filter(a=>a.dote_id===option.id).length,1);
   const actions=p.acciones.filter(a=>comboDefinitions.some(c=>c.nombre===a.nombre));
   assert.deepEqual(actions.map(a=>a.nombre),[name]);
   assert.equal(actions[0].coste_stamina,1);assert.equal(actions[0].nro_acciones_pa,2);
   if(name==='Golpe Poderoso')assert.equal(actions[0].coste_texto,'2–3 PA');
  }
  const dual=choice.opciones.find(o=>o.nombre==='Golpe Dual');assert(dual);assert.equal(dual.bloqueada,true);
  assert.throws(()=>validateInitialTraitChoices(c,{...b,elecciones_rasgos:{entrenamiento_superior:dual.id}}),/Dote Marcial/);
 }finally{db.close();}
});

test('los cuatro Combos se compran por 2 XP; comprar concede la acción y respeta saldo y adquisiciones existentes',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),p=transaction(db,()=>createCharacter(db,draft(c)));
  for(const name of basic){
   const feat=character(db,p.id).dotes_disponibles.find(d=>d.nombre===name);
   assert(feat,name);assert.equal(feat.costo_xp,2);assert.deepEqual(feat.requisitos,[]);
   db.prepare('UPDATE personajes SET xp_total=? WHERE id=?').run(character(db,p.id).xp_gastada+1,p.id);
   assert.throws(()=>transaction(db,()=>addProgress(db,p.id,{tipo:'Adquisicion',dote_id:feat.id})),/XP disponible insuficiente/);
   db.prepare('UPDATE personajes SET xp_total=xp_total+1 WHERE id=?').run(p.id);
   const after=transaction(db,()=>addProgress(db,p.id,{tipo:'Adquisicion',dote_id:feat.id}));
   assert.equal(after.xp_disponible,0);assert(after.acciones.some(a=>a.nombre===name));
   assert.equal(after.adquisiciones.find(a=>a.dote_id===feat.id).xp_gastada,2);
   assert.throws(()=>transaction(db,()=>addProgress(db,p.id,{tipo:'Adquisicion',dote_id:feat.id})),/ya está adquirido/);
  }
  assert.equal(character(db,p.id).xp_gastada,8);
 }finally{db.close();}
});

test('corregir una base anterior conserva fichas, equipo e historial y no duplica combos ni acciones',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),body=draft(c,'Senda del Honor');
  body.orden='dragon-valeroso';body.combo_orden_id=c.ordenes_y_juramento.combos.find(c=>c.nombre==='Multi Ataque').id;
  const p=transaction(db,()=>createCharacter(db,body));
  const tables=db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND (name LIKE 'personajes%' OR name IN ('progresion','inventario','tiradas')) ORDER BY name").all();
  const snapshot=()=>tables.map(({name})=>db.prepare('SELECT * FROM '+name+' ORDER BY rowid').all());
  const before=snapshot();
  db.prepare("UPDATE dotes SET solo_concesion_inicial=1,costo_xp=0 WHERE nombre IN ('Golpe Insistente','Multi Ataque','Golpe Poderoso','Danza Dragón')").run();
  db.prepare('DELETE FROM dotes_acciones WHERE dote_id=?').run(body.combo_orden_id);
  db.prepare('DELETE FROM schema_migrations WHERE version=43').run();
  transaction(db,()=>ensureCombos(db));
  const count=db.prepare('SELECT COUNT(*) n FROM acciones').get().n;
  transaction(db,()=>ensureCombos(db));
  assert.equal(db.prepare('SELECT COUNT(*) n FROM acciones').get().n,count);
  assert.deepEqual(snapshot(),before);
  const after=character(db,p.id);assert.equal(after.xp_gastada,0);
  assert.equal(after.acciones.filter(a=>a.nombre==='Multi Ataque').length,1);
  assert.equal(after.adquisiciones.filter(a=>a.dote_id===body.combo_orden_id).length,1);
  for(const name of comboDefinitions.map(c=>c.nombre))assert.equal(db.prepare('SELECT COUNT(*) n FROM dotes_acciones da JOIN dotes d ON d.id=da.dote_id WHERE d.nombre=?').get(name).n,1);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

test('el Rasgo Combo determina la selección sin cambiar el tipo del Dote',()=>{
 const db=openDatabase(':memory:');
 try{
  const feat=db.prepare("SELECT id,tipo FROM dotes WHERE nombre='Riposte'").get();
  const tag=db.prepare("SELECT id FROM rasgos WHERE nombre='Combo' AND tipo='Etiqueta'").get();
  const selected=()=>catalogue(db).ordenes_y_juramento.combos.some(d=>d.id===feat.id);
  assert.equal(selected(),false);
  db.prepare('INSERT INTO dotes_tags VALUES(?,?)').run(feat.id,tag.id);
  assert.equal(selected(),true);
  assert.equal(db.prepare('SELECT tipo FROM dotes WHERE id=?').get(feat.id).tipo,feat.tipo);
  db.prepare('DELETE FROM dotes_tags WHERE dote_id=? AND rasgo_id=?').run(feat.id,tag.id);
  assert.equal(selected(),false);
 }finally{db.close();}
});

test('tipo y Etiquetas se recuperan de SQLite sin depender de Assets ni de la descripción',async()=>{
 const {synchronizeCore}=await import('./core-sync.mjs');
 const {contentReader}=await import('./contents.mjs');
 const db=openDatabase(':memory:');
 try{
  db.exec("INSERT INTO acciones(nombre,tipo,descripcion) VALUES('Combo','Combo','Clasificación anterior')");
  const combos=catalogue(db).ordenes_y_juramento.combos;
  assert.equal(combos.length,comboDefinitions.length);
  for(const {id} of combos){
   db.prepare("UPDATE dotes SET tipo='Combo' WHERE id=?").run(id);
   db.prepare("DELETE FROM dotes_tags WHERE dote_id=?").run(id);
   db.prepare("UPDATE acciones SET tipo='Combo' WHERE id IN (SELECT accion_id FROM dotes_acciones WHERE dote_id=?)").run(id);
  }
  for(let pass=0;pass<2;pass++)transaction(db,()=>{ensureCombos(db);synchronizeCore(db);});
  assert.equal(db.prepare("SELECT count(*) n FROM reglas_atomicas WHERE id='accion-combo'").get().n,0);
  assert.ok(db.prepare("SELECT 1 FROM reglas_atomicas WHERE nombre='Etiqueta Combo'").get());
  const c=catalogue(db),reader=contentReader(db);
  assert.deepEqual(c.ordenes_y_juramento.combos.map(r=>r.id),combos.map(r=>r.id));
  for(const {id} of combos){
   const d=c.dotes.find(d=>d.id===id);
   const a=db.prepare('SELECT a.* FROM acciones a JOIN dotes_acciones l ON l.accion_id=a.id WHERE l.dote_id=?').get(id);
   assert.equal(a.tipo,'Dote');
   assert.equal(d.tipo,'Marcial');
   const action=reader.model('acciones',a);
   for(const row of [d,action,c.ordenes_y_juramento.combos.find(o=>o.id===id)]){
    assert.equal(row.contenido.tipo,row===action?'Acción':'Dote');
    assert.deepEqual([...row.contenido.etiquetas].sort(),['Combo','Marcial']);
    assert.doesNotMatch(row.descripcion,/Tipo: Combo|etiqueta Marcial|Ver reglas de Combos/i);
    assert.ok(row.contenido.datos.some(f=>f.valor==='1 Stamina'));
   }
  }
  for(const name of ['Riposte','Dual Wielding Enthusiast']){
   const d=c.dotes.find(d=>d.nombre===name);
   assert.ok(d.contenido.etiquetas.includes('Marcial'));
   assert.doesNotMatch(d.descripcion,/^Etiqueta Marcial/);
  }
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

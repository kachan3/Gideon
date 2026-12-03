import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase,catalogue,createCharacter,character,transaction,addProgress,makeServer} from './server.mjs';
import {ATTRIBUTE_ORDER,FIXED_VALUES} from '../js/creation-rules.js';
import {initialTraitChoices} from '../js/trait-choices-ui.js';
import {technicalAllocations,hasTechnicalKnowledge} from '../js/technical-choices.js';
import {ensureShadow,changeShadow} from './shadow.mjs';
import {shadowSheet} from '../js/shadow-ui.js';
import {fixtureFetch} from './http-fixture.mjs';
import {spellPlan} from '../js/magic-rules.js';
import {spellOperation} from './magic.mjs';
function draft(c,kind){
 const cls=c.clases.find(s=>s.nombre==='Senda de la Oscuridad'),q=c.preguntas_senda.find(q=>q.clase_id===cls.id),opt=q.opciones.find(o=>o.nombre.endsWith(kind));
 const attrs=c.skills.filter(s=>s.tipo==='Atributo').sort((a,b)=>ATTRIBUTE_ORDER.indexOf(a.nombre)-ATTRIBUTE_ORDER.indexOf(b.nombre));
 const b={nombre:'Sombra '+kind,clase_id:cls.id,linaje_id:c.linajes.find(l=>l.codigo==='hijos_del_sol').id,dedicacion_id:c.dedicaciones[0].id,nacimiento_id:c.nacimientos[0].id,atributos:Object.fromEntries(attrs.map((a,i)=>[a.id,FIXED_VALUES[i]])),pools:{},elecciones_senda:{[q.id]:opt.id}};
 c.skills.filter(s=>s.tipo==='Habilidad'&&s.combate).slice(0,4).forEach((s,i)=>b.pools[s.id]=[20,15,10,5][i]);
 c.skills.filter(s=>s.tipo==='Habilidad'&&!s.combate).slice(0,3).forEach((s,i)=>b.pools[s.id]=[20,20,10][i]);
 if(hasTechnicalKnowledge(c,b))b.conocimiento_tecnico={[c.skills.find(s=>s.nombre==='Cerrajería').id]:100};
 b.elecciones_rasgos=Object.fromEntries(initialTraitChoices(c,b).map(e=>[e.codigo,e.opciones.find(o=>!o.bloqueada).id]));
 return b;
}
test('tres Rasgos; cada opción concede Dotes sin XP y sin conceder las otras opciones',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),cls=c.clases.find(s=>s.nombre==='Senda de la Oscuridad');
  assert.deepEqual(c.clases_rasgos.filter(r=>r.clase_id===cls.id).map(r=>r.nombre).sort(),['Acciones de Presteza','Artes Sombrías','Feed by Darkness']);
  assert(!c.dotes.some(d=>d.nombre==='Conocimiento Técnico'));
  assert(!c.clases_rasgos.some(r=>r.clase_id===cls.id&&r.nombre==='Conocimiento Técnico'));
  const art=c.rasgos.find(r=>r.nombre==='Artes Sombrías');assert(c.rasgos_tags.some(t=>t.rasgo_id===art.id&&c.rasgos.find(r=>r.id===t.etiqueta_id)?.nombre==='Origen'));
  for(const kind of ['Hechicería de las sombras','Arma imbuida','Acupuntura']){
   const b=draft(c,kind),p=transaction(db,()=>createCharacter(db,b));
   const names=p.adquisiciones.map(a=>a.elemento?.nombre);
   assert.equal(p.xp_gastada,0);assert.equal(p.oscuridad.xp_dotes,0);assert.equal(p.oscuridad.poder_tetrico,null);
   assert(p.oscuridad.olvido>=22&&p.oscuridad.olvido<=40);
   if(kind.startsWith('Hechicería')){assert(names.includes('Lanzador de Conjuros'));assert(names.includes('Shadow Fueled Spells'));assert(!names.includes('Conocimiento Técnico'));assert(!p.rasgos.some(r=>r.nombre==='Conocimiento Técnico'));assert(p.adquisiciones.some(a=>a.epifania_id));assert(p.acciones.some(a=>/spellweave/i.test(a.nombre)));}
   else{assert(!names.includes('Conocimiento Técnico'));assert(p.rasgos.some(r=>r.nombre==='Conocimiento Técnico'&&r.etiquetas.includes('Origen')));assert(names.includes(kind==='Acupuntura'?'Acupuntura Sombría':'Blade in the Dark'));assert(!names.includes('Shadow Fueled Spells'));}
   assert(!p.rasgos_senda.some(r=>['Blade in the Dark','Acupuntura Sombría','Lanzador de Conjuros'].includes(r.nombre)));
  }
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
 }finally{db.close();}
});
test('Olvido escala sólo con XP en dotes Sombra; recuperación 0/1/2/3 y gastos validados',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db);let p=transaction(db,()=>createCharacter(db,draft(c,'Arma imbuida')));const initial=p.oscuridad.olvido_inicial;
  db.prepare('UPDATE personajes SET xp_total=10 WHERE id=?').run(p.id);
  p=transaction(db,()=>addProgress(db,p.id,{tipo:'Adquisicion',dote_id:c.dotes.find(d=>d.nombre==='Susurro Tétrico').id}));
  assert.equal(p.oscuridad.olvido,initial+6);assert.equal(p.oscuridad.xp_dotes,2);
  const change=b=>{transaction(db,()=>changeShadow(db,character(db,p.id),b));return p=character(db,p.id);};
  change({accion:'Registrar',cantidad:0});change({accion:'Inicio de turno',sombra:'Sin sombra',oculto:false});assert.equal(p.oscuridad.poder_tetrico,0);
  change({accion:'Inicio de turno',sombra:'Ligera',oculto:false});assert.equal(p.oscuridad.poder_tetrico,1);
  change({accion:'Registrar',cantidad:0});change({accion:'Inicio de turno',sombra:'Total',oculto:false});assert.equal(p.oscuridad.poder_tetrico,2);
  change({accion:'Registrar',cantidad:0});change({accion:'Inicio de turno',sombra:'Total',oculto:true});assert.equal(p.oscuridad.poder_tetrico,Math.min(3,p.oscuridad.capacidad));
  assert.throws(()=>change({accion:'Gastar',cantidad:999}),/insuficiente/);change({accion:'Gastar',cantidad:1});assert.match(shadowSheet(p),/Poder Tétrico/);
  const before=JSON.stringify(db.prepare('SELECT * FROM progresion WHERE personaje_id=?').all(p.id));ensureShadow(db);assert.equal(JSON.stringify(db.prepare('SELECT * FROM progresion WHERE personaje_id=?').all(p.id)),before);assert.equal(character(db,p.id).oscuridad.olvido_inicial,initial);
 }finally{db.close();}
});
test('API de reserva protegida y persistente',async t=>{
 const db=openDatabase(':memory:'),p=transaction(db,()=>createCharacter(db,draft(catalogue(db),'Arma imbuida'))),server=makeServer(db);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(async()=>{await new Promise(r=>server.close(r));db.close();});
 const url='http://127.0.0.1:'+server.address().port+'/api/personajes/'+p.id+'/oscuridad';
 assert.equal((await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accion:'Registrar',cantidad:1})})).status,401);
 const r=await fixtureFetch(db)(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({accion:'Registrar',cantidad:1})});assert.equal(r.status,200);assert.equal((await r.json()).oscuridad.poder_tetrico,1);
});
test('ninguna opción permite recibir Conocimiento Técnico indebidamente',()=>{
 const db=openDatabase(':memory:');try{const c=catalogue(db),b=draft(c,'Hechicería de las sombras');b.conocimiento_tecnico={[c.skills.find(s=>s.nombre==='Cerrajería').id]:100};assert.throws(()=>technicalAllocations(c,b,{strict:true}),/no concede/);}finally{db.close();}
});
test('Spellweave aplica asistencia y cobra la sustitución de Maná sólo al completar',()=>{
 const db=openDatabase(':memory:');try{
  let p=transaction(db,()=>createCharacter(db,draft(catalogue(db),'Hechicería de las sombras')));
  changeShadow(db,p,{accion:'Registrar',cantidad:2});p=character(db,p.id);
  const config={accion:'Comenzar',efecto_id:p.componentes.efectos[0].id,medium_id:p.componentes.mediums[0].id,shape_id:p.componentes.shapes[0].id,efecto_pl:1,duracion_pl:0,mods:[],herramienta:'Sin herramienta',cubierto_sombras:true,componentes_disponibles:true};
  const base=spellPlan(p,config);assert.equal(base.asistencia_sombras,true);
  // Increase a scalable segment only as far as necessary to reach three PL.
  if(base.pl<3)config.efecto_pl+=3-base.pl;
  config.poder_tetrico=1;
  const plan=spellPlan(p,config);assert.equal(plan.coste_mana,plan.pl-1);
  transaction(db,()=>spellOperation(db,p,config));let after=character(db,p.id);assert.equal(after.oscuridad.poder_tetrico,2);
  const id=after.magia.activa.id;
  let result;
  for(let i=0;i<4&&character(db,p.id).magia.activa;i++)result=transaction(db,()=>spellOperation(db,character(db,p.id),{accion:'Tejer',canalizacion_id:id,componentes_disponibles:true,cubierto_sombras:true},()=>0));
  after=character(db,p.id);assert.equal(result.completado,true);assert.equal(after.oscuridad.poder_tetrico,1);assert.equal(after.mana_consumido,plan.coste_mana);
  assert.equal(result.poder_tetrico_pagado,1);assert.equal(result.ne,10);
 }finally{db.close();}
});

test('la corrección de Origen conserva respuestas, habilidades y reserva de fichas anteriores',()=>{
 const db=openDatabase(':memory:');try{
  let p=transaction(db,()=>createCharacter(db,draft(catalogue(db),'Arma imbuida')));
  changeShadow(db,p,{accion:'Registrar',cantidad:2});p=character(db,p.id);
  const before={answers:JSON.stringify(p.elecciones_senda.map(q=>[q.id,q.opcion_id])),skills:JSON.stringify(p.skills),state:JSON.stringify(p.oscuridad)};
  db.prepare("UPDATE clases_rasgos SET nombre='Elección de Poder Tétrico' WHERE nombre='Artes Sombrías'").run();
  db.prepare("UPDATE rasgos SET nombre='Elección de Poder Tétrico' WHERE nombre='Artes Sombrías'").run();
  db.prepare("INSERT INTO rasgos(nombre,tipo,descripcion) VALUES('Artes Sombrías','Capacidad','Definición heredada')").run();
  const id=Number(db.prepare("INSERT INTO dotes(nombre,tipo,costo_xp,descripcion,solo_concesion_senda) VALUES('Conocimiento Técnico','Origen',0,'Anterior',1)").run().lastInsertRowid);
  db.prepare("INSERT INTO progresion(personaje_id,change,tipo,dote_id,valor,xp_gastada,origen) VALUES(?,'Add','Adquisicion',?,1,0,'Elección de Poder Tétrico')").run(p.id,id);
  ensureShadow(db);const count=db.prepare('SELECT COUNT(*) n FROM progresion').get().n;ensureShadow(db);
  p=character(db,p.id);assert.equal(JSON.stringify(p.elecciones_senda.map(q=>[q.id,q.opcion_id])),before.answers);assert.equal(JSON.stringify(p.skills),before.skills);assert.equal(JSON.stringify(p.oscuridad),before.state);
  assert(p.rasgos.some(r=>r.nombre==='Conocimiento Técnico'&&r.etiquetas.includes('Origen')));assert(!p.adquisiciones.some(a=>a.dote_id===id));assert.equal(db.prepare('SELECT COUNT(*) n FROM progresion').get().n,count);
  assert.equal(p.xp_gastada,0);assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
 }finally{db.close();}
});

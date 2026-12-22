import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase,catalogue,createCharacter,character,transaction,addProgress} from './server.mjs';
import {pathContent} from './paths.mjs';
<<<<<<< HEAD
import {pathSummary,pathTraitsSheet} from '../js/path-ui.js';
import {applyPlayerCopy,exportPlayerCopy} from './player-copy.mjs';
=======
import {pathSummary} from '../js/path-ui.js';
>>>>>>> db6edc9596054db82638d858741f56996623ff74
import {creationPathChoices,devotionSheet} from '../js/path-choices-ui.js';
import {recordPathChoice} from './path-choices.mjs';
import {FIXED_VALUES,ATTRIBUTE_ORDER} from '../js/creation-rules.js';
import {spellPlan} from '../js/magic-rules.js';

const body=(c,path)=>{
 const attrs=c.skills.filter(s=>s.tipo==='Atributo').sort((a,b)=>ATTRIBUTE_ORDER.indexOf(a.nombre)-ATTRIBUTE_ORDER.indexOf(b.nombre));
 const b={nombre:'Prueba de '+path.nombre,clase_id:path.id,linaje_id:c.linajes.find(l=>l.codigo==='hijos_del_sol').id,dedicacion_id:c.dedicaciones[0].id,nacimiento_id:c.nacimientos[0].id,atributos:Object.fromEntries(attrs.map((a,i)=>[a.id,FIXED_VALUES[i]])),pools:{}};
 c.skills.filter(s=>s.tipo==='Habilidad'&&s.combate).slice(0,4).forEach((s,i)=>b.pools[s.id]=[20,15,10,5][i]);c.skills.filter(s=>s.tipo==='Habilidad'&&!s.combate).slice(0,3).forEach((s,i)=>b.pools[s.id]=[20,20,10][i]);if(path.nombre==='Senda del Honor'){b.orden='dragon-valeroso';b.combo_orden_id=c.ordenes_y_juramento.combos[0].id;}return b;
};
const withChoice = (c,path,index=0) => ({
 ...body(c,path),
 elecciones_senda: Object.fromEntries(c.preguntas_senda.filter(q=>q.clase_id===path.id).map(q=>[q.id,q.opciones[index].id]))
});

test('sólo seis Sendas disponibles y conserva sus Rasgos y Dotes de inicio',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db);assert.deepEqual(c.clases.map(p=>p.nombre).sort(),pathContent.sendas.map(p=>p.nombre).sort());
  for(const path of c.clases){
   const src=pathContent.sendas.find(p=>p.nombre===path.nombre),summary=pathSummary(c,{clase_id:path.id});
   assert(src.rasgos.length>0);assert(summary.includes('Rasgos iniciales'));
   for(const feature of src.rasgos)assert(summary.includes(feature.nombre));
   assert.equal(summary.includes('Elecciones iniciales'),src.elecciones.length>0);
   const p=transaction(db,()=>createCharacter(db,withChoice(c,path)));
   for(const trait of src.rasgos)assert.equal(p.rasgos_clase.some(r=>r.nombre===trait.nombre),trait.xp_requerida===0);
   assert.equal(p.xp_gastada,0);
   const otherClassOnly=c.clases_rasgos.find(r=>r.es_insignia&&r.clase_id!==path.id&&!src.rasgos.some(s=>s.nombre===r.nombre));
   if(otherClassOnly)assert(!p.rasgos_clase.some(r=>r.id===otherClassOnly.id));
  }
  assert(!pathSummary(c,{}).includes('Eficiencia'));
 }finally{db.close();}
});

test('Oscuridad separa sus tres Rasgos iniciales de los Dotes de la opción',()=>{
 const db=openDatabase(':memory:');try{
 const c=catalogue(db),path=c.clases.find(s=>s.nombre==='Senda de la Oscuridad'),b=body(c,path);
 const q=c.preguntas_senda.find(q=>q.clase_id===path.id);b.elecciones_senda={[q.id]:q.opciones.find(o=>o.nombre.endsWith('Arma imbuida')).id};
 const p=transaction(db,()=>createCharacter(db,b));
 assert.deepEqual(p.rasgos_clase.map(r=>r.nombre).sort(),['Acciones de Presteza','Artes Sombrías','Feed by Darkness']);
 assert(p.adquisiciones.some(a=>a.elemento?.nombre==='Blade in the Dark'));assert(p.rasgos.some(r=>r.nombre==='Conocimiento Técnico'));assert.equal(p.xp_gastada,0);
 }finally{db.close();}
});

test('las Sendas fuera de demo se conservan en SQL pero no se pueden elegir por API',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),off=db.prepare("SELECT * FROM clases WHERE nombre='Senda del Elementalista'").get();
  assert.equal(off.disponible_demo,0);assert(!c.clases.some(s=>s.id===off.id));
  const before=db.prepare('SELECT COUNT(*) n FROM personajes').get().n;
  assert.throws(()=>transaction(db,()=>createCharacter(db,{...body(c,c.clases[0]),clase_id:off.id})),/no está disponible/);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM personajes').get().n,before);
 }finally{db.close();}
});

test('los Rasgos de inicio y los Dotes de Senda se conservan por separado',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),path=c.clases.find(c=>c.nombre==='Senda del Hierofante'),p=transaction(db,()=>createCharacter(db,withChoice(c,path)));
<<<<<<< HEAD
  assert(p.rasgos_clase.some(r=>r.nombre==='Manifestación Celestial'));
  assert(!c.clases_dotes.some(d=>d.clase_id===path.id));
  for(const nombre of ['Regalo de Demesteria','¡Fe, Protégeme!']){
   assert.equal(c.clases_rasgos.filter(r=>r.clase_id===path.id&&r.nombre===nombre&&r.es_insignia&&r.contenido.tipo==='Rasgo').length,1);
   assert.equal(p.rasgos_senda.filter(r=>r.nombre===nombre&&r.activo&&r.contenido.tipo==='Rasgo').length,1);
   assert(!p.adquisiciones.some(a=>a.elemento.nombre===nombre));
   assert(!c.dotes.some(d=>d.nombre===nombre));
   for(const html of [pathSummary(c,{clase_id:path.id}),pathTraitsSheet(p)])assert.equal(html.split(nombre).length,2);
   assert.equal(db.prepare('SELECT COUNT(*) AS n FROM reglas_atomicas WHERE nombre=?').get(nombre).n,1);
  }
=======
  assert(p.rasgos_clase.some(r=>r.nombre==='Manifestación Celestial'));assert(c.clases_dotes.some(d=>d.clase_id===path.id));
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  assert(!p.tags.some(t=>t.nombre==='Bienaventurado'),'El pacto no debe elegirse automáticamente');
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
 }finally{db.close();}
});

<<<<<<< HEAD
test('las colecciones anteriores reciben los Rasgos sin duplicar Dotes ni tocar su historial',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),path=c.clases.find(s=>s.nombre==='Senda del Hierofante');
  const copy=exportPlayerCopy(db,pathContent.sendas);
  const names=['Regalo de Demesteria','¡Fe, Protégeme!'];
  for(const name of names){
   db.prepare('DELETE FROM clases_rasgos WHERE clase_id=? AND nombre=?').run(path.id,name);
   const feat=db.prepare("INSERT INTO dotes(nombre,tipo,clase_id,costo_xp,solo_concesion_senda,descripcion) VALUES(?,'Senda',?,0,1,'Anterior')").run(name,path.id).lastInsertRowid;
   db.prepare('INSERT INTO clases_dotes VALUES(?,?)').run(path.id,feat);
  }
  const old=transaction(db,()=>createCharacter(db,withChoice(catalogue(db),path)));
  assert.equal(old.adquisiciones.filter(a=>names.includes(a.elemento.nombre)).length,2);
  const history=()=>db.prepare('SELECT * FROM progresion WHERE personaje_id=? ORDER BY id').all(old.id);
  const before=history();
  for(let i=0;i<2;i++){
   transaction(db,()=>applyPlayerCopy(db,copy));
   const current=character(db,old.id),updated=catalogue(db);
   assert.deepEqual(history(),before);
   assert.equal(current.xp_disponible,old.xp_disponible);
   assert(!updated.clases_dotes.some(d=>d.clase_id===path.id));
   assert(!updated.dotes.some(d=>names.includes(d.nombre)));
   assert(!current.adquisiciones.some(a=>names.includes(a.elemento.nombre)));
   for(const name of names)assert.equal(current.rasgos_senda.filter(t=>t.nombre===name&&t.activo).length,1);
   assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
  }
 }finally{db.close();}
});

=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
test('el Dogma elegido concede su repertorio y sólo Justicia permite adquirir Mano del Juez',()=>{
 const db=openDatabase(':memory:');
 try{
  const c=catalogue(db);
  const path=c.clases.find(s=>s.nombre==='Senda del Hierofante');
  const question=c.preguntas_senda.find(q=>q.clase_id===path.id);
  const feat=c.dotes.find(d=>d.nombre==='Mano del Juez');
  const other=c.clases.find(s=>s.id!==path.id);
  const wrongClass=withChoice(c,path);
  assert.throws(()=>transaction(db,()=>createCharacter(db,body(c,path))),/Qué Dogma/);
  assert.throws(()=>transaction(db,()=>createCharacter(db,{...wrongClass,clase_id:other.id})),/no pertenece/);
  assert.throws(()=>transaction(db,()=>createCharacter(db,{...wrongClass,elecciones_senda:{[question.id]:999}})),/Qué Dogma/);
  assert.equal(creationPathChoices(c,{clase_id:other.id}),'');
  assert.match(creationPathChoices(c,wrongClass),/Dogma de la Justicia/);

  const expected=[
    ['Oración de los Cruzados','Juicio Divino','Juicio Pesado','Favor del Juez'],
    ['Viaje Seguro','Curar Heridas Menores','Proteger al Compañero','Restablecimiento Grupal'],
    ['Paso sin Grilletes','Cadenas Rotas','Grito de Emancipación','El Gran Éxodo']
  ];
  for(const [index,[prayer,first,second,miracle]] of expected.entries()){
   const p=transaction(db,()=>createCharacter(db,withChoice(c,path,index)));
   const saved=character(db,p.id);
   assert.equal(saved.elecciones_senda[0].opcion_id,question.opciones[index].id);
   assert.deepEqual(saved.plegarias.map(r=>r.nombre),[prayer]);
   assert.deepEqual(saved.acciones.filter(a=>a.tipo==='Intervención').map(a=>a.nombre).sort(),[first,second].sort());
   assert.deepEqual(saved.acciones.filter(a=>a.tipo==='Milagro').map(a=>[a.nombre,a.coste_mana,a.coste_omen]),[[miracle,5,1]]);
   assert(devotionSheet(saved).includes(prayer));
   assert.throws(()=>recordPathChoice(db,p.id,{pregunta_id:question.id,opcion_id:question.opciones[(index+1)%3].id}),/ya está registrada/);
   const buy=()=>transaction(db,()=>addProgress(db,p.id,{tipo:'Adquisicion',dote_id:feat.id}));
   if(index===0)assert.throws(buy,/XP disponible insuficiente/);
   db.prepare('UPDATE personajes SET xp_total=5 WHERE id=?').run(p.id);
   if(index!==0)assert.throws(buy,/Dogma de la Justicia/);
   else{
    const purchased=buy();
    assert.equal(purchased.xp_gastada,2);
    assert.equal(purchased.acciones.filter(a=>a.nombre==='Mano del Juez').length,1);
    assert(devotionSheet(purchased).includes('Mano del Juez'));
    const retired=transaction(db,()=>addProgress(db,p.id,{tipo:'Retiro',dote_id:feat.id}));
    assert(!retired.acciones.some(a=>a.nombre==='Mano del Juez'));
   }
  }
  // Una ficha anterior al selector llega a la ficha con la pregunta pendiente.
  const old=transaction(db,()=>createCharacter(db,withChoice(c,path)));
  db.prepare('DELETE FROM personajes_elecciones_senda WHERE personaje_id=?').run(old.id);
  const pending=character(db,old.id);
  assert.match(devotionSheet(pending),/Guardar elección/);
  assert.deepEqual(pending.plegarias,[]);
  transaction(db,()=>recordPathChoice(db,old.id,{pregunta_id:question.id,opcion_id:question.opciones[2].id}));
  assert.equal(character(db,old.id).plegarias[0].nombre,'Paso sin Grilletes');
 }finally{db.close();}
});

test('Eficiencia figura entre los Rasgos reales del Arcanista y reduce el coste modular',()=>{
 const db=openDatabase(':memory:');try{
  const p=character(db,1);assert(p.rasgos_clase.some(r=>r.nombre==='Eficiencia'));assert(!p.adquisiciones.some(a=>a.elemento?.nombre==='La Herramienta Correcta'));
  const config={efecto_id:p.componentes.efectos[0].id,medium_id:p.componentes.mediums[0].id,shape_id:p.componentes.shapes[0].id,efecto_pl:4,duracion_pl:0,mods:[],herramienta:'Herramienta'};
  const plan=spellPlan(p,config);assert.equal(plan.pl,6);assert.equal(plan.coste_mana,4);
 }finally{db.close();}
});

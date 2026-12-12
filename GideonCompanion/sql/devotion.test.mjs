import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase,catalogue,character,transaction,createCharacter} from './server.mjs';
import {ensureDevotion,devotionContent} from './devotion.mjs';
import {exportPlayerCopy,applyPlayerCopy} from './player-copy.mjs';
import {pathContent} from './paths.mjs';
import {creationPathChoices,devotionSheet} from '../js/path-choices-ui.js';
import {traitSheet} from '../js/trait-ui.js';
import {FIXED_VALUES,ATTRIBUTE_ORDER} from '../js/creation-rules.js';

test('catálogo devocional completo, fuentes precisas e identidades estables sin conceder opciones avanzadas',()=>{
 const db=openDatabase(':memory:');try{
  const c=catalogue(db),path=c.clases.find(p=>p.nombre==='Senda del Hierofante'),q=c.preguntas_senda.find(q=>q.clase_id===path.id);
  const rows=()=>db.prepare('SELECT * FROM capacidades_devocionales ORDER BY codigo').all();
  assert.equal(rows().length,17);
  const before=JSON.stringify(rows()),sheet=JSON.stringify(character(db,1));
  ensureDevotion(db);ensureDevotion(db);
  assert.equal(JSON.stringify(rows()),before);assert.equal(JSON.stringify(character(db,1)),sheet);
  const attrs=c.skills.filter(s=>s.tipo==='Atributo').sort((a,b)=>ATTRIBUTE_ORDER.indexOf(a.nombre)-ATTRIBUTE_ORDER.indexOf(b.nombre));
  for(const option of q.opciones){
   const draft={nombre:option.nombre,clase_id:path.id,linaje_id:c.linajes.find(l=>l.codigo==='hijos_del_sol').id,dedicacion_id:c.dedicaciones[0].id,nacimiento_id:c.nacimientos[0].id,atributos:Object.fromEntries(attrs.map((a,i)=>[a.id,FIXED_VALUES[i]])),pools:{},elecciones_senda:{[q.id]:option.id}};
   c.skills.filter(s=>s.tipo==='Habilidad'&&s.combate).slice(0,4).forEach((s,i)=>draft.pools[s.id]=[20,15,10,5][i]);
   c.skills.filter(s=>s.tipo==='Habilidad'&&!s.combate).slice(0,3).forEach((s,i)=>draft.pools[s.id]=[20,20,10][i]);
   const p=transaction(db,()=>createCharacter(db,draft));
   assert.equal(p.plegarias.length,1);assert.equal(p.acciones.filter(a=>['Intervención','Milagro'].includes(a.tipo)).length,3);
   const html=devotionSheet(p),preview=creationPathChoices(c,draft);
   assert.equal((html.match(/data-devotion-capacity=/g)??[]).length,4);
   assert(!traitSheet(p,c).includes(option.nombre),'el Dogma tiene una sola sección en la ficha');
   assert(preview.includes('content-summary-facts'));assert(!html.includes('Opciones de grados superiores'));
   for(const a of [...option.repertorio.intervenciones,...option.repertorio.milagros].filter(a=>a.acceso!=='Inicial')){
    assert(!p.acciones.some(granted=>granted.id===a.id));assert(preview.includes(a.nombre));
   }
   for(const entry of Object.values(option.repertorio).flat())assert.match(entry.fuente,/20_Contenido\/.+\.md$/);
  }
  assert.throws(()=>db.prepare("INSERT INTO capacidades_devocionales VALUES('invalid',?,NULL,NULL,'Inicial','test')").run(q.opciones[0].rasgo_id),/CHECK/);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

test('colecciones anteriores reciben catálogo y costes corregidos conservando fichas, elecciones y adquisiciones',()=>{
 const db=openDatabase(':memory:');try{
  const copy=exportPlayerCopy(db,pathContent.sendas);
  const tables=['personajes','personajes_elecciones_senda','personajes_accesos','progresion','inventario'];
  const snapshot=()=>tables.map(t=>JSON.stringify(db.prepare('SELECT * FROM '+t).all()));
  const before=snapshot();
  db.exec('DROP TABLE capacidades_devocionales; DELETE FROM schema_migrations WHERE version=44;');
  db.prepare("DELETE FROM acciones WHERE nombre IN ('Paso Efímero','Desacato Celestial','Vuelo del Desatado','Baluarte del Refugiado')").run();
  db.prepare("UPDATE acciones SET coste_mana=99,coste_omen=0 WHERE nombre='Favor del Juez'").run();
  db.prepare("UPDATE hierophant_passives SET activacion='Texto anterior' WHERE nombre='Viaje Seguro'").run();
  applyPlayerCopy(db,copy);
  assert.deepEqual(snapshot(),before);assert.equal(db.prepare('SELECT COUNT(*) n FROM capacidades_devocionales').get().n,17);
  assert.equal(db.prepare("SELECT coste_mana FROM acciones WHERE nombre='Favor del Juez'").get().coste_mana,5);
  assert.equal(db.prepare("SELECT activacion FROM hierophant_passives WHERE nombre='Viaje Seguro'").get().activacion,devotionContent.dogmas[1].plegaria.activacion);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

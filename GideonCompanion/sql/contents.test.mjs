import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase,catalogue,character} from './server.mjs';
import {contentReader} from './contents.mjs';
import {contentCard} from '../js/content.js';
import {pathSummary} from '../js/path-ui.js';
import {devotionCard,dogmaPreview} from '../js/devotion-ui.js';
import {epiphanyDetails} from '../js/epiphany-card.js';
import {componentInfo,trickCard} from '../js/spellcasting.js';

test('todos los tipos de Contenido usan el mismo contrato y reflejan cambios directos del SQL',()=>{
 const db=openDatabase(':memory:');try{
  for(const [table,type,where] of [['rasgos','Rasgo',"tipo='Capacidad'"],['dotes','Dote','1'],['all_skills','Habilidad',"tipo='Habilidad'"],['acciones','Acción',"tipo='Generica'"],['acciones','Intervención',"tipo='Intervención'"],['acciones','Milagro',"tipo='Milagro'"],['efectos','Efecto mágico','1'],['trucos','Truco','1'],['misticas','Mística','1'],['hierophant_passives','Plegaria','1']]){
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

test('Contenido omite campos ausentes, conserva controles e impide HTML de reglas ejecutable',()=>{
 const html=contentCard({id:1,nombre:'<script>título</script>',descripcion:'<img src=x onerror=alert(1)>\n\n**Efecto:** [[Aturdimiento]]'},{type:'Rasgo',footer:'<button data-test>Usar</button>'});
 assert(!html.includes('<script>'));assert(!html.includes('<img src=x'));assert(!html.includes('content-facts'));assert(html.includes('[[Aturdimiento]]'));assert(html.includes('<button data-test>Usar</button>'));
 const db=openDatabase(':memory:');try{
  character(db,1);
  const tables=['personajes','progresion','inventario','personajes_elecciones_senda','personajes_skills'],snapshot=()=>tables.map(t=>JSON.stringify(db.prepare('SELECT * FROM '+t).all()));
  const before=snapshot();catalogue(db);contentReader(db).character(character(db,1));assert.deepEqual(snapshot(),before);
 }finally{db.close();}
});

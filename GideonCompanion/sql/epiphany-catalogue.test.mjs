import test from 'node:test';
import assert from 'node:assert/strict';
import {openDatabase,catalogue} from './server.mjs';
import {traitChoiceCatalogue} from './trait-choices.mjs';
import {epiphanyDetails} from '../js/epiphany-card.js';
import {creationTraitChoices,traitChoicesSheet} from '../js/trait-choices-ui.js';

test('las fichas y todas las elecciones reflejan costes, efectos y escalados del SQL',()=>{
 const db=openDatabase(':memory:');try{
  let c=catalogue(db);const ep=c.epifanias.find(e=>e.nombre==='Telekinesis'),effect=ep.efectos[0];
  db.prepare('UPDATE epifanias SET costo_xp=9 WHERE id=?').run(ep.id);
  db.prepare('UPDATE efectos SET pl_minimo=7,efecto_base=?,escalado_texto=? WHERE id=?').run('Efecto actualizado desde SQL','Escalado actualizado desde SQL',effect.id);
  c=catalogue(db);const updated=c.epifanias.find(e=>e.id===ep.id);
  assert.equal(updated.efectos[0].pl_minimo,7);
  const definition=traitChoiceCatalogue(db).find(e=>e.tipo==='Epifania'),option=definition.opciones.find(o=>o.referencia_id===ep.id);
  const draft={clase_id:c.clases.find(s=>s.nombre==='Senda del Arcanista').id,atributos:{},pools:{},elecciones_rasgos:{epifania:option.id}};
  const previews=[epiphanyDetails(updated,{open:true}),creationTraitChoices(c,draft),traitChoicesSheet({elecciones_rasgos:[{...definition,valor:option.id}]})];
  for(const html of previews){assert.match(html,/7 PL/);assert.match(html,/9 XP/);assert.match(html,/Efecto actualizado desde SQL/);assert.match(html,/Escalado actualizado desde SQL/);assert.match(html,/epiphany-facts/);}
  assert.match(previews[1],/Sin gasto de XP/);
  assert(updated.trucos.length);assert(updated.misticas.length);
  const unsafe=epiphanyDetails({...updated,nombre:'<img onerror=alert(1)>',efectos:[{...updated.efectos[0],componentes:'<script>alert(1)</script>'}]});
  assert(!unsafe.includes('<img onerror'));assert(!unsafe.includes('<script>'));
 }finally{db.close();}
});

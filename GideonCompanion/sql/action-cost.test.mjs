import test from 'node:test';
import assert from 'node:assert/strict';
import {actionCost} from '../js/action-cost.js';
import {openDatabase,catalogue} from './server.mjs';
import {contentCard} from '../js/content.js';

test('iconos de costes explícitos y condiciones',()=>{
 for(const [label,icon] of [['1 PA','one'],['2 PA','two'],['3 PA','three'],['Acción gratuita','circle'],['Gratis, 1×/turno','circle'],['1 reacción','bolt']]){
  assert.ok(actionCost(label).includes('action-icon-'+icon));
 }
 for(const value of ['4','10','X'])assert.ok(actionCost(value+' PA').includes('<b>'+value+'</b>'));
 for(const value of ['0 PA','10 minutos','—','Según la maniobra'])assert.equal(actionCost(value),value);
 assert.match(actionCost('2 PA o 1 reacción'),/icon-two.* o .*icon-bolt/);
 assert.ok(!actionCost('<img src=x>').includes('<img'));
});
test('alternativas de PA y Combo de la base',()=>{
 for(const label of ['2 o 3 PA','2 PA o 3 PA','2–3 PA'])assert.match(actionCost(label),/icon-two.*>O<.*icon-three/);
 assert.match(actionCost('1–3 PA'),/<b>X<.*1–3 PA/);
 const db=openDatabase(':memory:');
 try{
  const d=catalogue(db).dotes.find(r=>r.nombre==='Golpe Poderoso');
  assert.match(contentCard(d),/icon-two.*>O<.*icon-three/);
 }finally{db.close();}
});

test('las tarjetas abiertas y plegables llevan los símbolos junto al nombre una sola vez',()=>{
 const contenido={id:1,nombre:'Prueba',tipo:'Acción',datos:[{nombre:'Acciones',valor:'2 PA'},{nombre:'Coste',valor:'1 PM'}],
  texto:'Coste: 2 PA y 1 PM. Conservá esta frase.\nUna variante cuesta 3 PA.'};
 for(const collapsible of [true,false]){
  const html=contentCard({contenido},{collapsible});
  assert.match(html,/Prueba<span class="content-actions">.*aria-label="2 PA"/);
  assert.equal(html.match(/action-icon-two/g).length,1);
  assert.equal(html.match(/1 PM/g).length,1);
  assert.doesNotMatch(html,/>2 PA<|<dt>Acciones|Coste: 2 PA/);
  assert.match(html,/Conservá esta frase/);
  assert.match(html,/variante cuesta 3 PA/);
 }
 assert.match(contenido.texto,/Coste: 2 PA/);
});
test('alternativas, condiciones y límites explícitos',()=>{
 const render=(valor,texto='')=>contentCard({contenido:{nombre:'Prueba',datos:[{nombre:'Acciones',valor}],texto}});
 assert.match(render('2 PA o 1 reacción'),/icon-two.*>O<.*icon-bolt/);
 assert.match(render('1 PA','- Acciones: De 1 a 3 acciones.'),/aria-label="1–3 PA".*<b>X/);
 assert.match(render('Gratis, 1×\/turno'),/icon-circle.*1×\/turno/);
 assert.match(render('Según la maniobra'),/<dd>Según la maniobra<\/dd>/);
 assert.match(render('10 minutos'),/10 minutos/);
 assert.doesNotMatch(render('1 PA <script>'),/<script>/);
});

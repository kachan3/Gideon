import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {openDatabase,transaction} from './server.mjs';
import {synchronizeCore} from './core-sync.mjs';
import {referenceMatcher,referencePattern,unmark} from '../js/reference-format.js';
import {playerText} from '../js/player-text.js';

test('el Core restaura el catálogo sin cambiar las fichas y mantiene referencias resolubles',()=>{
  const db=openDatabase(':memory:');
  try {
    const all=(sql,...args)=>db.prepare(sql).all(...args);
    const one=(sql,...args)=>db.prepare(sql).get(...args);
    const snapshot=()=>{
      const tables=all("SELECT name FROM sqlite_schema WHERE type='table' AND (name LIKE 'personajes%' OR name IN ('progresion','inventario','tiradas')) ORDER BY name");
      return tables.map(({name})=>all('SELECT * FROM '+name+' ORDER BY rowid'));
    };
    const original=snapshot();
    const definitions=all('SELECT * FROM reglas_atomicas ORDER BY id');
    const counter=definitions.filter(r=>r.nombre==='Contrarrestar');
    assert.equal(counter.length,1);
    assert.equal(counter[0].id,'regla-contrarrestar');
    assert.match(counter[0].texto,/0 NE o más/);
    assert.match(counter[0].texto,/negativo[\s\S]*fallo[\s\S]*NF/);
    assert.match(definitions.find(r=>r.id==='maniobra-parry').texto,/1 Reacción para Contrarrestar el ataque con Paradas/);
    const opposed='10_Reglas/Tiradas_Enfrentadas.md';
    assert.equal(one('SELECT texto FROM documentos_reglas WHERE id=?',opposed).texto,
      playerText(readFileSync(new URL('../../'+opposed,import.meta.url),'utf8'),{keepLinks:true}));
<<<<<<< HEAD
    const faith=one('SELECT descripcion FROM v_rasgos_senda_catalogo WHERE nombre=? AND es_insignia=1','¡Fe, Protégeme!').descripcion;
=======
    const faith=one('SELECT descripcion FROM dotes WHERE nombre=?','¡Fe, Protégeme!').descripcion;
>>>>>>> db6edc9596054db82638d858741f56996623ff74
    assert.match(faith,/contrarrestás automáticamente sus efectos sobre vos con Fe/);
    assert.doesNotMatch(faith,/sin gastar acciones|sin consumir acciones|\bNE\b|anulás|desempate/i);
    const tie=definitions.filter(r=>r.nombre==='Desempate en tiradas enfrentadas');
    assert.equal(tie.length,1);
    assert.match(tie[0].texto,/mismos NE[\s\S]*más alto en el 1d100[\s\S]*valor más alto en la habilidad[\s\S]*un dado[\s\S]*hasta desempatar/);
    assert.match(one('SELECT texto FROM documentos_reglas WHERE id=?','10_Reglas/Sistema_1d100.md').texto,/## Desempate en tiradas enfrentadas/);
    assert.deepEqual(all('PRAGMA table_info(reglas_atomicas)').map(c=>c.name),['id','nombre','texto']);
    const ids=new Set(definitions.map(r=>r.id));
    for(const {texto} of all('SELECT texto FROM reglas_atomicas UNION ALL SELECT texto FROM textos_catalogo UNION ALL SELECT texto FROM documentos_reglas')) {
      for(const [,target] of texto.matchAll(referencePattern))for(const id of target.split('+'))assert(ids.has(id),id);
      assert(!unmark(texto).includes('⟦'));
    }
    const doc='10_Reglas/Core_18_Estados_Alterados.md';
    const core=readFileSync(new URL('../../'+doc,import.meta.url),'utf8').replace(/\r\n/g,'\n');
    assert.equal(unmark(one('SELECT texto FROM documentos_reglas WHERE id=?',doc).texto),playerText(core,{keepLinks:true}));
    const mark=referenceMatcher(all('SELECT * FROM alias_reglas'));
    assert.equal(mark('Quedas aturdida. Fuerza. Cortante.'),'Quedas aturdida. Fuerza. Cortante.');
    assert.match(mark('[[Aturdimiento|aturdida]]'),/\u27e6estado-aturdimiento\u00a6aturdida\u27e7/);
    const skin=one("SELECT texto FROM textos_catalogo WHERE tabla='rasgos' AND fila=(SELECT id FROM rasgos WHERE nombre='Piel escamosa')").texto;
    assert(!skin.includes('\u27e6'));
    db.prepare("UPDATE rasgos SET descripcion='texto anterior' WHERE nombre='Piel escamosa'").run();
    transaction(db,()=>synchronizeCore(db));
    assert.equal(one("SELECT descripcion FROM rasgos WHERE nombre='Piel escamosa'").descripcion,unmark(skin));
    assert.deepEqual(all('SELECT * FROM reglas_atomicas ORDER BY id'),definitions);
    assert.deepEqual(snapshot(),original);
    assert.deepEqual(all('PRAGMA foreign_key_check'),[]);
  } finally {db.close();}
});


test('Lanzador referencia las reglas originales de Spellweave, acciones, Maná y fallos',()=>{
 const db=openDatabase(':memory:');try{
  const feat=db.prepare("SELECT descripcion FROM dotes WHERE nombre='Lanzador de Conjuros'").get().descripcion;
  assert(!/otras Sendas|capacidad equivalente|concesión adicional/.test(feat));
  const match=referenceMatcher(db.prepare('SELECT * FROM alias_reglas').all()),resolved=match(feat);
  const refs=[...resolved.matchAll(referencePattern)].map(r=>r[1]);
  assert.deepEqual(refs,['regla-spellweave-acumulacion-de-ne','regla-coste-en-acciones-de-spellweave','regla-calculo-de-pl-total-y-coste-de-mana','regla-fallo-en-spellweave-capacidad-de-salvamento']);
  const weave=db.prepare("SELECT texto FROM reglas_atomicas WHERE id='regla-spellweave-acumulacion-de-ne'").get().texto;
  assert.match(weave,/Los NE obtenidos se acumulan/);assert.match(weave,/PL total/);
  assert(!feat.includes('Los NE obtenidos se acumulan'));assert(!feat.includes('2 PA'));
 }finally{db.close();}
});

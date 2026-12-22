import {readFileSync} from 'node:fs';
import {playerText} from '../js/player-text.js';

const plain=value=>playerText(value).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|`/g,'');
const index=new URL('../../10_Reglas/Combos.md',import.meta.url);
const text=url=>readFileSync(url,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');

<<<<<<< HEAD
const rules=text(index);
const classification=rules.match(/con las etiquetas ([^.]+)/u)?.[1]??'';
const labels=[...classification.matchAll(/`([^`]+)`/gu)].map(m=>m[1]);
if(!labels.length)throw Error('Faltan las etiquetas comunes de los Combos en Combos.md');

// Read the canonical list and its individual definitions instead of the Honor copy.
export const comboDefinitions=[...rules.matchAll(/^- \[([^\]]+)\]\(([^)]+)\)/gm)].map(([,nombre,path])=>{
=======
// Read the canonical list and its individual definitions instead of the Honor copy.
export const comboDefinitions=[...text(index).matchAll(/^- \[([^\]]+)\]\(([^)]+)\)/gm)].map(([,nombre,path])=>{
>>>>>>> db6edc9596054db82638d858741f56996623ff74
 const url=new URL(path,index),source=text(url),body=source.replace(/^# .+\n+/,'').trim();
 const cost=plain(body).match(/Coste:\s*(\d+)(?:[–−-](\d+))?\s*PA/);
 if(!cost)throw Error('Falta el coste de acciones del Combo: '+nombre);
 const xp=plain(body).match(/Coste de (?:adquisición|aprendizaje):\s*(\d+)\s*XP/i);
<<<<<<< HEAD
 return {nombre,tipo:'Combo',etiquetas:labels,fuente:'20_Contenido/Dotes/'+url.pathname.split('/').at(-1),
=======
 return {nombre,fuente:'20_Contenido/Dotes/'+url.pathname.split('/').at(-1),
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  descripcion:body,pa:Number(cost[1]),coste_texto:cost[2]?`${cost[1]}–${cost[2]} PA`:null,
  costo_xp:xp?Number(xp[1]):null};
});

export function ensureCombos(db){
<<<<<<< HEAD
 const register=db.prepare("INSERT INTO rasgos(nombre,tipo,descripcion) VALUES(?,'Etiqueta',?) ON CONFLICT(nombre) DO NOTHING");
 register.run('Combo','Identifica los Dotes que se ejecutan como Combos.');
=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
 for(const combo of comboDefinitions){
  const descripcion='Cada ejecución cuesta 1 Stamina. Podés ejecutar un Combo por turno.\n\n'+plain(combo.descripcion);
  let feat=db.prepare('SELECT * FROM dotes WHERE nombre=?').get(combo.nombre);
  if(!feat){
<<<<<<< HEAD
   const id=Number(db.prepare("INSERT INTO dotes(nombre,tipo,costo_xp,descripcion) VALUES(?,?,?,?)").run(combo.nombre,combo.tipo,combo.costo_xp??0,descripcion).lastInsertRowid);
=======
   const id=Number(db.prepare("INSERT INTO dotes(nombre,tipo,costo_xp,descripcion) VALUES(?,'Marcial',?,?)").run(combo.nombre,combo.costo_xp??0,descripcion).lastInsertRowid);
>>>>>>> db6edc9596054db82638d858741f56996623ff74
   feat=db.prepare('SELECT * FROM dotes WHERE id=?').get(id);
  }
  // A free class grant does not make the feat exclusive to character creation.
  // Preserve existing positive prices unless the Core supplies an explicit price.
  const cost=combo.costo_xp??feat.costo_xp;
  if(cost<=0)throw Error('Falta el coste de aprendizaje en XP del Combo: '+combo.nombre);
<<<<<<< HEAD
  db.prepare("UPDATE dotes SET tipo=?,solo_concesion_inicial=0,solo_concesion_senda=0,costo_xp=?,descripcion=? WHERE id=?")
   .run(combo.tipo,cost,descripcion,feat.id);
  for(const nombre of combo.etiquetas){
   const tag=db.prepare("SELECT id FROM rasgos WHERE tipo='Etiqueta' AND nombre=?").get(nombre);
   if(!tag)throw Error('Etiqueta de Combo inexistente: '+nombre);
   db.prepare('INSERT OR IGNORE INTO dotes_tags(dote_id,rasgo_id) VALUES(?,?)').run(feat.id,tag.id);
  }
  db.prepare(`INSERT INTO acciones(nombre,tipo,nro_acciones_pa,coste_stamina,coste_texto,descripcion)
   VALUES(?,?,?,1,?,?) ON CONFLICT(nombre) DO UPDATE SET tipo=excluded.tipo,
   nro_acciones_pa=excluded.nro_acciones_pa,coste_stamina=1,coste_texto=excluded.coste_texto,descripcion=excluded.descripcion`)
   .run(combo.nombre,combo.tipo,combo.pa,combo.coste_texto,descripcion);
=======
  db.prepare("UPDATE dotes SET tipo='Marcial',solo_concesion_inicial=0,solo_concesion_senda=0,costo_xp=?,descripcion=? WHERE id=?")
   .run(cost,descripcion,feat.id);
  db.prepare(`INSERT INTO acciones(nombre,tipo,nro_acciones_pa,coste_stamina,coste_texto,descripcion)
   VALUES(?,'Dote',?,1,?,?) ON CONFLICT(nombre) DO UPDATE SET tipo='Dote',
   nro_acciones_pa=excluded.nro_acciones_pa,coste_stamina=1,coste_texto=excluded.coste_texto,descripcion=excluded.descripcion`)
   .run(combo.nombre,combo.pa,combo.coste_texto,descripcion);
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  const action=db.prepare('SELECT id FROM acciones WHERE nombre=?').get(combo.nombre);
  db.prepare('INSERT OR IGNORE INTO dotes_acciones(dote_id,accion_id) VALUES(?,?)').run(feat.id,action.id);
  for(const [table,id] of [['dotes',feat.id],['acciones',action.id]])
   db.prepare('INSERT OR REPLACE INTO contenido_fuentes(tabla,entidad_id,fuente,ejemplo) VALUES(?,?,?,0)').run(table,id,combo.fuente);
 }
 db.prepare('INSERT OR IGNORE INTO schema_migrations(version) VALUES(43)').run();
}

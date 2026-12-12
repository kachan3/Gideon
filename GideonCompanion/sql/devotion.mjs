import {readFileSync} from 'node:fs';

export const devotionContent=JSON.parse(readFileSync(new URL('../content/Sendas/hierofante.json',import.meta.url),'utf8'));
const source='20_Contenido/Senda_Hierofante/Hierofante_02_Dogmas_del_Bien_Mayor.md';
const slug=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const devotionActionText=a=>a.descripcion.startsWith('**Coste:**')?a.descripcion:
 `**Coste:** ${a.reaccion?(a.pa?`${a.pa} acciones o 1 Reacción`:'1 Reacción'):`${a.pa} acciones`}, ${a.mana} PM${a.omen?` y ${a.omen} Omen`:''}.\n\n${a.descripcion}`;

// Semantic identities preserve all existing grants, acquisitions and character IDs.
export function ensureDevotion(db,content=devotionContent){
 db.exec(readFileSync(new URL('./migrations/044_devotional_catalogue.sql',import.meta.url),'utf8'));
 const register=(dogma,entry,access,prayer=false,entrySource=source)=>{
  const table=prayer?'hierophant_passives':'acciones';
  const matches=db.prepare('SELECT id FROM '+table+' WHERE nombre=?'+(prayer?'':' AND tipo=?')).all(entry.nombre,...(prayer?[]:[entry.tipo]));
  if(matches.length>1)throw Error('Capacidad devocional ambigua: '+entry.nombre);
  let id=matches[0]?.id;
  if(prayer){
   const values=[entry.activacion,entry.tirada,entry.duracion,entry.descripcion];
   if(id)db.prepare('UPDATE hierophant_passives SET activacion=?,tirada=?,duracion=?,descripcion=? WHERE id=?').run(...values,id);
   else id=Number(db.prepare('INSERT INTO hierophant_passives(activacion,tirada,duracion,descripcion,nombre) VALUES(?,?,?,?,?)').run(...values,entry.nombre).lastInsertRowid);
  }else{
   const values=[entry.pa,entry.mana,entry.omen??0,Number(entry.reaccion??false),devotionActionText(entry)];
   if(id)db.prepare('UPDATE acciones SET nro_acciones_pa=?,coste_mana=?,coste_omen=?,es_reaccion=?,descripcion=? WHERE id=?').run(...values,id);
   else id=Number(db.prepare('INSERT INTO acciones(nro_acciones_pa,coste_mana,coste_omen,es_reaccion,descripcion,nombre,tipo) VALUES(?,?,?,?,?,?,?)').run(...values,entry.nombre,entry.tipo).lastInsertRowid);
  }
  db.prepare(`INSERT INTO capacidades_devocionales(codigo,dogma_rasgo_id,accion_id,plegaria_id,acceso,fuente) VALUES(?,?,?,?,?,?)
   ON CONFLICT(codigo) DO UPDATE SET dogma_rasgo_id=excluded.dogma_rasgo_id,accion_id=excluded.accion_id,
   plegaria_id=excluded.plegaria_id,acceso=excluded.acceso,fuente=excluded.fuente`)
   .run(slug(entry.nombre),dogma,prayer?null:id,prayer?id:null,access,entrySource);
  db.prepare('INSERT OR REPLACE INTO contenido_fuentes(tabla,entidad_id,fuente,ejemplo) VALUES(?,?,?,0)').run(table,id,entrySource);
 };
 for(const dogma of content.dogmas){
  const rasgo=db.prepare("SELECT id FROM rasgos WHERE nombre=? AND tipo='Capacidad'").get(dogma.nombre);
  if(!rasgo)throw Error('Dogma no encontrado: '+dogma.nombre);
  register(rasgo.id,dogma.plegaria,'Inicial',true);
  for(const action of dogma.acciones)register(rasgo.id,action,'Inicial');
  for(const action of dogma.avanzadas??[])register(rasgo.id,action,'Avanzada');
  if(content.dote?.dogma===dogma.codigo)register(rasgo.id,content.dote.accion,'Dote',false,'20_Contenido/Dotes/Mano_del_Juez.md');
 }
}

// Both the creator and the sheet read the same SQL catalogue.
export function dogmaRepertoire(db,traitId){
 if(!db.prepare("SELECT 1 FROM sqlite_schema WHERE name='capacidades_devocionales'").get())return;
 const entries=db.prepare('SELECT * FROM capacidades_devocionales WHERE dogma_rasgo_id=? ORDER BY rowid').all(traitId);
 if(!entries.length)return;
 const prayers=[],actions=[];
 for(const entry of entries){
  const prayer=entry.plegaria_id!=null;
  const value=db.prepare('SELECT * FROM '+(prayer?'hierophant_passives':'acciones')+' WHERE id=?').get(prayer?entry.plegaria_id:entry.accion_id);
  const feat=!prayer&&entry.acceso==='Dote'?db.prepare('SELECT d.nombre AS dote,d.costo_xp FROM dotes d JOIN dotes_acciones da ON da.dote_id=d.id WHERE da.accion_id=?').get(entry.accion_id):undefined;
  (prayer?prayers:actions).push({...value,...feat,codigo:entry.codigo,acceso:entry.acceso,fuente:entry.fuente});
 }
 return {plegarias:prayers,intervenciones:actions.filter(a=>a.tipo==='Intervención'),milagros:actions.filter(a=>a.tipo==='Milagro')};
}

import {readFileSync} from 'node:fs';
import {randomInt} from 'node:crypto';
export const shadowContent=JSON.parse(readFileSync(new URL('../content/Sendas/oscuridad.json',import.meta.url),'utf8'));
const one=(db,q,...a)=>db.prepare(q).get(...a),rows=(db,q,...a)=>db.prepare(q).all(...a);
const run=(db,q,...a)=>db.prepare(q).run(...a);
const insert=(db,t,v)=>Number(run(db,`INSERT INTO ${t}(${Object.keys(v)}) VALUES(${Object.keys(v).map(()=>'?')})`,...Object.values(v)).lastInsertRowid);
export function ensureShadow(db,content=shadowContent){
 db.exec(`CREATE TABLE IF NOT EXISTS opciones_rasgos_dotes(opcion_id INTEGER NOT NULL REFERENCES opciones_rasgos_senda(id),dote_id INTEGER NOT NULL REFERENCES dotes(id),PRIMARY KEY(opcion_id,dote_id));
 CREATE TABLE IF NOT EXISTS personajes_oscuridad(personaje_id INTEGER PRIMARY KEY REFERENCES personajes(id),olvido_inicial INTEGER NOT NULL CHECK(olvido_inicial BETWEEN 22 AND 40),dados TEXT NOT NULL,poder_tetrico INTEGER CHECK(poder_tetrico>=0),turno INTEGER NOT NULL DEFAULT 0);`);
 db.exec(`CREATE TABLE IF NOT EXISTS rasgos_tags(rasgo_id INTEGER NOT NULL REFERENCES rasgos(id),etiqueta_id INTEGER NOT NULL REFERENCES rasgos(id),PRIMARY KEY(rasgo_id,etiqueta_id));
 CREATE TABLE IF NOT EXISTS opciones_rasgos_concesiones(opcion_id INTEGER NOT NULL REFERENCES opciones_rasgos_senda(id),rasgo_id INTEGER NOT NULL REFERENCES rasgos(id),PRIMARY KEY(opcion_id,rasgo_id));`);
 const path=one(db,'SELECT id FROM clases WHERE nombre IN (?,?)',content.nombre,content.alias);if(!path)return;
 run(db,'UPDATE clases SET nombre=?,descripcion=? WHERE id=?',content.nombre,content.descripcion,path.id);
 let tag=one(db,"SELECT id FROM rasgos WHERE nombre='Sombra'")?.id;
 if(!tag)tag=insert(db,'rasgos',{nombre:'Sombra',descripcion:'Etiqueta de la Senda de la Oscuridad.',tipo:'Etiqueta'});
 let origin=one(db,"SELECT id FROM rasgos WHERE nombre='Origen'")?.id;
 if(!origin)origin=insert(db,'rasgos',{nombre:'Origen',descripcion:'Capacidad de Origen concedida por una fuente expresa, sin coste propio de XP.',tipo:'Etiqueta'});
 run(db,'UPDATE rasgos SET descripcion=? WHERE id=?','Capacidad de Origen concedida por una fuente expresa, sin coste propio de XP.',origin);
 // Reuse the selector identity so saved answers remain valid.
 const previous=one(db,"SELECT id,rasgo_id FROM clases_rasgos WHERE clase_id=? AND nombre='Elección de Poder Tétrico'",path.id);
 if(previous){run(db,"UPDATE clases_rasgos SET nombre='Artes Sombrías' WHERE id=?",previous.id);if(!one(db,"SELECT id FROM rasgos WHERE nombre='Artes Sombrías'"))run(db,"UPDATE rasgos SET nombre='Artes Sombrías' WHERE id=?",previous.rasgo_id);}
 for(const trait of content.catalogo_rasgos??[]){
  let id=one(db,"SELECT id FROM rasgos WHERE nombre=? AND tipo='Capacidad'",trait.nombre)?.id;
  if(!id)id=insert(db,'rasgos',{nombre:trait.nombre,descripcion:trait.descripcion,tipo:'Capacidad'});
  run(db,'UPDATE rasgos SET descripcion=? WHERE id=?',trait.descripcion,id);
  run(db,'INSERT OR IGNORE INTO rasgos_tags VALUES(?,?)',id,origin);
  run(db,'INSERT OR REPLACE INTO contenido_fuentes VALUES(?,?,?,0)','rasgos',id,trait.fuente);
 }
 // Retire the former feat grant without erasing character history or skill allocations.
 const oldFeat=one(db,"SELECT id FROM dotes WHERE nombre='Conocimiento Técnico'");
 if(oldFeat){
  run(db,'DELETE FROM opciones_rasgos_dotes WHERE dote_id=?',oldFeat.id);
  run(db,'UPDATE dotes SET solo_concesion_senda=1 WHERE id=?',oldFeat.id);
  for(const a of rows(db,"SELECT * FROM v_adquisiciones_activas WHERE dote_id=?",oldFeat.id)){
   if(!['Elección de Poder Tétrico','Artes Sombrías'].includes(a.origen))run(db,"INSERT OR IGNORE INTO personajes_rasgos(personaje_id,rasgo_id,fuente) SELECT ?,id,? FROM rasgos WHERE nombre='Conocimiento Técnico' AND tipo='Capacidad'",a.personaje_id,a.origen||'Concesión de Origen');
   run(db,"INSERT INTO progresion(personaje_id,change,tipo,dote_id,adquisicion_id,origen) VALUES(?,'Subtract','Retiro',?,?,'Corrección: Conocimiento Técnico es un Rasgo de Origen')",a.personaje_id,oldFeat.id,a.id);
  }
 }
 for(const feat of content.catalogo_dotes){
  const values={tipo:feat.origen?'Origen':'Senda',clase_id:feat.origen?null:path.id,es_exclusivo_clase:Number(Boolean(feat.exclusivo)),costo_xp:feat.xp??0,descripcion:feat.descripcion,solo_concesion_senda:Number(Boolean(feat.concesion))};
  let id=one(db,'SELECT id FROM dotes WHERE nombre=?',feat.nombre)?.id;
  if(!id)id=insert(db,'dotes',{nombre:feat.nombre,...values});
  else run(db,`UPDATE dotes SET ${Object.keys(values).map(k=>k+'=?')} WHERE id=?`,...Object.values(values),id);
  run(db,'INSERT OR IGNORE INTO dotes_tags VALUES(?,?)',id,feat.origen?origin:tag);
  run(db,'INSERT OR REPLACE INTO contenido_fuentes VALUES(?,?,?,0)','dotes',id,feat.fuente);
 }
 for(const trait of content.rasgos){
  let rid=one(db,"SELECT id FROM rasgos WHERE nombre=? AND tipo='Capacidad'",trait.nombre)?.id;
  if(!rid)rid=insert(db,'rasgos',{nombre:trait.nombre,descripcion:trait.descripcion,tipo:'Capacidad'});
  run(db,'UPDATE rasgos SET descripcion=? WHERE id=?',trait.descripcion,rid);
  if(trait.origen)run(db,'INSERT OR IGNORE INTO rasgos_tags VALUES(?,?)',rid,origin);
  let link=one(db,'SELECT id FROM clases_rasgos WHERE clase_id=? AND nombre=?',path.id,trait.nombre);
  if(!link)link={id:insert(db,'clases_rasgos',{clase_id:path.id,rasgo_id:rid,nombre:trait.nombre,descripcion:trait.descripcion,es_insignia:1,xp_clase_requerida:0})};
  run(db,'UPDATE clases_rasgos SET rasgo_id=?,descripcion=?,es_insignia=1,xp_clase_requerida=0 WHERE id=?',rid,trait.descripcion,link.id);
 }
 // Retire only obsolete catalogue links. Keep all character history and values.
 for(const link of rows(db,'SELECT id FROM clases_rasgos WHERE clase_id=? AND nombre NOT IN (?,?,?)',path.id,...content.rasgos.map(r=>r.nombre))){
  if(one(db,'SELECT 1 FROM preguntas_rasgos_senda WHERE clase_rasgo_id=?',link.id))continue;
  run(db,'DELETE FROM personajes_clases_rasgos WHERE clase_rasgo_id=?',link.id);
  run(db,'DELETE FROM clases_rasgos_acciones WHERE clase_rasgo_id=?',link.id);
  run(db,'DELETE FROM clases_rasgos WHERE id=?',link.id);
 }
 const selector=one(db,"SELECT id FROM clases_rasgos WHERE clase_id=? AND nombre='Artes Sombrías'",path.id);
 let question=one(db,'SELECT id FROM preguntas_rasgos_senda WHERE clase_rasgo_id=?',selector.id);
 if(!question)question={id:insert(db,'preguntas_rasgos_senda',{clase_rasgo_id:selector.id,texto:'¿Cómo expresás tu Poder Tétrico?'})};
 for(const option of content.opciones){
  const name='Artes Sombrías: '+option.nombre;
  run(db,'UPDATE rasgos SET nombre=? WHERE nombre=?',name,'Elección de Poder Tétrico: '+option.nombre);
  let rid=one(db,'SELECT id FROM rasgos WHERE nombre=?',name)?.id;
  if(!rid)rid=insert(db,'rasgos',{nombre:name,descripcion:option.descripcion,tipo:'Capacidad'});
  run(db,'UPDATE rasgos SET descripcion=? WHERE id=?',option.descripcion,rid);
  run(db,'INSERT OR IGNORE INTO opciones_rasgos_senda(pregunta_id,rasgo_id) VALUES(?,?)',question.id,rid);
  const oid=one(db,'SELECT id FROM opciones_rasgos_senda WHERE pregunta_id=? AND rasgo_id=?',question.id,rid).id;
  for(const name of option.rasgos??[]){const trait=one(db,"SELECT id FROM rasgos WHERE nombre=? AND tipo='Capacidad'",name);if(!trait)throw Error('Rasgo inicial inexistente: '+name);run(db,'INSERT OR IGNORE INTO opciones_rasgos_concesiones VALUES(?,?)',oid,trait.id);}
  for(const name of option.dotes){const feat=one(db,'SELECT id FROM dotes WHERE nombre=?',name);if(!feat)throw Error('Dote inicial inexistente: '+name);run(db,'INSERT OR IGNORE INTO opciones_rasgos_dotes VALUES(?,?)',oid,feat.id);}
 }
 for(const [name,featName,pa,description] of [
  ['Blade in the Dark','Blade in the Dark',0,content.catalogo_dotes.find(f=>f.nombre==='Blade in the Dark').descripcion],
  ['Acupuntura: clavar aguja','Acupuntura Sombría',1,'Elegí una técnica al atacar con la aguja y gastá 1 Poder Tétrico. Si el ataque hubiera causado daño, la aguja se clava sin causarlo. Un objetivo voluntario permite clavarla cuerpo a cuerpo con una acción y sin tirada; a distancia requiere tener éxito en un ataque a distancia de Arrojar. Se paga igualmente el Poder Tétrico.'],
  ['Deki','Acupuntura Sombría',1,'Elegí un objetivo que puedas ver y una sola técnica. Pagá 1 Maná por cada aguja de esa técnica activada. Tortura: cada aguja causa Oscuridad igual al mayor entre Nivel de Voluntad y Olvido, ignorando Dureza; el daño se concentra en la primera zona de impacto. Adormecedora: Slowed (1) por tantos turnos como agujas activadas. Las agujas quedan dormidas tras activarse y requieren recogerse y reinsertarse para reutilizarlas.']
 ]){
  let aid=one(db,'SELECT id FROM acciones WHERE nombre=?',name)?.id;
  if(!aid)aid=insert(db,'acciones',{nombre:name,tipo:'Dote',nro_acciones_pa:pa,descripcion:description});
  run(db,'UPDATE acciones SET descripcion=?,nro_acciones_pa=?,tipo=\'Dote\' WHERE id=?',description,pa,aid);
  run(db,'INSERT OR IGNORE INTO dotes_acciones VALUES(?,?)',one(db,'SELECT id FROM dotes WHERE nombre=?',featName).id,aid);
 }
 run(db,'UPDATE clases_origen SET fuente=?,elecciones=?,notas=? WHERE clase_id=?',content.fuente,JSON.stringify(content.elecciones),JSON.stringify(content.notas),path.id);
 run(db,'INSERT OR IGNORE INTO schema_migrations(version) VALUES(41)');
 run(db,'INSERT OR IGNORE INTO schema_migrations(version) VALUES(42)');
}
export function optionFeats(db,optionId){
 if(!one(db,"SELECT 1 FROM sqlite_schema WHERE name='opciones_rasgos_dotes'"))return [];
 return rows(db,'SELECT d.* FROM dotes d JOIN opciones_rasgos_dotes o ON o.dote_id=d.id WHERE o.opcion_id=?',optionId);
}
export function optionTraits(db,optionId){
 if(!one(db,"SELECT 1 FROM sqlite_schema WHERE name='opciones_rasgos_concesiones'"))return [];
 return rows(db,'SELECT r.* FROM rasgos r JOIN opciones_rasgos_concesiones o ON o.rasgo_id=r.id WHERE o.opcion_id=?',optionId);
}
export function initializeShadow(db,id,d10=()=>randomInt(1,11)){
 if(!one(db,"SELECT 1 FROM sqlite_schema WHERE name='personajes_oscuridad'"))return;
 if(one(db,'SELECT 1 FROM personajes_oscuridad WHERE personaje_id=?',id))return;
 if(!one(db,'SELECT 1 FROM personajes_clases pc JOIN clases c ON c.id=pc.clase_id WHERE pc.personaje_id=? AND c.nombre=?',id,shadowContent.nombre))return;
 const dice=[d10(),d10()];run(db,'INSERT INTO personajes_oscuridad(personaje_id,olvido_inicial,dados) VALUES(?,?,?)',id,20+dice[0]+dice[1],JSON.stringify(dice));
}
export function shadowState(db,p){
 if(!one(db,"SELECT 1 FROM sqlite_schema WHERE name='personajes_oscuridad'"))return null;
 if(!p.sendas.some(s=>s.nombre===shadowContent.nombre))return null;
 const saved=one(db,'SELECT * FROM personajes_oscuridad WHERE personaje_id=?',p.id);if(!saved)return {sin_inicializar:true};
 const xp=one(db,`SELECT COALESCE(SUM(pr.xp_gastada),0) n FROM progresion pr JOIN dotes d ON d.id=pr.dote_id WHERE pr.personaje_id=? AND EXISTS(SELECT 1 FROM dotes_tags dt JOIN rasgos r ON r.id=dt.rasgo_id WHERE dt.dote_id=d.id AND r.nombre='Sombra')`,p.id).n;
 const olvido=saved.olvido_inicial+3*xp,nivel=Math.ceil(olvido/10);
 return {...saved,dados:JSON.parse(saved.dados),xp_dotes:xp,olvido,nivel,capacidad:nivel};
}
export function changeShadow(db,p,b){
 if(!p.sendas.some(s=>s.nombre===shadowContent.nombre))throw Error('Requiere la Senda de la Oscuridad');
 if(b.accion==='Inicializar'){initializeShadow(db,p.id);return;}
 const state=shadowState(db,p);if(!state||state.sin_inicializar)throw Error('Registrá primero tu Olvido inicial');
 const n=b.cantidad;
 if(b.accion==='Registrar'){
  if(!Number.isSafeInteger(n)||n<0||n>state.capacidad)throw Error('Reserva fuera de capacidad');
  run(db,'UPDATE personajes_oscuridad SET poder_tetrico=? WHERE personaje_id=?',n,p.id);return;
 }
 if(state.poder_tetrico===null)throw Error('Registrá tu Poder Tétrico actual antes de usarlo');
 if(b.accion==='Inicio de turno'){
  if(!['Sin sombra','Ligera','Total'].includes(b.sombra)||typeof b.oculto!=='boolean')throw Error('Indicá las condiciones al inicio del turno');
  const gain=({'Sin sombra':0,Ligera:1,Total:2}[b.sombra])+Number(b.oculto);
  run(db,'UPDATE personajes_oscuridad SET poder_tetrico=?,turno=turno+1 WHERE personaje_id=?',Math.min(state.capacidad,state.poder_tetrico+gain),p.id);return;
 }
 if(b.accion==='Gastar'){
  if(!Number.isSafeInteger(n)||n<1||n>state.poder_tetrico)throw Error('Poder Tétrico insuficiente');
  run(db,'UPDATE personajes_oscuridad SET poder_tetrico=poder_tetrico-? WHERE personaje_id=?',n,p.id);return;
 }
 throw Error('Operación de Poder Tétrico desconocida');
}

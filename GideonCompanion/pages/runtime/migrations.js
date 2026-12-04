import {ensureOrders} from '../engine/sql/orders.mjs';
import {applyPlayerCopy} from '../engine/sql/player-copy.mjs';
import {canUpgradeSchema} from './schema.js';

export function upgradeStoredDatabase(db,storedManifest,targetManifest,copy){
 if(!canUpgradeSchema(storedManifest?.schemaVersion,targetManifest?.schemaVersion))throw Error('Esta versión del guardado no es compatible. Se conservaron tus fichas actuales.');
 const version=()=>db.prepare('SELECT MAX(version) n FROM schema_migrations').get().n;
 if(version()!==storedManifest.schemaVersion)throw Error('El guardado declara una versión distinta de su base de datos.');
 if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)throw Error('El guardado contiene fichas dañadas.');
 db.exec('BEGIN IMMEDIATE');
 try{
  ensureOrders(db);
  applyPlayerCopy(db,copy);
  if(version()!==targetManifest.schemaVersion)throw Error('No se pudo completar la actualización del guardado.');
  if(db.prepare('PRAGMA foreign_key_check').all().length)throw Error('La actualización no superó la comprobación de integridad.');
  db.exec('COMMIT');
 }catch(error){db.exec('ROLLBACK');throw error;}
 return {...storedManifest,schemaVersion:targetManifest.schemaVersion};
}

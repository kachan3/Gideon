// A single SQL read model for creation, pending choices and later acquisition.
export function epiphanyCatalogue(db){
 const all=(q,...a)=>db.prepare(q).all(...a);
 return all('SELECT * FROM epifanias').map(ep=>({...ep,
  efectos:all('SELECT e.* FROM efectos e JOIN epifanias_efectos x ON x.efecto_id=e.id WHERE x.epifania_id=? ORDER BY e.id',ep.id),
  trucos:all('SELECT t.*,a.nro_acciones_pa FROM trucos t JOIN epifanias_trucos x ON x.truco_id=t.id LEFT JOIN acciones a ON a.id=t.accion_id WHERE x.epifania_id=? ORDER BY t.id',ep.id),
  misticas:all('SELECT m.* FROM misticas m JOIN epifanias_misticas x ON x.mistica_id=m.id WHERE x.epifania_id=? ORDER BY m.id',ep.id)
 }));
}

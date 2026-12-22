export function selectedPathFeats(c,d){
 const ids=new Set((c.clases_dotes??[]).filter(g=>g.clase_id===d.clase_id).map(g=>g.dote_id));
 for(const q of (c.preguntas_senda??[]).filter(q=>q.clase_id===d.clase_id&&q.es_insignia)){
  const option=q.opciones.find(o=>o.id===d.elecciones_senda?.[q.id]);
  for(const id of option?.dote_ids??[])ids.add(id);
 }
 return ids;
}

export function selectedPathTraits(c,d){
 const ids=new Set();
 for(const q of (c.preguntas_senda??[]).filter(q=>q.clase_id===d.clase_id&&q.es_insignia)){
  const option=q.opciones.find(o=>o.id===d.elecciones_senda?.[q.id]);
  for(const id of option?.rasgo_ids??[])ids.add(id);
 }
 return ids;
}

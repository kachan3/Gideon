// Presentation is a projection of SQL, never a second rules catalogue.
const kinds={rasgos:'Rasgo',dotes:'Dote',all_skills:'Habilidad',acciones:'Acción',efectos:'Efecto mágico',trucos:'Truco',misticas:'Mística',hierophant_passives:'Plegaria',epifanias:'Epifanía',mediums:'Medium',shapes:'Shape',mods:'Modificador',duraciones:'Duración',clases:'Senda'};
export function contentReader(db){
 const cache=new Map(),all=(sql,...args)=>db.prepare(sql).all(...args);
 function model(table,row){
  if(!row)return row;
  if(table==='trucos'&&row.accion_id){const action=db.prepare('SELECT * FROM acciones WHERE id=?').get(row.accion_id);if(action)row={...action,...row};}
  const key=table+':'+(row.referencia_id??row.id);
  if(cache.has(key))return {...row,contenido:cache.get(key)};
<<<<<<< HEAD
  const type=table==='dotes'&&row.tipo==='Combo'?'Combo':table==='acciones'&&['Intervención','Milagro','Combo','Maniobra','Truco'].includes(row.tipo)?row.tipo:table==='all_skills'?row.tipo:kinds[table]??row.tipo;
=======
  const type=table==='acciones'&&['Intervención','Milagro','Combo','Maniobra','Truco'].includes(row.tipo)?row.tipo:table==='all_skills'?row.tipo:kinds[table]??row.tipo;
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  const facts=[],tags=[],requirements=[],sections=[];
  const fact=(label,value)=>{if(value!==null&&value!==undefined&&value!=='')facts.push({nombre:label,valor:String(value)});};
  const tag=value=>{if(value&&!tags.includes(value))tags.push(value);};
  // Tags come only from explicit SQL links to an Etiqueta. Storage types,
  // schools and owning classes are metadata, not automatically assigned tags.
  if(row.rasgo_id){const linked=db.prepare("SELECT nombre FROM rasgos WHERE id=? AND tipo='Etiqueta'").get(row.rasgo_id);tag(linked?.nombre);}
  if(table==='dotes'||table==='rasgos'){
   const relation=table==='dotes'?'dotes_tags':'rasgos_tags',column=table==='dotes'?'dote_id':'rasgo_id';
   for(const t of all(`SELECT r.nombre FROM ${relation} x JOIN rasgos r ON r.id=x.${table==='dotes'?'rasgo_id':'etiqueta_id'} WHERE x.${column}=? AND r.tipo='Etiqueta' ORDER BY r.id`,row.id))tag(t.nombre);
  }
<<<<<<< HEAD
  // The action representing the Dote itself shares its tags. Other granted actions do not.
  if(table==='acciones'){
   for(const t of all(`SELECT DISTINCT r.id,r.nombre FROM dotes_acciones da
    JOIN dotes d ON d.id=da.dote_id JOIN dotes_tags dt ON dt.dote_id=d.id JOIN rasgos r ON r.id=dt.rasgo_id
    WHERE da.accion_id=? AND d.nombre=? AND r.tipo='Etiqueta' ORDER BY r.id`,row.id,row.nombre))tag(t.nombre);
  }
  if(table==='all_skills'&&row.padre_id)fact('Atributo',db.prepare("SELECT nombre FROM all_skills WHERE id=? AND tipo='Atributo'").get(row.padre_id)?.nombre);
  if(table==='hierophant_passives'||table==='acciones')fact('Acceso',row.acceso);
  fact('Flujo',row.escuela);
  if(row.clase_id){const path=db.prepare('SELECT nombre FROM clases WHERE id=?').get(row.clase_id);fact('Senda',path?.nombre);}
  let timing=null;
  if(table==='dotes'){
   const linked=all('SELECT a.* FROM dotes_acciones d JOIN acciones a ON a.id=d.accion_id WHERE d.dote_id=?',row.id);
   if(linked.length===1&&linked[0].nombre===row.nombre){
    const action=model('acciones',linked[0]).contenido;
    timing=action.acciones;
    if(row.tipo==='Combo')for(const f of action.datos)if(f.nombre==='Coste')fact(f.nombre,f.valor);
    if(timing)fact('Acciones',timing);
   }
  }
  if(row.nro_acciones_pa!=null){timing=row.coste_texto??(row.es_reaccion?(row.nro_acciones_pa?`${row.nro_acciones_pa} PA o 1 reacción`:'1 reacción'):`${row.nro_acciones_pa} PA`);fact('Acciones',timing);}
  if(row.costo_xp>0)fact('Adquisición',row.costo_xp+' XP');
=======
  fact('Flujo',row.escuela);
  if(row.clase_id){const path=db.prepare('SELECT nombre FROM clases WHERE id=?').get(row.clase_id);fact('Senda',path?.nombre);}
  let timing=null;
  if(row.nro_acciones_pa!=null){timing=row.coste_texto??(row.es_reaccion?(row.nro_acciones_pa?`${row.nro_acciones_pa} PA o 1 reacción`:'1 reacción'):`${row.nro_acciones_pa} PA`);fact('Acciones',timing);}
  if(row.costo_xp!=null)fact('Adquisición',row.costo_xp+' XP');
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  const costs=[row.coste_mana?row.coste_mana+' PM':'',row.coste_stamina?row.coste_stamina+' Stamina':'',row.coste_omen?row.coste_omen+' Omen':''].filter(Boolean);
  if(costs.length)fact('Coste',costs.join(' · '));
  if(row.coste_recurso!=null)fact('Coste',row.coste_recurso+' '+(row.recurso==='Mana'?'Maná':row.recurso??''));
  if(row.opciones_coste){for(const option of JSON.parse(row.opciones_coste))fact(option.nombre,option.coste+' '+(option.recurso==='Mana'?'Maná':option.recurso)+(option.variable?' por unidad':''));}
  if(row.pl_minimo!=null)fact('Coste mínimo del efecto',row.pl_minimo+' PL');
  if(row.coste_pl!=null)fact('Coste',row.coste_pl+' PL');
  for(const [key,label] of [['activacion','Activación'],['tirada','Tirada'],['alcance_texto','Alcance'],['reach','Alcance'],['area','Área'],['componentes','Componentes'],['intervalo_duracion','Duración'],['duracion','Duración'],['concentracion','Concentración'],['coste_mantenimiento','Mantenimiento'],['condicion_aplicacion','Condición'],['formula_potencia','Potencia']])fact(label,row[key]);
  if(table==='dotes'){
   for(const r of all('SELECT * FROM requisitos_dotes WHERE dote_id=?',row.id)){
    for(const [col,target,suffix] of [['skill_id','all_skills',r.valor_minimo!=null?' '+r.valor_minimo+'%':''],['dote_requerido_id','dotes',''],['epifania_id','epifanias',''],['clase_id','clases','']])if(r[col]){const targetRow=db.prepare('SELECT nombre FROM '+target+' WHERE id=?').get(r[col]);if(targetRow)requirements.push(targetRow.nombre+suffix);}
   }
   for(const r of all('SELECT r.nombre FROM requisitos_dotes_rasgos x JOIN rasgos r ON r.id=x.rasgo_id WHERE x.dote_id=?',row.id))requirements.push(r.nombre);
   if(row.xp_clase_requerida>0)requirements.push(row.xp_clase_requerida+' XP en la Senda');
   if(row.linaje_requerido_id){const l=db.prepare('SELECT nombre FROM linajes WHERE id=?').get(row.linaje_requerido_id);if(l)requirements.push(l.nombre);}
  }
  if(row.skill_uso_id){const s=db.prepare('SELECT nombre FROM all_skills WHERE id=?').get(row.skill_uso_id);if(s)requirements.push(s.nombre+(row.skill_uso_minimo!=null?' '+row.skill_uso_minimo+'%':''));}
  let text=row.descripcion??row.efecto_base??'';
  if(table==='epifanias'&&text.includes('\n\n')){sections.push({nombre:'Reglas completas',texto:text,plegable:true});text=text.split(/\n\s*\n/)[0];}
  if(table==='efectos'&&row.efecto_base){text=row.efecto_base;if(row.descripcion&&row.descripcion!==text)sections.push({nombre:'Reglas completas',texto:row.descripcion,plegable:true});}
  if(row.escalado_texto)sections.push({nombre:'Escalado'+(row.aspecto_escalable?' · '+row.aspecto_escalable:''),texto:row.escalado_texto});
  if(row.restricciones)sections.push({nombre:'Restricciones',texto:row.restricciones});
  // Only standalone, explicitly labelled metadata is lifted out of SQL text.
  // Several fields may share a line; never swallow one field into the previous one.
  const labels=new Set(['Gatillo','Frecuencia','Requisitos','Objetivo','Alcance','Tirada','Duración','Activación','Coste']);
  text=text.split('\n').filter(line=>{
   if(!/^\s*(?:[-*] )?\*\*[^*]+:\*\*/.test(line))return true;
   const fields=[...line.matchAll(/\*\*([^*:\n]+):\*\*\s*([\s\S]*?)(?=\s+\*\*[^*:\n]+:\*\*|$)/g)];
   if(!fields.length||fields.some(f=>!labels.has(f[1])))return true;
   // A cost sentence can also contain an effect; preserve that sentence in full.
   if(fields.some(([,label,value])=>label==='Coste'&&value.replace(/\d+(?:[–-]\d+)?/g,'').replace(/\b(?:acciones?|reacci[oó]n|PA|PM|Omen|Stamina|y|o)\b/gi,'').replace(/[.,+\s]/g,'')!==''))return true;
   for(const [,label,value] of fields)if(!facts.some(f=>f.nombre===label))fact(label,value.replace(/\*\*([^*]+)\*\*/g,'$1').trim());
   return false;
  }).join('\n').trim();
<<<<<<< HEAD
  // Show an explicitly linked subtype first, independently of insertion order.
  const subtype=tags.indexOf(type);
  if(subtype>0)tags.unshift(...tags.splice(subtype,1));
=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  const content={id:key,tipo:type,nombre:row.nombre??row.intervalo,texto:text,etiquetas:tags,datos:facts,requisitos:[...new Set(requirements)],secciones:sections,acciones:timing};
  cache.set(key,content);return {...row,contenido:content};
 }
 const list=(table,rows)=>(rows??[]).map(r=>model(table,r));
 function epiphany(ep){return {...model('epifanias',ep),efectos:list('efectos',ep.efectos),trucos:list('trucos',ep.trucos),misticas:list('misticas',ep.misticas)};}
 function questions(rows){return (rows??[]).map(q=>({...q,opciones:q.opciones.map(o=>{
  const r=db.prepare('SELECT * FROM rasgos WHERE id=?').get(o.rasgo_id),repertoire=o.repertorio;
  return {...o,contenido:r?model('rasgos',r).contenido:undefined,...(repertoire?{reglas_devocion:model('rasgos',db.prepare("SELECT * FROM rasgos WHERE nombre='Manifestación Celestial'").get()),repertorio:{plegarias:list('hierophant_passives',repertoire.plegarias),intervenciones:list('acciones',repertoire.intervenciones),milagros:list('acciones',repertoire.milagros)}}:{})};
 })}));}
 function choices(rows){return (rows??[]).map(e=>({...e,opciones:e.opciones.map(o=>{
  if(e.tipo==='Epifania')return epiphany(o);
  const table=e.tipo==='Marcial'?'dotes':null;
  const stored=table?db.prepare('SELECT * FROM '+table+' WHERE id=?').get(o.id):null;
  return stored?{...o,contenido:model(table,stored).contenido}:o;
 })}));}
 function catalogue(c){
  if(!db.prepare('SELECT 1 FROM schema_migrations WHERE version=44').get())return c;
<<<<<<< HEAD
  const historical=new Set(all('SELECT dote_id FROM dotes_senda_reclasificadas').map(r=>r.dote_id));
  c.dotes=c.dotes.filter(d=>!historical.has(d.id));
  for(const [key,table] of [['rasgos','rasgos'],['skills','all_skills'],['dotes','dotes'],['clases','clases']])c[key]=list(table,c[key]);
  if(c.ordenes_y_juramento){
   const byId=new Map(c.dotes.map(d=>[d.id,d.contenido]));
   c.ordenes_y_juramento.combos=c.ordenes_y_juramento.combos.map(d=>({...d,contenido:byId.get(d.id)}));
  }
=======
  for(const [key,table] of [['rasgos','rasgos'],['skills','all_skills'],['dotes','dotes'],['clases','clases']])c[key]=list(table,c[key]);
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  c.epifanias=(c.epifanias??[]).map(epiphany);
  c.clases_rasgos=(c.clases_rasgos??[]).map(r=>({...r,contenido:model('rasgos',db.prepare('SELECT * FROM rasgos WHERE id=?').get(r.rasgo_id)??r).contenido}));
  c.preguntas_senda=questions(c.preguntas_senda);c.elecciones_rasgos=choices(c.elecciones_rasgos);
  c.flujos=all("SELECT * FROM all_skills WHERE tipo='Habilidad' AND padre_id=(SELECT id FROM all_skills WHERE nombre='Arcana') AND combate=1 ORDER BY id").map(r=>model('all_skills',r));
  return c;
 }
 function character(p){
  if(!db.prepare('SELECT 1 FROM schema_migrations WHERE version=44').get())return p;
<<<<<<< HEAD
  const historical=new Set(all(`SELECT h.dote_id FROM dotes_senda_reclasificadas h
    JOIN v_rasgos_senda_estado r ON r.rasgo_id=h.rasgo_id WHERE r.personaje_id=? AND r.activo=1`,p.id).map(r=>r.dote_id));
  p.adquisiciones=p.adquisiciones.filter(a=>!historical.has(a.dote_id));
=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
  p.skills=list('all_skills',p.skills);p.rasgos=list('rasgos',p.rasgos);p.acciones=list('acciones',p.acciones);p.plegarias=list('hierophant_passives',p.plegarias);
  p.rasgos_senda=(p.rasgos_senda??[]).map(r=>({...r,contenido:model('rasgos',db.prepare('SELECT * FROM rasgos WHERE id=?').get(r.rasgo_id)??r).contenido}));
  p.adquisiciones=p.adquisiciones.map(a=>({...a,elemento:a.dote_id?model('dotes',a.elemento):a.epifania_id?model('epifanias',a.elemento):a.elemento}));
  p.dotes_disponibles=list('dotes',p.dotes_disponibles);p.epifanias_disponibles=(p.epifanias_disponibles??[]).map(epiphany);
  for(const table of Object.keys(p.componentes??{}))p.componentes[table]=list(table,p.componentes[table]);
  p.elecciones_senda=questions(p.elecciones_senda);p.elecciones_rasgos=choices(p.elecciones_rasgos);
  if(p.herramienta_lanzador?.nombre){
   const rule=p.elecciones_rasgos.find(e=>e.tipo==='Herramienta')?.opciones.find(o=>o.nombre===p.herramienta_lanzador.nombre);
   if(rule)p.herramienta_lanzador={...p.herramienta_lanzador,descripcion:rule.descripcion};
  }
  return p;
 }
 return {model,catalogue,character};
}

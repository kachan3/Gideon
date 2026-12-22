import {contentReader} from './contents.mjs';

// Rank what a reader can actually see. Ignore technical columns and empty fields.
const present=v=>v!=null&&v!=='';
const yes=v=>v==null?null:v?'Sí':'No';
const unit=(v,u)=>present(v)?v+' '+u:null;
const find=(rows,id)=>rows.find(r=>r.id===id)?.nombre;
function card(row,fields={},extra={}){
 const {contenido:c}=row;
 const datos=[...(c?.datos??[])];
 for(const [nombre,valor] of Object.entries(fields)){
  if(present(valor)&&!datos.some(d=>d.nombre===nombre))datos.push({nombre,valor:String(valor)});
 }
 return {id:c?.id??row.id??row.codigo,nombre:row.nombre,texto:c?.texto??row.descripcion??'',
  datos,etiquetas:c?.etiquetas??[],requisitos:c?.requisitos??[],secciones:c?.secciones??[],...extra};
}
function richness(c){
 return (c.links??0)+Number(!!c.texto)+c.datos.length+c.etiquetas.length+c.requisitos.length+c.secciones.length+
  (c.children??[]).reduce((n,r)=>n+1+richness(r.contenido),0);
}
function best(cards){
 return cards.sort((a,b)=>richness(b)-richness(a)||b.texto.length-a.texto.length||
  String(a.id).localeCompare(String(b.id)))[0];
}
const related=rows=>rows.map(({contenido})=>({contenido}));
export function assetSamples(db,c){
 const reader=contentReader(db);
 const rows=(sql,...args)=>db.prepare(sql).all(...args);
 const models=table=>rows('SELECT * FROM '+table+' ORDER BY id').map(r=>reader.model(table,r));
 const result=[];
 const publicText=text=>text.replace(/^Canonización:.*$/gmi,'').trim();
 function add(tipo,options,source='Catálogo'){
  const choice = best(options.filter(r=>r.nombre&&!/placeholder|esqueleto/i.test(r.texto)));
  if(!choice)return;
  result.push({...choice,tipo,source:/— ejemplo/i.test(choice.nombre)?'Demostración':source});
 }
 function rule(tipo,ids,sections=[]){
  const rules=ids.flatMap(id=>rows('SELECT * FROM reglas_atomicas WHERE id=?',id));
  const secciones=sections.flatMap(id=>rows('SELECT nombre,texto FROM reglas_atomicas WHERE id=?',id)).map(s=>({...s,texto:publicText(s.texto),plegable:true}));
  add(tipo,rules.map(r=>card({...r,descripcion:publicText(r.texto)},{},{secciones})),'Regla');
 }
 const actions=models('acciones');
 const doteActions=rows('SELECT dote_id,accion_id FROM dotes_acciones');
 const dotes=c.dotes.map(d=>{
  const linked=actions.filter(a=>doteActions.some(l=>l.dote_id===d.id&&l.accion_id===a.id));
  const entry=card(d,{'Inversión adicional':d.permite_inversion_adicional?'Sí':null},{tipo:d.contenido.tipo});
  // Keep the costs of the matching action on its own Dote. Distinct actions retain their cards.
  const same=linked.find(a=>a.nombre===d.nombre);
  if(same)for(const fact of same.contenido.datos){
   if(!entry.datos.some(f=>f.nombre===fact.nombre&&f.valor===fact.valor))entry.datos.push(fact);
  }
  entry.children=related(linked.filter(a=>a!==same));
  return entry;
 });
 const isCombo=d=>d.tipo==='Combo';
 add('Dote',dotes.filter(d=>!isCombo(d)));
 add('Combo',dotes.filter(isCombo));
 const action=a=>card(a,{},a.tipo==='Reaccion'&&!a.coste_texto&&a.nro_acciones_pa===0?
  {datos:a.contenido.datos.filter(d=>d.nombre!=='Acciones')}:{}); // Zero PA alone doesn't specify a reaction cost.
 add('Acción',actions.filter(a=>a.tipo==='Generica').map(action));
 add('Reacción',actions.filter(a=>a.es_reaccion||a.tipo==='Reaccion').map(action));
 add('Rasgo',c.rasgos.filter(r=>r.tipo==='Capacidad'&&!r.nombre.startsWith('Dogma ')).map(r=>{
  const links=c.clases_rasgos.filter(x=>x.rasgo_id===r.id);
  const children=related(actions.filter(a=>c.rasgos_acciones.some(l=>l.accion_id===a.id&&l.rasgo_id===r.id)));
  const linajes=c.linajes_rasgos.filter(l=>l.rasgo_id===r.id).map(l=>find(c.linajes,l.linaje_id)).filter(name=>!r.contenido.etiquetas.includes(name));
  return card(r,{Senda:links.map(x=>x.senda).join(', '),Linaje:linajes.join(' · ')},{children});
 }));
 add('Estado',rows('SELECT * FROM estados_alterados').map(r=>card(r)));
 if(!result.some(r=>r.tipo==='Estado'))rule('Estado',rows("SELECT id FROM reglas_atomicas WHERE id LIKE 'estado-%'").map(r=>r.id));
 for(const tipo of ['Atributo','Habilidad']){
  const options=c.dedicaciones_skills.flatMap(d=>{
   const skill=c.skills.find(s=>s.id===d.skill_id&&s.tipo===tipo);
   if(!skill||d.minimo==null)return [];
   return [card(skill,{},{valor:d.minimo})];
  });
  add(tipo,options);
 }
 rule('Recurso',['regla-stamina']);
 rule('Defensa',['regla-defensa-con-arma','regla-defensa-con-movimiento','regla-defensa-con-escudo']);
 rule('Tirada',['regla-lectura-de-la-tirada']);
 add('Experiencia',c.ordenes_y_juramento.posiciones.map(p=>card(p,{'Opciones':p.opciones.map(o=>o.nombre).join(' · ')},{valor:unit(p.xp,'XP')})),'Catálogo');
 add('Etiqueta',c.rasgos.filter(r=>r.tipo==='Etiqueta').map(r=>card(r,{
  Dotes:c.dotes.filter(d=>d.contenido.etiquetas.includes(r.nombre)).map(d=>d.nombre).join(' · '),
  Acciones:actions.filter(a=>a.contenido.etiquetas.includes(r.nombre)).map(a=>a.nombre).join(' · ')
 })));
 const eps=c.epifanias.filter(e=>!/ejemplo|placeholder/i.test(e.descripcion));
 add('Epifanía',eps.map(e=>card(e,{},{
  children:related([...e.efectos,...e.trucos,...e.misticas])
 })));
 for(const [tipo,k] of [['Efecto mágico','efectos'],['Truco','trucos'],['Mística','misticas']]){
  add(tipo,eps.flatMap(e=>e[k].map(r=>card(r,{'Epifanía':e.nombre}))));
 }
 add('Componente mágico',['mediums','shapes','mods'].flatMap(t=>models(t).map(r=>card(r,{'Tipo':r.contenido.tipo}))));
 // These entries are sections of public SQL documents, not independent catalogue rows.
 const rites=rows("SELECT id,texto FROM documentos_reglas WHERE titulo='Ritos'").flatMap(doc=>
  doc.texto.split(/^###\s+17\.\d+\s+/m).slice(1).map(section=>{
   const [nombre,...body]=section.trim().split('\n');
   return card({id:'rito-'+nombre,nombre,descripcion:body.join('\n').trim()});
  }));
 add('Rito',rites.filter(r=>r.texto&&!/pendiente de definir|probablemente/i.test(r.texto)),'Reglamento');
 const spells=rows("SELECT * FROM reglas_atomicas WHERE id LIKE 'regla-%-conjuros-nv-%'").flatMap(r=>
  r.texto.split('\n').flatMap(line=>{
   const match=line.match(/^- ([^.[~]+)\. (.+)$/);
   return match&&!line.includes('[sic')?[card({id:r.id+'-'+match[1],nombre:match[1],descripcion:match[2]},{Repertorio:r.nombre})]:[];
  }));
 add('Hechizo',spells,'Reglamento');

 const gear=r=>card(r,{Categoría:r.categoria,Peso:unit(r.peso_kg,'kg'),'Valor base':r.valor_base});
 add('Objeto común',c.items_base.filter(r=>!r.escudo_base_id&&r.categoria!=='Consumible').map(gear));
 add('Consumible',c.items_base.filter(r=>r.categoria==='Consumible').map(gear));
 add('Objeto mágico',c.items_magicos.map(r=>card(r,{
  Senda:find(c.clases,r.clase_id),Sintonía:unit(r.costo_xp_sintonia,'XP'),Requisitos:r.requisitos_sintonia,
  Nivel:r.nivel_item,Inteligente:yes(r.es_inteligente),'Inversión adicional':yes(r.permite_inversion_adicional),Peso:unit(r.peso_kg,'kg')
 })));
 const properties=rows('SELECT arma_id,nombre FROM armas_ventajas JOIN ventajas_arma ON ventaja_id=id');
 const limits=rows('SELECT arma_id,nombre FROM armas_limitaciones JOIN limitaciones_arma ON limitacion_id=id');
 const weaponList=(list,r)=>list.filter(l=>l.arma_id===r.id).map(l=>l.nombre).join(' · ');
 add('Arma',c.armas.filter(r=>!r.archivada).map(r=>card(r,{
  Tipo:r.tipo,Categoría:r.categoria_balance,Nivel:r.nivel_arma,Daño:r.tipo_dano,Manos:r.manos,
  Habilidad:find(c.skills,r.skill_id),Peso:unit(r.peso_kg,'kg'),Precio:unit(r.coste_oro,'oro'),
  Ventajas:weaponList(properties,r),Limitaciones:weaponList(limits,r)
 },{links:properties.concat(limits).filter(l=>l.arma_id===r.id).length})));
 add('Armadura',c.armaduras.map(r=>card(r,{Categoría:r.categoria,Nivel:r.nivel_equipo,
  Cortante:r.multiplicador_s,Punzante:r.multiplicador_p,Contundente:r.multiplicador_b,
  Peso:unit(r.peso_kg,'kg'),Precio:unit(r.coste_oro,'oro')})));
 add('Escudo',c.items_base.filter(r=>r.escudo_base_id).map(r=>{
  const b=c.bases_escudo.find(x=>x.id===r.escudo_base_id);
  return card(r,{'Multiplicador de protección':b.multiplicador_proteccion,'Cobertura al alzarlo':b.cobertura_alzado,
   'Peso mínimo':unit(b.peso_min,'kg'),'Peso máximo':unit(b.peso_max,'kg'),'Precio mínimo':b.precio_min,'Precio máximo':b.precio_max});
 }));
 add('Artefacto',c.artefactos_arcanos.map(r=>card(r,{Flujo:r.escuela,Herramienta:r.herramienta_compatible,
  'PL fijo':r.pl_fijo,'Cargas máximas':r.cargas_maximas,'Cargas por activación':r.coste_cargas_activacion,
  Conversión:r.tasa_conversion_mana_cargas,'Recarga natural':r.tiempo_recarga_natural,Peso:unit(r.peso_kg,'kg')})));
 const dogmas=c.preguntas_senda.flatMap(q=>q.opciones.filter(o=>o.repertorio));
 add('Dogma',dogmas.map(d=>card(d,{},{children:related(Object.values(d.repertorio).flat())})));
 for(const [tipo,key] of [['Plegaria','plegarias'],['Intervención','intervenciones'],['Milagro','milagros']]){
  add(tipo,dogmas.flatMap(d=>d.repertorio[key].map(r=>card(r,{Dogma:d.nombre,Acceso:r.acceso}))));
 }
 const traits=(links,key,r)=>links.filter(l=>l[key]===r.id).map(l=>find(c.rasgos,l.rasgo_id)).filter(Boolean).join(' · ');
 add('Linaje',c.linajes.map(r=>card(r,{Especie:r.especie,'Escalado vital':r.escalado_vital,
  'Movimiento terrestre':r.movimiento_terrestre,Rasgos:traits(c.linajes_rasgos.filter(l=>c.rasgos.some(t=>t.id===l.rasgo_id&&t.tipo==='Capacidad')),'linaje_id',r),
  Habilidades:c.linajes_skills.filter(l=>l.linaje_id===r.id).map(l=>[find(c.skills,l.skill_id),l.bono].join(' ')).join(' · ')},
  {etiquetas:c.linajes_rasgos.filter(l=>l.linaje_id===r.id).map(l=>c.rasgos.find(t=>t.id===l.rasgo_id&&t.tipo==='Etiqueta')?.nombre).filter(Boolean)})));
 add('Senda',c.clases.map(r=>card(r,{'Dado inicial':r.dado_senda_inicial,'Oro inicial':r.oro_inicial})));
 add('Profesión',c.profesiones.map(r=>card(r,{Habilidad:find(c.skills,r.skill_id),'Mínimo inicial':r.minimo_inicial,
  Rasgo:find(c.rasgos,r.rasgo_id),Dedicaciones:c.dedicaciones_profesiones.filter(l=>l.profesion_id===r.id).map(l=>find(c.dedicaciones,l.dedicacion_id)).join(' · ')})));
 add('Trasfondo',c.nacimientos.map(r=>card(r,{Rasgos:traits(c.nacimientos_rasgos,'nacimiento_id',r)},
  {secciones:c.nacimientos_preguntas.filter(l=>l.nacimiento_id===r.id).map(l=>({nombre:'Pregunta '+l.numero,texto:l.pregunta}))})),'Nacimiento');
 add('Orden',c.ordenes_y_juramento.ordenes.map(r=>card(r,{'Honor inicial':r.honor,Combo:yes(r.combo)})));
 add('Juramento',c.ordenes_y_juramento.posiciones.flatMap(p=>p.opciones.map(o=>card(o,{Posición:p.nombre,Coste:unit(p.xp,'XP')}))));
 rule('Compañero',['tema-sistema-de-esbirros'],['regla-los-tres-tipos-de-control','regla-maniobra-defensiva-de-los-esbirros']);
 rule('Montura',['tema-monturas']);
 rule('Monstruo',['tema-monstruos-jefes'],['regla-retaliacion','regla-acciones-epicas']);
 return result;
}

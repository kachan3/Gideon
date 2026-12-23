import {actionCost,actionBadge} from './action-cost.js';
import {markup} from './rulebook.js';
export const contentEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const esc=contentEscape;
export const isActionLabel=value=>/^(?:re)?acci[oó]n$/i.test(value);
export const hideCardKind=value=>isActionLabel(value)||['Atributo','Estado'].includes(value);
const factValue=f=>['Acciones','Coste'].includes(f.nombre)?actionCost(f.valor):esc(f.valor);
// También cubre tarjetas ya proyectadas por una versión anterior del catálogo.
const visibleFact=f=>f.valor!=null&&f.valor!==''&&
 !(f.nombre==='Adquisición'&&/^\s*0+(?:[.,]0+)?\s*XP\s*$/i.test(f.valor));
// Fallbacks accept SQL rows too, for small isolated views and pending choices.
export function contentData(row,{type}={}){
 if(row?.contenido)return {...row.contenido,datos:(row.contenido.datos??[]).filter(visibleFact)};
 const datos=[];const fact=(nombre,valor)=>{if(visibleFact({nombre,valor}))datos.push({nombre,valor:String(valor)});};
 if(row?.nro_acciones_pa!=null)fact('Acciones',row.coste_texto??(row.es_reaccion?(row.nro_acciones_pa?row.nro_acciones_pa+' PA o 1 reacción':'1 reacción'):row.nro_acciones_pa+' PA'));
 for(const [key,label,unit] of [['costo_xp','Adquisición',' XP'],['coste_mana','Coste de Maná',' PM'],['coste_stamina','Coste de Stamina',' Stamina'],['coste_omen','Coste de Omen',' Omen'],['activacion','Activación',''],['tirada','Tirada',''],['duracion','Duración',''],['intervalo_duracion','Duración',''],['componentes','Componentes',''],['concentracion','Concentración',''],['pl_minimo','Coste mínimo del efecto',' PL'],['coste_pl','Coste',' PL']])if(row?.[key]!=null)fact(label,row[key]+unit);
 return {id:(type??row?.tipo??'contenido')+':'+(row?.id??row?.codigo),nombre:row?.nombre??row?.intervalo??'',tipo:type??row?.tipo??'Contenido',texto:type==='Efecto mágico'?(row?.efecto_base??row?.descripcion??''):(row?.descripcion??row?.efecto_base??''),datos,etiquetas:row?.etiquetas??[],requisitos:[],secciones:row?.escalado_texto?[{nombre:'Escalado',texto:row.escalado_texto}]:[]};
}
// Work on a copy. Only remove metadata already represented in this exact entry.
const summaryLabels=['Adquisición','Coste','Coste de Maná','Coste de Stamina','Coste de Omen'];
const norm=s=>String(s).trim().replace(/\.$/,'').toLowerCase().replace(/\b(?:acción|acciones)\b/gu,'pa');
function presentation(c,facts){
 const all=[...c.datos,...facts.map(([nombre,valor])=>({nombre,valor})).filter(visibleFact)]
  .filter((f,i,a)=>a.findIndex(g=>g.nombre===f.nombre&&g.valor===f.valor)===i);
 let texto=c.texto??'';
 const actions=[],badges=[],data=[],classifiers=[],xpValues=[];
 for(const f of all){
  if(['Flujo','Acceso'].includes(f.nombre)){classifiers.push(f);continue;}
  if(f.nombre==='Acciones'||(f.nombre==='Coste'&&!/^variable$/i.test(f.valor))){
   const icon=actionBadge(f.valor);
   if(icon){
    if(!actions.some(a=>norm(a.label)===norm(f.valor)))actions.push({label:f.valor,icon});
    continue;
   }
  }
  const isXP=f.nombre==='Adquisición'&&/^\d+(?:[.,]\d+)?\s*XP$/i.test(f.valor);
  if(isXP)xpValues.push(f.valor);
  else if(summaryLabels.includes(f.nombre))badges.push(f);
  else data.push(f);
 }
 const has=(label,value)=>all.some(f=>f.nombre===label&&norm(f.valor)===norm(value));
 function clean(text){
  return text.split('\n').map((line,i)=>{
   if(i===0&&line.trim()===c.nombre&&text.includes('\n'))return '';
   if(all.some(f=>f.nombre==='Flujo'&&line==='Tipo: '+c.tipo+'. Flujo: '+f.valor+'.'))return '';
   const pair=line.match(/^\s*(?:[-*] )?([^:]+):\s*(.+)$/);
   if(pair&&has(pair[1],pair[2]))return '';
   return line;
  }).join('\n').trim();
 }
 // A labelled range can qualify the base PA value without changing the stored record.
 texto=texto.replace(/^\s*-\s*Acciones: De (\d+) a (\d+) acciones\.?\s*$/gmi,(line,min,max)=>{
  const cost=actions.find(a=>norm(a.label)===min+' pa');
  if(!cost||Number(max)<=Number(min))return line;
  cost.icon=actionBadge(min+'–'+max+' PA');
  return '';
 });
 texto=clean(texto).replace(/^Cada ejecución cuesta ([^.]+)\.\s*/gm,(line,cost)=>has('Coste',cost)?'':line)
  .replace(/^Coste(?: de adquisición)?: ([^.\n]+)\.(?:[ \t]+|$)/gm,(line,cost)=>{
   const parts=cost.split(/ y |, /);
   return parts.every(p=>['Acciones','Coste','Adquisición'].some(k=>has(k,p)))?'':line;
  }).trim();
 return {texto,actions,badges,data,classifiers,xpValues,clean};
}
export function contentCard(row,{type,open=false,collapsible=true,classes='',attributes={},facts=[],nameDetail='',status='',body='',footer='',heading=4}={}){
 if(!row)return '';
 const c=contentData(row,{type}),tag=collapsible?'details':'article',attrs=Object.entries(attributes).map(([key,value])=>` ${esc(key)}="${esc(value)}"`).join('');
 const {actions,badges,data,classifiers,xpValues,texto,clean}=presentation(c,facts);
 const cost=actions.length?`<span class="content-actions">${actions.map(a=>a.icon).join(' ')}</span>`:'';
 const xp=xpValues.map(value=>`<span class="content-xp" title="Adquisición">${esc(value)}</span>`).join('');
 // Los Dotes usan un encabezado compacto: nombre, coste de acción y XP.
 // El resto del contenido conserva su presentación anterior.
 const name=c.tipo==='Dote'
  ? esc(c.nombre)+cost+(xp?': '+xp:'')
  : esc(c.nombre)+cost+xp;
 const title=collapsible?`<span class="content-name">${name}</span>`:`<h${heading}>${name}</h${heading}>`;
 const summary=badges.map(f=>`<span title="${esc(f.nombre)}">${factValue(f)}</span>`).join('');
 const details=[nameDetail,status].filter(Boolean).map(value=>`<span class="content-status">${esc(value)}</span>`).join('');
 const head=collapsible?'summary':'header';
 const traits=(c.etiquetas??[]).filter(t=>!isActionLabel(t));
 const omitKind=hideCardKind(c.tipo)||traits.includes(c.tipo);
 const kind=['Plegaria','Intervención','Milagro'].includes(c.tipo)?'content-kind content-classifier':'content-kind';
 const labels=classifiers.map(f=>`<span class="content-classifier" title="${esc(f.nombre)}" aria-label="${esc(f.nombre)} · ${esc(f.valor)}">${esc(f.valor)}</span>`).join('');
 const header=`<${head} class="content-heading">${title}${omitKind?'':`<span class="${kind}">${esc(c.tipo)}</span>`}</${head}>`;
 const meta=labels+details+(summary?`<span class="content-summary-facts">${summary}</span>`:'');
 const text=texto?markup({id:c.id,texto}):'';
 return `<${tag} class="content-card ${esc(classes)}" data-content="${esc(c.id)}" data-content-type="${esc(c.tipo)}"${attrs}${collapsible&&open?' open':''}>${header}<div class="content-body">
  ${meta?`<div class="content-meta">${meta}</div>`:''}
  ${traits.length?`<div class="content-traits">${traits.map(t=>`<span class="content-trait">${esc(t)}</span>`).join('')}</div>`:''}
  ${data.length?`<dl class="content-facts">${data.map(f=>`<div><dt>${esc(f.nombre)}</dt><dd>${factValue(f)}</dd></div>`).join('')}</dl>`:''}
  ${c.requisitos?.length?`<div class="content-requirements"><strong>Requisitos</strong> ${esc(c.requisitos.join(' · '))}</div>`:''}
  ${text?`<div class="content-effect player-description">${text}</div>`:''}
  ${(c.secciones??[]).map(s=>s.nombre==='Reglas completas'?{...s,texto:clean(s.texto)}:s).filter(s=>s.texto&&s.texto!==texto).map(s=>s.plegable?`<details class="content-section"><summary>${esc(s.nombre)}</summary>${markup({id:c.id,texto:s.texto})}</details>`:`<section class="content-section"><h${heading+1}>${esc(s.nombre)}</h${heading+1}>${markup({id:c.id,texto:s.texto})}</section>`).join('')}
  ${body}${footer?`<div class="content-controls">${footer}</div>`:''}</div></${tag}>`;
}

import {actionCost,actionKey} from './action-cost.js';
import {loadSamples} from './asset-samples.js';
import {contentCard,hideCardKind,contentEscape as esc} from './content.js';
import {epiphanyDetails} from './epiphany-card.js';
import {metric,skillCard} from './sheet-assets.js';
import {icon} from './icons.js';

const $=id=>document.getElementById(id);
$('action-key').innerHTML='<strong>Acciones</strong>'+actionKey.map(actionCost).join('');
let samples=[];
try{
 samples=await loadSamples();
 if(!samples.length)throw Error('El catálogo está vacío.');
}catch(error){
 $('gallery').textContent='No se pudieron cargar las muestras. Recargá la página para volver a intentar.';
 $('search').disabled=true;
 $('count').textContent='';
 $('filters').replaceChildren();
 $('toggle').disabled=true;
 console.error('Error al cargar Assets',error);
 throw error;
}
const categories=['Todo',...new Set(samples.map(s=>s.category))];
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const key=s=>'gideon.assets.v2.'+s.tipo.toLowerCase().replaceAll(' ','-')+'.'+s.recordId;
let category='Todo',open=true,selected;
function current(sample){
 const copy={...sample};
 try{
  const storageKey=key(sample);
  let saved=localStorage.getItem(storageKey);
  // Migrate edits from the former standalone Combo sample once.
  if(saved===null&&sample.tipo==='Dote'&&sample.etiquetas.includes('Combo')){
   const previous='gideon.assets.v2.combo.'+sample.recordId;
   saved=localStorage.getItem(previous);
   if(saved!==null){
    localStorage.setItem(storageKey,saved);
    localStorage.removeItem(previous);
   }
  }
  const edits=JSON.parse(saved);
  for(const name of ['nombre','texto','datos','tags','req','valor']){
   if(typeof edits?.[name]==='string')copy[name]=edits[name];
  }
 }catch{/* Un navegador sin almacenamiento aún permite probar la vista previa. */}
 return copy;
}
const split=(value,delimiter)=>value?.split(delimiter).map(s=>s.trim()).filter(Boolean)??[];
function render(s,expanded){
 const datos=split(s.datos,'\n').map(line=>{
  const i=line.indexOf(':');
  return i<0?{nombre:'',valor:line}:{nombre:line.slice(0,i).trim(),valor:line.slice(i+1).trim()};
 });
 const row={id:s.id,contenido:{id:s.id,nombre:s.nombre,tipo:s.tipo,texto:s.texto,datos,
  etiquetas:split(s.tags,','),requisitos:split(s.req,'\n'),secciones:s.secciones}};
 if(s.kind==='skill')return skillCard({...row,nombre:s.nombre,valor:s.valor},{open:expanded,preview:true});
 const children=s.children??[];
 if(s.kind==='epiphany'){
  const ofType=type=>children.filter(r=>r.contenido.tipo===type);
  return epiphanyDetails({...row,efectos:ofType('Efecto mágico'),trucos:ofType('Truco'),misticas:ofType('Mística')},{open:expanded});
 }
 const body=children.map(child=>contentCard(child)).join('');
 const indicator=s.kind==='metric'?metric('Experiencia',s.valor):'';
 return indicator+contentCard(row,{open:expanded,body});
}
function refresh(){
 const q=normalize($('search').value.trim());
 const list=samples.filter(s=>category==='Todo'||category===s.category).map(current)
  .filter(s=>normalize([s.tipo,s.nombre,s.tags,s.category].join(' ')).includes(q));
 $('count').textContent=list.length+' de '+samples.length+' muestras';
 $('gallery').innerHTML=list.map(s=>`<section class="sample">
  <div class="sample-top">${hideCardKind(s.tipo)?icon(s.symbol):`<h2>${icon(s.symbol)}${esc(s.tipo)}</h2>`}<small class="muted">${esc(s.source)}</small>
  <button data-edit="${esc(s.id)}" aria-label="Editar ${esc(s.tipo)}">Editar</button></div>
  ${render(s,open)}</section>`).join('')||'<p>Sin coincidencias. Probá con otro nombre o categoría.</p>';
 $('toggle').disabled=!$('gallery').querySelector('details');
}
$('filters').innerHTML=categories.map(c=>`<button aria-pressed="${c===category}">${esc(c)}</button>`).join('');
$('filters').onclick=e=>{
 if(!e.target.matches('button'))return;
 category=e.target.textContent;
 for(const b of $('filters').children)b.setAttribute('aria-pressed',b===e.target);
 refresh();
};
$('search').oninput=refresh;
$('toggle').onclick=()=>{
 open=!open;
 for(const card of $('gallery').querySelectorAll('.sample > details.content-card,.content-skill-row > details.content-card'))card.open=open;
 $('toggle').textContent=open?'Plegar tarjetas':'Desplegar tarjetas';
};
const editor=$('editor'),form=editor.querySelector('form');
const values=()=>Object.fromEntries(new FormData(form));
function preview(){
 try{
  $('preview').innerHTML=render({...selected,...values()},true);
  $('warning').textContent='';
  return true;
 }catch{
  $('warning').textContent='Revisá el formato del texto y los enlaces.';
  return false;
 }
}
function populate(s){
 const compact=['metric','skill'].includes(s.kind);
 const fields={nombre:'Nombre',...(compact?{valor:'Valor'}:{}),tags:'Etiquetas separadas por comas',datos:'Datos, uno por línea (campo: valor)',req:'Requisitos, uno por línea',texto:'Descripción (Markdown)'};
 $('fields').innerHTML=Object.entries(fields).map(([name,label])=>{
  const value=esc(s[name]);
  const control=name==='nombre'||name==='tags'||name==='valor'?
   `<input name="${name}" value="${value}" ${name==='tags'?'':'required'} ${name==='valor'&&s.kind==='skill'?'type="number" min="1" max="100"':''}>`:
   `<textarea name="${name}" rows="${name==='texto'?4:2}">${value}</textarea>`;
  return `<label>${label}${control}</label>`;
 }).join('');
 preview();
}
$('gallery').onclick=e=>{
 const button=e.target.closest('[data-edit]');
 if(!button)return;
 selected=samples.find(s=>s.id===button.dataset.edit);
 $('title').textContent='Editar muestra · '+selected.tipo;
 populate(current(selected));
 editor.showModal();
};
form.oninput=preview;
$('cancel').onclick=()=>editor.close();
$('reset').onclick=()=>populate(selected);
form.onsubmit=e=>{
 e.preventDefault();
 if(!preview())return;
 try{
  const changes=Object.fromEntries(Object.entries(values()).filter(([name,value])=>String(selected[name]??'')!==value));
  if(Object.keys(changes).length)localStorage.setItem(key(selected),JSON.stringify(changes));
  else localStorage.removeItem(key(selected));
 }
 catch{$('warning').textContent='El navegador no pudo guardar la muestra.';return;}
 editor.close();
 refresh();
};
refresh();

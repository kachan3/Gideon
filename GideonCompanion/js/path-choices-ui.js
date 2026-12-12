import {markup} from './rulebook.js';
import {dogmaPreview,devotionGroups,devotionRules,isManifestation} from './devotion-ui.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g,
  c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);

const descriptionMarkup=dogmaPreview;
function choiceField(question, selected) {
  const options = question.opciones.map(option =>
    `<option value="${option.id}" ${option.id === selected ? 'selected' : ''}>${esc(option.nombre)}</option>`
  ).join('');
  return `<label>${esc(question.texto)}
    <select name="respuesta_senda_${question.id}" required><option value="">Seleccionar…</option>${options}</select>
  </label><div class="player-description" data-path-choice-description="${question.id}">${descriptionMarkup(question.opciones.find(o=>o.id===selected))}</div>`;
}

export function bindPathChoices(root,catalog,draft,onChange=()=>{}){
 for(const question of (catalog.preguntas_senda??[]).filter(q=>q.clase_id===draft.clase_id&&q.es_insignia)){
  const select=root.querySelector(`[name="respuesta_senda_${question.id}"]`);if(!select)continue;
  select.onchange=()=>{
   const option=question.opciones.find(o=>String(o.id)===select.value);
   if(option)(draft.elecciones_senda??={})[question.id]=option.id;else if(draft.elecciones_senda)delete draft.elecciones_senda[question.id];
   root.querySelector(`[data-path-choice-description="${question.id}"]`).innerHTML=descriptionMarkup(option);
   onChange();
  };
 }
}

export function creationPathChoices(catalog, draft, {review = false} = {}) {
  const questions = (catalog.preguntas_senda ?? []).filter(q => q.clase_id === draft.clase_id && q.es_insignia);
  return questions.map(question => {
    const selected = draft.elecciones_senda?.[question.id];
    if (!review) return choiceField(question, selected);
    const option = question.opciones.find(o => o.id === selected);
    return option ? `<section class="player-description"><h3>${esc(option.nombre)}</h3>${descriptionMarkup(option)}</section>` : '';
  }).join('');
}

export {isManifestation};

export function devotionSheet(character) {
  const questions = character.elecciones_senda ?? [];
  const prayers = character.plegarias ?? [];
  const actions = (character.acciones??[]).filter(isManifestation);
  if (!questions.length && !prayers.length && !actions.length) return '';
  const choices = questions.map(question => {
    const option = question.opciones.find(o => o.id === question.opcion_id);
    if (option) return `<section class="player-description"><h3>${esc(option.nombre)}</h3>${markup({id:"dogma-"+option.id,texto:option.descripcion.split(/\n\n## /)[0]})}</section>`;
    return `<form class="stack" data-senda-choice="${question.id}">
      ${choiceField(question)}<button type="submit">Guardar elección</button>
    </form>`;
  }).join('');
  const repertoire={plegarias:prayers,intervenciones:actions.filter(a=>a.tipo==='Intervención'),milagros:actions.filter(a=>a.tipo==='Milagro')};
  return `<section class="panel devotion-panel" data-devotion-sheet><h2>${(character.sendas??[]).some(s=>s.nombre==='Senda del Hierofante')?'Devoción':'Artes Sombrías'}</h2>${choices}
    ${prayers.length||actions.length?devotionRules()+devotionGroups(repertoire):''}
  </section>`;
}

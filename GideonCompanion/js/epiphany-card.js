import {contentCard} from './content.js';
export function epiphanyDetails(ep,{open=false,owned=false,initial=false}={}){
 if(!ep)return '';
 const body=[ep.efectos?.length?'<h3>Efectos</h3>'+ep.efectos.map(e=>contentCard(e,{type:'Efecto mágico',collapsible:false,classes:'epiphany-effect',attributes:{'data-effect':e.id}})).join(''):'',ep.trucos?.length?'<h3>Trucos</h3>'+ep.trucos.map(t=>contentCard(t,{type:'Truco',collapsible:false,classes:'epiphany-effect'})).join(''):'',ep.misticas?.length?'<h3>Místicas</h3>'+ep.misticas.map(m=>contentCard(m,{type:'Mística',collapsible:false,classes:'epiphany-effect'})).join(''):''].join('');
 return contentCard(ep,{type:'Epifanía',open,classes:'list-item epiphany-detail',attributes:{'data-epiphany':ep.id},status:owned?'Aprendida':initial?'Inicial':'',body:'<div class="epiphany-rules">'+body+'</div>'});
}

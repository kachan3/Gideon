export function shadowSheet(p){
 const s=p.oscuridad;if(!s)return '';
 if(s.sin_inicializar)return '<section class="panel" data-shadow><h2>Oscuridad</h2><p>Registrá tu Olvido inicial: 20 + 2d10. Se conserva una única tirada.</p><button data-shadow-init>Determinar Olvido inicial</button></section>';
 return `<section class="panel" data-shadow><h2>Oscuridad</h2><p><strong>Olvido ${s.olvido}</strong> · Nivel ${s.nivel} · ${s.xp_dotes} XP en Dotes Sombra</p><p>Inicial: 20 + ${s.dados.join(' + ')} = ${s.olvido_inicial}. Progresión: +${3*s.xp_dotes}.</p><p><strong>Poder Tétrico: ${s.poder_tetrico??'Por registrar'} / ${s.capacidad}</strong> · Turno ${s.turno}</p>
 <form data-shadow-register class="row-form"><label>Poder Tétrico actual<input name="cantidad" type="number" min="0" max="${s.capacidad}" value="${s.poder_tetrico??0}" required></label><button>Registrar reserva</button></form>
 <form data-shadow-turn class="row-form"><label>Condición al inicio de este turno<select name="sombra"><option value="Sin sombra">Sin sombra</option><option value="Ligera">Sombra ligera</option><option value="Total">Oscuridad pesada o total</option></select></label><label><input type="checkbox" name="oculto"> No soy detectado</label><button ${s.poder_tetrico===null?'disabled':''}>Comenzar turno y recuperar</button></form>
 <p>Recuperación: 0 sin condiciones, 1 en sombra ligera o 2 en oscuridad pesada/total, más 1 si no sos detectado. Se comprueba al inicio de tu turno.</p>
 <form data-shadow-spend class="row-form"><label>Poder Tétrico a gastar<input name="cantidad" type="number" min="1" max="${s.poder_tetrico??0}" value="1" required></label><button ${(s.poder_tetrico??0)<1?'disabled':''}>Gastar Poder Tétrico</button></form><p>Blade in the Dark añade +1 de Oscuridad por cada punto invertido. Clavar una aguja de Acupuntura cuesta 1 punto. Aplicá los efectos de la técnica en la mesa.</p></section>`;
}
export function bindShadow(root,mutate,error){
 const act=fn=>async e=>{e.preventDefault();const buttons=[...root.querySelectorAll('[data-shadow] button')];buttons.forEach(b=>b.disabled=true);try{await fn(e);}catch(err){error(err);buttons.forEach(b=>b.disabled=false);}};
 root.querySelector('[data-shadow-init]')?.addEventListener('click',act(()=>mutate('oscuridad','POST',{accion:'Inicializar'})));
 for(const [selector,accion] of [['register','Registrar'],['spend','Gastar'],['turn','Inicio de turno']])root.querySelector('[data-shadow-'+selector+']')?.addEventListener('submit',act(e=>{
  const f=new FormData(e.target);return mutate('oscuridad','POST',accion==='Inicio de turno'?{accion,sombra:f.get('sombra'),oculto:f.has('oculto')}:{accion,cantidad:Number(f.get('cantidad'))});
 }));
}

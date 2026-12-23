const groups=[
 ['Capacidades','star',['Dote','Rasgo','Acción','Reacción','Estado']],
 ['Ficha','heart',['Atributo','Habilidad','Recurso','Defensa','Experiencia','Etiqueta','Tirada']],
 ['Magia','Rayo',['Epifanía','Efecto mágico','Truco','Mística','Hechizo','Componente mágico','Rito']],
 ['Equipo','sword',['Objeto común','Objeto mágico','Arma','Armadura','Escudo','Consumible','Artefacto']],
 ['Devoción','hand',['Dogma','Plegaria','Intervención','Milagro']],
 ['Personaje','shield',['Linaje','Senda','Profesión','Trasfondo','Orden','Juramento','Compañero','Montura','Monstruo']]
];

export async function loadSamples(){
 const response=await fetch('./samples.json',{cache:'no-store'});
 if(!response.ok)throw Error('No se pudieron consultar las muestras de Gideon.');
 const records=await response.json();
 return groups.flatMap(([category,symbol,types])=>types.flatMap(tipo=>{
  const matches=records.filter(row=>row.tipo===tipo);
  const kind=tipo==='Epifanía'?'epiphany':tipo==='Experiencia'?'metric':
   ['Atributo','Habilidad'].includes(tipo)?'skill':'card';
  // El valor de demostración del Atributo solo se aplica en la galería.
  return matches.map(r=>{
   const base=tipo.toLowerCase().replaceAll(' ','-');
   const id=matches.length>1?base+'-'+r.id:base;
   return {...r,id,recordId:r.id,kind,category,symbol,valor:tipo==='Atributo'?63:r.valor,
    datos:r.datos.map(d=>d.nombre+': '+d.valor).join('\n'),
    tags:r.etiquetas.join(', '),req:r.requisitos.join('\n')};
  });
 }));
}

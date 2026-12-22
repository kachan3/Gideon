# Modelo de Rasgos y orígenes

Migraciones 013, 014, 015, 016 y 017. Revisión 2026-11-05.

## Decisión de estructura

Se amplía la tabla `rasgos` existente, conservando ids y claves externas. Tiene **id, nombre, descripción, tipo, código opcional y regla_texto**. El tipo distingue `Etiqueta` y `Capacidad`: las antiguas etiquetas no se convierten accidentalmente en poderes.

No se ejecuta pseudocódigo libre ni se añade una columna por cada habilidad o protección. Una capacidad contiene varias filas tipadas en `rasgos_modificadores` y sus acciones en `rasgos_acciones`. `regla_texto` permite escribir una explicación o pseudocódigo como documentación; nunca se evalúa como JavaScript, SQL ni fórmulas arbitrarias.

| Tipo de modificador | Operación y objetivo |
|---|---|
| BonoSkill | Suma al `skill_id`, que puede ser habilidad o atributo de `all_skills`. El atributo propaga el cambio a sus hijas una sola vez. |
| MinimoSkill | Garantiza un mínimo en `skill_id`; no suma ese número al valor existente. |
| Mitigacion | Suma una reducción plana al tipo de daño indicado. |
| Resistencia / Debilidad | Registra multiplicador ×½ / ×2 para el tipo de daño; se muestra separado de las mitigaciones. La resolución con multiplicadores sigue el flujo manual existente, sin inventar su orden. |
| TiradaNE / Salvataje | Modifica el resultado de tiradas de la skill indicada, sin aumentar el valor de esa habilidad. |
| Movimiento | Define una velocidad del tipo indicado. |
| XPInicial | Concesión de creación, no premio recurrente al consultar la ficha. |
| Regla | Parámetro identificado para una regla particular ya implementada o de resolución manual. No es un intérprete universal. |

Cada fila indica **valor, unidad, fase (`Creacion` / `Siempre`), condición y descripción**. Las condiciones son identificadores cerrados, no expresiones ejecutables. `Siempre` y `Consciente` pueden comprobarse directamente; condiciones de entorno sin controlador de encuentros requieren la resolución de la mesa. Las reglas complejas conservan su descripción hasta tener una implementación específica.

Los bonos de fase Creacion se materializan en las skills iniciales y su desglose; no se suman otra vez al abrir la ficha. Los bonos persistentes de fase Siempre se calculan sobre la base e historial sin reescribirlos y no se acumulan por leer repetidamente. Se conserva el límite general de 99 para skills de ficha y el de 80 en el cálculo de creación.

## Fuentes y reutilización

`dotes_rasgos`, `dedicaciones_rasgos`, `nacimientos_rasgos`, `linajes_rasgos` y `personajes_rasgos` permiten conceder una definición. `clases_rasgos.rasgo_id` conecta las capacidades de Senda, manteniendo sus desbloqueos existentes. Los oficios tienen su `rasgo_id` propio.

El personaje resuelve una sola copia de cada Rasgo y conserva sus fuentes. Que el mismo Rasgo esté vinculado a un dote y a otra fuente no duplica sus modificadores ni acciones. Dos Rasgos diferentes sí conservan sus modificadores independientes.

**Rasgos de origen.** Los beneficios de Linaje, Dedicación, Nacimiento y oficio se conceden directamente desde sus relaciones con `rasgos`. La migración 015 conecta las capacidades iniciales de linaje a `linajes_rasgos` y elimina su concesión como dotes en fichas nuevas. Las adquisiciones anteriores no se borran ni reescriben; `dotes.rasgo_origen_id` identifica su correspondencia heredada. Los efectos activos se deduplican por id de Rasgo.

Los bonos fijos de linaje son modificadores `BonoSkill / Creacion`. Los mínimos de formación y oficio son `MinimoSkill / Creacion`. `linajes_skills.rasgo_id` y `dedicaciones_skills.rasgo_id` conservan la correspondencia de las tablas anteriores: el catálogo reconstruye sus valores desde el Rasgo y el cálculo no suma ambos caminos. Se conserva Destacado para los mínimos garantizados de Dedicación. El +5 elegible de Tierra permanece validado en `linajes_elecciones`, vinculado a su Rasgo de adaptación mediante `rasgo_id`; sólo se aplica la opción elegida. El equipo cultural sigue en inventario.

Los `dotes_efectos` anteriores se conservan por compatibilidad, pero sus efectos migrados se leen mediante `rasgos_modificadores`. Los dotes adquiribles pueden conceder Rasgos mediante `dotes_rasgos`. Las capacidades de Senda se registran mediante `clases_rasgos`. Nacimiento y formación tienen Rasgos descriptivos cuando no hay otro efecto definido; no se inventan bonos.

## Autoría orgánica mediante JSON validado

### Rasgos de Senda y XP dedicada

Los Rasgos iniciales y de progresión usan la misma definición `rasgos`. El vínculo `clases_rasgos` guarda **`clase_id`, `rasgo_id`, `xp_clase_requerida`** y la marca inicial `es_insignia`. El umbral pertenece a la relación con la Senda, no a la definición reutilizable del Rasgo. `v_rasgos_senda_catalogo` expone el nombre y descripción canónicos y el alias **`xp_requerida`** del mismo campo; no guarda una segunda copia del umbral.

- Inicial: `es_insignia=1`, umbral 0; se concede automáticamente por pertenecer a esa Senda.
- Progresión: `es_insignia=0`, umbral explícito; requiere pertenencia y XP dedicada suficiente. Se obtiene automáticamente al alcanzar el umbral, sin una nueva compra de XP ni elección.
- `v_xp_senda` es la fuente de inversión registrada: adquisiciones e inversiones de dotes, epifanías y objetos asociados a la Senda del personaje. La XP disponible, la total del personaje y la de otras Sendas no sustituyen ese requisito. Se conserva el cómputo histórico existente: retirar un elemento no devuelve ni resta la XP ya dedicada.
- `v_rasgos_senda_estado` calcula requisitos, obtención y actividad. Los modificadores y acciones usan esa misma selección de Rasgos activos; no existe una segunda vía que habilite acciones bloqueadas.
- `personajes_clases_rasgos` conserva las selecciones del modelo anterior como historial. Desde la migración 017, esa tabla no condiciona la obtención: `v_rasgos_senda_estado` concede automáticamente todos los Rasgos cuyo umbral se cumple. No se añade una compra al historial `progresion` ni se descuenta XP por recibir el Rasgo.

`POST /api/catalogo/rasgos-senda` vincula una definición existente: `{ "clase_id": 1, "rasgo_id": 123, "xp_requerida": 10 }` es sólo un ejemplo técnico, no un umbral canonizado. `inicial` es opcional y por defecto corresponde a umbral 0. El servidor exige indicar el umbral: omitirlo no crea un beneficio gratuito. Se retira el antiguo endpoint de obtención manual: la respuesta del personaje ya incluye el Rasgo al alcanzar la XP requerida. Referencias, umbrales negativos/fraccionarios, duplicados y una insignia con requisito distinto de 0 se rechazan.

Los Rasgos obtenidos después de la creación usan modificadores de fase `Siempre`; la fase `Creacion` se materializa únicamente al crear la ficha. No se inventan umbrales avanzados ni se convierten niveles antiguos en XP. Las elecciones internas de una capacidad, si las tiene, se resuelven con la mesa; no se exige elegir recibir el Rasgo.

La ficha muestra **Rasgos de Senda** con XP requerida, XP dedicada y estado Inicial, Bloqueado u Obtenido automáticamente. No hay botón de obtención. La migración 017 guarda `.before-automatic-path-traits.bak` y conserva las selecciones anteriores sin exigirlas. La migración 016 conserva `.before-path-traits.bak`, los ids, elecciones anteriores y el historial; las acciones de relaciones antiguas se vinculan al Rasgo canónico.

`GET /api/catalogo` incluye definiciones, modificadores y relaciones. `POST /api/catalogo/rasgos` crea un Rasgo en una transacción y devuelve su definición. Ejemplo ilustrativo, no contenido nuevo canonizado:

```json
{
  "nombre": "Protección de ejemplo",
  "tipo": "Capacidad",
  "descripcion": "Mitigación plana de fuego para una prueba.",
  "regla_texto": "mitigar(Fuego, 3)",
  "modificadores": [
    {"tipo": "Mitigacion", "objetivo": "Fuego", "valor": 3, "fase": "Siempre", "condicion": "Siempre"}
  ],
  "acciones": []
}
```

Para modificar una habilidad se usa su `skill_id` real; el mismo campo admite atributos. Las acciones se vinculan por ids de `acciones`. El servidor y SQLite rechazan tipos, referencias y valores inválidos, además de impedir efectos en etiquetas. La vista **`v_rasgos_definicion.definicion_json`** reconstruye el JSON desde las relaciones: no mantiene una segunda copia divergente en un campo de texto.

## Ocho Dedicaciones, ocho Nacimientos y oficios

`dedicaciones.disponible_demo` y `nacimientos.disponible_demo` limitan la selección sin borrar fuentes de personajes anteriores. Las opciones confirmadas están en `content/Origenes/catalogo_demo.json`.

`profesiones` enlaza una habilidad real con un Rasgo de mínimo inicial **50**. `dedicaciones_profesiones` define opciones y `personajes_profesiones` guarda el oficio elegido. Artesano elige entre Herrería, Carpintería, Joyería, Cerrajería y Albañilería; Granjero entre Agricultura y Ganadería. Las demás ocupaciones no marciales tienen un oficio único; Soldado conserva Melee 35. Las opciones múltiples requieren una elección validada, no se conceden todas.

El oficio usa el roller y la progresión de skills existentes. `requisitos_dotes.skill_id/valor_minimo` ya permite que un dote general requiera, por ejemplo, Herrería 60. No se crean dotes avanzados ficticios ni se fija un coste de aprendizaje que el Core no haya definido.

Preguntas de Nacimiento y respuestas se guardan en `nacimientos_preguntas` / `personajes_origen_respuestas`, separadas de Dedicación. Los rangos d100 heredados se conservan como datos históricos y se marcan **no vigentes para la demo**; falta una nueva distribución si se incorpora selección aleatoria de ocho entradas.

## Compatibilidad

Las migraciones conservan respaldos `.before-traits.bak`, `.before-origins.bak` y `.before-origin-traits.bak`. No recalculan habilidades, notas, respuestas, XP ni profesiones de fichas anteriores. Elegir un nuevo oficio inicial sólo se exige al crear una ficha nueva. Los mínimos revisados y el catálogo de ocho opciones se aplican a esas nuevas fichas. La ficha y el creador presentan un sector **Rasgos de origen**, separado de los dotes y del resto de Rasgos activos.

No se implementan recetas, fabricación automática de objetos, economía de materiales, costes nuevos de progreso ni un simulador de entorno. Esos desarrollos pueden usar los mismos oficios, Rasgos, acciones y requisitos.

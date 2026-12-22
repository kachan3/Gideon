# Gideon Companion local

Requiere Node.js 24 o posterior. No necesita instalar paquetes para funcionar.

El creador incluye una vista **Clase y elecciones**, antes de asignar atributos: muestra las seis Sendas con sus ilustraciones de `src`, premisas de juego, rasgos iniciales y opciones. Arcanista elige herramienta, Epifanía y artefacto; Hierofante elige Dogma; Oscuridad elige Hechicería, Arma imbuida o Acupuntura; las dos últimas conceden Conocimiento Técnico y permiten repartir sus 100 puntos. Valor elige su Dote Marcial en esta vista, con requisitos que se validan tras repartir habilidades. Honor elige Orden y Combo inicial y conserva un paso posterior para revisar su Orden y preparar el Juramento.

La Epifanía inicial recomienda el atributo Arcana y destaca su flujo en las habilidades de combate. La ficha del Arcanista permite consultar el repertorio de cada Epifanía y el dominio de los seis flujos.

Ejecutar `start.cmd` o, desde esta carpeta:

```powershell
node sql/server.mjs
```

Abrir http://localhost:8000. El servidor escucha solamente en el equipo local.
Solo hace falta ejecutar `start.cmd` una vez. Si lo abrís de nuevo y Gideon ya está activo, muestra su dirección y termina sin crear otra instancia. Si el puerto está ocupado y no puede identificar el servicio, muestra una explicación sin stacktrace. Para reiniciar Gideon después de cambiar el código, cerrá su consola anterior con Ctrl+C y ejecutá `start.cmd` nuevamente.
La versión anterior, basada en XML y almacenamiento del navegador, se conserva en `index-xml.html`.

<<<<<<< HEAD
### Orden y Juramento en creación

- Usá el [catálogo de Órdenes de Caballería](../20_Contenido/Ordenes_de_Caballeria.md). Mostrá el paso de Orden y Juramento solo para la Senda del Honor. Mantené la elección de Orden separada del atributo Honor y de la descripción de la Senda. Incluí la alternativa sin afiliación.
- Ofrecé selectores de Orden, Combo inicial cuando corresponda y componentes del Juramento. Mostrá el efecto de cada opción y conservá las elecciones al avanzar, retroceder, guardar, recargar o exportar.
- Permití preparar frases en la creación. Activá su capacidad solo al alcanzar el umbral correspondiente de XP invertida en Dotes de Honor.
- Al migrar fichas existentes, conservá la afiliación y el valor de Honor. Evitá asignaciones automáticas de Orden, nuevas tiradas de Honor y recompensas retroactivas.

=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
## Entrar con un personaje

Cada PJ tiene un token aleatorio generado por el servidor. Al terminar el creador se muestra para guardarlo; el botón **Copiar token del PJ** permite copiarlo en cualquier momento mientras está conectado. Para volver a entrar se pega ese token. No se eligen contraseñas ni se muestra una lista pública de personajes. El acceso sólo habilita la ficha correspondiente y sus operaciones.

La migración 018 conserva las fichas anteriores y deja sus tokens iniciales en el archivo local `sql/gideon_companion.db.initial-character-tokens.json`, excluido de Git y del sitio. SQLite guarda sólo la huella de cada token. La sesión de la pestaña conserva la clave para copiarla y recargar la ficha; Salir limpia la sesión. Recuperación y detalles en [`sql/ACCESO.md`](sql/ACCESO.md).

<<<<<<< HEAD
## Galería de componentes

Abrí **Assets** desde la navegación o entrá en [Companion/Assets](http://localhost:8000/Companion/Assets/). Editar cambia la muestra local de ese navegador y origen. Para volver a la versión inicial, elegí **Restaurar original** y **Guardar muestra**.

La galería consulta `Companion/Assets/samples.json`. El servidor genera esa respuesta desde SQLite con `sql/asset-samples.mjs` y Pages la guarda al compilar. La selección prioriza campos visibles y relaciones, y desempata por extensión del texto. La galería usa 63 % como ejemplo de Atributo y el mínimo de Dedicación para la Habilidad. La ficha usa los valores del personaje. Las muestras marcadas como reglas proceden del reglamento público. Las ediciones locales se guardan por tipo y registro. Para modificar la apariencia compartida, editá `js/content.js` y `css/content.css` (tarjetas), `js/epiphany-card.js` (Epifanías) o `js/sheet-assets.js` y `css/companion.css` (indicadores y habilidades). La galería reúne los ejemplos con `js/assets.js` y reserva `css/assets.css` para su página. Los objetos se muestran como tarjetas de contenido. El inventario conserva sus propios controles.

=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
## SQLite y migración

### Componente de diseño: Contenido

**Contenido** es la presentación común de Rasgos, habilidades, Dotes, acciones, efectos mágicos, Trucos, Místicas, Milagros, Plegarias e Intervenciones; se extiende a Epifanías, componentes mágicos y capacidades del Juramento.

`sql/contents.mjs` proyecta los registros y relaciones de SQLite al campo `contenido` de cada elemento de la API. Incluye identidad, nombre, tipo, etiquetas, costes, requisitos, activación, alcance, duración, efecto y escalado cuando existen. Los textos y requisitos se leen de SQL en cada consulta; no se consultan archivos del Core ni se mantienen descripciones de capacidades en el front end.

`js/content.js` y `css/content.css` representan ese contrato con una cabecera común, etiquetas, datos, requisitos, texto de efecto y secciones adicionales. Las tarjetas pueden estar abiertas o plegadas; los controles de tirar, adquirir, invertir o usar conservan sus operaciones. No se inventan valores para campos ausentes. El modelo es de lectura y no cambia fichas, concesiones, XP ni inventarios.

<<<<<<< HEAD
La franja de tags muestra únicamente los vínculos explícitos a registros de tipo `Etiqueta` en SQL (`rasgos_tags`, `dotes_tags` o `rasgo_id`). El valor interno `Capacidad` clasifica un registro y no es un tag del Contenido. Flujo y Acceso se presentan como distintivos en la cabecera y conservan sus campos propios. Plegaria, Intervención y Milagro conservan su tipo. La Senda se muestra como dato separado. Si no hay etiquetas vinculadas, se omite la franja.

La sincronización de Combos obtiene las Etiquetas comunes de `10_Reglas/Combos.md`, registra el tipo Combo en la Dote y su acción y enlaza ambas mediante `dotes_tags`. Las declaraciones de Etiqueta al inicio de una ficha de Dote se separan del efecto cuando existe el registro correspondiente. La acción homónima vinculada por `dotes_acciones` comparte las Etiquetas de la Dote.
=======
La franja de tags muestra únicamente los vínculos explícitos a registros de tipo `Etiqueta` en SQL (`rasgos_tags`, `dotes_tags` o `rasgo_id`). El valor interno `Capacidad` clasifica un registro y no es un tag del Contenido. Flujo y Senda se muestran como datos separados. Si no hay etiquetas vinculadas, se omite la franja.
>>>>>>> db6edc9596054db82638d858741f56996623ff74

La jerarquía visual toma como referencia las entradas de Archives of Nethys PF2; el contenido y las reglas son los de Gideon. El mismo componente se usa en creación, ficha, Spellcasting y referencias emergentes. Las Epifanías contienen tarjetas de sus efectos, Trucos y Místicas, y conservan su texto completo en un desplegable.

### Repertorio del Hierofante

El selector de Dogma y la sección **Devoción** de la ficha muestran Plegarias, Intervenciones y Milagros en tarjetas desplegables, con sus costes visibles. Las Plegarias incluyen activación, tirada y duración. El Dogma se muestra una sola vez en la ficha.

La migración 044 incorpora `capacidades_devocionales`: enlaza cada capacidad con su Dogma, su acción o plegaria y el archivo fuente. Registra las 12 capacidades iniciales, Mano del Juez y las cuatro opciones de grados superiores de Libertad. Las opciones avanzadas se pueden consultar durante la elección; registrarlas no las concede. Las concesiones siguen usando los vínculos de Rasgos y Dotes existentes.

La copia de lectura está en `content/Sendas/hierofante.json`, derivada de `20_Contenido/Senda_Hierofante/Hierofante_02_Dogmas_del_Bien_Mayor.md` y `20_Contenido/Dotes/Mano_del_Juez.md`. Al modificar esas reglas, actualizar también esta copia. El inicio local y la actualización de colecciones de Pages sincronizan textos y costes conservando elecciones, XP e inventarios. La base local guarda un respaldo `.before-devotional-catalogue.bak` antes de esta migración.

### Textos del Core y referencias

<<<<<<< HEAD
Aplicá la [guía de sincronización y referencias](../AGENTS.md#7-sincronización-y-comprobaciones). Cuando cambien las Sendas, actualizá también la copia de lectura [sendas.json](content/Sendas/sendas.json) desde sus módulos de origen. Verificá los Rasgos y las Dotes iniciales de todas las Sendas disponibles.

=======
>>>>>>> db6edc9596054db82638d858741f56996623ff74
Al iniciar el Companion, SQLite compara los textos del catálogo con los archivos ordenados de `10_Reglas` y `20_Contenido`. Los cambios en esos archivos se incorporan en el siguiente arranque. También se puede ejecutar `node sql/server.mjs --init-only` para sincronizar la base sin iniciar el servidor.

`reglas_atomicas` guarda el ID estable, el nombre y el texto de cada definición. Una mención se guarda, por ejemplo, como `⟦estado-aturdimiento¦aturdida⟧`. El lector muestra «aturdida» y consulta la definición de **Aturdimiento**. El recuadro admite puntero, foco de teclado y toque. Escape lo cierra.

`textos_catalogo` identifica la tabla, la fila y el campo originales y guarda el texto con sus referencias. La columna `fuente` permite rastrear la definición hasta su archivo. Una fuente vacía identifica texto conservado del catálogo. La primera sincronización crea una copia de la base con el sufijo `.before-core-references.bak`.

- Base: `sql/gideon_companion.db`.
- Estructura original: `sql/schema.sql`; ampliaciones versionadas en `sql/migrations/`.
- El servidor aplica la migración una vez y registra la versión en `schema_migrations`.
- Antes de migrar la base existente se conserva `gideon_companion.db.before-progression.bak`.
- La migración 004 incorpora objetos mundanos y cantidades al inventario, conservando los identificadores e inversiones existentes. Antes se guarda `gideon_companion.db.before-inventory.bak`; al terminar se verifican las claves externas.
- Las tablas antiguas se conservan por compatibilidad; la nueva ficha lee `personajes_skills` y `progresion`. No escribir progresión nueva en las tablas antiguas.
- Por precaución, una base anterior con personajes requiere una migración específica de esas fichas. La base encontrada en este trabajo no tenía personajes ni inversiones.

## Contenido de prueba

La primera migración importa linajes, sendas, dedicaciones, nacimientos, regalos, perjuicios y dotes desde los XML locales. `contenido_fuentes` identifica su procedencia. Estos archivos contienen placeholders y no representan una revisión del canon.

Se añade Nerea para explorar la ficha, Vigoris Mortis con inversión adicional, una epifanía de demostración, un ítem mágico y un dote narrativo oculto. El coste y descripción de Vigoris Mortis se toman del documento de Arcanista; sus efectos se muestran en texto. El dato de ejemplo tiene 20 XP para probar adquisiciones.

La migración 004 equipa al primer personaje existente con una espada militar nivel 4 (Guardia y Multiuso, balance 0), una cota mediana nivel 3, cinco raciones, una cantimplora con un litro de agua y tres antorchas. La migración 006 recalcula la cota al perfil vigente: C/P/B **2/3/3**. No concede equipo automáticamente a los personajes nuevos.

El catálogo suma diez objetos mundanos: mochila, cuerda de 10 m, yesquero, manta, saco de dormir, vendas, martillo, estaca, olla y jabón. Los pesos son estimaciones para el prototipo y no establecen precios ni reglas de carga canónicas.

## Alcance

- Migraciones 013/014: `rasgos` mantiene id/nombre/descripción y distingue Etiqueta de Capacidad. Las capacidades contienen filas validadas de modificadores y acciones, con vínculos a dotes, Sendas, linajes, Dedicaciones, Nacimientos y personajes. `regla_texto` admite documentación, no código ejecutable; `v_rasgos_definicion` reconstruye un JSON legible sin duplicar la definición. API de autoría: `POST /api/catalogo/rasgos`. Detalle en `sql/RASGOS.md`.
- Ocho Dedicaciones y ocho Nacimientos seleccionables, sin borrar las opciones de fichas previas. Los oficios no marciales conceden mínimo 50; Artesano elige Herrería, Carpintería, Joyería, Cerrajería o Albañilería y Granjero elige Agricultura o Ganadería. La ficha muestra los oficios, permite tirarlos y usa la progresión y los requisitos de dotes existentes. Soldado conserva Melee 35. Las preguntas de Nacimiento se guardan separadas. Los rangos d100 antiguos quedan no vigentes para las ocho entradas; no se inventa una nueva distribución.
- Preguntas de trasfondo en «Linaje y origen»: carga las cuatro preguntas de las nueve Dedicaciones del Core y conserva las preguntas existentes de oficios adicionales como Cazador. Las respuestas son opcionales y narrativas; sobreviven al cambiar de oficio o navegar entre pasos, se muestran en la confirmación y se guardan en `personajes_trasfondo`, separadas de las notas. La migración 012 conserva `.before-background.bak`; `dedicaciones_preguntas` identifica el oficio y la pregunta original queda junto a cada respuesta. Servidor y SQLite impiden vincular respuestas a preguntas de otra Dedicación. No se alteran habilidades, XP ni respuestas de personajes previos.
- Sendas de la demo: Honor, Valor, Berserker, Sombra, Arcanista y Hierofante; las demás clases quedan fuera de la selección. El creador señala las elecciones internas que debe resolver el jugador con el narrador.
- Las capacidades de origen se cargan en `clases_rasgos` (insignias) y `clases_dotes` (concesión gratuita). La ficha reconoce los rasgos y conserva en el historial los dotes concedidos. Eficiencia del Arcanista pasa a estar presente como rasgo real y el motor modular existente aplica su reducción de maná. Se guarda respaldo `.before-paths.bak`. Las reglas de Ira, Honor, Presteza y otras capacidades se describen, sin incorporar un simulador nuevo de esas mecánicas.
- Linajes ratificados 2026-11-05: la migración 010 carga los ocho paquetes y concede sus capacidades iniciales gratis. El creador muestra y aplica los bonos +10/+10/+5; Tierra exige elegir su skill de combate +5. Luna puede aceptar o rechazar el medallón de Moonstone. Las capacidades aparecen en su propio apartado de ficha; las mitigaciones se suman a las defensas y Hielo aplica automáticamente +1 NE/Salvataje 1 a Templanza, Enfoque y Coraje. Sol puede usar Brillo Solar con gasto validado de 1 maná. Detalle del modelo y límites: `sql/LINAJES.md`.
- Rasgos y dotes no son equivalentes en SQLite. La migración 015 cataloga los beneficios de Linaje, Dedicación, Nacimiento y oficio como **Rasgos de origen** automáticos, mostrados en el creador y en la ficha. Los bonos y mínimos de creación se leen de `rasgos_modificadores`. Las capacidades iniciales de linaje ya no generan adquisiciones de dotes en fichas nuevas; las adquisiciones anteriores conservan su historial y se deduplican por id de Rasgo. Los dotes adquiribles y las insignias de Senda mantienen sus reglas. Se conserva respaldo `.before-origin-traits.bak`, sin recalcular skills, XP ni inventario anterior. Detalle en `sql/RASGOS.md`.
- La migración 016 unifica los Rasgos iniciales y de progresión de Senda con su definición en `rasgos` y requisito de XP en `clases_rasgos`. Los iniciales requieren 0; los posteriores verifican la inversión dedicada a esa Senda mediante `v_xp_senda`. La migración 017 otorga el Rasgo automáticamente al alcanzar su umbral, sin volver a descontar XP. La ficha muestra el resultado sin botón de obtención; acciones y modificadores se conceden una sola vez. Se conserva `.before-automatic-path-traits.bak`. Los umbrales avanzados pendientes no se inventan. Copia `.before-path-traits.bak`, sin reescribir el historial. API y modelo en `sql/RASGOS.md`.
- Movimiento, iniciativa, visión, veneno, caídas, respiración/Sofocado y duración/carga de luces tienen datos y descripción, pero no un simulador de encuentros. Se llevan con la mesa; no se aplican como modificadores globales fuera de sus condiciones. El catálogo ya no ofrece Veneno como tipo de daño.
- Creación en orden de linaje, atributos, trasfondo, Senda y confirmación. El arreglo fijo y las tiradas libres dan 1 XP. Respetar el orden estricto da 2 XP y el Mulligan devuelve el total inicial a 1 XP.
- Se reparten +20/+15/+10/+5 de combate y 50 puntos normales antes de comparar con el mínimo de oficio. Médico con Medicina 40 termina en 50, 50 o 60 al repartir 0, 10 o 15 puntos respectivamente.

- Catálogo `all_skills`, incluyendo habilidades libres y especiales; los requisitos apuntan a registros existentes. Máximo diez requisitos de skills por dote.
- Concesiones iniciales, acciones genéricas y acciones otorgadas, componentes de epifanías, inventario por ejemplar y recursos derivados.
- Inventario en una solapa propia: añadir objetos del catálogo, equipar/desequipar, cambiar cantidades, consumir unidades, guardar fuera de la carga y retirar objetos sin borrar el historial. Una armadura corporal a la vez y hasta dos manos de armas equipadas.
- La ficha principal muestra ataques de las armas poseídas (con indicación de si están equipadas) y solo las protecciones/vulnerabilidades adicionales existentes. La Dureza sigue en su único indicador. No se aplica daño automáticamente ni se inventan modificadores para objetos mundanos.
- Defensas, Inventario y Ataques son sectores separados. Defensas muestra Toughness y, por cada tipo con modificadores, la suma ya aplicada de base + protección − fragilidad; no es necesario volver a sumar la armadura. Los multiplicadores especiales siguen visibles aparte. Desarmado usa NE + Nivel de Fuerza, sin aporte de arma (aclaración de Hassan, 2026-11-04).
- Recibir daño aplica la matriz del tipo correspondiente. Toxinas se resuelve según la amenaza. Las heridas mortales cuentan también como graves. Para impactos graves se registra una zona declarada o se tira 1d6. La ficha muestra el margen MH menos heridas acumuladas.
- Recursos: la barra de maná muestra disponible / máximo actual, ya reducido por daño crónico; consumo y límite seguro quedan debajo. Stamina tiene su barra y Omen usa dos estrellas que funcionan como casillas, sin una casilla visual adicional. El daño crónico aumenta automáticamente solo por el nuevo exceso de maná sobre el límite, según aclaración de Hassan del 2026-11-04; guardar sin cambios no lo duplica y reducir consumo no lo sana. Los ajustes manuales quedan en un apartado del narrador.
- Armaduras con perfiles finales ratificados por Hassan el 2026-11-04: Ligera 0,5/0,5/1; Mediana 0,5/1/1; Pesada 1/1/1,5. Reducciones = coeficiente × nivel, redondeadas hacia arriba, sin sumar base ni repartir puntos. Los perfiles están en `perfiles_armadura` y las columnas calculadas de SQLite actualizan las reducciones. La migración 006 conserva los identificadores y vínculos existentes y guarda una copia previa en `.before-armor-profiles.bak`.
- Objetos personalizados: mundanos, armas, armaduras e ítems mágicos, peso en kg y efectos especiales opcionales. El balance de armas no puede ser negativo; para armaduras se eligen categoría y nivel. Los efectos mágicos requieren equipo e inversión activa. La pesada conserva protección aunque no cumpla requisitos; sus penalizaciones aparecen como avisos para aplicarlas durante el juego.
- Inventario calcula peso corporal, peso transportado y los límites de Carga. Registra mano principal o secundaria y la de soporte para armas a dos manos. Las fichas anteriores reciben manos por orden de inventario y pueden cambiarlas.
- Historial inmutable: adquisiciones, inversiones adicionales, cambios de skills y retiros. Cada movimiento afecta un solo objetivo.
- Retirar no devuelve XP ni borra el gasto. Las concesiones del narrador se registran aparte en `xp_concesiones`.
- La pool de senda muestra la XP histórica atribuida a la senda al invertir. La pérdida no la reduce y una nueva senda no reasigna inversiones anteriores. Es una convención del prototipo, pendiente de una definición de juego si se desea otro comportamiento.
- Los requisitos y el saldo se validan en el servidor. Las inversiones adicionales admitidas se registran; los límites particulares de cada elemento se consultan y aplican manualmente. No hay motor universal de efectos.
- Regalos y Perjuicios quedan en cuarentena para la creación. Las fichas antiguas conservan lo que ya tenían.
- El roller admite decenas extra, Ventaja, Desventaja, Salvataje y Exigencia, en ese orden después de determinar el resultado y la capicúa. Los dados adicionales se eligen antes de leer el resultado. Éxito Asegurado y Suerte de Héroe consumen un Omen al confirmar su uso. Un ataque apuntado comprueba sus d6 contra la zona elegida.
- Spellcasting en una solapa propia: solo componentes conocidos por las epifanías, más Self/Touch universales para lanzadores. Efecto y duración admiten PL hasta Nivel de Inteligencia; los costes fijos de Medium, Shape y Mods salen del catálogo. El flujo más bajo determina el chequeo multi-flujo. El avance se conserva en `canalizaciones`, incluso al recargar, con una sola canalización activa por personaje. Cada Spellweave indica 2 PA; conserva NE si NF ≤ Nivel de Inteligencia y pierde la diferencia si lo supera. Paga el coste una única vez al completar; cancelar no gasta. Sin herramienta aplica −3 NE/+5 NF. Eficiencia se reconoce cuando el rasgo o dote está presente en la ficha; el catálogo de sendas todavía es parcial.
- Trucos conocidos y místicas pasivas en Spellcasting. Los trucos conservan su descripción prearmada: «Tirar» hace un chequeo y «Usar» paga el recurso indicado en los datos. No se interpretan automáticamente sus efectos narrativos ni sus límites particulares. Componentes físicos, compatibilidad de restricciones, herramienta disponible y objetivos se confirman con la mesa; no se lleva un contador de turnos ni de PA ni se implementan las técnicas particulares de cada herramienta.
- Maná y Stamina no admiten gastos por encima del disponible: botones y campos limitados, comprobación en servidor y gasto atómico por cantidad. Las correcciones del narrador también rechazan incrementos excesivos del consumo. Una ficha antigua sobregirada conserva su estado, pero no puede seguir gastando; no se cura ni se reinicia automáticamente.
- Migración 007: historial de tiradas, canalizaciones y metadatos de PL mínimo/mediums universales. Guarda `.before-spellcasting.bak` y no modifica heridas, consumo, inversiones ni inventario existentes.
- Take a Break recupera la Stamina gastada. El descanso corto admite Meditar (1 PM por hora completa). El largo se registra tras 8 horas de sueño y recupera 1 Cansancio con necesidades cubiertas. La curación natural es independiente y recupera hasta 1 herida leve por día de campaña.
- PL asignables por segmento: Efecto/daño, Medium, Shape, Duración y cada Modificador seleccionado, con barra y número sincronizados. El coste de catálogo marca el mínimo; `pl_escalable` distingue componentes fijos y escalables. El techo por aspecto sigue siendo Nivel de Inteligencia (Nerea: 4); los intervalos instantáneos e indeterminados conservan sus límites propios. El total y el coste suman las inversiones efectivas, validadas también en el servidor. Las configuraciones antiguas sin PL explícitos de Medium/Shape/Mods conservan su coste anterior.
- Migración 008: añade escalabilidad a Mediums/Shapes/Mods y registro de descansos; conserva fichas y canalizaciones y guarda `.before-scalable-pl.bak`. Encadenado admite inversión escalable según el Core; otros modificadores conservan por defecto coste fijo hasta que el catálogo indique lo contrario.
- Migración 009: los cuatro catálogos de componentes incluyen `efecto_base`, `aspecto_escalable`, `escalado_texto` y `escalado_pendiente`; Efectos también tiene `pl_escalable`. Duraciones pasa a un catálogo con los mismos textos y su inversión mínima. La vista muestra base y beneficio por PL extra, oculta la barra de los componentes fijos y señala las tasas pendientes. El servidor impide inversiones extra sin escalabilidad descrita. No se interpreta el texto para aplicar efectos de juego.
- Self, Touch y Proyectil son fijos. El Medium de punto visible escala su distancia (+5u por PL extra del Medium), conservando la selección de un punto. El repertorio de demostración incorpora el cono provisional indicado por Hassan: 5u base, +3u por PL extra, con mínimo de 1 PL conservado del primer cono de la matriz; la geometría definitiva sigue pendiente. Las tasas no documentadas se señalan para revisión. La copia revisada de la matriz está en `50_Herramientas/Matriz_Componentes_Spellcasting_revisada.xlsx`; conserva el original y sus tamaños de referencia.
- Herramienta local sin autenticación: las herramientas del narrador no son una barrera de permisos para un juego compartido.

## Reglas de mesa y Entrenamiento

Los cinco Combos se cargan desde `10_Reglas/Combos.md` y sus fichas en `20_Contenido/Dotes/`, tanto para Honor como para Entrenamiento Superior de Valor y el catálogo de adquisiciones. Golpe Insistente, Multi Ataque, Golpe Poderoso y Danza Dragón cuestan 2 XP; sus concesiones iniciales siguen siendo gratuitas. Cada Combo adquirido o concedido muestra su acción, con 1 Stamina y el coste de PA correspondiente (2–3 PA en Golpe Poderoso). La corrección 043 conserva IDs, personajes, elecciones, equipo e historial; las bases anteriores reciben una copia `.before-combos.bak` antes de aplicarla. Golpe Dual conserva sus requisitos de DWE y Dual Wielding 85%.

La solapa Reglas de mesa lee los módulos enlazados por `10_Reglas/Index.md` en el proyecto que contiene el Companion. Requiere conservar la estructura del repositorio al mover la aplicación. Los apartados de combate de la ficha abren el procedimiento escrito.

La migración 024 conserva el historial. Los fallos registran marcas únicas y las heridas graves marcan Vitalidad. Una sesión cuesta 1 XP, admite cinco habilidades y dos atributos, y permite asegurar una mejora fallida por 1 XP adicional. Los incrementos se reflejan en las habilidades, sus hijas y el peso personal. Los modificadores circunstanciales, la gestión de rondas, los tratamientos y las excepciones de la escena se resuelven con la mesa.

## Comprobaciones

### Epifanías iniciales (2026-11-23)

La migración 034 incorpora Telekinesis, Sintonía con la Llama, Emaptomancia, Virtud Anima, Memento Mori y Primera Paradoja: dos efectos, un truco y una mística por epifanía, con coste de aprendizaje de 3 XP. Las elecciones iniciales concedidas no descuentan XP; las elecciones antiguas por nombre reciben el repertorio sin duplicar adquisiciones. La migración conserva una copia consistente `.before-initial-epiphanies.bak` antes de escribir.

La migración 035 incorpora Eyes for the Ages / Ojos para las Eras al catálogo de aprendizaje por 3 XP: Predicción, Adivinación rápida, Conciencia atemporal y Reconstrucción. Incluye la regla de Predicción en las descripciones de ambos efectos y valida Self/Efecto Directo para Adivinación rápida, instantánea con concentración Exhaustiva. Reconstrucción consume 1 Maná y una acción. Las visiones, resultados anticipados y cambios de condiciones se resuelven en mesa. Conserva las seis opciones iniciales y respalda la base en `.before-eyes-for-the-ages.bak`.

La migración 036 incorpora los tres artefactos de la demo: Blunderblaze, Varita del Amanecer y Mastín de Huesos. Se eligen como objetos reales al crear un Arcanista, se conservan en el inventario y aparecen en Equipo y en la ficha. Las elecciones antiguas implementadas reciben su objeto sin duplicados. Los nuevos Arcanistas comienzan con 100 de oro; las demás Sendas conservan 200. No se modifica el oro de personajes existentes. Antes de migrar se guarda `.before-arcane-artifacts.bak`.

La migración 037 actualiza las herramientas a Libro de Conjuros, Bastón y Espada y convierte las distancias persistidas a unidades. La elección antigua Libro se conserva como Libro de Conjuros y Arma como Espada; Amuleto queda registrado como elección histórica y permite elegir una herramienta vigente. El Libro muestra en Spellcasting una repetición de la última tirada por 1 Stamina, una vez por turno; el jugador marca el siguiente turno en mesa. La repetición conserva los modificadores originales, reemplaza el avance y mantiene trazabilidad del dado anterior. Si la tirada había completado el conjuro, reajusta Maná y daño crónico; no duplica pagos ni marcas de entrenamiento. Las demás capacidades de Bastón y Espada se consultan en sus descripciones. Los Rasgos se muestran sin coste de adquisición; la XP dedicada de progresión es un umbral de desbloqueo.

Distancias: una unidad es un bloque o casilla; la escala métrica de reglas usa 1 unidad = 1,5 metros. La conversión cambia números, rangos, áreas y volúmenes; las medidas narrativas de estatura o geografía se conservan. La regla de caída conserva su daño con `1,5 × unidades caídas`, umbral de 2 unidades y máximo de 400 de daño. `50_Herramientas/normalizar_distancias.mjs` mantiene los textos y la Wiki se regenera desde sus fuentes. Antes de migrar se guarda `.before-caster-tools-units.bak`.

Validación 037: 47 pruebas de herramientas, magia, Rasgos, linajes, creación, artefactos y Epifanías; 8 pruebas de la Wiki. La comprobación en navegador confirma el cambio del avance de Spellweave de 3 a 4 al repetir (se reemplaza la tirada, no se suman ambas), gasto de 1 Stamina y bloqueo del botón hasta el próximo turno. Reiniciar una instancia de servidor anterior es necesario para cargar las nuevas operaciones.

Equipo incluye el catálogo de artefactos, sus descripciones, cargas por ejemplar, activaciones, recarga con Maná y confirmación de recarga natural según el día de la partida. Los artefactos se colocan en las manos o espacios de armas; Blunderblaze y el cráneo manifestado aparecen en Ataques con la fórmula `NE + Nivel de Voluntad + Nivel del Artefacto`. Cada disparo consume una carga aunque falle; elegir decenas no cobra cargas hasta resolver la tirada. Los minutos y horas de actividad, condiciones de fuego/luz solar/inactividad, distancia, defensa con Interceptar y efectos del destello se resuelven en mesa. El cráneo no requiere concentración. El catálogo usa nivel inicial 1; el peso todavía no está definido y se indica en la interfaz.

Validación 036: `node --test sql/artifacts.test.mjs sql/epiphanies.test.mjs sql/magic.test.mjs sql/trait-choices.test.mjs sql/creation.test.mjs` (28 pruebas). Verificación en navegador sobre SQLite en memoria: tres artefactos visibles en Equipo; encender consume una carga y Destello consume tres. `sql/equipment.test.mjs` conserva una expectativa anterior de 17,1 kg para la ficha de ejemplo, cuyo equipo actual pesa 11,1 kg; se reprodujo el mismo fallo sin ejecutar la migración 036.

Spellcasting valida las restricciones de Medium/Shape y las duraciones fijas. Los trucos muestran modalidades y cantidades de gasto; el servidor calcula el coste y rechaza cantidades inválidas o recursos insuficientes. Los parámetros pendientes se muestran en las descripciones. Daño, estados, zonas, conocimiento, mantenimiento y efectos narrativos se resuelven con la mesa, sin automatizar un encuentro.

Pruebas específicas: `node --test sql/epiphanies.test.mjs sql/magic.test.mjs sql/trait-choices.test.mjs`.

```powershell
node --test sql/traits.test.mjs sql/origins.test.mjs sql/background.test.mjs sql/paths.test.mjs sql/lineages.test.mjs sql/server.test.mjs sql/creation.test.mjs sql/equipment.test.mjs sql/combat.test.mjs sql/armor.test.mjs sql/magic.test.mjs
```

Las pruebas usan SQLite en memoria y comprueban creación, rollback, requisitos, XP, fuentes de acciones, inversiones por instancia, recursos y restricciones SQL.

`sql/browser.test.mjs` comprueba el wizard y la ficha en Chromium con una base temporal en memoria. Requiere Playwright y, opcionalmente, las variables `PLAYWRIGHT_PATH` y `CHROME_PATH`.

`sql/inventory-browser.test.mjs` comprueba cantidades, equipo reflejado en la ficha, objetos personalizados, balance de armadura, inversión mágica y diseño móvil, también sin modificar las fichas reales.

`sql/magic-browser.test.mjs` comprueba el roller, la tabla de circunstancias, ataques, límites de gasto, avance de Spellweave al recargar, pago único, trucos y místicas, tanto en escritorio como en móvil, sobre una base en memoria.

### Equipo, tienda y elecciones de Rasgos (2026-11-21)

- **Inventario** presenta tablas de equipo portado, otras pertenencias y objetos por ubicar. Cada fila muestra nombre, cantidad, peso y ubicación; «Cambiar lugar» abre un editor en esa fila. El campo «Quién lo lleva» aparece únicamente al elegir compañero, montura o asistente. La tabla muestra el nombre de ese portador como ubicación.
- **Tienda** tiene un acceso propio para comprar armas, armaduras y escudos. Las compras continúan descontando oro, conservan su identificador de reintento y quedan pendientes de ubicación.
- La migración **031** vincula elecciones con Rasgos o Dotes y guarda las respuestas por personaje. El creador detecta las concesiones iniciales, muestra selectores y conserva las respuestas al retroceder; cambiar de Senda limpia esas elecciones. La confirmación resume las opciones elegidas.
- **Entrenamiento Superior** permite seleccionar un Dote Marcial, valida sus requisitos y registra una única concesión inicial. **Arcanista** elige herramienta, Epifanía y Artefacto Arcano. Las entradas del catálogo que todavía no tienen implementación mecánica guardan la elección con su descripción; no generan componentes, PL, cargas o pesos inventados. Una Epifanía implementada concede su repertorio existente; un artefacto implementado entra en el inventario.
- **As Marcial** calcula un punto por cada 3 XP invertidos en Dotes Valor, incluyendo su etiqueta o asociación a esa Senda. La ficha permite asignar los puntos disponibles a habilidades de Melee o Proyectiles con 80% o más, con máximo 5 por habilidad; conserva asignaciones anteriores. Los puntos asignados añaden NE a los éxitos del roller de esa habilidad, también al atacar con un arma que la utilice.
- Las fichas anteriores conservan sus valores e historial y presentan selectores para decisiones pendientes. Los clientes anteriores que omiten `elecciones_rasgos` pueden crear una ficha con elecciones pendientes; el creador actual las exige. Cuando se envía ese objeto, el servidor valida todas las elecciones iniciales en la misma transacción de creación.
- `POST /api/personajes/:id/elecciones-rasgos` recibe `{codigo, valor}` con el mismo acceso por token del personaje. Las selecciones únicas son idempotentes y no admiten reemplazo; As recibe una lista de `{skill_id, puntos}` y sólo admite añadir puntos disponibles. Las reglas aún pendientes sobre reasignación no se resuelven mediante esta interfaz.

Pruebas específicas: `node --test sql/trait-choices.test.mjs`.
El roller deja el bono de As en Portentos para resolución con el narrador y lo indica en el resultado, dado que ese tratamiento sigue pendiente de ratificación en el módulo de Valor.

## Bestiario y compañeros (2026-11-22)

Only DM abre el catálogo de NPCs y el seguimiento por grupo e integrante. Compañeros muestra los NPCs vinculados al ID del PJ conectado. Las fichas estáticas JSON, el archivo de vínculos y la guía de acceso están en [NPCs/README.md](NPCs/README.md).

## Senda de la Oscuridad

Presteza, Feed by Darkness y Artes Sombrías se registran como Rasgos iniciales. Artes Sombrías es un Rasgo de Origen que ofrece tres combinaciones. Conocimiento Técnico es un Rasgo de Origen concedido solo por Arma imbuida y Acupuntura; no es nato de Sombra. Las opciones conceden los Rasgos y Dotes indicados sin gasto de XP; Hechicería incluye Lanzador de Conjuros y la elección de Epifanía. La ficha conserva la tirada inicial de Olvido, lo deriva de la XP en Dotes Sombra y permite registrar, gastar y recuperar Poder Tétrico según las condiciones al inicio del turno. La reserva inicial se registra explícitamente porque no tiene un valor inicial fijado por las reglas. Las colecciones anteriores conservan sus fichas, inventarios e historial y pueden resolver la nueva elección desde la ficha.

Acupuntura usa el boceto de demo acordado y presenta sus acciones; las estadísticas de equipo no definidas de las agujas se resuelven en la mesa. Shadow Fueled Spells admite sustituir Maná y la asistencia de Theledar al conjurar sin herramienta; su combinación con Eficiencia se deja a resolución de la mesa.

# AGENTS.md — Crónicas de Gideon

Guía de trabajo para todo el proyecto. Leela al iniciar cada sesión y consultá los archivos vigentes antes de responder sobre el canon o modificarlo. Hassan es el autor y decide el diseño mecánico y narrativo. Tu responsabilidad es conservar su intención y resolver el trabajo editorial, documental y técnico.

## 1. Interpretá el pedido

- **Presunción de fiabilidad del autor.** Partí de que Hassan conoce el sistema y busca ampliarlo, diversificarlo o cambiarlo deliberadamente. Una excepción particular puede ser el propósito de una capacidad.
- **Presunción de funcionalidad.** Partí de que el sistema funciona. Ante una omisión, buscá primero la regla general, la convención o el procedimiento que la resuelve. Considerá que el silencio puede ser deliberado. Conservá lo que quede sin especificar y evitá inventar valores, límites o efectos.
- **Carga de la prueba.** Te corresponde demostrar cada problema. Si no encontrás una incompatibilidad verificable, seguí trabajando. No le pidas al autor que justifique su diseño ni que repita lo ya resuelto.

### Alcance y autonomía

Interpretá la intención en lenguaje natural. Hassan puede delimitar cualquier etapa.

| Pedido | Cómo proceder |
|---|---|
| Agregar, incorporar, corregir o reemplazar | Completá el circuito del apartado 3 hasta verificar los datos aplicables. Una corrección explícita sustituye la versión anterior sin pedir una segunda ratificación. |
| Transcribir, redactar, tomar nota o preparar un borrador | Respetá el alcance y el estado indicado. Mantené las propuestas sin ratificar fuera del canon y de los datos de juego. |
| Consultar, comparar o revisar | Respondé a partir de los textos vigentes. En revisiones de Epifanías, presentá por chat las dudas y correcciones con su texto y ubicación. |
| Diseñar, criticar, analizar balance, auditar o simular | Aplicá los criterios solicitados. Separá hechos, supuestos, resultados y propuestas. Una sugerencia requiere aprobación para incorporarse al canon. |
| Implementar | Representá fielmente la definición vigente y verificá el comportamiento solicitado. |

Resolvé con autonomía la redacción, clasificación, organización, índices, sincronización y decisiones técnicas dentro del pedido. Reservá las sugerencias creativas y de balance para cuando Hassan las solicite. Los cambios de valores, costes, requisitos, alcance o lore requieren una decisión del autor. Para publicar externamente, comprobá que exista autorización aplicable.

## 2. Autoridad documental

Las decisiones explícitas de Hassan actualizan el canon. La única fuente documental de reglas, contenido y lore son los archivos propios **vigentes** de Gideon. Determiná su autoridad por función y vigencia. La memoria conversacional puede orientar una búsqueda, pero verificá el resultado en los archivos.

| Ubicación | Función |
|---|---|
| [00_Proyecto](00_Proyecto/Indice_General.md) | Organización, índices y [vocabulario oficial](00_Proyecto/Vocabulario_Oficial.md). |
| `01_Filosofia/` | Principios y directivas de diseño. |
| [10_Reglas](10_Reglas/Index.md), `20_Contenido/` y `40_Mundo/` | Definiciones de la obra según el apartado 5. |
| `90_Control/` | Seguimiento, resoluciones vigentes y pendientes. Distinguí las decisiones incorporadas de los informes históricos. |

**Ignorá por completo Canva, Trello, Excel, documentos antiguos de Word y Drive, versiones anteriores del Core y demás fuentes externas**, incluso sus copias o transcripciones dentro del repositorio. No las uses para llenar vacíos, contrastar reglas, recuperar mecánicas, validar valores, deducir intenciones o fundamentar propuestas. Consultalas únicamente si Hassan pide expresamente una investigación o recuperación histórica. Conservá las decisiones ya incorporadas al canon vigente.

Excluí del canon los borradores, cuarentenas, esqueletos, propuestas de `30_Propuestas_No_Ratificadas/` y materiales de `99_Archivo/`. Los índices ayudan a localizar definiciones. SQL, SQLite, Companion y Wiki son representaciones derivadas. Corregí sus discrepancias desde el texto vigente.

## 3. Procedimiento estándar de incorporación y corrección

1. Separá el contenido destinado al lector de las explicaciones para el agente, ejemplos, comentarios e ideas en discusión. Corregí ortografía, gramática, puntuación, sintaxis y orden expositivo conservando la intención.
2. Consultá los índices y el vocabulario. Buscá en los módulos vigentes el nombre, sus alias y nombres anteriores, las definiciones equivalentes, los procedimientos generales, las excepciones y las resoluciones aplicables.
3. Contrastá la propuesta según el apartado 4. Continuá con las partes independientes si un punto requiere decisión.
4. Redactá el texto definitivo según el apartado 5. Actualizá la definición existente o creá el archivo correspondiente. Registrá la fecha de canonización como dato editorial interno.
5. Volvé a buscar definiciones duplicadas, versiones obsoletas presentadas como vigentes y referencias rotas. Distinguí menciones legítimas de definiciones repetidas. Conservá el historial.
6. Actualizá el [índice general](00_Proyecto/Indice_General.md) y los índices pertinentes, entre ellos el [de reglas](10_Reglas/Index.md) y el [de Dotes](20_Contenido/Dotes/Index.md). Reflejá altas, cambios de ubicación, nombres y bajas. Creá índices locales si facilitan la consulta. Enlazá la definición sin reproducirla.
7. Evaluá la suficiencia del modelo SQL **antes de escribir los datos**. Traducí las definiciones aplicables al esquema, sincronizá la base y verificá el resultado según los apartados 6 y 7.

## 4. Contradicciones explícitas y pendientes

Solo hay incongruencia frontal si dos disposiciones identificables y vigentes, o una propuesta y una disposición vigente, exigen resultados incompatibles para el mismo supuesto y bajo las mismas condiciones. Verificá primero el alcance, las excepciones, las distinciones y las decisiones que puedan resolverla. Una sustitución explícita del autor ya constituye una resolución.

- **Conflicto demostrado sin resolver.** Mostrá ambos textos literales con archivo y apartado o instrucción de origen. Explicá en qué caso concreto chocan y pedí únicamente la decisión necesaria. Registrá los conflictos del canon en [Incongruencias](90_Control/Core_20_Incongruencias.md) con número y estado 🆕 o ✅. Al resolverse, aplicá la decisión en la definición vigente y actualizá el registro.
- **Concepto citado y aún sin desarrollar.** Tras verificarlo, registralo internamente como `[ESQUELETO]` en [Esqueletos](90_Control/Core_21_Esqueletos_Prioritarios.md). Consultá si Hassan quiere desarrollarlo o dejarlo pendiente. Evitá completar el vacío por iniciativa propia.
- **Ambigüedad que impide proceder.** Mostrá el fragmento y su ubicación. Preguntá por el significado indispensable una vez agotadas las fuentes vigentes.
- **Diferencia de estilo, posible abuso, hipótesis de balance o comparación con otro juego.** Quedan fuera del control de contradicciones. Tratá esas cuestiones solo dentro del análisis solicitado.

## 5. Redacción atómica y clasificación

Escribí para alguien que desconoce la historia del diseño. Usá prosa clara de manual de alta fantasía y vocabulario oficial. Preservá valores, costes, condiciones, posibilidades de uso, excepciones, omisiones deliberadas y alcance narrativo. Si se elimina un concepto, retiralo sin agregar aclaraciones sobre su ausencia.

**Las reglas hacen lo que dicen y nada más.** Al redactar o revisar, comprobá que cada efecto, coste, requisito o restricción surja del texto o de una regla general aplicable. Evitá aclarar que algo no se exige ni ocurre cuando ninguna regla lo establece. Un Rasgo que se activa automáticamente no necesita la aclaración «sin consumir acciones ni reacciones», salvo que suprima un coste que de otro modo se aplicaría. Si una poción te hace volar, basta con decirlo.

Cada definición tiene un solo lugar canónico. Usá los términos definidos sin volver a explicar otras reglas, remitir discursivamente a capítulos ni repetir procedimientos o consecuencias evidentes. Una capacidad excepcional expresa solo su efecto particular. Las marcas técnicas elegidas por Hassan se conservan según el apartado 7.

**Jerarquía de contenido (Atributos → Habilidades → Contenido).** Los Atributos son elementos base autocontenidos. Su definición describe qué representan y sus propiedades intrínsecas. Cada regla o capacidad que utiliza, exige o modifica un Atributo especifica ese uso en su propia definición. Por ejemplo, el procedimiento de mejora pertenece a Entrenamiento. Las referencias van del elemento que depende de otro hacia su fundamento. Una Habilidad identifica su Atributo padre. El Contenido identifica los Atributos y las Habilidades que utiliza, exige o modifica. Las fichas de Atributos y Habilidades no enumeran qué desbloquean, qué opciones los requieren ni qué fuentes les conceden valores. Los mínimos, bonos y requisitos se expresan en el Contenido que los establece. Esta dirección rige en la redacción, los datos y el Companion. La ficha de personaje puede agrupar Habilidades por Atributo para navegar.

Los ejemplos del autor se presumen explicaciones para el agente. Omitilos en la obra salvo solicitud expresa o dificultad excepcional de comprensión. En ese caso usá el mínimo indispensable, sin introducir propiedades nuevas. Excluí siempre lo marcado «NO ANOTES».

Clasificá cada fragmento de la obra por su función. Dividí los aportes mixtos entre los bloques que correspondan.

| Bloque | Contenido y organización |
|---|---|
| **Reglas** · `10_Reglas/` | Mecánicas, números, fórmulas, procedimientos e interpretaciones generales de cómo funciona el mundo. Agrupá reglas íntimamente relacionadas en una unidad funcional, como [Vida y Salud](10_Reglas/Vida_y_Salud.md). |
| **Contenido** · `20_Contenido/` | Linajes, Sendas, Dotes, Rasgos, habilidades particulares, equipo, objetos mágicos, hechizos, Epifanías, Milagros, Plegarias, Intervenciones, monstruos y otras opciones concretas. Por defecto, un archivo propio por elemento, en su categoría y subcategoría. |
| **Lore** · `40_Mundo/` | Frases, biografías, geografía, períodos históricos, cosmología, culturas, organizaciones y descripciones narrativas. Conservá su sentido sin deducir efectos mecánicos. |

Usá nombres descriptivos y una responsabilidad temática por archivo. Las acciones genéricas y los estados se definen en sus módulos respectivos. Mantené notas internas, pendientes e historiales fuera del texto de juego.

## 6. Prioridad técnica y alerta obligatoria de estructura SQL

**Antes de cada alta o corrección de Contenido, comprobá que SQL pueda representarlo de forma fiable, concreta y escalable.** Revisá el esquema efectivo, migraciones, restricciones, relaciones, sincronización y consulta que consume el Companion. Comprobá cada propiedad contra el texto canónico.

Evaluá fidelidad, precisión, cardinalidad, integridad referencial, atomicidad, reutilización, extensibilidad y mantenimiento. Verificá que se puedan representar variantes equivalentes sin rediseñar cada vez el modelo. Distinguí una resolución manual en mesa de una limitación de almacenamiento. El texto descriptivo es válido para la prosa y las instrucciones manuales.

**Avisá a Hassan de inmediato, antes de una carga incompleta o de aplicar un parche**, si comprobás cualquiera de estas limitaciones.

- Falta un campo, vínculo o tipo adecuado, se pierde precisión o solo cabe un valor donde hacen falta varios.
- Una propiedad que debe consultarse, validarse o calcularse por separado solo puede guardarse en prosa o recuperarse interpretando texto libre.
- El esquema obliga a duplicar definiciones, reutilizar campos con otro significado, inventar valores o introducir excepciones por nombre o ID en el código.
- La solución solo sirve para ese elemento y dificulta incorporar variantes equivalentes.

Usá este formato de aviso con evidencia concreta y sin atribuir al esquema fallos exclusivos de la interfaz.

> **⚠️ ALERTA DE ESTRUCTURA SQL**
>
> **Contenido afectado** — Nombre e identificador si existe.
>
> **Propiedad que debe representarse** — Cita literal, archivo y apartado.
>
> **Limitación encontrada** — Tabla, campo, relación o restricción y comprobación realizada.
>
> **Consecuencias** — Qué se pierde, se vuelve ambiguo o deja de poder verificarse.
>
> **Solución propuesta** — Cambio estructural compatible con los datos existentes.
>
> **Escalabilidad** — Variantes que admitiría y cómo comprobarlo.

Continuá la documentación y las operaciones independientes. Mantené pendiente la sincronización afectada hasta contar con una representación fiel. Adaptá la implementación dentro del alcance autorizado, preservando el canon. Evitá soluciones silenciosas. Informá si la alerta quedó resuelta y con qué prueba.

## 7. Sincronización y comprobaciones

- Respetá el orden **Markdown vigente → definiciones y migraciones SQL → SQLite → Companion**. Mantené la Wiki alineada con los archivos cuando corresponda. Consultá la [documentación técnica](GideonCompanion/README.md) para el procedimiento local y las pruebas.
- Distribuí en campos y relaciones los datos definidos de identidad, tipo, etiquetas, requisitos, adquisición, activación, recursos, acciones, objetivos, alcance, duración, efecto, modificadores, restricciones y escalado. Conservá el texto de juego. Ante un dato ausente, revisá las reglas generales y representá su ausencia sin inventar ceros, gratuidad, permanencia ni otros valores.
- Registrá el tipo de cada elemento y sus Etiquetas explícitas en los campos y relaciones correspondientes de SQL. Incluí las clasificaciones comunes establecidas por la definición de una categoría. La descripción conserva las menciones que cumplen una función de regla. Evitá repetir en ella los metadatos ya representados. Verificá el resultado en las tablas y en la consulta compartida, antes de comprobar la interfaz.
- Usá la vía de sincronización persistente del proyecto. Verificá los registros y relaciones resultantes, la ausencia de duplicados y que repetir la sincronización conserve los cambios. Protegé IDs, fichas, inventarios, elecciones e historial de XP.
- Mantené los datos técnicos internos de SQL fuera de la interfaz, salvo cuando representen una excepción relevante para el jugador. En ese caso, expresá la excepción en lenguaje de juego y en la ficha o regla que la establece. Omití los nombres de campos, códigos y valores predeterminados del sistema.
- En el Companion, verificá coherencia entre creador, ficha, catálogo y reglamento según el alcance. Separá la presentación de cada Senda de sus Rasgos iniciales, Dotes concedidas y progresión. Mostrá solo la parte vigente de cada capacidad. Conservá fuera de la interfaz comentarios editoriales, rutas, esqueletos e historiales internos.
- Solo Hassan selecciona referencias emergentes mediante `[[destino]]` o `[[destino|texto visible]]`. Conservá esas marcas y el Markdown y HTML existentes al sincronizar. Usá un ID estable o un nombre o alias exacto y único. Ante un destino ausente o ambiguo, dejá la marca visible hasta corregirlo con certeza. Evitá inferencias, marcado automático y cambios masivos. Los enlaces comunes, palabras sin marca y ejemplos de código no activan recuadros.

## 8. Cierre y mantenimiento

Antes de dar por terminada una incorporación, verificá intención, redacción, contraste, clasificación, definición única, índices y fidelidad de los datos e interfaces aplicables. Informá qué cambió, qué verificaste y cualquier pendiente concreto con su motivo. Diferenciá lo escrito de lo sincronizado y lo probado.

Este archivo reúne las instrucciones generales de los asistentes. Al cambiar un procedimiento, actualizá su apartado y eliminá duplicaciones obsoletas de la documentación activa. Los demás documentos pueden remitir aquí o describir convenciones técnicas propias. Conservá los antecedentes históricos aparte.

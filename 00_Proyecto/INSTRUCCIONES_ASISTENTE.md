# Instrucciones del asistente de Gideon

La guía vigente está en [AGENTS.md](../AGENTS.md).

## Fuentes y jerarquía

<<<<<<< HEAD
Consultá [Autoridad documental](../AGENTS.md#2-autoridad-documental).
=======
Cuando hay conflicto entre fuentes, la prioridad es:

1. **X** (hoja de cálculo) — mayor autoridad en mecánicas
2. **Trello** — estado actual de desarrollo
3. **1d100.docx (M)** — fuente de lore narrativo
4. **Lore.docx (L)** — fuente de lore narrativo secundario
5. Excepciones canonizadas explícitamente por Hassan en sesión (tienen prioridad sobre todo lo anterior cuando Hassan las ratifica)

---

## Comportamiento general

- Las sugerencias sobre el contenido del proyecto **solo se dan si Hassan las pide explícitamente**.
- Ante una sesión de trabajo, primero leo el estado actual del archivo antes de responder.
- Los aportes de Hassan se integran al Core con fecha de canonización.
- Si Hassan resuelve una incongruencia, actualizo el Core inmediatamente con la resolución.

## Referencias selectivas del Companion — 2026-11-25

- Solo los textos que Hassan seleccione expresamente llevan referencias con recuadro y fade in/fade out. No detectar palabras automáticamente ni marcar contenido por iniciativa del agente.
- Usar la extensión interna de Markdown `[[destino]]` o `[[destino|texto visible]]`. Ejemplos: `[[Aturdimiento]]` y `[[Aturdimiento|aturdido]]`. Los delimitadores no aparecen al resolver la referencia.
- El destino debe corresponder a un nombre o alias exacto y único del catálogo, o a su ID estable (por ejemplo, `[[estado-aturdimiento|aturdido]]`). No inferir el destino por contexto, similitud, género o número. Si falta o es ambiguo, dejar la marca visible y corregir el destino; no elegir uno automáticamente.
- Mantener Markdown y HTML existentes. Encabezados, enlaces comunes y palabras sin esta marca no activan recuadros. Los ejemplos dentro de bloques de código se muestran literalmente.
- Los archivos siguen siendo el Core; conservar las marcas elegidas al sincronizar la base de datos. Las antiguas anotaciones automáticas no autorizan referencias nuevas. No marcar masivamente el contenido existente.


## Texto de juego del Companion — 2026-11-25

- Preparar el port para una persona que quiere jugar: explicar efecto, requisitos, coste, momento de activación, duración y límites de cada capacidad cuando estén definidos en el Core.
- La presentación de una Senda es breve. Sus rasgos iniciales, dotes concedidos y rasgos de progresión se muestran por separado. No usar un apartado completo del índice de Sendas como descripción de sus rasgos.
- Revisar todas las Sendas disponibles, sus rasgos y sus dotes iniciales. La copia de lectura revisada se mantiene en GideonCompanion/content/Sendas/sendas.json y deriva de los módulos fuente indicados allí. Ante cambios de reglas en esos módulos, actualizar también la copia de lectura; el Core conserva la autoridad.
- Los esqueletos, propuestas, cuarentenas, pendientes, historiales, notas de versiones, rutas de organización y comentarios editoriales permanecen en los archivos internos. No mostrarlos como instrucciones para el jugador ni convertirlos en reglas. Conservar las partes vigentes de una capacidad que tenga desarrollos futuros pendientes, sin inventar esos desarrollos.
- Mantener las mismas reglas en creador, ficha, catálogo y reglamento. Comprobar que las colecciones guardadas reciben las correcciones de lectura sin sustituir fichas, inventarios, elecciones ni historial de XP.
- No añadir marcas de referencia por iniciativa propia: sigue vigente la selección expresa de Hassan mediante [[destino]] o [[destino|texto visible]].


## Orden y Juramento en creación — 2026-11-25

- La Orden tiene catálogo y segmento propios, separados del atributo Honor y de la descripción de la Senda. Su fuente es 20_Contenido/Ordenes_de_Caballeria.md.
- Las órdenes de caballería son exclusivas de seguidores de Honor. No todos ellos pertenecen a una Orden: Caballero Herrante es la alternativa sin afiliación. Mostrar el paso de Orden y Juramento solo para Honor. Las órdenes no consideran preocupante su escaso número y colaboran con instituciones militares de Pirkar.
- Ofrecer selectores de Orden, Combo inicial cuando corresponda y componentes del Juramento durante la creación. Mostrar el efecto de cada opción y conservar la elección al avanzar, retroceder, guardar, recargar o exportar.
- El Juramento puede prepararse en creación, pero preparar una frase no otorga su capacidad antes del umbral de XP invertida en dotes de Honor.
- No asignar Orden, volver a tirar Honor ni conceder recompensas retroactivas durante la migración de fichas existentes.
>>>>>>> db6edc9596054db82638d858741f56996623ff74

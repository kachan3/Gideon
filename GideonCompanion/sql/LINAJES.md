# Linajes: revisión del esquema e implementación

Revisión 2026-11-05. Migración `010_lineages.sql`; catálogo canónico de carga `content/Linajes/linajes.json`. Reglas de juego: `20_Contenido/Linajes_Jugables.md`.

## Rasgos y dotes no son la misma entidad

**Modelo actual — migración 015, 2026-11-05:** las capacidades y bonos iniciales de linaje se conceden como **Rasgos de origen** mediante `linajes_rasgos`, con sus efectos en `rasgos_modificadores` y acciones en `rasgos_acciones`. Ya no generan adquisiciones de dotes al crear un personaje. Los dotes avanzados mantienen requisitos y XP; las concesiones de dotes iniciales anteriores conservan su historial y apuntan a las mismas definiciones, sin duplicar efectos. También son Rasgos de origen los beneficios de Dedicación, Nacimiento y oficio. Ver `sql/RASGOS.md`.

La tabla siguiente documenta el **modelo histórico de la migración 010**, sustituido para las concesiones iniciales por el modelo anterior:

| Entidad | Uso y límites |
|---|---|
| `rasgos` / `linajes_rasgos` | Etiquetas transversales. Dríade, Abdríade y nombre de linaje. No contienen efectos, costes ni adquisición. No equivalen a `clases_rasgos`, que representa capacidades de Senda. |
| `dotes` / `linajes_dotes` | Capacidades iniciales concedidas gratis, guardadas en el historial existente. Tipo `Linaje`, `linaje_requerido_id` y `solo_concesion_inicial=1`. No son compras y no se retiran desde la compra/retirada normal de dotes. |
| `dotes_efectos` | Modificadores estructurados, con tipo, objetivo, valor y unidad. Mitigaciones planas, movimiento, modificadores de tiradas, Salvataje y reglas situacionales identificadas. No interpreta fórmulas de texto. |
| `linajes_skills` | Bonos automáticos a habilidades existentes. No modifica atributos padres y no crea skills Placeholder. |
| `linajes_elecciones` y `_opciones` | El +5 elegible de Tierra. Las opciones son skills hijas de Melee, Proyectiles o Arcana. |
| `personajes_elecciones_linaje` | Elección persistida, validada tanto por el servidor como por claves externas y un disparador de pertenencia. |
| `personajes_creacion_skills` | Desglose de creación para auditar base, linaje, profesión, puntos, Destacado y techo. |
| `linajes_equipo_inicial` | Objetos culturales, separados de dotes y de la mecánica Regalo/Perjuicio. Moonstone es opcional, seleccionado por defecto. |
| `personajes_linaje_revision` | Marca de aplicación para no repetir concesiones, XP ni equipo al consultar o reabrir la base. Distingue fichas con skills anteriores. |

## Qué soportaba el esquema anterior y qué faltaba

Ya existían relaciones de linaje con dotes, etiquetas y skills. El creador concedía los dotes vinculados y sumaba bonos fijos, pero faltaba cargar contenido vigente. No había datos de velocidades, efectos de dotes, elección de bonos ni restricción de compra por linaje. Los marcadores de Tierra y Bosque no eran una implementación de sus bonos elegibles.

Las migraciones amplían esas relaciones sin reemplazar el historial. Un futuro dote avanzado puede usar `linaje_requerido_id` con `solo_concesion_inicial=0`, coste XP y los requisitos existentes. Las capacidades iniciales se vinculan directamente como Rasgos, sin añadirlas a `linajes_dotes`. No se inventaron costes ni efectos de dotes avanzados pendientes.

## Aplicación en la creación y ficha

1. La selección muestra las 25 unidades de bonos, capacidades gratuitas y equipo cultural opcional.
2. Tierra exige elegir su skill +5. Cambiar de linaje elimina la selección anterior del borrador.
3. Vista previa y servidor comparten la selección y el cálculo de skills. Se conserva el orden de creación y el techo 80. Se guardan las elecciones y el desglose final.
4. Se conceden automáticamente los Rasgos de origen con 0 XP gastada, sin registrarlos como compras de dotes. La creación no concede XP. El medallón se añade al inventario si se acepta.
5. La ficha muestra capacidades, velocidades, reservas de respiración y sus descripciones. Sol/Hielo/Río suman mitigación a las defensas y al cálculo de daño. Hielo aplica automáticamente NE y Salvataje a sus tres habilidades en el roller, incluida su tabla por circunstancia. Brillo Solar tiene acción propia y un botón que cobra 1 maná por uso de una hora.

## Migración y límites

- Antes de migrar la base real se conserva `.before-lineages.bak`. Cambios atómicos y comprobación de claves externas; la versión 10 sólo se aplica una vez.
- Fichas anteriores: conserva skills, heridas, maná, inversiones y objetos existentes. Concede capacidades iniciales y, si corresponde, XP de Tierra y medallón. No reconstruye sus bonos anteriores porque no se guardaron atributos y pools originales. Se muestra un aviso de ficha anterior; las skills nuevas sólo se calculan íntegramente al crear un personaje nuevo.
- No hay motor de encuentros: iniciativa situacional, terreno, caídas, visión, efectos del veneno, respiración/Sofocado y duraciones se describen y parametrizan, pero sus sucesos se llevan con la mesa. Las fuentes condicionales no se aplican como mitigaciones globales: Ligereza no da resistencia a todo daño contundente y veneno de Bosque no agrega un tipo de daño.
- `estados_alterados.es_graduado` y `personajes_estados.grado` ya permiten representar las etapas de Sofocado; no hace falta convertirlas en dotes ni etiquetas de linaje. No se implementó un reloj de combate ni un controlador de progresión de esos estados. Los identificadores antiguos de skills Placeholder se conservan por compatibilidad histórica, pero no se ofrecen en el catálogo ni se usan en los bonos nuevos.
- Brillo Solar descuenta maná, no mantiene un reloj automático. La carga solar y duración del medallón se llevan con la mesa. Peso/precio de Moonstone están pendientes, no son valores canonizados; el inventario usa el peso provisional por defecto de 0 hasta definirlo.
- `index-xml.html` sigue siendo una interfaz antigua sin el nuevo modelo SQL. Los XML de linaje se sincronizan como contenido de referencia; la implementación activa vive en `index.html` y SQLite.

## Validación

`node --test sql/lineages.test.mjs sql/server.test.mjs sql/creation.test.mjs sql/equipment.test.mjs sql/combat.test.mjs sql/armor.test.mjs sql/magic.test.mjs`

Las pruebas verifican los ocho paquetes, 25 puntos por linaje, identidad vista previa/guardado, selección de Tierra, bonos de XP, concesiones gratuitas, límites de linaje, mitigación, Salvataje, medallón opcional, reapertura sin duplicados y gasto de Brillo Solar validado en servidor.

`node --test sql/lineages-browser.test.mjs` comprueba el creador y la ficha en Chrome real sin dependencias externas. Usa una base en memoria y admite `CHROME_PATH`; captura escritorio y móvil en `GideonCompanion/outputs/lineages/` al ejecutarse desde esa carpeta.

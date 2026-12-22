# Reglas de Diseño de Efectos y Componentes de Hechizos

> **Naturaleza de este documento.** Este archivo establece las **Reglas de Oro** y mandatos operativos para el diseño, balance y creación de **Efectos de hechizos**, **Epifanías** y demás componentes del sistema de **Spellcasting Modular** (§13.6 del Core). Los Efectos son la piedra angular del sistema mágico: todo nuevo Efecto, Epifanía o módulo debe ceñirse estrictamente a estas premisas para mantener el sistema balanceado, original y con identidad propia.
>
> **Fecha de canonización:** 2026-10-17 (Hassan).

---

## Regla de Oro I — Prohibición de Obsolecencia Absoluta (Preservación de Nicho)

**Ningún Efecto —aunque provenga de una Epifanía superior o cueste más XP aprenderlo— puede opacar al 100% a otro Efecto.**

Es válido que un Efecto de mayor coste en XP sea mejor en el 99% de los casos o posea mayor potencia bruta, pero el Efecto inferior **siempre debe conservar algún nicho o cualidad** que haga que siga sirviendo en el repertorio del lanzador.

Esta distinción de supervivencia puede apoyarse en cualquiera de los siguientes vectores:
- **Versatilidad:** El Efecto menor acepta más combinaciones de *Medium*, *Shape* o *Modificador* (menos restricciones).
- **Economía:** Menor coste en PL/Maná, menor exigencia de acciones (PA) o un escalado lineal más accesible para lanzamientos rápidos de 1 turno.
- **Daño o perfil específico:** Mejor rendimiento en un caso puntual o tipo de daño/interacción que el Efecto superior no cubre igual.
- **Menos requisitos:** Menor exigencia de Concentración (ej. Instantáneo o Ligera frente a Demandante/Exhaustiva), sin coste de mantenimiento por ronda, sin requisitos de multiescuela ni componentes materiales caros.

---

## Regla de Oro II — Fórmulas de Potencia (`X`, `2X`, `X + Y`) y Complejidad del Efecto

En las fórmulas de los Efectos, las variables **`X`** e **`Y`** representan la **magnitud de daño/potencia**, no el coste de Maná:

- **`X` = Daño Genérico ($\text{DG} = \text{Nivel de Voluntad}$) escalado por cada punto de Maná (PL) invertido en el Efecto.**
  - Si tu $\text{DG}$ es $4$ ($\text{Nivel de Voluntad} = 4$) e inviertes $2\text{ PL}$ en un Efecto de daño `X`, haces $4 \times 2 = 8$ de daño.
- **`2X` (o `3X`) = Múltiplos del Daño Genérico por cada punto de Maná (PL) invertido en el Efecto.**
  - Un Efecto con daño `2X` inflige **dos veces el $\text{DG}$ por cada PL** invertido (y en casos extremos que el sistema tolera puede llegar a `3X`, tres veces el $\text{DG}$ por PL).
- **`Y` = Daño plano (fijo) que posee el hechizo por sí mismo**, independiente del escalado por PL ($\text{Daño} = N \times \text{DG} \times \text{PL} + Y$).

### Relación entre la Fórmula y el Diseño del Efecto:
1. **Efectos de escalado base (`X` por PL):**
   - Otorgan únicamente el daño base (`1 DG` por PL) o un único efecto alterado linealmente por PL.
2. **Efectos de fórmula superior (`X + Y`, `2X` o `3X` por PL):**
   - Al poseer un bono plano (`+Y`) o multiplicar el rendimiento del $\text{DG}$ por punto de Maná (`2X`, `3X`), representan efectos más exuberantes o letales que deben equilibrarse mediante **coste de XP superior (Regla IV)** y/o **Restricciones y Componentes exigentes (Regla III)** (como materiales raros, formas fijas `Shape[ Linea ]`, requisito de multiescuela, etc.).

---

## Regla de Oro III — Formato Canónico de Restricciones (`Categoría[ Condición ]`)

Todos los componentes de los hechizos (*Efectos, Mediums, Shapes, Modificadores, Duración*) poseen un apartado de **Restricciones**, el cual se rige por las siguientes normas de notación:

1. **Omisión por defecto:** El apartado de Restricciones **se señala ÚNICAMENTE si el componente posee alguna restricción**. Si no tiene restricciones, el campo no se incluye.
2. **Sintaxis de Corchetes (`[]`):** Se especifica nombrando la categoría afectada (`Shape`, `Medium`, `Modificador`, `Duracion`) seguida de corchetes `[...]` que definen la condición de forma **inclusiva** (solo permite lo listado) o **exclusiva** (prohíbe lo listado).

### Ejemplos de sintaxis:
- `Duracion[ Instantanea ]` *(Inclusiva: el Efecto solo puede tener duración Instantánea).*
- `Shape[ Cono, Esfera ]` *(Inclusiva: el Efecto solo puede configurarse como Cono o Esfera).*
- `Shape[ Linea ]` *(Inclusiva: el Efecto está restringido únicamente a una Línea recta).*
- `Medium[ No puede ser Self ]` *(Exclusiva: el componente puede usar cualquier Medium excepto Self).*
- `Medium[ Self ]` *(Inclusiva: el Efecto emana únicamente del propio lanzador).*

---

## Separación Conceptual: Duración, Coste de Duración y Concentración *(canónico — Hassan 2026-10-19)*

Aunque **la Unidad de Duración, el Coste de mantener/extender esa duración y la Intensidad de la Concentración** son **partes intrínsecas del Efecto**, **NO son sinónimos ni deben mezclarse en un solo concepto**:

1. **Componente de Duración (Intervalo Único y No Electivo):**
   - Los intervalos de Duración del sistema son:
     `Instantánea` · `Turnos` · `Rondas` · `Minutos` · `10 Minutos` · `Hora` · `8 Horas` · `Días` · `Semanas` · `Meses` · `Años` · `Until Dispelled (Indeterminado)`.
   - **Intervalo Fijo (No Opcional):** Cada Efecto está atado únicamente a un solo intervalo temporal, salvo mención explícita.
   - **Duración deducible *(Hassan, 2026-11-22).* Si la descripción de un efecto no incluye nada que pueda perdurar, su duración se considera Instantánea. No hace falta solicitar una definición adicional de duración en esos casos.**
   - **Sin Escalado en `Instantánea` e `Indeterminado`:** Los intervalos **Instantánea** y **Until Dispelled / Indeterminado** no tienen potencial escalable (no se puede invertir PL adicional para extender su duración).
   - **Coste Mínimo de Duración (`Mín. 1 PL`):** Si un hechizo tiene una duración temporal (cualquiera que no sea `Instantánea`), **como mínimo debe pagarse `1 PL` en el módulo de Duración** para pagar ese *sustain* inicial.
2. **Coste de Mantenimiento de la Duración:**
   - Qué exige pagar el Efecto para sostenerse activo a lo largo de su intervalo de tiempo.
3. **Intensidad de la Concentración (Independiente de la Duración):**
   - La Concentración (`Ninguna`, `Ligera`, `Demandante`, `Exhaustiva` — §13.6.7) puede provenir de varios factores y no es un componente de Duración.
   - **Efectos instantáneos *(Hassan, 2026-11-22).* Usualmente no requieren concentración. Al desarrollar o revisar un efecto Instantáneo, se asume Concentración Ninguna salvo un requisito explícito; no hace falta solicitar una definición de concentración para estos efectos.**

---

## Regla de Oro IV — Balance Horizontal Estricto por Tier de XP (1 a 5 XP)

**El balance numérico de poder por PL es estrictamente horizontal respecto al coste de XP de aprendizaje.**

Los componentes —y muy especialmente los **Efectos** que provienen de una Epifanía— deben mantener **el mismo nivel de poder numérico por PL** que todos los demás componentes que cuesten la **misma cantidad de XP (en la escala de 1 a 5 XP)**:

- Dos Efectos provenientes de Epifanías del mismo escalón de XP (ej. dos Epifanías de 1 XP o dos de 3 XP), al invertirse la misma cantidad de PL en ellos, deben producir un **impacto numérico equivalente** (en daño, mitigación, control o valor táctico/economía de acciones).
- Una Epifanía de otra escuela no puede romper la curva numérica de su mismo tier de XP; la diferencia entre escuelas reside en **cómo** operan sus mecánicas, sus restricciones y sus místicas, nunca en inflar los números por PL por encima de sus pares del mismo coste en XP.

---

## Reglas Operativas de Componentes y Aplicación *(canónico — Hassan 2026-10-17)*

### 1. Requisitos de Componentes en Cualquier Módulo
Cualquier componente de un conjuro (*Efecto, Medium, Shape, Modificador*) puede exigir uno o más **Componentes de Lanzamiento** (§13.6.6):
- **Verbal:** Recitar oración o fórmula en voz alta.
- **Murmullo (Susurro):** Murmurar palabras apenas audibles.
- **Motriz:** Mover el cuerpo mediante posturas, gestos o danzas (imposible si estás impedido de moverte).
- **Motriz Fino:** Posiciones precisas de los dedos con al menos una mano libre (posible aunque estés agarrado o restringido).
- **Material (`Material[ ... ]`):** Herramienta, reliquia, gema u objeto específico (ej. `Material[ Rubi ]` para *Láser*).
- **Visual:** Mantener visión / línea de vista sobre el objetivo o punto de manifestación.

### 2. Regla de Solapamiento Total de Componentes
Si un hechizo confeccionado posee **dos o más componentes iguales** provenientes de distintas partes (por ejemplo, el *Efecto* exige **Motriz Fino** y el *Shape* también exige **Motriz Fino**, o dos módulos exigen **Visual**), **estos se solapan totalmente**. El lanzador los satisface en un único gesto, mirada o recitación simultánea, sin duplicar costes ni requerir manos o acciones adicionales.

### 3. Regla de Medium Touch (Toque) contra Objetivos No Voluntarios

Consultar [Touch (Toque), §13.6.1](../10_Reglas/Core_13_Sistema_de_Magia_y_Energia.md#touch-toque): regula la entrega del efecto como parte de la última acción de lanzamiento, el ataque contra objetivos no voluntarios y la concentración en el conjuro preparado si el ataque falla.

### 4. Clasificación de efectos

- Los efectos que infligen daño indican **categoría de fuente**, **medio de ataque** y **tipo de daño** (§11.5).
- Registrá la regla de resolución del hechizo y su propagación cuando correspondan (§13.6.5quinquies). La propagación **Ráfaga** o **Evocado** indica cómo se manifiesta el efecto.

---

## Plantilla Estándar Profesional para Efectos y Epifanías

Al documentar un Efecto o componente en el sistema, se emplea la siguiente estructura estandarizada:

```markdown
### [Nombre del Efecto]
- **Epifanía / Escuela:** [Nombre de la Epifanía] ([Escuela]) | **Tier XP:** [1–5 XP / Especial]
- **Clasificación de la amenaza:** [Física / Energética] · [Melee / Proyectil / Área de efecto / Directo] · [Tipo de daño]
- **Resolución y propagación:** [Ataque Mágico / Maldición / Inevitable, si aplica] · [Ráfaga / Evocado, si aplica]
- **Fórmula de Potencia / Daño por PL:** [`X` (1 DG × PL) / `2X` (2 DG × PL) / `X + Y` (DG × PL + Daño Plano)]
- **Componentes:** [Verbal / Murmullo / Motriz / Motriz Fino / Material[especificar] / Visual]
- **Duración (Escala Temporal):** [Instantánea / Turnos / Rondas / Minutos / 10 Minutos / Hora / 8 Horas / Días / Semanas / Meses / Años / Until Dispelled — cuánto tiempo compra cada PL]
- **Coste de Mantenimiento:** [Ninguno / X PM por ronda / X PA por turno / Re-pago al expirar]
- **Intensidad de Concentración:** [Ninguna / Ligera / Demandante / Exhaustiva]
- **Restricciones:** [Solo si aplica: Duracion[...], Shape[...], Medium[...], Modificador[...]]
- **Efecto Mecánico:** [Descripción precisa del impacto y escalado por PL invertido en el Efecto]
- **Nicho de Diseño (Regla I):** [Razón por la que conserva su nicho único frente a otros efectos]
```

---

*Canónico — Hassan 2026-10-22*

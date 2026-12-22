# Reglas de Diseño de Trucos Arcanos

> **Naturaleza de este documento.** Este archivo establece las **Reglas de Oro** para el diseño, balance y creación de **Trucos** en el sistema mágico (§13.6.10 / §13.9.7 del Core).
>
> **Fecha de canonización:** 2026-10-21 (Hassan).

---

## Definición Canónica: ¿Qué es un Truco?

Los **Trucos** son hechizos simples, autodescriptivos y **prearmados** que **no pueden ser alterados ni modificados** por el lanzador. Se entienden como efectos sencillos que los magos practican muchísimo y muy seguido hasta ejecutarlos de forma automática y consistente —como hacer malabares o andar en bicicleta—. No tienen versatilidad de confección en mesa, pero van directo al hilo.

- **Ecuación Base:** `Coste de Recurso (Maná o Stamina) + Acciones (máx. 3 PA) = Efecto`
- **Sujetos a las Reglas de Spellcasting:** Aunque sean sencillos, siguen todas las reglas generales de lanzamiento: requieren suministrar sus **Componentes** (*Verbal, Murmullo, Motriz, Motriz Fino, Material, Visual*) y, al ser hechizos **prearmados**, traen definidos de fábrica su **Medium**, **Shape (Área)**, **Duración**, **Concentración** y **Restricciones** (`[]`).

---

## Regla de Oro I — Rol de "Navaja Suiza Arcana" (NO son la fuente genérica de daño)

**Los Trucos NO están pensados para ser las fuentes genéricas de daño básico del mago — esa función pertenece a los Bastones / Artefactos.**

Su propósito de diseño es aportar **utilidad, soporte, control puntual y herramientas tácticas** para darle más opciones al mago y convertirlo en una verdadera **navaja suiza arcana**. Incluso cuando un Truco inflige daño, su razón de existir no es competir como cañón principal repetitivo, sino resolver situaciones específicas o acompañar un efecto secundario táctico.

---

## Regla de Oro II — Economía Dual de Recursos (Maná, Stamina o Uso Limitado)

Para ejecutarse, los Trucos disponen de una economía de recursos flexible que refleja el esfuerzo físico y mental de una técnica practicada hasta el cansancio:

1. **Gasto de Maná o Stamina:** Los Trucos **pueden usar Stamina (PE) en vez de Maná (PM)** para ser lanzados (o Maná, según defina el Truco o la situación).
2. **Trucos sin coste de recurso (`0 PM / 0 PE`):** Algunos trucos utilitarios o menores pueden no costar Maná ni Stamina, pero en ese caso poseen obligatoriamente un **uso limitado o restringido por hora o por día**.
3. **Economía de Acciones:** Por regla general, un Truco cuesta **no más de 3 Acciones ($\le 3\text{ PA}$)** (o 1 Reacción).

---

## Regla de Oro III — Límite de Control y Estructura de Daño

Cuando un Truco tiene aplicación ofensiva o táctica en combate, debe respetar dos techos estrictos:

1. **Máximo un (1) efecto de Crowd Control (CC):** Un Truco puede causar **como máximo un único efecto de Crowd Control** (un solo estado alterado o desplazamiento/penalización táctica). Nunca apila múltiples controles a la vez.
2. **Estructura de Daño:** Si el Truco causa daño, este puede ser:
   - **Daño Plano** (`Y`),
   - **Daño Genérico** ($\text{DG} = \text{Nivel de Voluntad} + \text{SL/NE}$), o
   - **Una combinación de ambos** ($\text{DG} + Y$).

---

## Regla de Oro IV — Estructura Prearmada Obligatoria

A pesar de ser "sencillos" e inalterables por el jugador, en términos de arquitectura de sistema los Trucos son **recetas prearmadas cerradas**. Por lo tanto, todo Truco **debe especificar obligatoriamente** sus parámetros de fábrica:
- **Medium** (*Self, Touch, Un punto que puedas sentir, A creature you designate, Rune Trigger*).
- **Shape / Área** (*Objetivo Único, Proyectil, Cono, Esfera, Línea, Anillo, etc.*).
- **Duración** (*Instantánea, Turnos, Rondas, Minutos, 10 Minutos, Hora, etc.*).
- **Concentración** (*Ninguna, Ligera, Demandante, Exhaustiva*).
- **Componentes** (*Verbal, Murmullo, Motriz, Motriz Fino, Material, Visual*).
- **Restricciones (`[]`)** *(Solo si aplica)*.

---

## Plantilla Estándar para Documentar un Truco

```markdown
### [Nombre del Truco]
- **Epifanía / Escuela:** [Epifanía] ([Escuela])
- **Coste:** [X Maná / X Stamina / 0 (Límite X/día o X/hora)] | **Acciones:** [1–3 PA o Reacción]
- **Componentes:** [Verbal / Murmullo / Motriz / Motriz Fino / Material[...] / Visual]
- **Parámetros Prearmados:** **Medium:** [...] · **Shape:** [...] · **Duración:** [...] · **Concentración:** [...]
- **Daño / CC:** [Ninguno / Plano / DG (Nv Vol + SL) / DG + Plano] | **Crowd Control:** [Máx. 1 efecto de CC o Ninguno]
- **Restricciones:** [Solo si aplica: Categoría[...]]
- **Efecto:** [Descripción concisa y autodescriptiva]
```

---

*Canónico — Hassan 2026-10-21*

# Gideon Wiki

Abrir `index.html` para consultar la Wiki sin iniciar un servidor. Incluye búsqueda, referencias internas y los textos de reglas del proyecto.

Para regenerar después de editar las reglas, ejecutar desde esta carpeta:

```powershell
node build.mjs
```

También puede ejecutarse `build.ps1`. Requiere Node.js y no instala dependencias.

La selección parte de `10_Reglas/Index.md`, sus catálogos de linajes y dotes y los módulos mecánicos de las Sendas. Los módulos dedicados prevalecen sobre los resúmenes anteriores. Cada artículo conserva su archivo de procedencia.

Se excluyen lore, filosofía narrativa de Sendas, archivos de control, propuestas, versiones históricas, reglas eliminadas o en cuarentena, archivos con prefijo `_esqueleto` y bloques marcados `[ESQUELETO]`. También se omiten las recetas antiguas pendientes de conversión, los ritos particulares pendientes de completar y el catálogo incompleto de artefactos. Las condiciones de uso y consecuencias narrativas que forman parte de una regla se conservan.

Las menciones a capacidades no publicadas permanecen como texto cuando son requisitos de otra regla; no se incorporan sus fichas incompletas. No se rellenan parámetros pendientes. `build-manifest.json` registra fuentes, huellas SHA-256 y bloques excluidos para revisar la generación; no forma parte del contenido del lector.

Comprobaciones:

```powershell
node --test build.test.mjs
```

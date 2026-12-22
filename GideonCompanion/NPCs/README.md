# NPCs del Companion

Las fichas son JSON estáticos, independientes de atributos derivados, XP y tablas de progresión de personajes. Las carpetas se llaman `minons`, `enemies`, `boses` y `companions`. Los cuatro ejemplos iniciales llevan `datos_demo: true`; sus valores no son canon.

## Usar el bestiario

1. Iniciar `start.cmd` y abrir Only DM.
2. Cargar `sql/dm-access.local.json` con el selector de archivo o pegar su token. Se genera al iniciar el servidor; no se publica por HTTP ni se agrega a Git. También se admite `GIDEON_DM_TOKEN` en el entorno del servidor.
3. Elegir una ficha y una cantidad para añadirla al combate. Integrantes abre la lista de individuos con golpes, Graves, heridas, estados y ajustes de acciones. Para enemigos con salud por heridas, el contador muestra el margen MH menos heridas acumuladas; no se utiliza la ficha de PJ.
4. Cada grupo lleva acciones compartidas. Un ajuste individual negativo limita cuántas de esas acciones realiza ese integrante. Los ajustes positivos habilitan acciones adicionales una vez gastadas las conjuntas. Los estados se anotan en texto y su ajuste de acciones se indica explícitamente; escribir Aturdido no inventa ni aplica una intensidad por su cuenta.
5. Nueva ronda reinicia las acciones y las reacciones usadas de ese grupo. Los estados y sus ajustes se conservan hasta corregirlos. Los grupos no avanzan automáticamente al mismo tiempo.

Los golpes y las Heridas Graves de minions se declaran con sus botones. Para salud por heridas se ingresan heridas **finales**, después de Dureza, armadura y otras mitigaciones. No hay simulación de movimiento, áreas, daño de armas, efectos de estados ni IA. Aplicar impacto a todos registra el mismo impacto en cada integrante del grupo. Las salvaciones conjuntas se indican en el roller y todos los afectados usan el mismo resultado; el DM aplica sus consecuencias.

La iniciativa se registra por situación. El orden verbal y los enfrentados de Instinto se resuelven con la mesa. Retaliaciones y Acciones Épicas se muestran según los textos de la ficha, sin ejecutarlas automáticamente. El contador de defensa registra una maniobra básica y una reacción por integrante y ronda y bloquea Arrebatado. Una excepción explícita puede declarar `defensa_esbirro`, por ejemplo `{"maniobras_por_ronda":2,"version":"avanzada"}`; el contador y su etiqueta respetan esos valores.

## Crear una ficha

### Ajustar Vigoroso y Duro

En las fichas con salud por golpes, las casillas de **Aguante** permiten activar o desactivar **Vigoroso** y **Duro**, indicar sus cantidades y pulsar **Guardar aguante** sin editar JSON.

- En el catálogo, el ajuste guarda una nueva versión de la ficha para los próximos despliegues.
- En **Integrantes**, el ajuste afecta a todos los miembros de ese grupo y conserva sus golpes y Graves registrados. El catálogo y los otros grupos mantienen su configuración.
- Sin ambos rasgos, la criatura cae con un golpe. Con Vigoroso cae al alcanzar sus golpes, o con una Grave si no tiene Duro. Con Duro cae al alcanzar sus Graves; sin Vigoroso, los golpes que no son Graves no la hacen caer.
- Las fichas con MH conservan salud por heridas y no muestran estas casillas.

### La grieta de WindCutter

El catálogo incluye **Lagarto cebado de grieta**, **Saqueador saurio** y **Hostigador saurio** en Minions y tropas; **Kor-Zath, campeón de la greba rota** en Jefes; y **Mercenario · 50 oro**, **Médico · 30 oro** y **Asistente · 10 oro** en Compañeros. Sus acciones detallan daño, equipo, tratamientos y condiciones particulares. Son perfiles de esta aventura. Los compañeros se vinculan al personaje desde Only DM.

### Edición completa

Only DM permite crear o editar JSON. Se puede copiar uno de los ejemplos y cambiar su ID. Al guardar, el servidor valida los campos y escribe el archivo en la carpeta elegida. Los ID son únicos en todo el bestiario y solo admiten letras minúsculas sin acentos, dígitos, guion y guion bajo.

Campos principales:

| Campo | Contenido |
|---|---|
| `id`, `version`, `nombre`, `perfil` | Identidad; perfil `minion`, `enemigo`, `jefe` o `companero` |
| `atributos`, `combate`, `especialidades` | Mapas de nombre a valor de tirada; no requieren los diez atributos de un PJ |
| `velocidades` | Lista de objetos `tipo` y `valor`, en unidades |
| `sentidos` | Lista de `tipo` y `precision`: `preciso` o `impreciso` |
| `defensas` | `dureza`, mapa `armadura` y `ug` obligatorio para salud por golpes |
| `salud` | `{"tipo":"golpes"}` o `{"tipo":"heridas","maximo":20}` |
| `rasgos` | Lista de objetos con `id`, nombre y descripción; Vigoroso y Duro usan `cantidad` |
| `acciones` | Lista con `id`, `nombre`, `descripcion`, `coste` opcional y `valor` opcional para tirar |
| `retaliaciones`, `acciones_epicas` | Opcionales; listas de opciones con nombre y descripción |

Los grupos conservan una copia de la ficha y su versión al entrar al combate. Editar el catálogo no cambia los enemigos ya desplegados. El estado persiste en la tabla SQLite `npc_grupos`; el control por revisión rechaza ediciones sobre un estado anterior para evitar sobrescrituras entre pestañas.

## Compañeros por ID de personaje

`vinculos.json` es el archivo provisional de asignaciones. Inicialmente está vacío: no se asignan criaturas de prueba a personajes reales automáticamente. Only DM muestra los personajes con sus ID y permite guardar vínculos en ese archivo, o se pueden añadir manualmente:

```json
{
  "version": 1,
  "vinculos": [
    {
      "id": "zombis-del-personaje-1",
      "personaje_id": 1,
      "npc_id": "zombi_demo",
      "cantidad": 2,
      "control": "esclavo",
      "nombre": "Mis zombis"
    }
  ]
}
```

`npc_id` puede apuntar a una ficha de cualquiera de las cuatro carpetas. `control` acepta `leal`, `esclavo` o `marioneta`. Este vínculo es independiente del perfil simplificado de la ficha. Añadir compañeros al combate crea un grupo vinculado; el jugador lo consulta desde Compañeros usando su propio acceso de PJ. Ve las fichas y el estado de sus compañeros y puede tirar por ellos; la edición de heridas y estados pertenece al DM. Quitar un vínculo revoca su visualización, sin borrar el seguimiento del grupo del DM.

## API y comprobaciones

- `/api/dm/npcs`: catálogo, grupos y vínculos; todas las rutas DM exigen `X-Gideon-DM-Token`.
- `POST /api/dm/npcs/catalogo`: guardar statblock.
- `POST /api/dm/npcs/grupos` y `PATCH /api/dm/npcs/grupos/:id`: desplegar y actualizar seguimiento.
- `POST /api/dm/npcs/vinculos`: asignar o quitar un compañero.
- `POST /api/dm/npcs/tiradas`: roller simplificado con las mismas reglas que el roller existente.
- `GET /api/personajes/:id/companeros` y `POST /api/personajes/:id/companeros/tiradas`: solo los vínculos del PJ autenticado.

Los JSON y los archivos de acceso no se sirven como archivos estáticos. Las fichas visibles se entregan mediante las rutas autorizadas.

```powershell
node --test sql/npcs.test.mjs
```

Las pruebas utilizan copias temporales del catálogo y SQLite en memoria; no alteran vínculos ni personajes reales. Comprueban límites de golpes y Graves, acciones compartidas y excepciones, Arrebatado, revisiones, snapshots, aislamiento de jugadores y protección HTTP. Las pruebas HTTP invocan el handler real sin sockets, para funcionar en entornos que bloquean conexiones loopback.

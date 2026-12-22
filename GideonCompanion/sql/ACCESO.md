# Acceso por token de personaje

Cada PJ tiene un token generado por el servidor: prefijo `PJ_` y 32 bytes aleatorios codificados en base64url. No se admite elegir una contraseña ni consultar si un token está ocupado. SQLite impone unicidad y almacena solamente la huella SHA-256 en `personajes_accesos`, separada de los datos de la ficha.

Al crear un personaje, la respuesta de creación entrega `token_acceso`. La pantalla avisa que debe guardarse y ofrece copiarlo. El botón **Copiar token del PJ** también está siempre disponible en la navegación mientras se usa la ficha; copia el token del personaje actual. La aplicación conserva las credenciales en `sessionStorage` de esa pestaña, por lo que puede restaurar la ficha al recargar y copiar el mismo token sin pedirlo otra vez al servidor. Salir limpia esas credenciales y los datos mostrados. Cerrar la pestaña termina ese almacenamiento; el token guardado permite volver a entrar.

`POST /api/acceso` recibe `{ "token": "PJ_…" }` y devuelve sólo id y nombre del PJ correspondiente. Todos los accesos a fichas y sus modificaciones exigen `Authorization: Bearer <token>`. El servidor comprueba la pertenencia antes de consultar o modificar un id. `GET /api/personajes` devuelve únicamente el personaje autenticado; el selector del navegador puede recordar otros personajes que se hayan abierto o creado en esa misma pestaña. No existe una lista pública de fichas.

Un token inválido recibe siempre «Token inválido», sin indicar identidades ni disponibilidad. Los intentos fallidos de ingreso se limitan por dirección de conexión. El token no se acepta en la URL ni se incluye en las lecturas normales de ficha, catálogo o historial. La creación y el catálogo de reglas siguen disponibles antes de entrar.

Quien posee el token puede usar ese PJ. Se mantienen las herramientas existentes de edición de la propia ficha para este test entre amigos; este cambio no crea roles separados de jugador y narrador. La autoría global de Rasgos y sus vínculos de Senda requiere el secreto del servidor `GIDEON_CATALOG_TOKEN`, enviado en `X-Gideon-Catalog-Token`. No es un token de PJ ni se distribuye a los jugadores. La creación de objetos personalizados exige acceso a un PJ.

## Fichas anteriores y recuperación local

La migración 018 guarda `.before-character-access.bak`, genera tokens para los personajes existentes y entrega sus claves iniciales al propietario del servidor en **`sql/gideon_companion.db.initial-character-tokens.json`**. Es un archivo local excluido de Git, no accesible mediante el sitio. Si ya existe al volver a migrar una copia antigua, se conserva y el nuevo archivo lleva un sufijo único. Las nuevas fichas muestran su token en el creador; no se agregan a ese archivo.

El dueño del servidor puede reemplazar una clave perdida con:

```powershell
node sql/character-token.mjs ID_DEL_PERSONAJE
```

El comando muestra el nuevo token e invalida el anterior. No hay una ruta pública para obtener, elegir o regenerar la clave de otro PJ. Las fichas, objetos, XP y progresión existentes se conservan.

BREAKOUT ARCADE — PWA PARA IPHONE

CONTENIDO
- index.html, game.js: juego.
- manifest.webmanifest: instalación como app.
- sw.js: caché para jugar sin conexión.
- icons/: iconos de pantalla de inicio.

IMPORTANTE
Para instalar una PWA en iPhone, los archivos deben estar publicados en una dirección HTTPS.
No basta con abrir index.html desde Archivos.

PUBLICACIÓN GRATUITA CON GITHUB PAGES
1. Crea una cuenta o inicia sesión en https://github.com
2. Crea un repositorio público llamado breakout-arcade.
3. Sube TODOS los archivos y carpetas de este ZIP (no subas el ZIP como un único archivo).
4. En el repositorio, abre Settings > Pages.
5. En Build and deployment, elige Deploy from a branch; Branch: main; Folder: / (root); pulsa Save.
6. Espera a que GitHub Pages publique la web. La dirección será parecida a:
   https://TU-USUARIO.github.io/breakout-arcade/

INSTALAR EN IPHONE
1. Abre esa dirección en Safari (no desde un navegador integrado).
2. Pulsa Compartir.
3. Elige Añadir a pantalla de inicio.
4. Activa “Abrir como app web” si aparece y pulsa Añadir.

Después de abrirla una vez con conexión, el juego queda guardado en caché y puede funcionar sin conexión.

NOTAS
- Es una aplicación web progresiva, no una app nativa distribuida por App Store.
- El récord se guarda en el almacenamiento local del navegador/dispositivo.
- Para actualizar el juego, reemplaza los archivos del repositorio. Si el iPhone conserva una versión antigua, cierra la app y vuelve a abrirla con conexión.

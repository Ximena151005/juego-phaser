# Forest Dash

Runner infinito 2D de bosque hecho con **Phaser 3**. Corre, salta obstáculos, esquiva (o pisa) ranas, cruza suelos de púas y lava usando bases flotantes, junta monedas y compite en un ranking Top 10 guardado en **MySQL**.

- Juego publicado: https://juego-phaser.onrender.com/
- Repositorio: https://github.com/Ximena151005/juego-phaser

## Descripción del proyecto
Forest Dash es el proyecto de la materia de Proyecto de Videojuegos 2D (Ingeniería de Software, 7.º semestre, Unidad regional Guamúchil, Universidad Autónoma de Occidente), con el maestro Jorge Sandoval Leal. El explorador corre solo y el jugador decide cuándo saltar. Cada partida cuenta con 3 vidas y 3 niveles (bosque de día, atardecer de otoño y noche de luciérnagas). La progresión de nivel ocurre cada 1700 metros y la velocidad máxima es de 950 px/s. El tercer nivel es infinito y la partida termina al perder las tres vidas.

## Participantes
| Integrante | Matrícula | Rol |
|---|---|---|
| Ximena Salazar Sánchez | 23060244 | Programación del juego (escenas, mecánicas, niveles, puntuación) |
| Fabiola Segundo Garcia | 23060043 | Servidor, API, base de datos MySQL, programación y documentación |
| Zaili Mafidemia Solana Uraga | 23060235 | Arte, interfaz y audio |

## Tecnologías, versiones y requisitos previos
| Tecnología | Versión | Uso |
|---|---|---|
| Phaser | 3.80.1 (se carga desde cdnjs) | Motor del juego |
| Node.js | 18 o superior | Servidor y API |
| Express | ^4.19.2 | Rutas de la API y archivos del juego |
| mysql2 | ^3.11.0 | Conexión con MySQL |
| dotenv | ^16.4.5 | Lectura del archivo `.env` |
| MySQL / MariaDB | 8 / 10.4 o superior | Base de datos del ranking |

Requisitos previos: **Git**, **Node.js 18+** (incluye npm), un servidor **MySQL 8 / MariaDB** y un navegador moderno (Chrome, Edge, Firefox o Safari) con conexión a Internet (Phaser y la tipografía vienen de un CDN).

## Pasos para descargar, configurar y ejecutar
1. Descarga el proyecto:

        git clone https://github.com/Ximena151005/juego-phaser.git
        cd juego-phaser

2. Instala las dependencias:

        npm install

3. Crea tu archivo de configuración a partir de la plantilla y escribe en él los datos de tu MySQL (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `PORT`):

        copy .env.example .env        (Windows)
        cp .env.example .env          (macOS / Linux)

4. Crea la base de datos, las tablas y la vista, con **una** de estas opciones:
   - `npm run setup`
   - o importa `base_de_datos/mysql.sql` en MySQL Workbench / phpMyAdmin.
5. Arranca el juego:

        npm start

6. Abre http://localhost:3000

> El juego no se puede abrir con doble clic en `index.html`: las imágenes y el ranking necesitan el servidor.
> En PowerShell, si `npm` está bloqueado, usa `npm.cmd` (por ejemplo `npm.cmd start`).

## Controles del juego
| Acción | Teclado | Mouse / toque |
|---|---|---|
| Saltar | Barra espaciadora | Clic o toque (mantener = salto más alto) |
| Pausar / reanudar | P o Esc | Botón de pausa II y botón CONTINUAR |
| Silenciar / activar sonido | M | Botón del altavoz |

El explorador corre de forma automática: no hay control horizontal.

## Reglas
- 3 vidas; cada golpe quita una y da 1.5 s de invulnerabilidad.
- **Obstáculos** del suelo (troncos, rocas, tocones): se saltan.
- **Rana enemiga**: de lado quita una vida; **pisada desde arriba** se vence y da 50 puntos.
- **Suelo peligroso** (púas o lava): hay que cruzarlo saltando por las bases flotantes.
- **Fuego** sobre algunas bases y **nido de dragones** que vuela de lado a lado: tocarlos quita una vida.
- La velocidad sube todo el tiempo y cada nivel empieza más rápido.
- **Puntos = metros + 10 × monedas + 50 × ranas pisadas** (tope de 100 000).

## Configuración de la nube sin exponer secretos
- Todas las credenciales viven **solo** en el archivo `.env`, que está en `.gitignore` y nunca se sube al repositorio. En GitHub solo está `.env.example`, sin datos reales.
- En el hosting (producción) no se sube el `.env`: las mismas variables (`PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) se capturan en el panel de variables de entorno del servicio, con datos distintos a los de desarrollo.
- El navegador nunca se conecta a MySQL: solo conoce `POST /api/partidas` y `GET /api/ranking`. El servidor valida alias, puntos y nivel, usa consultas con parámetros y limita a 20 guardados por minuto por IP.
- El servidor solo publica `index.html` y las carpetas `codigo/`, `recursos/` y `Musica/`; el `.env` y `servidor/` no se pueden pedir por URL.
- Se recomienda un usuario de MySQL con permisos mínimos; el bloque para crearlo viene comentado al final de `base_de_datos/mysql.sql`.
- El juego publicado usa HTTPS y llama a la API con la ruta relativa `/api`.

## Cómo ejecutar las pruebas y verificar el ranking
**Pruebas automáticas** (usan datos simulados, no necesitan MySQL):

    npm test

Se ejecutan `configuracion.test.js`, `nube.test.js` y `servidor.test.js` con `node --test`. En la última ejecución se aprobaron las 46 pruebas.

**Verificar el ranking:**
1. Con el servidor encendido, abre http://localhost:3000/api/ranking. Debe responder `200` con una lista como `[{"alias":"Abi","puntos":6918}, ...]` (hasta 10 elementos).
2. Juega una partida con un alias, pierde las 3 vidas y revisa que la pantalla de resultados muestre "Puntuación guardada" y tu alias en el Top 10.
3. Cierra y vuelve a abrir el juego: el Top 10 debe seguir ahí (persistencia).
4. En MySQL: `SELECT * FROM ranking_top10;`
5. Prueba sin conexión: apaga el servidor y juega; el juego avisa "Sin conexión: puntuación no guardada" y no se cierra.

## Limitaciones conocidas
- La puntuación la calcula el navegador, así que un jugador podría enviar datos manipulados; el servidor solo rechaza valores fuera de rango.
- No hay cuentas de usuario: el alias es único (sin distinguir mayúsculas) y alguien podría usar el alias de otra persona.
- El límite de 20 guardados por minuto se cuenta por IP; detrás del proxy de un hosting varios jugadores podrían compartir IP.
- Es compatible con computadoras y dispositivos móviles mediante controles de teclado, mouse y pantalla táctil.
- Si se pierde la conexión durante una partida el jugador puede seguir jugando, pero el almacenamiento y consulta del ranking pueden verse afectados.

## Estructura de carpetas
- `index.html`: página del juego
- `codigo/`: el juego en el navegador (`configuracion.js`, `nube.js`, `interfaz.js`, `sonidos.js`, `principal.js` y `escenas/`)
- `servidor/`: API y servidor (`servidor.js`, `preparar-bd.js`)
- `base_de_datos/`: `mysql.sql` (tablas y vista)
- `pruebas/`: pruebas automáticas
- `recursos/`: imágenes que usa el juego
- `Musica/`: pista de fondo
- `.env.example`, `.gitignore`, `package.json`, `CHANGELOG.md`

## Créditos y licencias de recursos externos
| Recurso | Uso | Autor / fuente | Licencia |
|---|---|---|---|
| Phaser 3.80.1 | Motor del juego | Phaser Studio | MIT |
| Fredoka | Tipografía | Google Fonts | SIL Open Font License 1.1 |
| Node.js, Express, mysql2, dotenv | Servidor y API | Proyectos de código abierto | MIT / BSD-2-Clause |
| Personaje, rana y dragones | Sprites | Magnific (plataforma de juego) | Según la licencia de la fuente |
| Música de fondo (`Musica/musica_fondo.mp3`) | Menú, juego y resultados | Pixabay, "Game Music Loop 7", XtremeFreddy | Pixabay Content License |
| Efectos de sonido (6 efectos) | Salto, moneda, pisotón, golpe, cambio de nivel y fin | Generados por código (`codigo/sonidos.js`) | Proyecto Forest Dash, sin licencia de terceros |

Fondos, plataformas, obstáculos y demás recursos gráficos: ver la sección 5.6 de la documentación. Documentación completa del proyecto: `Forest_Dash_Documentacion.docx`.
# Registro de cambios (CHANGELOG)

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).
Las fechas son las del cronograma y de las evidencias de la documentación.

## [2.0.0] - 2026-12-02 (entrega final)
### Agregado
- README.md completo: descripción, participantes, tecnologías y versiones, instalación, controles, configuración de la nube sin secretos, pruebas, verificación del ranking, limitaciones y créditos.
- CHANGELOG.md (este archivo).
- Flujo de ramas (`main`, `develop`, `feature/*`, `fix/*`, `docs/*`) y seguimiento con Issues y Projects.
- Botón CONTINUAR en la pantalla de pausa, compatible con dispositivos móviles y computadoras.
- Controles táctiles para reanudar la partida.
### Cambiado
- `.gitignore` ampliado: `.env.*` (con excepción de `.env.example`), registros, cobertura, archivos del sistema y del editor, respaldos.
- Reducción de la distancia necesaria para cambiar de nivel, de 2000 a 1700 metros.
- Ajuste de la velocidad del tercer nivel para mejorar la jugabilidad.
- Actualización de los controles del juego en el README.md.
### Corregido
- Se eliminó del repositorio el archivo `.evn` (nombre mal escrito de `.env`) y se cambiaron las credenciales de MySQL (INC-01).
- Actualización de las pruebas automatizadas para verificar los nuevos valores de velocidad y distancia de los niveles.

## [1.5.0] - 2026-11-24
### Agregado
- Marcador de **récord personal** en pantalla durante la partida (SC-01, `codigo/escenas/juego.js`).

## [1.4.0] - 2026-11-18
### Agregado
- Pruebas automáticas con `node --test` (46 pruebas): configuración, módulo `nube.js` y API.
### Corregido
- DEF-01 a DEF-03 en `servidor/servidor.js`: se rechazan puntos nulos, no numéricos y niveles que no sean números enteros entre 1 y 3. Resultado: 41/46 → 46/46 pruebas aprobadas.

## [1.3.0] - 2026-11-11
### Agregado
- API REST en Node.js/Express (`POST /api/partidas`, `GET /api/ranking`) y base MySQL (`jugadores`, `partidas` y vista `ranking_top10`).
### Cambiado
- La base de datos en la nube es MySQL (en lugar de Supabase).

## [1.2.0] - 2026-11-04
### Agregado
- Sonido y música: pista de fondo de Pixabay y 6 efectos generados por código (`codigo/sonidos.js`); silencio con la tecla M o el botón del altavoz.

## [1.1.0] - 2026-10 / 2026-11 (prototipo)
### Agregado
- Plataformas flotantes desniveladas, fuego sobre las bases y nido de dragones que quita una vida.
### Cambiado
- Escenario de bosque; lava nueva sobre las plataformas y púas más pequeñas.

## [1.0.0] - 2026-10-14
### Agregado
- Primer prototipo jugable de Forest Dash (runner infinito con Phaser 3): salto, 3 vidas, obstáculos, ranas, 3 niveles y puntuación.

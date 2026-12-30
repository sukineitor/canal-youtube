---
name: videos-canal
description: Crea shorts animados verticales en español (30-60 s) para el canal de YouTube del usuario, a partir de su historia (construcción, pollería, máquinas en la calle, software con IA, Kova Store). Úsala cuando pida un video, short, guion o ideas para su canal.
---
# Videos del canal

1. Escribe un guion en `guiones/NN-tema.json` (copia uno existente). 65-85 palabras (25-30 s), 6-8 escenas, primera frase = gancho, y `gancho` es el rótulo en pantalla de la primera escena. `miniatura` define portada (dibujo, t, dy, texto en 2 líneas). `publicar` es la fecha. `ritmo` (opcional, 0.88) es la velocidad: menor = más rápido; por debajo de 0.85 se pierden palabras. Primera persona, español peruano sencillo, frases cortas.
2. Revisa el diseño: `SOLO_HOJA=1 ./crear.sh guiones/NN-tema.json` y mira `.tmp/NN-tema.png`.
3. Renderiza: `./crear.sh guiones/NN-tema.json`. Salen en `videos/`: MP4 1080x1920, portada JPG, subtítulos SRT y título/descripción/etiquetas TXT.
4. Muestra el video y espera el visto bueno antes de subirlo.

Requisitos: ffmpeg, node con playwright (Chromium), python3. La voz se descarga sola la primera vez.
Voces: `es_MX-ald-medium` (grave, por defecto) y `es_MX-claude-high` (más aguda), como segundo argumento de `crear.sh`.
Si la voz pronuncia mal un nombre, agrégalo a `DICE` en `motor/audio.py`.
`audio.py` admite cifras, pero suenan mejor escritas en palabras.

## Dibujos disponibles (`"dibujo"`)
obra, muro, afiliados, polleria, maquina, codigo, humo, cierre (acepta `"rotulo"`), rueda, numero, monedas, barras, racha, balanza, tope, local, logo (Kova Store), catalogo, chat, pago, camion, aromas, casa, dia, cuaderno, robot, error, plano, enlace.
Para uno nuevo, agrega una función `(t, d, escena)` a `D` en `motor/dibujos.js`. Acción entre y=250 y y=1300; los subtítulos van en y≈1460.

## Reglas
- No inventar datos de la vida del usuario (fechas, montos, logros). Si falta uno, preguntar.
- No mostrar, nombrar ni enlazar plataformas de juego con dinero real. Hablar de probabilidad o de programación sí se puede, como contenido educativo.
- En perfumes, no usar marcas ajenas ni presentar un "inspirado en" como original.
- No prometer ingresos.

## Videos largos en 3D (carpeta `3d/`, horizontales, 2-3 min)
1. Escribe la letra o el guion en `3d/cancion.json`. Cada parte tiene escena `e`, modo `m` (`verso`, `coro` afinado o `habla`) y líneas `l`. Solo hechos reales confirmados por Leo.
2. `python 3d/cancion.py 3d/cancion.json .tmp/ID` crea voz, música y tiempos (necesita `piper-tts numpy pyworld "setuptools<81"`).
3. `node 3d/render3d.mjs .tmp/ID .tmp/ID/hoja.jpg --hoja 5,20,40` saca fotogramas para revisar. Míralos antes del render completo.
4. `node 3d/render3d.mjs .tmp/ID videos/ID.mp4` crea el video. Con `--mini` en lugar de `--hoja` crea la miniatura.

Escenas disponibles: calle, obra, muro, escalera, afiliados, polleria, maquinas, perfumes, noche, bloques, cerro, concierto, final. El personaje es una caricatura de Leo, no una copia realista de su cara.

## Shorts en 3D (formato principal desde el 24 dic 2026)
Guion en `guiones/ID.json` con `"motor":"3d"`, `ritmo` .96 y `musica` .6. Cada escena lleva:
- `set`: neon, cielo, rosa, verde, rojo u obra (fondo).
- `lay`: `cara` (primer plano), `panel` (pantalla arriba) o `movil` (celular al lado).
- `panel`: `['paso',n,TÍTULO,icono]`, `['error',n,TÍTULO,icono]`, `['chat',pregunta,respuesta]`, `['lista',TÍTULO,[3 textos]]`, `['compara',0|1,texto]`, `['onda']`, `['codigo']` o `['codigo','anuncio']`, `['web']`, `['anuncio']`, `['carpeta']`, `['subir']`, `['cuenta',[[rótulo,valor],[rótulo,valor]]]`. Con `movil`: `['webmovil']` o `['enlace']`. Iconos: libro, nube, candado, web, moneda, robot.
- Opcionales: `casco:1`, `malla:1` (muestra el muñeco en líneas).

Pasos: `python motor/audio.py guiones/ID.json .tmp/ID`, revisar con `node 3d/render3d.mjs .tmp/ID .tmp/ID/h.png --hoja 2,6,10`, luego `node 3d/render3d.mjs .tmp/ID videos/ID.mp4` y `... videos/ID.jpg --mini`.
En la voz escribe "inteligencia artificial", no "IA": la voz pronuncia mal la sigla.

## Paper cutout (formato principal desde el 27 dic 2026)
Guion con `"motor":"papel"`, `musica` .55. Cada escena: `set` (neon, rosa, verde, rojo, cielo, noche, obra, pollo, calle), `lay` (`cara`, `panel`, `movil`), `panel` `[objeto, ...datos]` y opcionales `casco`, `mandil`, `triste`, `partes`, `rotulo`.
Objetos en `papel/objetos.js`: paso, error, chat, lista, compara, onda, codigo, web, anuncio, carpeta, subir, cuenta, reloj, cemento, pollos, maquina, cuaderno, casa, plano, muro, tienda, logo, catalogo, pago, camion, aromas, ruleta, monedas, barras, racha, balanza, tope, robot, elige, boton. Con `movil`: webmovil, enlace.
Cada pieza se guarda por clave: usa claves únicas o saldrá la figura equivocada.
1. Voz: `python motor/voz.py guiones/ID.json` con `MODELOS` apuntando a la carpeta que tiene `mb/` (Qwen3-TTS-12Hz-1.7B-Base de Hugging Face, unos 4,5 GB; paquetes: torch CPU, qwen-tts, faster-whisper, soundfile). Voz sintética inventada; referencia en `recursos/voz-leo.wav`. Avisa con "revisar" si una frase no se entiende.
2. Revisar: `node papel/render.mjs .tmp/ID .tmp/ID/h.png --hoja 2,6,10`.
3. Video y miniatura: `node papel/render.mjs .tmp/ID videos/papel/ID.mp4` y `... videos/papel/ID.jpg --mini`.
Fuentes Lilita One y Fredoka (licencia OFL).

Objetos de analíticas: `["app","815"]` (con `movil`; el número debe ser real) y `["atrapa"]` (barra de porcentaje visto).

## Ludo de Papel (juego gratis)
Sin registro, recargas, apuestas ni premios: se puede promocionar en el canal. No enlazar desde él a sitios de juego con dinero real.
Probar: `node juego/prueba.mjs`. Armar: `node juego/arma.mjs CARPETA ludo-de-papel.netlify.app` y publicar esa carpeta en Netlify (sitio ed70377b-8f98-4edf-b976-5b9c65527deb).
Objetos para shorts: `ludo`, `dado`, `direccion` (dos trozos de la dirección).

## Repositorio
https://github.com/sukineitor/canal-youtube. Trátalo siempre como público: nada de claves, montos, notas privadas ni datos de clientes.

## Variar para que no parezca hecho en serie

YouTube no monetiza lo repetitivo o de plantilla. En cada tanda:

- `"estilo"` cambia la base musical: 0 piano suave, 1 marimba, 2 aire de cumbia, 3 guitarra. No repitas el mismo dos días seguidos.
- Fondos nuevos: `andes` y `mercado`. Paneles nuevos: `yapeo`, `movs`, `igual`, `codigo6`, `llave`, `reparte`, `capasweb`, `afiche`, `meses`, `cliente`.
- Agrega dibujos propios del tema y cambia el orden de las escenas.
- Si al renderizar sale `CHOQUE de clave`, dos dibujos distintos usan el mismo nombre: cámbialo antes de seguir. Revisa también fotogramas del MP4 final, no solo la hoja previa.

## Lo que dicen los datos (30 dic 2026)

- Los 15 shorts más vistos del canal (2023 a 2025) duran de 9 a 21 s y se ven en promedio entre el 90 y el 144 %. Los de 24 a 27 s de esta etapa: 42 a 70 %.
- La hora no separa los buenos de los malos: esos 15 salieron a cualquier hora.
- La gente se va entre el segundo 4 y el 10. El primer segundo debe traer el dibujo principal, no solo la cara.
- El público es de México, Argentina y EE. UU.; Perú es una parte pequeña. Evita títulos que solo se entiendan en Perú.
- Prueba en marcha (2 al 10 ene): cortos de 10 a 14 s (`-corto`, 3 escenas, el final engancha con el inicio) contra los de 22 a 25 s. Compara % visto y vistas.

## Lo que hicieron canales parecidos (consultado el 30 dic 2026 con la API de YouTube)

- 21 de 30 shorts nuevos en español de finanzas y acertijos, los más vistos de cada búsqueda, están entre 1.000 y 2.000 vistas. Leo tiene 1.108, 1.336 y 1.049: es lo normal al empezar, no un castigo.
- Palo Finanzas: consejos y "cuánto gana un negocio" de septiembre a noviembre, 18 a 1.287 vistas. Desde el 6 de diciembre cuenta historias reales con giro ("Quemaba billetes porque salían más baratos que la leña"): la mayoría de 21.000 a 75.000 y una de 228.847. Desde el 23 de diciembre bajó otra vez a 1.000 a 4.000: el formato se gasta.
- Acertijos | ¿Qué prefieres?: acertijos puros, 92 a 1.666. "Imagina que..." con dilema: 119.139, 91.501, 39.506 y 36.484, aunque muchos siguieron en 1.500 a 2.500.
- Tomtim: "¿Un millón o...?" llegó a 142.934; repetido a diario cayó a 1.000 a 3.000.
- Joan Explain: países latinos. 451.160 vistas y 2.154 comentarios en uno.
- Esos ganadores duran de 40 a 75 s. O sea: ser corto NO es la clave por sí solo; lo es la historia, el giro o la pregunta que obliga a opinar.
- Solo se ven los que funcionaron y no sabemos su retención: son pistas, no pruebas.

Reglas que salen de aquí:
1. Menos "3 consejos" y más historia real con giro, dilema de dinero y países. El dato siempre con fuente.
2. Un formato no se repite más de 2 veces por semana.
3. Título: hecho raro + incógnita, sin jerga de un solo país.
4. Adsterra y "cómo hacer X", máximo 1 o 2 por semana.
5. Compara tres grupos: cortos (9 a 12 s), historias y dilemas (17 a 35 s) y consejos (22 a 27 s).

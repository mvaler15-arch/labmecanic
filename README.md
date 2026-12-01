# LabMecànic — Laboratori de màquines simples

Aplicación web educativa (en catalán) para enseñar palancas, poleas y plano inclinado en la ESO.
Es HTML + CSS + JavaScript (módulos ES) **sin dependencias ni paso de compilación**: los archivos se suben tal cual a GitHub Pages.

## Publicar en GitHub Pages

1. En github.com, crea un repositorio nuevo (por ejemplo `labmecanic`), público.
2. **Add file → Upload files** y arrastra **todo el contenido** de esta carpeta (no la carpeta en sí: `index.html` tiene que quedar en la raíz del repositorio). Pulsa *Commit changes*.
3. **Settings → Pages → Build and deployment**: *Source* = «Deploy from a branch», *Branch* = `main` y carpeta `/ (root)`. Guarda.
4. En uno o dos minutos la web estará en `https://TU-USUARIO.github.io/labmecanic/`. Ese es el enlace que puedes publicar en Classroom.

Todas las rutas son relativas y la navegación usa `#/…`, por lo que funciona en un subdirectorio de GitHub Pages.

**Al actualizar archivos:** ejecuta `node tools/build-sw.mjs` antes de subirlos (actualiza la lista y la versión de la caché sin conexión). Si no lo haces, la web funciona igual, pero los alumnos pueden ver la versión anterior hasta la segunda carga.

## Ejecutar en local

```bash
python3 -m http.server 8000     # o: npm start
# abre http://localhost:8000
```

No basta con abrir `index.html` con doble clic: los módulos ES necesitan un servidor.

## Pruebas del motor físico

```bash
node --test tests/physics.test.mjs   # o: npm test  (Node 18 o superior)
```

20 pruebas (motor físico y banco de actividades), incluidos los 8 casos de referencia del encargo (palanca 25 N, polea fija 100 N, móvil 50 N, polipasto de 4 ramales 25 N, plano 5 m / 1 m → 20 N, trabajo 100 J, plano de 30° → 50 N, equilibrio estático).

## Estructura

```
index.html              Entrada
manifest.webmanifest    PWA
sw.js                   Service worker (sin conexión, caché versionada)
css/styles.css          Sistema de diseño (tema claro/oscuro, alto contraste, niveles)
js/app.js               Router por hash y cabecera
js/state.js             Preferencias y progreso (solo localStorage)
js/physics/             Motor físico independiente (SI, g = 9,81)
  lever.js  pulley.js  incline.js  units.js
js/scenes/              Simulaciones SVG (usan el motor, no calculan nada por su cuenta)
js/views/               Pantallas (inicio, módulos, actividades, demostraciones, formulario…)
js/data/                Contenido educativo separado de la interfaz (actividades, demostraciones, fórmulas)
js/ui/                  Utilidades DOM/SVG y controles reutilizables
tests/physics.test.mjs  Pruebas unitarias
tools/build-sw.mjs      Regenera la lista de caché del service worker
```

Para añadir un módulo nuevo (rueda y eje, engranajes…): motor en `js/physics/`, escena en `js/scenes/`, vista en `js/views/` y una entrada en el `switch` de `js/app.js`.

## Estado del proyecto

### Hecho (fase 1 y parte de la 2)
- Sistema de diseño, código de colores constante, modo claro/oscuro, alto contraste, tamaño de texto, reducción de animaciones, navegación por teclado y equivalentes a arrastrar (deslizadores y flechas).
- Tres niveles (Visual · ESO · Avançat) que cambian de verdad los controles, las fórmulas y las fuerzas visibles. Lectura en voz alta en el nivel Visual.
- **Palancas:** introducción con elementos seleccionables y animación; laboratorio con fulcro, carga y potencia arrastrables, longitud de la barra, masa, modo automático/manual, sentido de la fuerza, estados (equilibrio / levanta / no levanta / gira en sentido contrario), animación por momento resultante con topes en el suelo, flechas a escala común, cotas automáticas, ecuación (fórmula, sustitución, paso a paso) y barras de momentos. Avanzado: ángulo de la fuerza y hasta 3 cargas. Página de los tres géneros con pregunta de comprensión.
- **Poleas:** fija, móvil, móvil+fija y polipastos de 3 a 6 ramales con recorrido de cuerda real; poleas que giran, cuerda que se desplaza de forma coherente, ramales sustentantes numerados, cuerda recogida, trabajo de entrada y salida. Avanzado: rendimiento.
- **Plano inclinado:** vértice arrastrable con modos altura fija / longitud fija / libre, geometría siempre coherente, bloque arrastrable, dinámica con rozamiento estático y cinético, fuerzas activables (peso, F, componentes, normal, rozamiento), trabajo y rendimiento.
- 5 preguntas de predicción («prediu i comprova»).
- 15 demostraciones guiadas generadas con las simulaciones (reproducir, pausar y manipular, pasos, velocidad, etiquetas, pantalla completa, teclado).
- Formulario con 9 fórmulas, condiciones de uso, ejemplo y calculadora que despeja la variable elegida.
- **41 actividades** (`js/data/activities.js`) en tres niveles, con la notación del dossier del alumnado (i = R/F; polispast F·2·n = R con n politges mòbils; torn F·l = R·r; rampa F·l = R·h; caragol; treball, potència i rendiment): 38 problemas de cálculo contextualizados, con corrección automática, aviso sobre el error cometido y solo el resultado final (sin el procedimiento); esquemas en algunos problemas (en otros, el alumnado debe hacerlo); clasificación de palancas con 9 fotografías reales de Wikimedia Commons en orden aleatorio; clasificación palanca/roda/pla inclinat y preguntas de conceptos. Cada actividad se puede marcar como hecha y queda guardada en el navegador; se puede descargar y recuperar una copia del progreso.
- Todos los controles deslizantes permiten escribir el valor exacto con el teclado.
- Enlaces que comparten una configuración exacta, progreso local con insignias, PWA sin conexión.

### Pendiente (fases siguientes)
- Ilustraciones detalladas de objetos reales (tijeras, carretilla…) con esquema superpuesto y galería de 25 máquinas del entorno.
- Comparadores lado a lado (de palancas, de sistemas de poleas y de rampas).
- Constructor libre de sistemas de poleas.
- Variantes numéricas aleatorias de los ejercicios y retos de ingeniería sobre la simulación.
- Cuaderno de laboratorio con tablas, gráficos y exportación a PDF.

## Privacidad
Sin cuentas, sin analítica y sin servidores externos. Las preferencias y el progreso se guardan solo en el navegador de cada dispositivo.

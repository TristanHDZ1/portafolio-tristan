---
title: "Un Equipo de 5 Agentes en Claude Code (y un Mapa en Tiempo Real para Verlos Trabajar)"
author: "Tristan Javier Cruz"
pubDatetime: 2026-12-15T21:00:00Z
slug: "equipo-de-agentes-claude-code"
featured: false
draft: false
tags:
  - ia
  - agentes-ia
  - claude-code
  - arquitectura
description: "Cómo diseñé un equipo de 5 subagentes con roles fijos (receptor, arquitecto, dev, qa, prod) en Claude Code, y un panel en tiempo real —el Mapa de Agentes— para verlos trabajar sin gastar un solo token extra."
---

Un solo prompt gigante para "hazme la aplicación completa" funciona para una demo. Para un proyecto real, con decisiones de arquitectura, código, pruebas y revisión de producto, necesitas algo más parecido a un equipo: roles fijos, un orden de trabajo y la posibilidad de **ver qué está haciendo cada quién**. Eso es exactamente lo que construí: un equipo de 5 subagentes en Claude Code con responsabilidades separadas, y un panel propio —el **Mapa de Agentes**— para observarlos en tiempo real sin que la observación en sí misma cueste un solo token.

## Parte 1: el equipo de 5 agentes

Cada agente vive como un archivo en `~/.claude/agents/`, con un rol, un modelo y un set de herramientas fijo. Nada de "un agente que hace todo": cada uno solo puede tocar lo que su rol necesita.

| Agente | Modelo | Hace | No hace |
|---|---|---|---|
| **Receptor** | Haiku | Clasifica la petición, especifica el alcance conmigo, reparte el trabajo | Nunca escribe código |
| **Arquitecto** | Opus | Diseña: carpetas, clases, flujo de datos, decisiones con su motivo | Solo edita documentación, no código |
| **Dev** | Sonnet | Implementa siguiendo el diseño, valida entradas, prueba cada paso | No hace commit ni push sin orden explícita |
| **QA** | Sonnet | Convierte criterios de aceptación en pruebas, reporta bugs con evidencia | No corrige el código ni usa datos de producción |
| **Prod** | Sonnet | Compara lo pedido contra lo entregado, revisa estándares (WCAG, OWASP) | No cambia código; el veredicto final es mío |

**Por qué el modelo cambia por rol:** clasificar una petición ("¿esto es una duda, una tarea chica o un proyecto completo?") no necesita razonamiento profundo — Haiku lo resuelve rápido y barato. Diseñar la arquitectura de un sistema sí se beneficia de más capacidad de razonamiento, así que ahí reservo Opus. Implementar, probar y revisar son tareas donde Sonnet da el mejor balance de costo y calidad. Pagar el modelo más caro en la tarea que realmente lo necesita —y no en todas— es, en la práctica, la diferencia entre un equipo de agentes que es viable económicamente y uno que no.

### Cómo se coordinan sin hablar directamente entre ellos

Ningún subagente me puede preguntar nada. Si un agente se atasca, termina su turno con una línea exacta:

```text
PREGUNTA PARA ARQUITECTO: ¿el endpoint de pagos debe ser idempotente
o el cliente se encarga de no reintentar?
```

El Receptor es el único que me habla a mí. Lee esa pregunta, me la hace, y lleva mi respuesta de vuelta. **Por qué se hace así:** sin esta regla, cualquier subagente podría interrumpirme en cualquier momento, y yo terminaría atendiendo cinco conversaciones paralelas en vez de una. Con la regla, siempre hay un solo punto de entrada y salida — como un product manager que filtra antes de escalar.

La memoria compartida entre agentes es un archivo Markdown versionado, no el contexto de un chat:

```text
docs/tareas/2026-12-15-checkout-con-cupones.md
```

Cada agente escribe su propia sección (Diseño, Desarrollo, Pruebas y bugs, Revisión final) y lee las anteriores antes de empezar. **Por qué un `.md` y no solo contexto de conversación:** el contexto de un chat se pierde entre sesiones y no es auditable; un archivo en el repositorio sí. Cualquiera del equipo —humano o agente— puede abrir ese archivo seis meses después y entender exactamente qué se decidió y por qué, con historial de Git incluido.

```yaml
---
name: arquitecto
description: Define arquitectura, explica cómo funciona el sistema y por qué.
model: opus
tools: Read, Glob, Grep, Bash, Write, Edit, WebSearch, WebFetch
---
```

## Parte 2: el panel — Mapa de Agentes

Quería ver el equipo trabajando sin que *ver* costara nada. La regla de diseño fue tajante: **el panel nunca llama al modelo ni hace una sola petición a la API.** Toda la información sale de datos que Claude Code ya genera por su cuenta.

### De dónde salen los datos

1. **Hooks de Claude Code** (`SessionStart`, `PreToolUse`, `PostToolUse`, `SubagentStart`, `SubagentStop`, `Stop`) — cada uno es un script que corre en milisegundos y agrega una línea a un archivo `.jsonl`:

```json
{"ts":"2026-12-15T21:07:43Z","session":"a91f","event":"PostToolUse","tool":"Write","agent":"arquitecto","model":"opus","desc":"docs/tareas/2026-12-15-mapa.md"}
```

2. **Los transcripts** que Claude Code ya guarda en `~/.claude/projects/` — de ahí sale el conteo real de tokens (entrada, salida, caché leída y escrita) por agente.
3. **Las definiciones de los agentes** (`name`, `description`, `model`, `tools`) — tanto los míos como los integrados de Claude Code (`general-purpose`, `Explore`, `Plan`...).

Un servidor Node sin dependencias en `http://localhost:4317` (solo en `127.0.0.1`, validando el header `Host`) lee esos archivos, los combina y empuja los cambios al navegador con **Server-Sent Events**. Todo en una sola página HTML/CSS/JS, sin frameworks.

> **Por qué hooks de tipo `command` y no un MCP o una skill:** un hook `command` es un proceso del sistema operativo que corre y termina — no tiene forma de llamar al modelo aunque quisiera. Un MCP o una skill sí podrían, en teoría, consumir tokens. Restringir el panel a hooks es lo que hace que la regla de "cero tokens" sea una garantía estructural y no una promesa de que "no lo voy a usar para eso".

## Así se ve

![Panel principal del Mapa de Agentes: orquestador, herramientas usadas, agentes disponibles y tarjetas de cada agente con su sprite, modelo y estado](./assets/mapa-panel-principal.png)

Arriba, el **orquestador** (el agente principal de la conversación, con su propio sprite y color según el modelo — naranja para Opus, azul para Sonnet, morado para Haiku) muestra qué porcentaje de los tokens de la sesión le corresponden a él directamente, frente al resto del equipo. Debajo, las **herramientas** más usadas con su conteo (en esta sesión, `Bash` domina con 30 llamadas), y los **agentes disponibles**, separados entre los míos (arquitecto, dev, prod, qa, receptor) y los integrados de Claude Code.

La sección de **agentes en ejecución** es donde está el verdadero "mapa": una tarjeta fija por agente —no una por cada vez que se le llama—, conectadas entre sí con líneas punteadas a modo de organigrama. Cada tarjeta acumula sus tareas, su tiempo activo y su estado (en reposo, trabajando, esperando, terminado, con error), aunque el agente no haya hecho nada todavía en esa sesión.

![Donut de reparto de trabajo por tokens y registro de sesión con cada línea de actividad de los agentes](./assets/mapa-reparto-y-registro.png)

Abajo, una **dona** reparte el trabajo entre agentes — por tokens o por tiempo activo, con un botón para alternar entre ambas vistas — y un **registro** muestra, línea por línea, qué hizo cada agente: desde `navigate` hasta `SubagentHandback`, con hora y color según el modelo.

![La misma dona de reparto, ahora medida por tiempo activo en vez de tokens](./assets/mapa-reparto-tiempo.png)

## Las animaciones

Todo el movimiento es CSS y `requestAnimationFrame` — nada de librerías de animación. Cada agente tiene un sprite pixel-art que reacciona a su estado real:

- **En reposo:** respira (una escala sutil, en bucle).
- **Leyendo o buscando:** camina.
- **Ejecutando o escribiendo:** teclea.
- **Esperando a otro agente:** parpadea.
- **Al terminar una tarea:** salta, con un pequeño confeti.
- **Con un error:** tiembla en rojo.

Cuando el orquestador le manda trabajo a un agente, un pequeño "sobre" viaja por las líneas punteadas hasta su tarjeta; cuando el agente termina, regresa una "caja" con el resultado. A más porcentaje de trabajo acumulado, más rápido se anima el sprite, y el agente con mayor carga recibe un halo sutil. Todo respeta `prefers-reduced-motion` — si lo tienes activado, los estados cambian sin transición, solo el dato cambia.

## ¿Para qué sirve esto en proyectos complejos?

No es solo "más bonito que un log de terminal". En un proyecto que dura semanas, con varias personas (o varios agentes) tocando el mismo código, este patrón resuelve problemas reales:

- **Contexto limpio por rol.** El Dev nunca carga en su contexto la discusión completa de arquitectura — solo la sección de Diseño que le corresponde. Menos contexto irrelevante es, literalmente, menos probabilidad de que el modelo "alucine" sobre algo que no necesitaba saber.
- **Un humano sigue aprobando cada puerta.** El Receptor espera mi "sí" antes de repartir trabajo; Prod da un veredicto, pero la aceptación final es mía. En un momento donde los agentes son cada vez más autónomos, mantener puntos de aprobación explícitos no es burocracia — es la diferencia entre "el agente decidió" y "yo decidí, con ayuda del agente".
- **Auditoría real.** El archivo `docs/tareas/*.md` más el registro del panel reconstruyen, meses después, quién decidió qué y cuándo — útil para onboarding, para postmortems, y en cualquier contexto donde alguien vaya a preguntar "¿por qué está hecho así?".
- **Costo controlado por diseño, no por disciplina.** Enrutar la clasificación barata a Haiku y reservar Opus solo para arquitectura no es una optimización que dependa de que yo me acuerde de hacerla — está en la configuración del agente.
- **Observabilidad sin fricción.** Un *tech lead* puede abrir `localhost:4317` a media tarde y ver, de un vistazo, si el equipo está trabajando, atascado esperando una respuesta, o parado — sin interrumpir a nadie ni gastar un token en preguntar.

Es exactamente el mismo principio que separar servicios en una [arquitectura de microservicios](/posts/arquitecturas-de-aplicaciones/arquitecturas-de-aplicaciones/) o aislar el dominio con [arquitectura hexagonal](/about/): responsabilidades acotadas, contratos explícitos entre las partes, y la posibilidad de observar el sistema sin tener que detenerlo.

## Ventajas y desventajas

| Ventajas | Desventajas |
|---|---|
| Contexto más limpio por agente; menos alucinaciones por ruido irrelevante | Más piezas en movimiento que un solo agente: hay que mantener 5 definiciones, no 1 |
| Costo optimizado enrutando por modelo según la tarea | La coordinación por turnos (uno a la vez) es más lenta que dejar a un solo agente "hacer todo de una vez" |
| Trazabilidad real en Markdown versionado, no en un chat efímero | Si el Receptor clasifica mal una tarea, el resto del equipo hereda ese error |
| El panel da observabilidad sin gastar tokens | El panel es una pieza más de software que hay que mantener (hooks, servidor, rotación de logs) |

## Errores comunes al construir algo así

- **Dejar que cualquier agente te hable directamente.** Sin la regla del punto único de entrada, terminas gestionando varias conversaciones simultáneas y pierdes la ventaja de tener un equipo coordinado.
- **Usar el contexto del chat como memoria compartida.** Se pierde entre sesiones y no es revisable por nadie más. Un archivo versionado en el repositorio sí lo es.
- **Confundir "el agente terminó" con "quedó bien".** Por eso el Dev reproduce bugs antes de arreglarlos y QA reporta con evidencia (archivo, línea, pasos) — "funciona en mi cabeza" no cuenta como evidencia, tampoco para un agente.
- **Meter una llamada al modelo "solo para el panel".** Es tentador usar un modelo pequeño para resumir el registro bonito; basta una sola llamada así para romper la garantía de cero tokens. Si el panel necesita un resumen, se calcula con reglas simples, no con IA.
- **No rotar los logs.** Un `events.jsonl` que crece sin límite eventualmente vuelve lento al propio panel que se supone debe ser instantáneo.

## Recursos oficiales

- [Claude Code — Documentación de Hooks](https://docs.claude.com/en/docs/claude-code/hooks) — los eventos disponibles y cómo configurarlos en `settings.json`.
- [Claude Code — Subagentes](https://docs.claude.com/en/docs/claude-code/sub-agents) — cómo se definen agentes con `name`, `description`, `model` y `tools`.
- [MDN — Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events) — la base de cómo el panel recibe actualizaciones sin hacer *polling*.

Si este patrón de separar responsabilidades con contratos explícitos entre las partes te suena familiar, es porque es el mismo principio detrás de las [arquitecturas de software](/posts/arquitecturas-de-aplicaciones/arquitecturas-de-aplicaciones/) que ya cubrí — solo que aplicado a un equipo de agentes en vez de a microservicios.

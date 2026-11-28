---
title: "Arquitecturas de Software: Monolito, Microservicios y Hexagonal Explicados con Trade-offs Reales"
author: "Tristan Javier Cruz"
pubDatetime: 2026-11-27T15:00:00Z
slug: "arquitecturas-de-aplicaciones"
featured: false
draft: false
tags:
  - arquitectura
  - backend
  - java
  - nodejs
description: "Monolito vs microservicios vs arquitectura hexagonal (puertos y adaptadores): qué problema resuelve cada una, cuándo migrar de una a otra, y el error de crear un 'monolito distribuido' sin darte cuenta."
---

No existe "la arquitectura correcta" en abstracto. Existe la arquitectura correcta **para el tamaño de tu equipo, tu dominio y tu etapa actual**. Elegir microservicios para un proyecto de dos personas es tan equivocado como mantener un monolito gigante para un equipo de 200 ingenieros que se pisan el código entre sí todos los días.

## Monolito: todo en un solo despliegue

![Comparación: monolito como un solo proceso vs microservicios como procesos independientes](./assets/monolito-vs-microservicios.svg)

Un monolito es una sola aplicación, un solo proceso, típicamente una sola base de datos, donde todos los módulos (usuarios, pedidos, pagos) viven en el mismo repositorio y se despliegan juntos.

```java
// Un monolito bien organizado NO es "todo mezclado" — separa por paquetes/módulos claros
com.miapp
├── usuarios
│   ├── UsuarioController.java
│   ├── UsuarioService.java
│   └── UsuarioRepository.java
├── pedidos
│   ├── PedidoController.java
│   ├── PedidoService.java
│   └── PedidoRepository.java
└── pagos
    ├── PagoController.java
    └── PagoService.java
```

| Ventajas | Desventajas |
|---|---|
| Despliegue simple: un solo artefacto | Escalar significa escalar **todo**, aunque solo un módulo tenga mucho tráfico |
| Transacciones ACID triviales entre módulos (todo en la misma BD) | Un bug en un módulo puede tumbar toda la aplicación |
| Depuración y pruebas más simples (todo en un solo proceso) | Con equipos grandes, el repositorio se vuelve un cuello de botella de coordinación |

> **Realidad incómoda:** empresas como Shopify, GitHub y StackOverflow sirvieron a **millones** de usuarios con monolitos (bien diseñados) durante años. "Monolito" no es sinónimo de "mal código"; es sinónimo de "desplegado como una sola unidad".

## Microservicios: cada capacidad de negocio, su propio servicio

Cada microservicio tiene su propio proceso, su propia base de datos y se despliega de forma independiente. La comunicación entre ellos ocurre por red (HTTP/REST, gRPC, o mensajería asíncrona).

```javascript
// servicio-pagos/index.js — se despliega y escala por separado del resto
const express = require("express");
const app = express();

app.post("/pagos", async (req, res) => {
  const { usuarioId, monto } = req.body;
  // valida, procesa, publica un evento para que otros servicios reaccionen
  await publicarEvento("pago.completado", { usuarioId, monto });
  res.status(201).json({ estado: "procesado" });
});

app.listen(process.env.PORT || 3001);
```

| Ventajas | Desventajas |
|---|---|
| Escalas de forma independiente el servicio con más carga (ej. solo "pagos" en Black Friday) | Complejidad operativa: necesitas orquestación (Kubernetes), observabilidad distribuida, *service discovery* |
| Equipos pueden desplegar sin coordinar con los demás | Transacciones entre servicios ya no son ACID simples — necesitas patrones como **Saga** |
| Fallos aislados: si "notificaciones" cae, "pagos" puede seguir funcionando | Latencia de red entre servicios donde antes había una simple llamada a función |

> **La trampa del "monolito distribuido":** dividir el código en servicios separados, pero mantener **una sola base de datos compartida** entre todos ellos. Obtienes toda la complejidad operativa de los microservicios (red, despliegues separados) sin ninguna de sus ventajas reales (los servicios siguen acoplados a través del esquema de la base de datos compartida).

## Arquitectura Hexagonal (Puertos y Adaptadores)

Esta arquitectura no compite con monolito/microservicios — es ortogonal: puedes aplicarla **dentro** de un monolito o **dentro** de cada microservicio individual. Su objetivo es aislar tu lógica de negocio (el **dominio**) de los detalles técnicos (frameworks, bases de datos, HTTP).

```text
src/
  core/            <- Dominio: reglas de negocio puras, sin imports de frameworks
    Pedido.ts
    CalcularTotalPedido.ts
  infrastructure/  <- Adaptadores: implementan los "puertos" que el dominio define
    PostgresPedidoRepository.ts
    StripePaymentGateway.ts
  presentation/    <- Entrada: controladores HTTP, CLI, colas de mensajes
    PedidoController.ts
```

```typescript
// core/ports/PedidoRepository.ts — el "puerto": un contrato, sin implementación
export interface PedidoRepository {
  guardar(pedido: Pedido): Promise<void>;
  buscarPorId(id: string): Promise<Pedido | null>;
}

// infrastructure/PostgresPedidoRepository.ts — el "adaptador": la implementación real
export class PostgresPedidoRepository implements PedidoRepository {
  async guardar(pedido: Pedido): Promise<void> {
    await db.query("INSERT INTO pedidos (id, total) VALUES ($1, $2)", [pedido.id, pedido.total]);
  }
  async buscarPorId(id: string): Promise<Pedido | null> {
    const row = await db.query("SELECT * FROM pedidos WHERE id = $1", [id]);
    return row ? Pedido.desde(row) : null;
  }
}
```

**Por qué se hace así:** el dominio (`core/`) nunca importa Postgres, Express ni Stripe directamente — solo conoce la interfaz `PedidoRepository`. Esto significa que puedes **probar toda tu lógica de negocio sin una base de datos real** (con un `FakePedidoRepository` en memoria para los tests), y cambiar de Postgres a MongoDB el día de mañana sin tocar una sola línea de las reglas de negocio. Este mismo principio es el que apliqué en la reorganización de [este propio portafolio](/about/).

## Arquitectura orientada a eventos (Event-Driven)

En vez de que un servicio llame directamente a otro (acoplamiento síncrono), los servicios publican **eventos** a un bus de mensajes (Kafka, RabbitMQ, AWS SNS/SQS), y quien esté interesado se suscribe.

```python
# El servicio de Pedidos no conoce ni le importa quién escucha este evento
def al_crear_pedido(pedido):
    bus_eventos.publicar("pedido.creado", {
        "pedido_id": pedido.id,
        "usuario_id": pedido.usuario_id,
        "total": pedido.total
    })

# Inventario, Notificaciones y Analítica se suscriben de forma independiente,
# sin que "Pedidos" necesite saber que existen
```

Esto es el mismo patrón **Observer** aplicado a nivel de sistema completo, que [ya vimos en el contexto de POO](/posts/programacion-orientada-a-objetos/programacion-orientada-a-objetos/) y en [Google Pub/Sub](/posts/patrones-de-diseno-produccion/patrones-de-diseno-produccion/).

## Tabla de decisión

| Situación | Arquitectura recomendada |
|---|---|
| Equipo de 1-5 personas, MVP, validar un producto | Monolito (modularizado internamente) |
| Equipo mediano, dominio complejo, necesitas aislar reglas de negocio de la infraestructura | Monolito + Arquitectura Hexagonal |
| Equipos grandes, módulos con ciclos de vida y escalado muy distintos entre sí | Microservicios |
| Flujos de trabajo con muchos pasos asíncronos entre distintos sistemas | Event-Driven |
| Cargas de trabajo esporádicas, picos impredecibles, quieres pagar solo por uso | Serverless (ver el artículo de [cómputo en la nube](/posts/computacion-en-la-nube-aws-azure-gcp/computacion-en-la-nube-aws-azure-gcp/)) |

## Errores comunes al elegir arquitectura

- **Microservicios prematuros:** dividir un producto que apenas tiene 100 usuarios en 12 servicios porque "así lo hace Netflix". Netflix tiene miles de ingenieros y un problema de escala que tú (probablemente) todavía no tienes.
- **Falta de *circuit breakers*:** si el servicio de Pagos empieza a responder lento y nadie pone un límite de tiempo de espera, las solicitudes se acumulan en Pedidos, luego en el API Gateway, y todo el sistema cae en cascada por un solo servicio lento. Patrones como **Circuit Breaker** (librerías como Resilience4j en Java, u Opossum en Node) cortan la llamada antes de que colapse todo.
- **No versionar los contratos entre servicios:** cambiar la forma de una respuesta HTTP sin versionar el endpoint (`/v1/pedidos` vs `/v2/pedidos`) rompe a todos los consumidores existentes sin aviso.
- **Olvidar la observabilidad distribuida:** con un monolito, un solo log basta. Con microservicios, necesitas *tracing* distribuido (OpenTelemetry, Jaeger) para seguir una sola petición a través de 6 servicios distintos; sin eso, depurar un error en producción se vuelve casi imposible.

## Recursos oficiales

- [Martin Fowler — Microservices](https://martinfowler.com/articles/microservices.html) — el artículo fundacional sobre el tema.
- [microservices.io — Patterns](https://microservices.io/patterns/index.html) — catálogo de patrones (Saga, API Gateway, Circuit Breaker).
- [The Twelve-Factor App](https://12factor.net/es/) — metodología estándar de la industria para apps backend listas para la nube.
- [Alistair Cockburn — Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/) — el artículo original del creador del término.

Con la estructura del backend resuelta, la siguiente frontera es integrar inteligencia artificial real a tu aplicación — no como un gadget, sino como una pieza más de la arquitectura. Eso es justo lo que cubre el siguiente artículo sobre [cómo construir tu aplicación con IA](/posts/construir-aplicacion-con-ia/construir-aplicacion-con-ia/).

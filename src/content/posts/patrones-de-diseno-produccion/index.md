---
title: "Patrones de Diseño en Producción: De la Teoría al Código Real en Bancos y Big Tech"
author: "Tristan Javier Cruz"
pubDatetime: 2026-10-20T13:00:00Z
slug: "patrones-de-diseno-produccion"
featured: true
draft: false
tags:
  - arquitectura
  - java
  - python
  - backend
  - aws
description: "Cómo AWS, Google, Meta y los bancos usan los Patrones de Diseño para escalar sus sistemas a millones de usuarios y transacciones diarias."
---

> *"No aprendas patrones de diseño solo para pasar una entrevista de trabajo; aprende cómo AWS, Meta y tu banco manejan millones de transacciones gracias a ellos."*

## ¿Qué son los Patrones de Diseño?

Un patrón de diseño es una solución reutilizable a un problema común en el desarrollo de software. No es código copiado y pegado, sino un molde o arquitectura que se adapta a un problema específico.

Se clasifican en tres grandes grupos:

* **Creacionales:** Mecanismos de creación de objetos que incrementan la flexibilidad y reutilización del código (Singleton, Factory Method, Builder).
* **Estructurales:** Explican cómo ensamblar objetos y clases en estructuras más grandes sin perder flexibilidad (Adapter, Decorator, Proxy).
* **De Comportamiento:** Se encargan de la comunicación efectiva y la asignación de responsabilidades entre objetos (Observer, Strategy, Command).

---

## 1. Sector Bancario y Financiero

En el sector bancario, las prioridades absolutas son la **seguridad, auditabilidad, tolerancia a fallos y consistencia transaccional**.

### Casos de uso reales

* **Sistemas de Procesamiento de Pagos:** Uso del patrón **Strategy** para seleccionar dinámicamente diferentes pasarelas de pago (Visa, Mastercard, SWIFT, transferencias locales) según la moneda, país o comisión.
* **Trazabilidad y Auditoría:** Uso de **Decorator** para agregar capas de seguridad, cifrado, registro de logs e inspección de fraude sin alterar el flujo de la transacción base.

> **Principio clave:** En un banco no puedes modificar el código de procesamiento central cada vez que integras un nuevo método de pago. El Principio Open/Closed de SOLID te dice exactamente cuándo usar Strategy.

### Ejemplo: Patrón Strategy — Procesamiento de Pagos

Permite definir una familia de algoritmos, encapsular cada uno y hacerlos intercambiables en tiempo de ejecución.

```java
// Interfaz para la estrategia de pago
public interface PaymentStrategy {
    void processPayment(double amount);
}

// Estrategia Concreta: Pago SWIFT (Internacional)
public class SwiftPayment implements PaymentStrategy {
    @Override
    public void processPayment(double amount) {
        System.out.println("Procesando transferencia internacional SWIFT por: $" + amount);
    }
}

// Estrategia Concreta: Pago ACH (Transferencia Local)
public class ACHPayment implements PaymentStrategy {
    @Override
    public void processPayment(double amount) {
        System.out.println("Procesando transferencia local ACH por: $" + amount);
    }
}

// Contexto: Orquestador de la transacción bancaria
public class BankTransactionContext {
    private PaymentStrategy strategy;

    public void setPaymentStrategy(PaymentStrategy strategy) {
        this.strategy = strategy;
    }

    public void executeTransaction(double amount) {
        if (strategy == null) {
            throw new IllegalStateException("Estrategia de pago no seleccionada");
        }
        strategy.processPayment(amount);
    }
}

// Uso
public class Main {
    public static void main(String[] args) {
        BankTransactionContext context = new BankTransactionContext();

        context.setPaymentStrategy(new ACHPayment());
        context.executeTransaction(1500.00);   // Transferencia local

        context.setPaymentStrategy(new SwiftPayment());
        context.executeTransaction(50000.00);  // Transferencia internacional
    }
}
```

---

## 2. Big Tech: AWS, Google, Meta

### AWS — Patrón Builder

Los SDKs de AWS (Java SDK, Boto3 para Python) usan intensivamente el patrón **Builder** para configurar clientes de servicios como S3, DynamoDB o EC2 con decenas de parámetros opcionales: regiones, credenciales, timeouts, reintentos. Construir clientes de API o SDKs requiere flexibilidad sin tener constructores de 15 parámetros.

### Google — Patrón Observer / Publish-Subscribe

Google Cloud Pub/Sub, las notificaciones push de Android (FCM) y las interfaces reactivas se basan en **Observer**. Un publicador emite un evento y múltiples suscriptores (microservicios, analítica, notificaciones) reaccionan en tiempo real sin acoplamiento directo entre ellos.

### Meta — Patrón Proxy y Decorator

La arquitectura del Feed de Meta usa **Proxies** inteligentes para el caché de imágenes y videos distribuidos en CDNs globales, cargando recursos pesados solo bajo demanda (*Lazy Loading*) y gestionando el acceso mediante tokens de autorización.

---

## Ejemplo: Patrón Observer — Sistemas Event-Driven tipo Google Pub/Sub

Define una dependencia uno-a-muchos entre objetos: cuando un objeto cambia de estado, todos sus dependientes son notificados automáticamente.

```python
from abc import ABC, abstractmethod
from typing import List

# Interfaz Observador
class Observer(ABC):
    @abstractmethod
    def update(self, event_data: str) -> None:
        pass

# Sujeto / Publicador (equivalente a un Topic de Google Pub/Sub)
class PubSubTopic:
    def __init__(self, topic_name: str):
        self.topic_name = topic_name
        self._subscribers: List[Observer] = []

    def subscribe(self, subscriber: Observer) -> None:
        if subscriber not in self._subscribers:
            self._subscribers.append(subscriber)

    def unsubscribe(self, subscriber: Observer) -> None:
        self._subscribers.remove(subscriber)

    def publish(self, message: str) -> None:
        print(f"\n[Topic '{self.topic_name}'] Publicando: '{message}'")
        for subscriber in self._subscribers:
            subscriber.update(message)

# Observadores Concretos (Microservicios independientes)
class AnalyticsService(Observer):
    def update(self, event_data: str) -> None:
        print(f" -> [Analytics] Registrando métrica: {event_data}")

class NotificationService(Observer):
    def update(self, event_data: str) -> None:
        print(f" -> [Notifications] Enviando Push Notification: {event_data}")

if __name__ == "__main__":
    user_signup_topic = PubSubTopic("user-signup")

    analytics = AnalyticsService()
    notifications = NotificationService()

    user_signup_topic.subscribe(analytics)
    user_signup_topic.subscribe(notifications)

    # Un solo publish notifica a todos los servicios suscritos
    user_signup_topic.publish("Nuevo usuario registrado: ID_89231")
```

---

## Ejemplo: Patrón Builder — Configuración de Servicios Cloud tipo AWS SDK

Separa la construcción de un objeto complejo de su representación, permitiendo crear diferentes configuraciones del mismo objeto paso a paso.

```java
public class AWSClientConfig {
    private final String region;
    private final String accessKey;
    private final String secretKey;
    private final int maxRetries;
    private final int timeoutMs;

    private AWSClientConfig(Builder builder) {
        this.region     = builder.region;
        this.accessKey  = builder.accessKey;
        this.secretKey  = builder.secretKey;
        this.maxRetries = builder.maxRetries;
        this.timeoutMs  = builder.timeoutMs;
    }

    public static class Builder {
        private String region    = "us-east-1";
        private String accessKey;
        private String secretKey;
        private int maxRetries   = 3;
        private int timeoutMs    = 5000;

        public Builder setRegion(String region) {
            this.region = region;
            return this;
        }

        public Builder setCredentials(String accessKey, String secretKey) {
            this.accessKey = accessKey;
            this.secretKey = secretKey;
            return this;
        }

        public Builder setMaxRetries(int maxRetries) {
            this.maxRetries = maxRetries;
            return this;
        }

        public Builder setTimeoutMs(int timeoutMs) {
            this.timeoutMs = timeoutMs;
            return this;
        }

        public AWSClientConfig build() {
            if (accessKey == null || secretKey == null) {
                throw new IllegalStateException("Las credenciales son obligatorias.");
            }
            return new AWSClientConfig(this);
        }
    }

    @Override
    public String toString() {
        return "AWSClientConfig [Region=" + region +
               ", MaxRetries=" + maxRetries +
               ", Timeout=" + timeoutMs + "ms]";
    }
}

// Uso del Builder — legible, sin constructores de 15 parámetros
public class MainAWS {
    public static void main(String[] args) {
        AWSClientConfig s3Config = new AWSClientConfig.Builder()
                .setRegion("eu-west-1")
                .setCredentials("<access_key>", "<secret_key>")
                .setMaxRetries(5)
                .build();

        System.out.println("Configuración cargada: " + s3Config);
    }
}
```

---

## Ventajas y desventajas de usar patrones de diseño

| Ventajas | Desventajas |
|---|---|
| Vocabulario común: decir "aquí usamos Strategy" comunica una intención completa en una sola palabra a cualquier ingeniero que conozca el patrón | Aplicar un patrón donde no hace falta añade capas de indirección que **complican** el código sin resolver ningún problema real |
| Flexibilidad probada: son soluciones que la industria ya validó contra errores comunes de diseño | Sobre-ingeniería: convertir un simple `if/else` en una jerarquía de Strategy con 3 clases para dos casos que nunca van a cambiar |
| Facilitan el cambio futuro (nuevo medio de pago, nueva pasarela) sin tocar código existente (principio Open/Closed) | Curva de aprendizaje para desarrolladores junior, que pueden tardar más en entender una indirección que un código directo |

> **Cómo saber si te estás sobre-ingenierizando:** si para explicar tu solución necesitas dibujar un diagrama de 5 clases para resolver un problema que un `if` de 3 líneas resolvería igual de bien **y ese comportamiento no tiene ninguna señal real de ir a cambiar**, probablemente sobra el patrón. Los patrones existen para manejar **variación real y esperada**, no por "verse profesional".

## Errores comunes al aplicar patrones

- **Patrón por moda, no por necesidad:** implementar Observer para un evento que solo tiene un suscriptor y nunca tendrá más. Un simple llamado directo a función resuelve lo mismo sin la complejidad de un sistema de publicación/suscripción.
- **Singleton como solución a "variables globales":** el patrón Singleton se abusa frecuentemente para esconder el problema real de que el diseño necesita estado compartido global, lo cual dificulta las pruebas unitarias (no puedes aislar ni "resetear" fácilmente un Singleton entre tests).
- **Mezclar responsabilidades dentro del patrón:** un `Builder` que, además de construir el objeto, también lo persiste en base de datos o dispara una notificación por correo — mezcla construcción con efectos secundarios, rompiendo el propósito original del patrón.
- **No documentar el "por qué":** nombrar una clase `PaymentStrategyImpl` sin un comentario o documentación que explique qué problema resuelve obliga a cualquier compañero nuevo a inferir la intención completa solo leyendo código.

## Recursos oficiales

- [Refactoring Guru — Design Patterns](https://refactoring.guru/design-patterns) — catálogo visual completo con ejemplos en múltiples lenguajes.
- [Gang of Four — Design Patterns (resumen)](https://en.wikipedia.org/wiki/Design_Patterns) — el libro fundacional que catalogó por primera vez estos 23 patrones.

Estos patrones nacen directamente de los pilares de la [Programación Orientada a Objetos](/posts/programacion-orientada-a-objetos/programacion-orientada-a-objetos/). Si esa base no está clara todavía, es un excelente siguiente paso.


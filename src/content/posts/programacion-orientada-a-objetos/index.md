---
title: "Programación Orientada a Objetos: Los 4 Pilares Explicados con Código Real"
author: "Tristan Javier Cruz"
pubDatetime: 2026-11-27T10:00:00Z
slug: "programacion-orientada-a-objetos"
featured: false
draft: false
tags:
  - poo
  - java
  - arquitectura
  - fundamentos
description: "Encapsulamiento, abstracción, herencia y polimorfismo explicados con un caso real de medios de pago. Por qué existen, cuándo usarlos y cuándo la composición es mejor que la herencia."
---

La Programación Orientada a Objetos (POO) no es "poner `class` antes de tu código". Es una forma de **modelar un problema como un conjunto de objetos que colaboran**, cada uno con su propia información (estado) y su propio comportamiento. Si [la lógica de programación](/posts/fundamentos-logica-de-programacion/fundamentos-logica-de-programacion/) es aprender a pensar en pasos, la POO es aprender a pensar en **responsabilidades**.

Vamos a construir, pieza por pieza, un sistema de medios de pago (el mismo dominio que [AWS, bancos y Meta usan en producción](/posts/patrones-de-diseno-produccion/patrones-de-diseno-produccion/)) para que cada pilar tenga un ejemplo concreto detrás.

## 1. Encapsulamiento: proteger el estado interno

Encapsular significa que el estado de un objeto **no se modifica directamente desde fuera**; se modifica a través de métodos que controlan cómo y cuándo cambia.

```java
public class CuentaBancaria {
    private double saldo; // privado: nadie fuera de la clase lo toca directamente

    public CuentaBancaria(double saldoInicial) {
        if (saldoInicial < 0) {
            throw new IllegalArgumentException("El saldo inicial no puede ser negativo");
        }
        this.saldo = saldoInicial;
    }

    public void depositar(double monto) {
        if (monto <= 0) {
            throw new IllegalArgumentException("El monto a depositar debe ser positivo");
        }
        this.saldo += monto;
    }

    public void retirar(double monto) {
        if (monto > this.saldo) {
            throw new IllegalStateException("Fondos insuficientes");
        }
        this.saldo -= monto;
    }

    public double getSaldo() {
        return this.saldo;
    }
}
```

**Por qué se hace así:** si `saldo` fuera público (`public double saldo`), cualquier parte del código podría hacer `cuenta.saldo = -500000` sin pasar por ninguna validación. Encapsular convierte las reglas de negocio ("no puedes retirar más de lo que tienes") en **invariantes garantizados por el objeto mismo**, no en una convención que el equipo debe recordar.

> **Falla común:** generar automáticamente un *getter* y un *setter* público para cada campo privado (`getSaldo()` + `setSaldo()`) anula por completo el propósito del encapsulamiento — es exactamente lo mismo que hacer el campo público, solo que con más líneas de código.

## 2. Abstracción: exponer el qué, ocultar el cómo

Abstraer es definir un contrato (una interfaz o clase abstracta) sin exponer los detalles de implementación.

```java
public abstract class MedioDePago {
    protected double monto;

    public MedioDePago(double monto) {
        this.monto = monto;
    }

    public abstract boolean validar();
    public abstract void procesar();
}
```

Quien usa `MedioDePago` no necesita saber si por dentro se hace una llamada HTTP a Stripe, una conexión SPEI al banco central o una transacción a una blockchain. Solo necesita saber que existe `procesar()`.

## 3. Herencia: reutilizar contrato y comportamiento común

```java
public class PagoTarjeta extends MedioDePago {
    private String numeroTarjeta;

    public PagoTarjeta(double monto, String numeroTarjeta) {
        super(monto);
        this.numeroTarjeta = numeroTarjeta;
    }

    @Override
    public boolean validar() {
        return numeroTarjeta != null && numeroTarjeta.length() == 16;
    }

    @Override
    public void procesar() {
        if (!validar()) {
            throw new IllegalStateException("Tarjeta inválida");
        }
        System.out.println("Procesando $" + monto + " con tarjeta ****" + numeroTarjeta.substring(12));
    }
}

public class PagoSPEI extends MedioDePago {
    private String clabe;

    public PagoSPEI(double monto, String clabe) {
        super(monto);
        this.clabe = clabe;
    }

    @Override
    public boolean validar() {
        return clabe != null && clabe.length() == 18;
    }

    @Override
    public void procesar() {
        if (!validar()) {
            throw new IllegalStateException("CLABE inválida");
        }
        System.out.println("Procesando $" + monto + " vía SPEI a CLABE " + clabe);
    }
}
```

## 4. Polimorfismo: una interfaz, muchas implementaciones

```java
public class ProcesadorDePagos {
    public void procesarTodos(List<MedioDePago> pagos) {
        for (MedioDePago pago : pagos) {
            pago.procesar(); // no sabe (ni le importa) qué subclase es
        }
    }
}

// Uso:
List<MedioDePago> pagosDelDia = List.of(
    new PagoTarjeta(1200.0, "4111111111111111"),
    new PagoSPEI(5400.0, "646180157000000004")
);

new ProcesadorDePagos().procesarTodos(pagosDelDia);
```

`ProcesadorDePagos` nunca pregunta "¿eres una tarjeta o un SPEI?". Simplemente llama a `procesar()` y cada objeto sabe resolver su propio caso. Esto es exactamente lo que después se formaliza como el [patrón Strategy](/posts/patrones-de-diseno-produccion/patrones-de-diseno-produccion/).

![Diagrama de clases: MedioDePago abstracto con tres subclases concretas](./assets/diagrama-clases.svg)

## Composición vs. Herencia: la decisión que más se mal-usa

La herencia es poderosa, pero se abusa de ella. Una regla de oro de la industria (popularizada por el libro *Design Patterns* de la Banda de los Cuatro) es:

> **"Favorece la composición sobre la herencia."**

```java
// Herencia rígida: ¿un Pato es-un Ave que vuela? ¿y un Pingüino?
class Ave {
    void volar() { ... } // un Pingüino hereda esto y rompe la lógica
}

// Composición flexible: el Ave TIENE un comportamiento de vuelo (o no)
interface ComportamientoVuelo {
    void volar();
}

class VueloConAlas implements ComportamientoVuelo {
    public void volar() { System.out.println("Volando alto"); }
}

class SinVuelo implements ComportamientoVuelo {
    public void volar() { System.out.println("No puedo volar"); }
}

class Ave {
    private ComportamientoVuelo vuelo;
    Ave(ComportamientoVuelo vuelo) { this.vuelo = vuelo; }
    void ejecutarVuelo() { vuelo.volar(); }
}

Ave pato = new Ave(new VueloConAlas());
Ave pinguino = new Ave(new SinVuelo());
```

| | Herencia (`extends`) | Composición (tener una referencia) |
|---|---|---|
| **Ventaja** | Reutiliza código rápido, jerarquía clara para casos simples | Flexible: puedes cambiar comportamiento en tiempo de ejecución |
| **Desventaja** | Acoplamiento fuerte: un cambio en la clase padre rompe a todos los hijos ("fragile base class") | Requiere más código de "cableado" (interfaces, inyección) |
| **Úsala cuando...** | La relación es genuinamente "es-un" y estable (un `PagoTarjeta` siempre será un `MedioDePago`) | El comportamiento varía independientemente del tipo de objeto |

## Errores comunes al aplicar POO

- **God Objects:** una clase `Usuario` que también valida contraseñas, envía correos, genera reportes PDF y calcula impuestos. Cada clase debe tener **una sola razón para cambiar** (Principio de Responsabilidad Única, la "S" de [SOLID](/posts/patrones-de-diseno-produccion/patrones-de-diseno-produccion/)).
- **Herencia de más de 2-3 niveles:** `A extends B extends C extends D` se vuelve imposible de rastrear. Si necesitas subir 4 niveles para entender qué hace un método, es momento de aplanar la jerarquía o usar composición.
- **Exponer colecciones mutables:** devolver la lista interna directamente (`return this.items;`) permite que quien llama la modifique sin pasar por tus validaciones. Devuelve una copia o una vista inmutable (`Collections.unmodifiableList(items)`).
- **Comparar objetos sin sobreescribir `equals()`/`hashCode()`:** en Java, dos objetos con los mismos datos pero sin `equals()` sobreescrito son "distintos" para un `HashSet` o un `HashMap`, lo que genera bugs de duplicados difíciles de rastrear.

## Recursos oficiales

- [Oracle — Object-Oriented Programming Concepts](https://docs.oracle.com/javase/tutorial/java/concepts/) — la explicación canónica de Java.
- [Python Docs — Classes](https://docs.python.org/3/tutorial/classes.html) — cómo se implementa POO en un lenguaje dinámico.
- [Refactoring Guru — Design Patterns](https://refactoring.guru/design-patterns) — catálogo visual de los patrones que nacen directamente de estos 4 pilares.

Con tus objetos bien diseñados, la siguiente pregunta natural es: *¿qué tan rápido corre esto cuando tengo un millón de registros?* Eso es exactamente lo que resuelve el [análisis de algoritmos y complejidad](/posts/analisis-de-algoritmos-y-complejidad/analisis-de-algoritmos-y-complejidad/).

---
title: "Estructuras Lineales: Pilas (LIFO) y Colas (FIFO) en el Mundo Real"
author: "Tristan Javier Cruz"
pubDatetime: 2026-10-20T11:00:00Z
slug: "pilas-y-colas-lifo-fifo-java-python"
featured: true
draft: false
tags:
  - algoritmos
  - java
  - python
description: "Comprende el funcionamiento de las Pilas y Colas, su complejidad algorítmica, y cómo los desarrolladores las usamos todos los días en casos reales, con código en Java y Python."
---

Mientras que los grafos y árboles nos ayudan a modelar datos jerárquicos o interconectados, las **Pilas (Stacks)** y **Colas (Queues)** son las reinas de las estructuras lineales. Nos sirven para controlar estrictamente el **orden** en el que se procesan los datos.

## La Pila (Stack): Principio LIFO

![Diagrama de una Pila (Stack) mostrando el principio LIFO](./assets/pila.png)

Una Pila funciona bajo el principio **LIFO** (*Last In, First Out* — El último en entrar es el primero en salir). Imagina una pila de platos en un buffet: solo puedes tomar el plato que está hasta arriba, y si alguien añade uno nuevo, lo pondrá en la cima.

### Ejemplos de uso real

* **El botón "Deshacer" (Ctrl+Z):** Tu editor de código guarda cada cambio en una pila. Cuando presionas `Ctrl+Z`, hace un *pop* de la última acción y la revierte.
* **El Call Stack de ejecución:** Cuando una función en Java o Python llama a otra, el sistema guarda dónde se quedó en una pila. Al terminar la función hija, el sistema sabe exactamente a dónde regresar.
* **Navegación del Browser:** El botón de "Atrás" en tu navegador saca la URL anterior de la pila del historial.

### Algoritmos que usan Pilas

* **Evaluación de expresiones Postfijas (Notación Polaca Inversa):** Para resolver expresiones matemáticas complejas respetando la jerarquía de operadores (ej. `3 4 + 2 *`) sin usar paréntesis.
* **Balanceo de paréntesis:** El algoritmo clásico para verificar si en una expresión `( { [ ] } )` cada símbolo de apertura tiene su correspondiente cierre en el orden correcto.

---

## La Cola (Queue): Principio FIFO

![Diagrama de una Cola (Queue) mostrando el principio FIFO](./assets/cola.png)

Una Cola funciona bajo el principio **FIFO** (*First In, First Out* — El primero en entrar es el primero en salir). Es exactamente igual a la fila del supermercado: la primera persona en formarse es la primera en ser atendida.

### Ejemplos de uso real

* **Spooler de Impresión:** Cuando envías 5 documentos a imprimir, la impresora los forma en una cola y los imprime en el orden en que llegaron.
* **Sistemas de Mensajería y Asincronía:** Herramientas como RabbitMQ o Kafka usan colas para encolar tareas pesadas (como enviar correos) y que un *Worker* las procese una por una sin bloquear el sistema principal.
* **Algoritmo BFS en Grafos:** Como vimos en el post anterior, la Búsqueda en Anchura utiliza una cola para explorar nodos en el orden en que los descubrimos.

---

## Complejidad Algorítmica (Big O)

Si se implementan correctamente (usando Listas Enlazadas o colecciones optimizadas del lenguaje), su complejidad es ideal:

| Operación | Pila (Stack) | Cola (Queue) | Complejidad |
| :--- | :--- | :--- | :--- |
| **Insertar** | `push(x)` | `offer(x)` | **O(1)** |
| **Eliminar/Extraer** | `pop()` | `poll()` | **O(1)** |
| **Ver tope/frente** | `peek()` | `peek()` | **O(1)** |
| **Buscar un elemento** | `search(x)` | `contains(x)` | **O(N)** |

> **Nota técnica:** Buscar en una Pila o Cola anula su propósito. Si necesitas buscar elementos frecuentemente, usa un `HashMap` o un Árbol Binario de Búsqueda.

---

## Implementación en Código

### Java

```java
import java.util.Stack;
import java.util.Queue;
import java.util.LinkedList;

public class EstructurasLineales {
    public static void main(String[] args) {

        // --- PILA (STACK - LIFO) ---
        System.out.println("=== PILA (STACK) ===");
        Stack<String> historialNavegador = new Stack<>();

        historialNavegador.push("google.com");
        historialNavegador.push("github.com/TristanHDZ1");
        historialNavegador.push("stackoverflow.com");

        System.out.println("Página actual (Peek): " + historialNavegador.peek()); // stackoverflow

        String paginaCerrada = historialNavegador.pop();
        System.out.println("Cerré: " + paginaCerrada);
        System.out.println("Regresé a: " + historialNavegador.peek()); // github


        // --- COLA (QUEUE - FIFO) ---
        System.out.println("\n=== COLA (QUEUE) ===");
        // Queue es una interfaz; LinkedList es una de sus implementaciones
        Queue<String> colaImpresion = new LinkedList<>();

        colaImpresion.offer("Reporte_QA.pdf");
        colaImpresion.offer("Factura_Mensual.pdf");
        colaImpresion.offer("Foto_Vacaciones.png");

        System.out.println("Siguiente en imprimir (Peek): " + colaImpresion.peek()); // Reporte QA

        String impreso = colaImpresion.poll();
        System.out.println("Se imprimió con éxito: " + impreso);
        System.out.println("Siguiente en fila: " + colaImpresion.peek()); // Factura
    }
}
```

### Python

En Python podríamos usar listas normales `[]`, pero sacar elementos del inicio con `pop(0)` tiene complejidad **O(N)**. La forma profesional es usar `deque` (*Double Ended Queue*), que garantiza **O(1)** en ambos extremos.

```python
from collections import deque

def demostrar_pila():
    print("=== PILA (STACK) ===")
    # Las listas normales son excelentes como Pilas (operaciones al final son O(1))
    stack_llamadas = []

    stack_llamadas.append("funcionA()")
    stack_llamadas.append("funcionB()")
    stack_llamadas.append("funcionC()")

    print(f"Función actual en ejecución (Top): {stack_llamadas[-1]}")

    terminada = stack_llamadas.pop()
    print(f"Terminó de ejecutarse: {terminada}")
    print(f"Regresando contexto a: {stack_llamadas[-1]}")

def demostrar_cola():
    print("\n=== COLA (QUEUE) ===")
    cola_mensajes = deque()

    cola_mensajes.append("Email_Confirmacion")
    cola_mensajes.append("Notificacion_Push")
    cola_mensajes.append("SMS_Alerta")

    print(f"Siguiente mensaje a procesar: {cola_mensajes[0]}")

    procesado = cola_mensajes.popleft()
    print(f"Worker procesó exitosamente: {procesado}")
    print(f"Nuevo mensaje en punta: {cola_mensajes[0]}")

if __name__ == "__main__":
    demostrar_pila()
    demostrar_cola()
```

## Errores comunes al usar Pilas y Colas

- **Usar una lista normal como Cola en Python o JavaScript:** `lista.pop(0)` en Python y `array.shift()` en JavaScript **parecen** O(1), pero no lo son — ambos desplazan todos los elementos restantes una posición, costando **O(N)** cada vez. Usa `collections.deque` en Python, o una estructura de cola real (o al menos un índice de "cabeza" en vez de desplazar el arreglo) en JavaScript.
- **No validar pila/cola vacía antes de leer:** llamar `pop()` o `peek()` sobre una estructura vacía lanza una excepción (`EmptyStackException` en Java, `IndexError` en Python). Siempre valida con `isEmpty()` primero si no estás seguro del estado.
- **Recursión sin caso base, agotando el Call Stack real:** toda llamada recursiva sin condición de salida clara eventualmente provoca un `StackOverflowError` — es, literalmente, la Pila de llamadas de tu programa llenándose hasta desbordar.
- **Usar una Pila cuando el orden que necesitas es FIFO (o viceversa):** un error conceptual común es implementar un sistema de tickets de soporte con una Pila — el último ticket en llegar se atendería primero, dejando a los primeros clientes esperando indefinidamente. Si el orden de llegada importa, es una Cola.

## Ventajas y desventajas frente a otras estructuras

| | Pila / Cola | Lista genérica (`ArrayList`/`list`) |
|---|---|---|
| **Ventaja** | Operaciones O(1) garantizadas al forzar un único punto de entrada/salida; el código que las usa es más fácil de razonar (no puedes "hacer trampa" accediendo al medio) | Acceso aleatorio a cualquier posición en O(1) |
| **Desventaja** | No puedes acceder ni modificar elementos intermedios directamente — es una restricción intencional | Si alguien inserta o elimina en una posición arbitraria por error, rompe cualquier invariante de orden que necesitaras |

## Recursos oficiales

- [Java Deque Interface — Javadoc](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html) — la interfaz recomendada en Java moderno para pilas y colas (preferida sobre la clase legacy `Stack`).
- [Python `collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque) — documentación oficial, incluyendo su complejidad por operación.

Con las estructuras lineales dominadas, el siguiente artículo conecta todo esto con una pregunta más amplia: [cómo medir formalmente qué tan rápido (o lento) es tu algoritmo](/posts/analisis-de-algoritmos-y-complejidad/analisis-de-algoritmos-y-complejidad/).

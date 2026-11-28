---
title: "Análisis de Algoritmos: Entendiendo la Notación Big O Sin Miedo"
author: "Tristan Javier Cruz"
pubDatetime: 2026-11-27T11:00:00Z
slug: "analisis-de-algoritmos-y-complejidad"
featured: false
draft: false
tags:
  - algoritmos
  - java
  - python
  - fundamentos
description: "Qué significa O(n), O(log n) y O(n²) en la práctica, cómo detectar la complejidad real de tu código, y por qué un algoritmo 'más corto' no siempre es más rápido."
---

¿Por qué una búsqueda en Google tarda milisegundos entre miles de millones de páginas, pero un `for` anidado en tu código tarda segundos con solo diez mil elementos? La respuesta no está en el lenguaje ni en el hardware: está en la **complejidad algorítmica**.

## ¿Qué mide realmente la notación Big O?

Big O no mide tiempo en segundos (eso depende de tu CPU). Mide **cómo crece el número de operaciones a medida que crece el tamaño de la entrada (`n`)**. Es una cota superior asintótica: qué tan mal se puede poner el algoritmo en el peor de los casos.

![Comparación de crecimiento: O(1), O(log n), O(n), O(n log n), O(n²) y O(2ⁿ)](./assets/crecimiento-big-o.svg)

| Notación | Nombre | Ejemplo real |
|---|---|---|
| **O(1)** | Constante | Acceder a `arreglo[5]` — siempre un solo paso, sin importar el tamaño del arreglo |
| **O(log n)** | Logarítmica | Búsqueda binaria en un arreglo ordenado |
| **O(n)** | Lineal | Recorrer un arreglo una vez con un `for` |
| **O(n log n)** | Cuasi-lineal | Algoritmos de ordenamiento eficientes: Merge Sort, Quick Sort (caso promedio) |
| **O(n²)** | Cuadrática | Dos `for` anidados recorriendo la misma colección (ej. Bubble Sort) |
| **O(2ⁿ)** | Exponencial | Fuerza bruta recursiva sin memoización (ej. Fibonacci ingenuo) |

## Cómo calcular la complejidad de tu propio código

La regla práctica: **cuenta los bucles anidados sobre la misma entrada**, y quédate con el término que crece más rápido (se descartan constantes y términos menores).

```python
def suma_simple(lista):
    total = 0
    for numero in lista:      # 1 bucle sobre n elementos -> O(n)
        total += numero
    return total

def tiene_duplicados_ingenuo(lista):
    for i in range(len(lista)):          # bucle externo: n
        for j in range(i + 1, len(lista)):  # bucle interno: n
            if lista[i] == lista[j]:         # O(n * n) = O(n²)
                return True
    return False

def tiene_duplicados_optimo(lista):
    vistos = set()
    for numero in lista:        # un solo paso por elemento -> O(n)
        if numero in vistos:    # búsqueda en un set: O(1) en promedio
            return True
        vistos.add(numero)
    return False
```

Ambas funciones `tiene_duplicados_*` resuelven exactamente el mismo problema. Con 10 elementos, la diferencia es invisible. Con 1,000,000 de elementos, la versión O(n²) puede tardar **horas**, mientras que la versión O(n) tarda **milisegundos**. Esa es la diferencia entre un sistema que escala y uno que colapsa en producción.

> **Trampa silenciosa:** `elemento in lista` sobre una **lista** de Python es O(n) (recorre todo el arreglo), pero `elemento in conjunto` sobre un **set** es O(1) en promedio (usa una tabla hash por debajo). Usar `in` sobre una lista dentro de un bucle convierte sin querer un algoritmo O(n) en uno O(n²).

## Peor caso, caso promedio y mejor caso

Un mismo algoritmo puede tener distintas complejidades según el escenario:

- **Búsqueda binaria** en un arreglo ordenado: mejor caso O(1) (el elemento está justo en el medio), peor caso O(log n) (lo descartas por mitades hasta encontrarlo o agotar el arreglo).
- **Quick Sort**: caso promedio O(n log n), pero peor caso **O(n²)** si el pivote elegido siempre es el peor posible (por ejemplo, un arreglo ya ordenado con un pivote ingenuo). Por eso las implementaciones de producción usan selección aleatoria o "mediana de tres" para el pivote.

```java
// Búsqueda binaria: O(log n) porque descarta la mitad del espacio en cada paso
public static int busquedaBinaria(int[] arregloOrdenado, int objetivo) {
    int inicio = 0, fin = arregloOrdenado.length - 1;

    while (inicio <= fin) {
        int medio = inicio + (fin - inicio) / 2; // evita overflow vs (inicio+fin)/2
        if (arregloOrdenado[medio] == objetivo) {
            return medio;
        } else if (arregloOrdenado[medio] < objetivo) {
            inicio = medio + 1;
        } else {
            fin = medio - 1;
        }
    }
    return -1; // no encontrado
}
```

**Por qué `inicio + (fin - inicio) / 2` y no `(inicio + fin) / 2`:** con arreglos gigantes, `inicio + fin` puede desbordar el rango de un `int` en Java (overflow de enteros), un bug real que existió durante años en implementaciones de `Arrays.binarySearch` de bibliotecas conocidas.

## Complejidad de las estructuras de datos más usadas

| Estructura | Acceso | Búsqueda | Inserción | Eliminación |
|---|---|---|---|---|
| **Array / ArrayList** | O(1) | O(n) | O(n)* | O(n) |
| **LinkedList** | O(n) | O(n) | O(1)** | O(1)** |
| **HashMap / dict** | — | O(1) prom. | O(1) prom. | O(1) prom. |
| **Árbol binario balanceado (TreeMap)** | — | O(log n) | O(log n) | O(log n) |

\* *Inserción al final suele ser O(1) amortizado; insertar al inicio desplaza todo el arreglo.*
\*\* *Solo si ya tienes referencia al nodo; buscar ese nodo primero sigue siendo O(n).*

Para profundizar en cómo funcionan estas estructuras por dentro, ya cubrí [grafos y árboles](/posts/grafos-arboles-complejidad-codigo/) y [pilas y colas](/posts/pilas-y-colas-lifo-fifo-java-python/pilas-y-colas-lifo-fifo-java-python/) en artículos dedicados.

## Ventajas y desventajas de optimizar prematuramente

| | Optimizar desde el día 1 | Medir primero, optimizar después |
|---|---|---|
| **Ventaja** | Evitas rediseños costosos si el sistema crece rápido | Código más simple y legible mientras el problema real no está claro |
| **Desventaja** | Inviertes tiempo en problemas que quizás nunca ocurran (sobre-ingeniería) | Riesgo de descubrir el cuello de botella ya en producción |
| **Recomendación** | Diseña con una complejidad razonable desde el inicio (evita O(n²) cuando hay alternativa O(n log n) obvia), pero no micro-optimices sin medir primero con un *profiler* |||

Donald Knuth lo resumió hace décadas: *"la optimización prematura es la raíz de todo mal"* — pero eso no es licencia para ignorar la complejidad básica de lo que escribes.

## Errores comunes al analizar algoritmos

- **Ignorar la complejidad de las operaciones "gratis" del lenguaje:** `lista.contains()`, `string + string` dentro de un bucle (en Java, concatenar strings en un bucle es O(n²) por la inmutabilidad de `String`; usa `StringBuilder`), o `lista.remove(0)` en un `ArrayList` (desplaza todos los elementos, O(n)).
- **Confundir complejidad temporal con espacial:** la memoización reduce el tiempo de Fibonacci de O(2ⁿ) a O(n), pero a cambio consume O(n) de memoria extra. Siempre hay un trade-off.
- **Medir con datos de prueba demasiado pequeños:** un algoritmo O(n²) puede parecer "igual de rápido" que uno O(n log n) con 100 elementos, y desplomarse con 100,000.

## Recursos oficiales

- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/) — complejidades de las estructuras y algoritmos más comunes, en una sola tabla.
- [Python Time Complexity Wiki](https://wiki.python.org/moin/TimeComplexity) — complejidad real de cada operación de las estructuras nativas de Python.
- [Java Collections Framework — Javadoc](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html) — complejidad documentada de cada implementación (`ArrayList`, `HashMap`, `TreeMap`...).

Entender esto te prepara para la siguiente gran decisión de cualquier sistema real: **dónde vive tu información**. Eso es justo lo que cubre el artículo sobre las [mejores bases de datos SQL y NoSQL](/posts/mejores-bases-de-datos-sql-nosql-2026/mejores-bases-de-datos-sql-nosql-2026/).

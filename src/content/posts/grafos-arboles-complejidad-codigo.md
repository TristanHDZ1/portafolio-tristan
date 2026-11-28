---
title: "Estructuras de Datos: Grafos y Árboles explicados a fondo"
author: "Tristan Javier Cruz"
pubDatetime: 2026-10-20T10:15:00Z
slug: "grafos-arboles-complejidad-codigo"
featured: true
draft: false
tags:
  - algoritmos
  - java
  - backend
description: "Una guía completa sobre la anatomía de los grafos, sus tipos, árboles, complejidad algorítmica y métodos de recorrido con código en Java."
---

Los grafos son una de las estructuras de datos más versátiles y poderosas en la ingeniería de software. A diferencia de los arreglos o las listas enlazadas que son lineales, los grafos nos permiten modelar relaciones complejas en múltiples direcciones.

## La anatomía de un Grafo

En su forma más básica, un grafo está compuesto por dos elementos:
1. **Vértices (Nodos):** Las entidades fundamentales de la estructura (ej. ciudades, usuarios, computadoras).
2. **Aristas (Edges/Conexiones):** Las líneas que unen a dos vértices, representando una relación entre ellos.

## Tipos de Grafos

Dependiendo de cómo se comporten estas conexiones, los grafos se clasifican en:

* **Dirigidos vs. No Dirigidos:** En un grafo dirigido, la relación es unidireccional (como seguir a alguien en Twitter; tú lo sigues, pero él no necesariamente a ti). En uno no dirigido, la conexión es bidireccional por defecto (como ser amigos en Facebook).
* **Ponderados vs. No Ponderados:** En los grafos ponderados, cada arista tiene un "peso" o costo asociado (por ejemplo, la distancia en kilómetros entre dos ciudades o el tiempo de latencia de una red).
* **Cíclicos vs. Acíclicos:** Un grafo cíclico tiene al menos un camino que empieza y termina en el mismo vértice. Si es imposible hacer este bucle, es acíclico.

## El caso especial: Los Árboles

Todo árbol es un grafo, pero no todo grafo es un árbol.

Un **Árbol** es estrictamente un **grafo conexo y acíclico**. Esto significa que todos sus nodos están conectados (no hay islas aisladas) y no existe ninguna ruta que forme un bucle. Tienen una estructura puramente jerárquica:
* Tienen un **Nodo Raíz** (el punto de partida).
* Los nodos con conexiones salientes son **Padres**, y los que reciben la conexión son **Hijos**.
* Los nodos sin hijos se llaman **Hojas**.

## Nivel de Complejidad (Memoria y Tiempo)

Para representar un grafo en código, las dos formas principales son la **Matriz de Adyacencia** (una tabla 2D) y la **Lista de Adyacencia** (un diccionario/mapa de listas). La elección afecta el rendimiento radicalmente:

| Operación | Matriz de Adyacencia | Lista de Adyacencia |
| :--- | :--- | :--- |
| **Memoria (Espacio)** | O(V²) | O(V + E) |
| **Añadir un vértice** | O(V²) | O(1) |
| **Añadir una arista** | O(1) | O(1) |
| **Verificar si existe arista** | O(1) | O(V) |

*Nota: `V` es el número de Vértices y `E` el número de Aristas.*

**Regla de oro:** Usa Listas de Adyacencia para la mayoría de los casos reales (grafos dispersos) para ahorrar memoria. Usa Matrices solo cuando el grafo es extremadamente denso (casi todos los nodos están conectados entre sí).

## Cómo leerlos (Algoritmos de Recorrido)

Para leer o buscar un elemento dentro de un grafo, no podemos simplemente hacer un ciclo `for` de inicio a fin. Necesitamos estrategias de recorrido:

1. **Breadth-First Search (BFS - Búsqueda en Anchura):** Explora el grafo nivel por nivel, alejándose desde el punto de inicio como si fueran ondas en el agua. Utiliza una **Cola (Queue)**. Es ideal para encontrar el camino más corto en grafos no ponderados.
2. **Depth-First Search (DFS - Búsqueda en Profundidad):** Explora un camino hasta llegar a un callejón sin salida (nodo hoja), luego retrocede y toma la siguiente ruta. Utiliza una **Pila (Stack)** o recursividad. Es ideal para resolver laberintos o analizar dependencias cíclicas.

## ¿Cuándo y cómo se deben usar?

Los grafos modelan el mundo real. Deberías usarlos cuando te enfrentes a arquitecturas como:
* **Redes y Enrutamiento:** Entregar un paquete de red por el camino menos saturado (Algoritmo de Dijkstra).
* **Bases de Datos de Grafos (NoSQL):** Bases como Neo4j, utilizadas para motores de recomendación ("Los usuarios que compraron X también compraron Y").
* **Sistemas de Dependencias:** El compilador de tu IDE o el gestor de paquetes (como Maven o npm) construye un grafo acíclico dirigido para saber qué librería compilar primero.
* **Árboles DOM:** La estructura visual de cualquier página web (HTML) es un árbol que el navegador renderiza en pantalla.

## Implementación en Código

Aquí tienes una implementación robusta usando **Java**. Utilizamos una Lista de Adyacencia y desarrollamos el algoritmo para recorrer el grafo nivel por nivel (BFS):

```java
import java.util.*;

public class Grafo {
    // Lista de adyacencia usando un Mapa
    private Map<Integer, List<Integer>> listaAdyacencia;

    public Grafo() {
        this.listaAdyacencia = new HashMap<>();
    }

    // 1. Agregar un nuevo vértice al grafo
    public void agregarVertice(int vertice) {
        listaAdyacencia.putIfAbsent(vertice, new ArrayList<>());
    }

    // 2. Conectar dos vértices (Grafo Dirigido)
    public void agregarArista(int origen, int destino) {
        listaAdyacencia.get(origen).add(destino);
    }

    // 3. Recorrido Búsqueda en Anchura (BFS)
    public void recorridoBFS(int nodoInicio) {
        Set<Integer> visitados = new HashSet<>();
        Queue<Integer> cola = new LinkedList<>();

        visitados.add(nodoInicio);
        cola.add(nodoInicio);

        System.out.println("Iniciando recorrido BFS:");

        while (!cola.isEmpty()) {
            int nodoActual = cola.poll();
            System.out.print(nodoActual + " -> ");

            // Iterar sobre los vecinos del nodo actual
            for (int vecino : listaAdyacencia.getOrDefault(nodoActual, new ArrayList<>())) {
                if (!visitados.contains(vecino)) {
                    visitados.add(vecino);
                    cola.add(vecino);
                }
            }
        }
        System.out.println("Fin");
    }

    public static void main(String[] args) {
        Grafo miGrafo = new Grafo();

        // Creamos vértices
        miGrafo.agregarVertice(1);
        miGrafo.agregarVertice(2);
        miGrafo.agregarVertice(3);
        miGrafo.agregarVertice(4);

        // Creamos conexiones
        miGrafo.agregarArista(1, 2);
        miGrafo.agregarArista(1, 3);
        miGrafo.agregarArista(2, 4);

        // Imprimirá: 1 -> 2 -> 3 -> 4 -> Fin
        miGrafo.recorridoBFS(1);
    }
}
```

## BFS vs. DFS: ventajas y desventajas

No hay un recorrido "mejor" en absoluto — depende de qué estés buscando:

| | BFS (Cola) | DFS (Pila / Recursión) |
|---|---|---|
| **Ventaja** | Garantiza el camino más corto en grafos no ponderados; ideal para "¿qué tan cerca está X de Y?" | Usa menos memoria en grafos muy anchos (no guarda un nivel entero en memoria); natural para explorar "hasta el fondo" (dependencias, backtracking) |
| **Desventaja** | Puede consumir mucha memoria en grafos muy anchos, porque guarda en la cola todos los nodos de cada nivel | No garantiza el camino más corto; puede explorar rutas muy largas antes de encontrar la solución |
| **Úsalo cuando...** | Redes sociales ("amigos de amigos a distancia 2"), rutas con el mismo costo por arista | Resolver laberintos, detectar ciclos, ordenar dependencias (orden topológico) |

## Errores comunes al trabajar con grafos

- **Olvidar marcar nodos como visitados:** en un grafo **cíclico**, no llevar un `Set<Integer> visitados` provoca que el recorrido entre en un **bucle infinito**, repitiendo el mismo ciclo de nodos para siempre.
- **DFS recursivo en grafos muy profundos:** una implementación recursiva de DFS puede causar un `StackOverflowError` en Java (o `RecursionError` en Python) si la profundidad supera el límite de la pila de llamadas. Para grafos muy grandes, usa una **pila explícita** (`Deque<Integer>`) en vez de recursión real.
- **Confundir "no hay camino" con "error":** en un grafo dirigido, que `recorridoBFS` no alcance ciertos nodos no es un bug — significa que no existe ninguna arista que lleve hasta ahí desde el nodo de inicio. Es información válida, no una falla del algoritmo.
- **Usar Matriz de Adyacencia por costumbre:** si tu grafo es disperso (pocas conexiones por nodo, como una red social real), una matriz desperdicia memoria en O(V²) para representar relaciones que, en la práctica, son O(V + E).

## Recursos oficiales

- [Java Collections Framework — Javadoc](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html) — documentación de `HashMap`, `Queue` y `LinkedList` usadas en este artículo.
- [Visualgo — Graph Traversal](https://visualgo.net/en/graphds) — visualización interactiva de BFS y DFS paso a paso.

Para entender formalmente por qué BFS es O(V + E) y cuándo un algoritmo se vuelve impráctico a escala, el siguiente paso es el artículo de [análisis de algoritmos y complejidad](/posts/analisis-de-algoritmos-y-complejidad/analisis-de-algoritmos-y-complejidad/).

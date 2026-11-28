---
title: "Lógica de Programación: Cómo Pensar Como un Programador Antes de Escribir Código"
author: "Tristan Javier Cruz"
pubDatetime: 2026-11-27T09:00:00Z
slug: "fundamentos-logica-de-programacion"
featured: false
draft: false
tags:
  - logica
  - fundamentos
  - python
  - principiantes
description: "La lógica de programación no depende del lenguaje: es la habilidad de descomponer un problema en pasos exactos. Secuencia, selección, iteración, pseudocódigo, errores comunes y cómo entrenar la mente de un programador."
---

Antes de aprender Java, Python o JavaScript, hay algo que casi nadie te explica bien: **programar no es "escribir código", es resolver problemas con precisión absoluta**. Un programa es una receta que una máquina sin sentido común va a ejecutar literalmente, paso por paso, sin saltarse nada y sin "intuir" lo que quisiste decir.

Este artículo es la base sobre la que se sostiene todo lo demás: [POO](/posts/programacion-orientada-a-objetos/programacion-orientada-a-objetos/), [estructuras de datos](/posts/grafos-arboles-complejidad-codigo/) y [análisis de algoritmos](/posts/analisis-de-algoritmos-y-complejidad/analisis-de-algoritmos-y-complejidad/). Si esta parte no queda sólida, todo lo que construyas encima se tambalea.

## ¿Qué es realmente la lógica de programación?

Es la capacidad de traducir un problema del mundo real a una secuencia de instrucciones **no ambiguas**, **finitas** y **ejecutables**. Un algoritmo bien definido cumple tres propiedades:

1. **Finitud:** termina en algún momento (si no, es un bucle infinito, no un algoritmo).
2. **Precisión:** cada paso tiene un significado único, sin "más o menos".
3. **Entrada/salida bien definida:** sabes qué datos entran y qué resultado produce.

Todo programa, sin importar el lenguaje o el framework, se construye combinando solo **tres estructuras de control**:

| Estructura | Qué hace | Ejemplo cotidiano |
|---|---|---|
| **Secuencia** | Ejecuta pasos uno tras otro | Leer una receta de arriba hacia abajo |
| **Selección** | Toma una decisión (si/si no) | "Si llueve, llevo paraguas" |
| **Iteración** | Repite algo mientras se cumpla una condición | "Mientras haya ropa sucia, sigue lavando" |

Con solo estas tres piezas —demostrado formalmente por el [teorema del programa estructurado](https://en.wikipedia.org/wiki/Structured_program_theorem) de Böhm-Jacopini— puedes construir cualquier programa, desde una calculadora hasta un sistema operativo.

## Variables: las cajas donde vive tu información

Una variable es un espacio en memoria con un nombre, que guarda un valor que **puede cambiar**. Lo importante no es la sintaxis, sino el **tipo de dato** que vas a guardar, porque eso determina qué operaciones son válidas.

```python
edad = 23                 # int: números enteros
promedio = 9.0            # float: números con decimales
nombre = "Tristan"        # str: texto
esta_disponible = True    # bool: verdadero o falso
stack = ["java", "spring"]  # list: colección ordenada y mutable
```

> **Por qué importa el tipo:** `"5" + "3"` concatena texto y da `"53"`. `5 + 3` suma números y da `8`. Mezclar tipos sin querer (`"5" + 3`) es una de las causas más comunes de errores en lenguajes débilmente tipados como JavaScript o Python. Lenguajes como Java o TypeScript evitan esto obligándote a declarar el tipo desde el inicio.

### Buena práctica: nombres que se explican solos

```python
# Mal: ¿qué es "d"? ¿qué es "x"?
d = 10
x = d * 1.16

# Bien: se entiende sin comentarios
precio_sin_iva = 10
IVA = 1.16
precio_final = precio_sin_iva * IVA
```

El código se lee muchas más veces de las que se escribe. Un nombre descriptivo es documentación gratuita.

## Selección: enseñarle a tu programa a decidir

```python
edad = 17

if edad >= 18:
    print("Eres mayor de edad")
elif edad >= 13:
    print("Eres adolescente")
else:
    print("Eres menor de edad")
```

El mismo problema, en pseudocódigo (el lenguaje "neutral" que se usa para diseñar un algoritmo antes de escribirlo en un lenguaje real):

```text
INICIO
  LEER edad
  SI edad >= 18 ENTONCES
    ESCRIBIR "Eres mayor de edad"
  SINO SI edad >= 13 ENTONCES
    ESCRIBIR "Eres adolescente"
  SINO
    ESCRIBIR "Eres menor de edad"
  FIN SI
FIN
```

Y como diagrama de flujo, la forma visual clásica para razonar la lógica antes de programar:

![Diagrama de flujo: lectura de un número, decisión par/impar y salida](./assets/diagrama-flujo.svg)

### Trampa común: comparar con `=` en vez de `==`

```python
# Error clásico (en muchos lenguajes esto ni siquiera compila)
if edad = 18:   # esto es una ASIGNACIÓN, no una comparación
    ...

# Correcto
if edad == 18:  # esto SÍ compara
    ...
```

En Python este error directamente lanza un `SyntaxError`, pero en lenguajes como C se compila y se convierte en un bug silencioso que asigna el valor en vez de compararlo.

## Iteración: hacer que la máquina trabaje por ti

```python
# for: cuando sabes cuántas veces vas a repetir
for i in range(5):
    print(f"Iteración número {i}")

# while: cuando repites hasta que se cumpla una condición
intentos = 0
MAX_INTENTOS = 3
while intentos < MAX_INTENTOS:
    print("Intentando conectar...")
    intentos += 1
```

> **El error que todo principiante comete al menos una vez:** olvidar actualizar la variable de control dentro de un `while`. Si quitas la línea `intentos += 1` de arriba, tienes un **bucle infinito**: el programa se queda colgado consumiendo CPU para siempre. Siempre pregúntate: *"¿esta condición algún día se vuelve falsa?"*

### Ventajas y desventajas de `for` vs `while`

| | `for` | `while` |
|---|---|---|
| **Ventaja** | Menos propenso a bucles infinitos; el rango de repetición es explícito | Flexible para condiciones que no dependen de un contador (ej. "hasta que el usuario escriba 'salir'") |
| **Desventaja** | Menos natural cuando la condición de salida no es un conteo | Requiere que el programador recuerde actualizar la condición manualmente |

## Funciones: el principio DRY (Don't Repeat Yourself)

Si copias y pegas el mismo bloque de código tres veces, es una señal de que necesitas una función.

```python
def es_par(numero: int) -> bool:
    """Devuelve True si el número es par, False si es impar."""
    return numero % 2 == 0

def clasificar_numeros(lista: list[int]) -> dict:
    pares = [n for n in lista if es_par(n)]
    impares = [n for n in lista if not es_par(n)]
    return {"pares": pares, "impares": impares}

resultado = clasificar_numeros([1, 2, 3, 4, 5, 6])
print(resultado)  # {'pares': [2, 4, 6], 'impares': [1, 3, 5]}
```

**Por qué se hace así y no "todo en un solo bloque":** cada función resuelve **un solo problema** (principio de responsabilidad única, el mismo que luego verás en [POO](/posts/programacion-orientada-a-objetos/programacion-orientada-a-objetos/) y en arquitectura de software). Esto te permite:

- Probar `es_par` de forma aislada sin montar todo el programa.
- Reutilizarla en cualquier otro proyecto.
- Leer `clasificar_numeros` y entender **qué hace** sin perderte en **cómo lo hace**.

## Errores comunes de quien empieza

- **Off-by-one errors:** iterar `range(len(lista))` cuando en realidad necesitabas `range(len(lista) - 1)`, o acceder al índice `lista[len(lista)]` que no existe (los índices van de `0` a `len(lista) - 1`).
- **Mutar una lista mientras la recorres:** eliminar elementos de una lista dentro de un `for` que itera esa misma lista provoca que se salten elementos, porque los índices se recorren mientras la lista cambia de tamaño.
- **Confundir `==` (igualdad de valor) con `is` (igualdad de identidad)** en Python, o con `.equals()` vs `==` en Java, donde `==` compara referencias de memoria para objetos, no su contenido.
- **No validar la entrada:** asumir que el usuario siempre escribirá un número y no capturar la excepción cuando escribe texto.

```python
try:
    edad = int(input("Escribe tu edad: "))
except ValueError:
    print("Eso no es un número válido")
```

## Cómo entrenar esta habilidad (sin depender de un lenguaje)

1. **Resuelve el problema en papel primero.** Dibuja el diagrama de flujo o escribe el pseudocódigo antes de abrir el editor.
2. **Practica con katas pequeñas:** FizzBuzz, invertir una cadena, encontrar el número mayor de una lista. Son aburridas, pero construyen reflejos.
3. **Haz "rubber duck debugging":** explica tu código en voz alta, línea por línea, a un objeto inanimado (o a un compañero). La mayoría de los bugs se encuentran explicándolos, no leyéndolos.
4. **Lee error messages completos**, de abajo hacia arriba. La última línea casi siempre te dice exactamente qué pasó y en qué línea.

## Recursos para seguir profundizando

- [Python Official Tutorial](https://docs.python.org/3/tutorial/) — la documentación oficial, el mejor punto de partida.
- [MDN — JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) — referencia de JS mantenida por Mozilla.
- [Teorema del programa estructurado](https://en.wikipedia.org/wiki/Structured_program_theorem) — la base teórica de por qué secuencia + selección + iteración bastan para todo.

Con esta base clara, el siguiente paso natural es organizar ese código en algo más grande que funciones sueltas: objetos que agrupan datos y comportamiento. Eso es exactamente lo que cubre el siguiente artículo sobre [Programación Orientada a Objetos](/posts/programacion-orientada-a-objetos/programacion-orientada-a-objetos/).

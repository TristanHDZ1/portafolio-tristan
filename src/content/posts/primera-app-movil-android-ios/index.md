---
title: "Cómo Construir tu Primera Aplicación Móvil para Android e iOS"
author: "Tristan Javier Cruz"
pubDatetime: 2026-11-27T14:00:00Z
slug: "primera-app-movil-android-ios"
featured: false
draft: false
tags:
  - mobile
  - android
  - ios
  - javascript
description: "Nativo vs multiplataforma, tu primera app con React Native y Expo, permisos, variables de entorno en mobile, y por qué un API key embebido en el APK nunca es un secreto real."
---

Antes de escribir una sola línea, hay una decisión que define todo el proyecto: ¿nativo o multiplataforma?

## Nativo vs Multiplataforma

![Comparación: dos bases de código nativas vs una sola base multiplataforma](./assets/nativo-vs-multiplataforma.svg)

| | Nativo (Swift/SwiftUI + Kotlin/Compose) | Multiplataforma (React Native / Flutter) |
|---|---|---|
| **Ventaja** | Rendimiento máximo, acceso total e inmediato a APIs nuevas del sistema operativo, mejor integración con el diseño de cada plataforma | Un solo equipo, un solo código base, lanzas a ambas tiendas a la vez, más barato de mantener |
| **Desventaja** | Necesitas dos equipos (o un desarrollador que domine ambos stacks), el doble de trabajo de mantenimiento | Capa de abstracción extra: algunas funciones muy específicas del hardware requieren código nativo igual (*native modules*) |
| **Úsalo cuando...** | La app depende fuertemente de rendimiento gráfico (juegos, edición de video) o de APIs de sistema muy recientes | Es tu primera app, un MVP, o un equipo pequeño que necesita velocidad de desarrollo |

Para una primera aplicación, **React Native con Expo** es la puerta de entrada más rápida: una sola base de código en JavaScript/TypeScript que compila a apps nativas reales en ambas plataformas.

## Tu primera app: un contador con persistencia

```bash
npx create-expo-app mi-primera-app
cd mi-primera-app
npx expo start
```

```tsx
// App.tsx
import { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "contador_valor";

export default function App() {
  const [contador, setContador] = useState(0);

  // Cargar el valor guardado al abrir la app
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(valor => {
      if (valor !== null) setContador(Number(valor));
    });
  }, []);

  // Persistir cada vez que cambia
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, String(contador));
  }, [contador]);

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Contador</Text>
      <Text style={styles.valor}>{contador}</Text>
      <View style={styles.botones}>
        <Pressable style={styles.boton} onPress={() => setContador(c => c - 1)}>
          <Text style={styles.textoBoton}>-</Text>
        </Pressable>
        <Pressable style={styles.boton} onPress={() => setContador(c => c + 1)}>
          <Text style={styles.textoBoton}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0b1324" },
  titulo: { color: "#8b96ab", fontSize: 16, marginBottom: 8 },
  valor: { color: "#e9eef5", fontSize: 64, fontWeight: "bold", marginBottom: 24 },
  botones: { flexDirection: "row", gap: 16 },
  boton: { backgroundColor: "#0284c7", width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  textoBoton: { color: "#fff", fontSize: 28 },
});
```

**Por qué `AsyncStorage` y no una variable simple:** una variable en memoria se pierde en cuanto el usuario cierra la app. `AsyncStorage` escribe en el almacenamiento persistente del dispositivo (equivalente a `UserDefaults` en iOS o `SharedPreferences` en Android), así que el contador sobrevive a cerrar y reabrir la app.

## Permisos: el archivo correcto para cada plataforma

Pedir acceso a cámara, ubicación o notificaciones no es automático: cada plataforma exige declarar la intención explícitamente, y el sistema operativo se lo pregunta al usuario en tiempo de ejecución.

```json
// app.json (Expo gestiona Info.plist de iOS y AndroidManifest.xml de Android a partir de esto)
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "Necesitamos tu cámara para escanear el código QR del producto."
      }
    },
    "android": {
      "permissions": ["CAMERA"]
    }
  }
}
```

> **Por qué el mensaje importa:** Apple rechaza directamente apps que piden un permiso sin un `UsageDescription` claro que explique *para qué* se usa. Un mensaje vago como "necesitamos tu cámara" (sin contexto) es motivo común de rechazo en App Store Review.

## Variables de entorno en mobile: una trampa que hay que entender

```bash
# .env
API_URL=https://api.miapp.com
PUBLIC_MAPS_KEY=AIzaSy...
```

```ts
// Uso con expo-constants o react-native-dotenv
import { API_URL } from "@env";

fetch(`${API_URL}/productos`)
  .then(res => res.json());
```

> **La diferencia crítica con el backend:** en un servidor, una variable de entorno nunca sale de tu infraestructura. En una app móvil, **el binario completo (APK/IPA) vive en el teléfono del usuario**, y cualquiera puede descompilarlo. Cualquier valor que incluyas en el build —API keys, URLs, hasta strings "ocultos"— es técnicamente extraíble. Por eso:
>
> - Una API key de un servicio **con cuotas y restringida por dominio/bundle ID** (como Google Maps) es aceptable incluirla en el cliente.
> - Una API key que da acceso a **escribir, borrar o facturar** (como la clave secreta de Stripe, o credenciales de base de datos) **nunca** debe ir en el cliente. Esas operaciones siempre pasan por tu propio backend, que valida al usuario primero.

## Ciclo de vida: por qué tu app no puede asumir que sigue viva

```tsx
import { AppState } from "react-native";

useEffect(() => {
  const subscription = AppState.addEventListener("change", (nextAppState) => {
    if (nextAppState === "background") {
      // guardar estado crítico: el sistema operativo puede matar
      // el proceso en cualquier momento mientras está en segundo plano
    }
  });
  return () => subscription.remove();
}, []);
```

Android y iOS pueden terminar tu proceso en segundo plano para liberar memoria para otras apps **sin avisarte**. Un error común de principiante es asumir que una variable en memoria o un temporizador activo seguirá corriendo mientras el usuario usa otra app — no es así; cualquier estado importante debe persistirse.

## Errores comunes al lanzar tu primera app

- **No probar en dispositivos físicos:** el simulador de iOS y el emulador de Android no reproducen fielmente el rendimiento real, las notificaciones push, ni sensores como GPS o acelerómetro.
- **Ignorar las guías de diseño de cada plataforma:** un botón "de vuelta" en la esquina superior izquierda es natural en Android (Material Design), pero en iOS se espera como gesto de deslizar desde el borde (Apple Human Interface Guidelines). Copiar un diseño 1:1 entre plataformas se siente "raro" para el usuario nativo de cada una.
- **Subestimar el proceso de revisión de las tiendas:** Apple puede tardar días en revisar tu build y rechazarlo por detalles de UI, uso de APIs privadas, o políticas de privacidad incompletas. Google Play es más permisivo pero exige una política de privacidad pública si recolectas cualquier dato.
- **No firmar correctamente el build de producción:** la *keystore* de Android (el archivo `.jks` que firma tu APK) y los certificados de distribución de Apple son críticos — perderlos significa que **nunca más podrás actualizar tu app ya publicada** con la misma identidad; debes guardarlos en un gestor de secretos, nunca solo en tu laptop.

```bash
# .gitignore — nunca subas tus credenciales de firma al repositorio
*.jks
*.keystore
*.p12
*.mobileprovision
.env
google-services.json
GoogleService-Info.plist
```

## Recursos oficiales

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) — cómo debe sentirse una app que respeta las convenciones de iOS.
- [Material Design 3](https://m3.material.io/) — equivalente de Google para Android.
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Expo Documentation](https://docs.expo.dev/)
- [Android Developers — Guías oficiales](https://developer.android.com/guide)

Con tu primera app corriendo, la siguiente pregunta importante es cómo organizas el backend que la alimenta a medida que crece: eso es justo lo que cubre el artículo sobre [arquitecturas de software](/posts/arquitecturas-de-aplicaciones/arquitecturas-de-aplicaciones/).

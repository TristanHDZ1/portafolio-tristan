---
title: "Bloqueo de Anuncios y Telemetría: Cómo montar Pi-hole con Docker"
author: "Tristan Javier Cruz"
pubDatetime: 2026-10-20T12:00:00Z
slug: "pihole-docker-compose-instalacion"
featured: true
draft: false
tags:
  - docker
  - redes
  - self-hosted
  - ciberseguridad
description: "Guía paso a paso para desplegar Pi-hole usando Docker Compose. Aprende a bloquear publicidad a nivel de red y gestionar tus propios registros DNS locales."
---

En el mundo de la automatización y la infraestructura propia, tener el control de qué entra y sale de nuestra red es fundamental. Hoy te mostraré cómo levantar **Pi-hole**, un sumidero de DNS (*DNS sinkhole*) que protege tu red bloqueando anuncios, rastreadores y telemetría antes de que lleguen a tus dispositivos.

![Logo de Pi-hole](./assets/iconopihole.png)

Lo mejor de todo es que no instalaremos nada directamente en el sistema operativo; utilizaremos **Docker y Docker Compose** para mantener todo encapsulado, limpio y fácil de migrar.

## ¿Qué puede hacer Pi-hole por ti?

Una vez que configuras Pi-hole como el servidor DNS de tu router o de tu equipo, obtienes:

1. **Bloqueo de anuncios a nivel de red:** Smart TVs, consolas, celulares y computadoras dejarán de cargar publicidad sin necesidad de instalar extensiones como AdBlock en cada dispositivo.
2. **Dashboard analítico:** Un panel visual para monitorear cuántas peticiones se hacen, cuáles dominios son bloqueados y qué dispositivos generan más tráfico.
3. **Servidor DNS Local:** Puedes configurar reglas para que `mi-servidor.local` apunte directamente a la IP de tu servidor de pruebas en lugar de salir a internet.

Así se ve el dashboard de Pi-hole una vez que está corriendo y empieza a registrar tráfico:

![Dashboard principal de Pi-hole con gráficas de peticiones DNS y dominios bloqueados](./assets/pihole.png)

---

## Prerrequisitos

Antes de comenzar, asegúrate de tener instalado en tu entorno Linux, macOS o Windows (WSL2):

* **Docker Engine** `20.10.0` o superior
* **Docker Compose** `2.0.0` o superior (viene integrado como `docker compose`)
* Puertos `5300` y `8080` disponibles en tu máquina

> Usamos el puerto `5300` en lugar del `53` para evitar conflictos con `systemd-resolved`, que en sistemas Linux modernos ocupa el puerto DNS por defecto.

---

## El archivo `docker-compose.yml`

Crea una carpeta para el proyecto y dentro de ella el archivo de configuración:

```bash
mkdir pihole-server && cd pihole-server
```

Antes que nada, define la contraseña del panel en un archivo `.env` separado — **nunca** directamente en el `docker-compose.yml`:

```bash
# .env (este archivo NUNCA se sube al repositorio)
TZ=America/Mexico_City
PIHOLE_WEBPASSWORD=una-contraseña-larga-y-unica
```

```bash
# .gitignore
.env
etc-pihole/
etc-dnsmasq.d/
```

```yaml
services:
  pihole:
    container_name: pihole
    image: pihole/pihole:latest
    ports:
      - "5300:53/tcp"
      - "5300:53/udp"
      - "8080:80/tcp"
    environment:
      TZ: '${TZ}'
      WEBPASSWORD: '${PIHOLE_WEBPASSWORD}'
    volumes:
      - './etc-pihole:/etc/pihole'
      - './etc-dnsmasq.d:/etc/dnsmasq.d'
    restart: unless-stopped
```

### ¿Qué hace cada parte?

* `image: pihole/pihole:latest` — Descarga la última versión estable oficial desde Docker Hub.
* `ports` — Mapea el DNS al puerto `5300` y el panel web al `8080` del host, dejando los puertos del sistema libres.
* `volumes` — Docker crea las carpetas `etc-pihole` y `etc-dnsmasq.d` en el mismo directorio. Si borras el contenedor, tu historial y reglas de bloqueo siguen intactos en esas carpetas.
* `'${TZ}'` / `'${PIHOLE_WEBPASSWORD}'` — Docker Compose sustituye estas variables automáticamente con los valores del archivo `.env` al momento de levantar el servicio. **Por qué se hace así:** si algún día compartes este `docker-compose.yml` (en un repositorio, en una guía, con un compañero), nunca expones tu contraseña real — solo el nombre de la variable que la contiene.

---

## Levantar el servicio

Con el archivo guardado, ejecuta desde esa misma carpeta:

```bash
docker compose up -d
```

Para verificar que arrancó correctamente y detectar posibles conflictos de red:

```bash
docker logs -f pihole
```

---

## Accediendo al Panel Web

Abre tu navegador y ve a:

```
http://localhost:8080/admin
```

Verás la pantalla de login de Pi-hole. Ingresa la contraseña que definiste en `WEBPASSWORD` y tendrás acceso completo al panel de administración.

![Pantalla de login del panel de administración de Pi-hole](./assets/pihole2.png)

---

## Probando que funciona

Sin tocar la configuración de tu router, puedes verificar que Pi-hole está filtrando DNS apuntando directamente al puerto que expusimos con la herramienta `dig`:

```bash
dig @127.0.0.1 -p 5300 google.com
```

Si ves una respuesta con `status: NOERROR` y una dirección IP, el servicio está funcionando. Ahora prueba con un dominio de publicidad conocido:

```bash
dig @127.0.0.1 -p 5300 doubleclick.net
```

Si Pi-hole lo bloquea, la respuesta será `0.0.0.0` en lugar de una IP real.

---

¡Y listo! Ya tienes un entorno de Pi-hole completamente funcional, encapsulado en Docker y listo para expandirse con listas de bloqueo adicionales (*Adlists*) desde el panel web.

---

## Ventajas y desventajas frente a otras soluciones

| | Pi-hole (bloqueo a nivel de red) | Extensión de navegador (uBlock Origin, etc.) | VPN comercial con bloqueo de anuncios |
|---|---|---|---|
| **Ventaja** | Protege **todos** los dispositivos de la red (Smart TV, consola, celular) sin instalar nada en cada uno | Más granular por sitio, fácil de desactivar temporalmente para un sitio específico | Cero configuración, funciona fuera de casa también |
| **Desventaja** | No filtra anuncios dentro de una misma conexión HTTPS si el anuncio viene del mismo dominio que el contenido (anuncios "nativos") | Solo protege el navegador donde está instalada, no el resto de dispositivos | Dependes por completo de un tercero; no ves ni controlas las reglas de bloqueo reales |

## Posibles fallas y cómo recuperarte

- **Pi-hole se cae y tu red se queda sin internet por completo:** si configuraste tu router para usar Pi-hole como **único** servidor DNS y el contenedor se detiene, ningún dispositivo podrá resolver nombres de dominio. **Mitigación:** configura un DNS secundario de respaldo en tu router (ej. `1.1.1.1`) para que, si Pi-hole falla, el sistema operativo use el secundario automáticamente.
- **Un sitio legítimo deja de funcionar:** algunas páginas usan subdominios compartidos con redes de publicidad, y Pi-hole puede bloquear por error algo que sí necesitas. Revisa `Query Log` en el panel para identificar qué dominio específico se bloqueó, y agrégalo a la lista blanca (*Whitelist*).
- **El dashboard no actualiza las estadísticas:** normalmente indica que el contenedor perdió la conexión con su base de datos SQLite interna. Un reinicio simple suele bastar: `docker compose restart pihole`.
- **Olvidar actualizar la imagen:** a diferencia de una instalación nativa, Docker no actualiza el contenedor automáticamente. Ejecuta periódicamente:

```bash
docker compose pull
docker compose up -d
```

## Recursos oficiales

- [Documentación oficial de Pi-hole](https://docs.pi-hole.net/) — guías completas de configuración, listas de bloqueo y la API.
- [Pi-hole Docker Hub](https://hub.docker.com/r/pihole/pihole) — todas las variables de entorno soportadas por la imagen oficial.
- [Docker Compose — Variables de entorno](https://docs.docker.com/compose/environment-variables/) — cómo funciona la sustitución `${VARIABLE}` usada en este artículo.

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
      TZ: 'America/Mexico_City'
      WEBPASSWORD: 'tu-contraseña-segura'
    volumes:
      - './etc-pihole:/etc/pihole'
      - './etc-dnsmasq.d:/etc/dnsmasq.d'
    restart: unless-stopped
```

### ¿Qué hace cada parte?

* `image: pihole/pihole:latest` — Descarga la última versión estable oficial desde Docker Hub.
* `ports` — Mapea el DNS al puerto `5300` y el panel web al `8080` del host, dejando los puertos del sistema libres.
* `volumes` — Docker crea las carpetas `etc-pihole` y `etc-dnsmasq.d` en el mismo directorio. Si borras el contenedor, tu historial y reglas de bloqueo siguen intactos en esas carpetas.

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

/**
 * Domain data: featured projects shown in the "Proyectos" section.
 * Pure data — no Astro dependency.
 */
import type { Project } from "./types";

export const projects: readonly Project[] = [
  {
    title: "E-Commerce Vintage",
    tag: "Proyecto académico · Full-stack",
    rot: -4,
    description:
      "Arquitectura CRUD con patrones de diseño avanzados. Seguridad con JWT y BCrypt, y el proyecto modularizado en backend, frontend, Docker y scripts SQL.",
    stack: ["Java", "Spring Boot", "React", "Docker", "MySQL"],
    href: null,
  },
  {
    title: "QA Automation · Dicio",
    tag: "Experiencia profesional",
    rot: 3,
    description:
      "Automatización E2E con Serenity BDD, Cucumber y JUnit, alcanzando 100% de cobertura y reportes en tiempo real con Serenity Report.",
    stack: ["Serenity BDD", "Cucumber", "JUnit", "Spring Security"],
    href: null,
  },
  {
    title: "Pi-hole + Docker Compose",
    tag: "Infra personal · Self-hosted",
    rot: -2,
    description:
      "Despliegue de Pi-hole con Docker Compose para bloquear publicidad a nivel de red y gestionar registros DNS propios.",
    stack: ["Docker", "Redes", "Ciberseguridad"],
    href: "/posts/pihole-docker-compose/pihole-docker-compose-instalacion/",
  },
  {
    title: "Patrones de diseño en producción",
    tag: "Artículo técnico",
    rot: 5,
    description:
      "Cómo AWS, Google, Meta y los bancos usan patrones de diseño para escalar sistemas a millones de usuarios y transacciones.",
    stack: ["Java", "Arquitectura", "Backend"],
    href: "/posts/patrones-de-diseno-produccion/patrones-de-diseno-produccion/",
  },
];

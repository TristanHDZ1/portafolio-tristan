/**
 * Domain data: Tristan's profile, as curated from his CV.
 *
 * Pure, framework-agnostic content — safe to unit test or reuse from any
 * adapter (an Astro page, an RSS feed, a future API route, ...) without
 * pulling in Astro itself.
 */
import type { Competency, SkillGroup } from "./types";

export const stack: readonly string[] = [
  "Java",
  "Spring Boot",
  "Spring Security",
  "JPA / Hibernate",
  "Docker",
  "AWS",
  "MySQL",
  "MongoDB",
  "Selenium",
  "Serenity BDD",
  "Cucumber",
  "JUnit",
  "Postman",
  "Swagger",
  "FastAPI",
  "React",
  "JavaScript",
  "Python",
  "Git",
  "Linux",
  "Scrum",
  "CI/CD",
  "AI Agents",
];

export const skillGroups: readonly SkillGroup[] = [
  {
    title: "Lenguajes",
    items: ["Java 17/21", "Python", "JavaScript (ES6+)"],
  },
  {
    title: "Testing & Automatización",
    items: ["Serenity BDD", "Cucumber", "Gherkin", "JUnit", "Selenium WebDriver"],
  },
  {
    title: "APIs",
    items: ["Postman", "Bruno", "Swagger", "FastAPI"],
  },
  {
    title: "DevOps & CI/CD",
    items: ["Docker", "CI/CD", "AWS (entornos volátiles)", "Gitea"],
  },
  {
    title: "Frameworks & Arquitectura",
    items: ["Spring Boot", "Spring Security", "JPA/Hibernate", "Microservicios"],
  },
  {
    title: "IA aplicada al desarrollo",
    items: ["Agentes de IA", "Prompt Engineering", "Generación de tests con IA"],
  },
];

export const competencies: readonly Competency[] = [
  {
    title: "Calidad desde el diseño",
    body: "Escribo código esperando que se pruebe. Mi base en QA me ayuda a anticipar dónde tienden a fallar los sistemas antes de que lleguen a producción.",
  },
  {
    title: "Desarrollo acelerado con IA",
    body: "Construyo agentes de IA y prompts estructurados para generar código, pruebas y datos de prueba más rápido, revisando cada resultado antes de integrarlo.",
  },
  {
    title: "Aprendizaje autodidacta",
    body: "Integro tecnologías y metodologías nuevas por mi cuenta, incluso sin documentación oficial, y documento lo aprendido para el equipo.",
  },
];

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
    title: "DevOps & Infra",
    items: ["AWS (entornos volátiles)", "Docker", "Gitea"],
  },
  {
    title: "Frameworks & Arquitectura",
    items: ["Spring Boot", "Spring Security", "JPA/Hibernate", "Microservicios"],
  },
  {
    title: "Bases de datos",
    items: ["MySQL", "MongoDB (básico)"],
  },
];

export const competencies: readonly Competency[] = [
  {
    title: "Comunicación asertiva",
    body: "Transmito ideas técnicas con claridad y facilito el intercambio de conocimiento dentro del equipo.",
  },
  {
    title: "Pensamiento analítico",
    body: "Identifico cuellos de botella en código, APIs y procesos, y propongo soluciones eficientes y escalables.",
  },
  {
    title: "Aprendizaje continuo",
    body: "Integro tecnologías y metodologías nuevas de forma autodidacta, incluso sin documentación oficial.",
  },
];

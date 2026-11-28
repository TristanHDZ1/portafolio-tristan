/**
 * Domain types for the portfolio's "profile" content.
 *
 * This module has no dependency on Astro, Vite or any adapter — it only
 * describes the shape of the CV-derived content consumed by the UI layer.
 */

export type SkillGroup = {
  title: string;
  items: string[];
};

export type Competency = {
  title: string;
  body: string;
};

export type Project = {
  title: string;
  tag: string;
  /** Base rotation (in degrees) used by the draggable project card. */
  rot: number;
  description: string;
  stack: string[];
  /** Relative URL when the project links to an article; null otherwise. */
  href: string | null;
};

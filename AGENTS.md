# Repository Guidelines

## Project Structure & Module Organization

This repository is a Vue 3, TypeScript, Vuetify, and Vite single-page site. Application startup and routing live in `src/main.ts`, `src/App.vue`, and `src/router.ts`. Put route-level views in `src/pages/`, reusable UI in `src/components/`, shared browser logic in `src/utils/`, browser/build shared route & SEO helpers in `src/shared/`, and theme or global styling in `src/theme.ts` and `src/styles/`. News metadata and Markdown articles belong under `src/content/`. Static files served unchanged are in `public/`; build and content-generation utilities are in `scripts/`. Unit tests sit beside their modules (`*.test.ts` and `*.test.mjs`), while cross-module contract and interaction tests live in `tests/`.

## Build, Test, and Development Commands

Use Node.js 24 (minimum 24.11.0, see `.nvmrc` and `engines` in `package.json`), matching GitHub Actions, and install locked dependencies with `npm ci`.

- `npm run dev`: optimize hero images, generate dev news (with drafts), and start Vite on `127.0.0.1`.
- `npm test`: run the Vitest suite once.
- `npm run typecheck`: run strict Vue and TypeScript checks without emitting files.
- `npm run lint`: run ESLint over `src/`, `scripts/`, `tests/`, and `vite.config.ts` with the flat config in `eslint.config.js`.
- `npm run build`: optimize hero images, generate prod news, type-check, build `dist/`, and run `scripts/postbuild.mjs` (prune hero originals, create static route pages/404, generate sitemap, verify dist assets).
- `npm run preview`: serve the production build locally.

Run `npm test`, `npm run lint`, and `npm run build` before submitting changes.

## Coding Style & Naming Conventions

Follow the existing two-space indentation, single quotes in TypeScript, and no-semicolon style. Use `PascalCase.vue` for components and pages, kebab-case for utility and script filenames, and camelCase for TypeScript symbols. Keep Vue components in `<template>`, `<script setup lang="ts">`, then `<style scoped>` order. TypeScript is strict and rejects unused locals, unused parameters, and fallthrough switch cases. ESLint enforces these conventions (`npm run lint`); template layout rules are disabled because templates are hand-formatted, so preserve the surrounding formatting exactly and let `--fix` handle only script style.

## Testing Guidelines

Vitest is the test framework; DOM-dependent tests declare the `jsdom` environment. Add focused behavioral tests beside changed utilities, components, and scripts, and keep cross-module invariant tests in `tests/`. Avoid brittle source-code string matching for styles or templates. Name suites after the exported behavior and clean up mounted DOM state in `afterEach`.

## Commit & Pull Request Guidelines

Use Conventional Commits, as shown in history: `feat: 添加下载方式`, `fix(seo): 完善 Organization JSON-LD`. Keep each commit focused; descriptions and bodies may be Chinese. Pull requests must explain the behavioral change, list verification commands, link related issues, and include screenshots for visible UI changes.

## Project Rules

- Do not use the middle dot character (U+00B7) in any project content, including code, comments, UI text, documentation, and commit messages.
- Do not use Windows PowerShell 5 (`powershell.exe`, PowerShell 5.x) to run commands. Use PowerShell 7 (`pwsh`) or another shell instead; other shells are unaffected.

## Agent-Specific Instructions

Never infer identifier spelling, key casing, paths, field structure, or configuration. Read the relevant source, tests, logs, or captured data first. If the exact value is absent, ask the maintainer to obtain it before editing.

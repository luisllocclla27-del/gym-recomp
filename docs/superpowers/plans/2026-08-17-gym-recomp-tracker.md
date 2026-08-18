# Gym Recomp Coach Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir la base de código completa de una aplicación web personal (PWA) de entrenamiento de fuerza enfocada en recomposición corporal (ganancia de masa muscular en piernas y reducción de grasa abdominal), con registro de series, temporizador visual de descanso, motor de sobrecarga progresiva (doble progresión) y analíticas de volumen, lista para desplegar en Vercel con Supabase.

**Architecture:** Frontend SPA / PWA en Next.js (App Router) con TypeScript y Tailwind CSS optimizado para iPhone (safe areas, botones táctiles grandes, tema oscuro OLED). Capa de lógica modular para el motor de sobrecarga progresiva y estimación de 1RM. Capa de datos en Supabase (PostgreSQL) con scripts SQL completos, políticas RLS, soporte multiusuario futuro y sincronización con LocalStorage para resiliencia offline.

**Tech Stack:** Next.js 14/15, TypeScript, Tailwind CSS, Lucide React, Supabase Client (`@supabase/supabase-js`), Recharts / SVG charts para analíticas, Vitest / Node Test Runner para tests unitarios.

---

### Task 1: Scaffolding del Proyecto Next.js + Tailwind + Configuración PWA iPhone

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `next.config.mjs`
- Create: `src/app/layout.tsx`, `src/app/globals.css`, `public/manifest.json`

**Interfaces:**
- Produces: Estructura base de Next.js lista para compilar con soporte de estilos Tailwind e iconos.

- [ ] **Step 1: Crear `package.json` con dependencias requeridas**
- [ ] **Step 2: Configurar TypeScript, Tailwind CSS y Next.js**
- [ ] **Step 3: Crear `manifest.json` y meta tags de iOS PWA (`apple-mobile-web-app-capable`, `viewport-fit=cover`)**
- [ ] **Step 4: Verificar compilación e instalación de paquetes**

---

### Task 2: Esquema de Base de Datos y Seed de Supabase (SQL)

**Files:**
- Create: `supabase/schema.sql`
- Create: `supabase/seed.sql`

**Interfaces:**
- Produces: Tablas `users`, `plans`, `training_days`, `exercises`, `planned_exercises`, `workout_sessions`, `logged_sets` con RLS y el "Plan Base — Recomp (6 días)" precargado con todos los ejercicios y parámetros.

- [ ] **Step 1: Escribir esquema DDL relacional con índices y políticas RLS**
- [ ] **Step 2: Escribir script de seed con los 6 días de rutina y ejercicios específicos**
- [ ] **Step 3: Documentar comentarios de extensión para multiusuario y wearables**

---

### Task 3: Tipos TypeScript y Capa de Datos (Supabase + Local Fallback Sync)

**Files:**
- Create: `src/types/database.ts`
- Create: `src/lib/supabase.ts`
- Create: `src/lib/storage.ts`

**Interfaces:**
- Produces: `getPlanWithDays()`, `getActiveSession()`, `saveLoggedSet()`, `finishWorkoutSession()`, `getWorkoutHistory()`, `getMuscleVolumeStats()`.

- [ ] **Step 1: Definir interfaces TypeScript para todas las entidades de la base de datos**
- [ ] **Step 2: Crear cliente de Supabase tipado con fallback offline inteligente**
- [ ] **Step 3: Implementar adaptador de almacenamiento para persistir entrenamientos locales y sincronizar**

---

### Task 4: Motor de Sobrecarga Progresiva y Análisis de Fatiga (Business Logic + Tests)

**Files:**
- Create: `src/lib/progression.ts`
- Create: `src/lib/progression.test.ts`

**Interfaces:**
- Consumes: `LoggedSet[]`, `PlannedExercise`
- Produces: `calculateNextWeightRecommendation(history, plannedExercise)`, `calculate1RM(weight, reps)`, `evaluateDeloadNeed(recentSessions)`

- [ ] **Step 1: Escribir pruebas unitarias para doble progresión (aumentos 5-10% en piernas, 2.5-5% en torso, reducciones por estancamiento y alerta de deload)**
- [ ] **Step 2: Implementar la función de cálculo de peso y estimación de 1RM (fórmula Epley)**
- [ ] **Step 3: Ejecutar pruebas y verificar que pasan al 100%**

---

### Task 5: Componente de Temporizador Visual de Descanso (Mobile-First)

**Files:**
- Create: `src/components/RestTimer.tsx`

**Interfaces:**
- Consumes: `durationSeconds: number`, `onComplete: () => void`, `onSkip: () => void`
- Produces: Componente interactivo circular SVG con transición de color (verde -> ámbar -> cian pulso) y botones rápidos (`+30s`, `-15s`, `Saltar`).

- [ ] **Step 1: Implementar renderizado del anillo SVG con stroke-dashoffset dinámico**
- [ ] **Step 2: Implementar lógica de cuenta regresiva y controles de tiempo**
- [ ] **Step 3: Añadir animaciones CSS y estados visuales**

---

### Task 6: Pantallas Principales de la Aplicación y Navegación

**Files:**
- Create: `src/components/Navbar.tsx`
- Create: `src/app/page.tsx` (Dashboard de Rutina y Selector de Días)
- Create: `src/app/entrenamiento/page.tsx` (Sesión en vivo con checklist y logging táctil)
- Create: `src/app/historial/page.tsx` (Historial cronológico de sesiones)
- Create: `src/app/progreso/page.tsx` (Analíticas de volumen por grupo muscular y PRs)

**Interfaces:**
- Produces: Interfaz de usuario completa, responsiva, estilizada con Tailwind y optimizada para iPhone.

- [ ] **Step 1: Implementar barra de navegación inferior móvil con safe-area padding**
- [ ] **Step 2: Construir vista principal con el "Plan Base — Recomp (6 días)" y botón directo para iniciar el día**
- [ ] **Step 3: Construir vista de entrenamiento interactiva con inputs rápidos y temporizador integrado**
- [ ] **Step 4: Construir vistas de Historial y Progreso con gráficos visuales de volumen y consistencia**

---

### Task 7: Verificación Integral, Build y Documentación

**Files:**
- Create: `README.md`
- Verify: `npm run build` o compilación de proyecto

- [ ] **Step 1: Realizar build de producción para comprobar cero errores de tipos TypeScript**
- [ ] **Step 2: Redactar documentación detallada en español explicando la arquitectura, reglas de progresión, temporizador, despliegue en Vercel y configuración en Supabase**

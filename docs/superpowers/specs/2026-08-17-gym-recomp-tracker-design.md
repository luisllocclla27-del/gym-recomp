# Especificación de Diseño: Gym Recomp Coach (PWA)

## 1. Resumen del Proyecto
Aplicación web personal (mobile-first, PWA) diseñada para optimizar la recomposición corporal (ganancia de masa muscular con énfasis en tren inferior / piernas y reducción gradual de grasa abdominal) mediante el registro ágil de entrenamientos, sobrecarga progresiva guiada y análisis de volumen muscular.

## 2. Arquitectura de Software

```mermaid
graph TD
    Client[iPhone PWA / Next.js Client] --> API[Next.js Server Actions & API]
    Client --> LocalCache[LocalStorage / Offline Cache]
    API --> ProgressionEngine[Motor de Sobrecarga y Deload]
    API --> SupabaseDB[(Supabase PostgreSQL)]
    SupabaseDB --> SeedData[Plan Base Recomp 6 Días]
```

### Componentes Principales:
1. **Frontend (App Router):**
   - Interfaz táctil dark-theme (`bg-zinc-950`, `text-zinc-100`, acentos `emerald-500`, `cyan-500`).
   - PWA Standalone con meta tags para iOS (`viewport-fit=cover`, `apple-mobile-web-app-capable`).
2. **Motor de Progresión (`src/lib/progression.ts`):**
   - Evaluación determinista basada en el principio de doble progresión.
   - Cálculo de incrementos porcentuales recomendados (2.5-5% torso, 5-10% piernas).
   - Estimación de 1RM con fórmula de Epley: \(1RM = Peso \times (1 + \frac{Reps}{30})\).
3. **Temporizador de Descanso Visual (`src/components/RestTimer.tsx`):**
   - Visualización circular SVG animada con cambios de color progresivos.
4. **Capa de Datos y Migraciones (`src/lib/supabase.ts` + `supabase/schema.sql`):**
   - Esquema relacional con PostgreSQL, RLS, vistas analíticas y seed de 6 días precargado.

## 3. Esquema de Base de Datos (PostgreSQL en Supabase)

### Tablas:
- `users`: ID, email, nombre, created_at.
- `plans`: ID, user_id, nombre, descripcion, objetivo, es_activo, created_at.
- `training_days`: ID, plan_id, dia_semana (1-6), nombre, orden, notas.
- `exercises`: ID, nombre, grupo_muscular, tipo_ejercicio, tipo_equipo, incremento_porcentaje.
- `planned_exercises`: ID, training_day_id, exercise_id, orden, series_objetivo, reps_min, reps_max, descanso_segundos.
- `workout_sessions`: ID, user_id, plan_id, training_day_id, fecha_inicio, fecha_fin, volumen_total_kg, total_series, notas, rpe_promedio.
- `logged_sets`: ID, session_id, exercise_id, numero_serie, peso_kg, reps_realizadas, tipo_serie, rpe, rir, 1rm_estimado, completada.

## 4. Plan Base de Entrenamiento — Recomp (6 Días Precargado)

- **Lunes (Piernas: Cuádriceps):**
  - Prensa de piernas (3 series, 8-12 reps, 90s descanso)
  - Sentadilla en máquina o Goblet Squat (3 series, 8-12 reps, 90s descanso)
  - Extensión de cuádriceps en máquina (3 series, 12-15 reps, 60s descanso)
  - Zancadas con mancuernas (3 series, 10-12 reps/pierna, 75s descanso)
  - Elevaciones de talón de pie (3 series, 12-15 reps, 60s descanso)
  - Planchas abdominales (3 series, 45-60 segs, 60s descanso)

- **Martes (Torso: Pecho, Hombros y Tríceps):**
  - Press de pecho en máquina o banco (3 series, 8-12 reps, 90s descanso)
  - Press inclinado con mancuernas (3 series, 8-12 reps, 90s descanso)
  - Press militar con mancuernas o máquina (3 series, 8-12 reps, 75s descanso)
  - Elevaciones laterales en polea/mancuerna (3 series, 12-15 reps, 60s descanso)
  - Extensiones de tríceps en polea (3 series, 12-15 reps, 60s descanso)

- **Miércoles (Piernas: Glúteos y Femorales):**
  - Peso muerto rumano con mancuernas/barra (3 series, 8-12 reps, 90s descanso)
  - Hip Thrust en máquina o con barra (3 series, 8-12 reps, 90s descanso)
  - Curl femoral tumbado o sentado (3 series, 10-15 reps, 75s descanso)
  - Prensa con pies altos y anchos (3 series, 10-12 reps, 90s descanso)
  - Abducciones de cadera en máquina (3 series, 12-15 reps, 60s descanso)
  - Elevaciones de talón sentado (3 series, 12-20 reps, 60s descanso)

- **Jueves (Torso: Espalda, Bíceps y Abdomen):**
  - Jalón al pecho con agarre neutro/prono (3 series, 8-12 reps, 90s descanso)
  - Remo sentado en polea (3 series, 8-12 reps, 90s descanso)
  - Remo con pecho apoyado o máquina T (3 series, 8-12 reps, 75s descanso)
  - Face pulls en polea (3 series, 12-15 reps, 60s descanso)
  - Curl de bíceps con barra o mancuernas (3 series, 12-15 reps, 60s descanso)
  - Crunch abdominal en polea / máquina (3 series, 12-15 reps, 60s descanso)

- **Viernes (Piernas Completas):**
  - Sentadilla en multipower o Hack Squat (3 series, 8-12 reps, 90s descanso)
  - Hip Thrust (3 series, 8-12 reps, 90s descanso)
  - Zancada búlgara (3 series, 8-12 reps/pierna, 75s descanso)
  - Curl femoral (3 series, 10-12 reps, 60s descanso)
  - Extensión de cuádriceps (3 series, 12-15 reps, 60s descanso)
  - Elevaciones de talón (3 series, 15-20 reps, 60s descanso)
  - Planchas laterales (3 series, 30-45 segs/lado, 45s descanso)

- **Sábado (Tren Superior Ligero + Cardio Moderado):**
  - Press de pecho ligero en máquina (2 series, 10-15 reps, 60s descanso)
  - Remo ligero en polea (2 series, 10-15 reps, 60s descanso)
  - Elevaciones laterales ligeras (2 series, 12-15 reps, 45s descanso)
  - Curl de bíceps ligero (2 series, 12-15 reps, 45s descanso)
  - Extensiones de tríceps ligeras (2 series, 12-15 reps, 45s descanso)
  - Cardio en zona 2 (20-30 min caminata inclinada, elíptica o bici estática)

## 5. Reglas del Motor de Progresión
1. **Sobrecarga (Double Progression):**
   - Cuando en 2 sesiones consecutivas de un ejercicio todas las series efectivas alcanzan `reps_max` con $RPE \le 9$:
     - Recomendar: $NuevoPeso = PesoActual \times (1 + FactorIncremento)$
     - Factor: 0.05 a 0.10 (piernas), 0.025 a 0.05 (torso). Redondeo inteligente a múltiplos de 1.25kg o 2.5kg.
2. **Descarga / Reset por Estancamiento:**
   - Si no se alcanza `reps_min` en 2 sesiones consecutivas con $RPE = 10$:
     - Recomendar: Reducir peso 5-10% para reacumular volumen.
3. **Alerta de Deload Sistémico:**
   - Si el $RPE_{promedio} > 9.0$ sostenido por 2 semanas o el volumen decae:
     - Recomendar semana de descarga: 50% de series y peso reducido al 75%.

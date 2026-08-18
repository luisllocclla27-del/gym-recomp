-- =============================================================================
-- ESQUEMA DE BASE DE DATOS: GYM RECOMP COACH
-- Plataforma: PostgreSQL (Supabase)
-- Objetivo: Registro ágil de entrenamientos, sobrecarga progresiva y recomposición.
-- =============================================================================

-- Habilitar extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. TABLA: users (Usuarios)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE,
    nombre TEXT NOT NULL DEFAULT 'Usuario',
    peso_corporal_kg NUMERIC(5,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. TABLA: body_measurements (Medidas de Recomposición Corporal)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.body_measurements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    fecha TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    peso_kg NUMERIC(5,2),
    cintura_cm NUMERIC(5,2) NOT NULL, -- Perímetro abdominal en cm
    muslo_cm NUMERIC(5,2),            -- Perímetro de muslo en cm
    cadera_cm NUMERIC(5,2),           -- Perímetro de glúteo/cadera en cm
    notas TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. TABLA: plans (Planes de Entrenamiento / Rutinas)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    objetivo TEXT NOT NULL DEFAULT 'recomposicion_corporal',
    es_activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. TABLA: training_days (Días de Entrenamiento de la Rutina)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.training_days (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plan_id UUID NOT NULL REFERENCES public.plans(id) ON DELETE CASCADE,
    dia_semana INT NOT NULL, -- 1=Lunes, 2=Martes, ..., 6=Sábado, 7=Domingo
    nombre TEXT NOT NULL,
    orden INT NOT NULL DEFAULT 1,
    notas_dia TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 5. TABLA: exercises (Catálogo Maestro de Ejercicios)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercises (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL UNIQUE,
    grupo_muscular TEXT NOT NULL,
    tipo_ejercicio TEXT NOT NULL DEFAULT 'compuesto',
    tipo_equipo TEXT NOT NULL DEFAULT 'maquina',
    tasa_incremento_default NUMERIC(4,3) NOT NULL DEFAULT 0.05,
    instrucciones TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 6. TABLA: planned_exercises (Ejercicios Planificados por Día)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.planned_exercises (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    training_day_id UUID NOT NULL REFERENCES public.training_days(id) ON DELETE CASCADE,
    exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE RESTRICT,
    orden_en_dia INT NOT NULL DEFAULT 1,
    series_objetivo INT NOT NULL DEFAULT 3,
    reps_min INT NOT NULL DEFAULT 8,
    reps_max INT NOT NULL DEFAULT 12,
    descanso_segundos_default INT NOT NULL DEFAULT 90,
    tipo_serie_default TEXT NOT NULL DEFAULT 'efectiva',
    notas TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 7. TABLA: workout_sessions (Sesiones Reales de Entrenamiento)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.workout_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    plan_id UUID REFERENCES public.plans(id) ON DELETE SET NULL,
    training_day_id UUID REFERENCES public.training_days(id) ON DELETE SET NULL,
    nombre_sesion TEXT NOT NULL,
    fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_fin TIMESTAMPTZ,
    duracion_segundos INT DEFAULT 0,
    volumen_total_kg NUMERIC(10,2) NOT NULL DEFAULT 0.0,
    total_series INT NOT NULL DEFAULT 0,
    rpe_promedio NUMERIC(3,1),
    notas_sesion TEXT,
    es_deload BOOLEAN NOT NULL DEFAULT FALSE,
    completada BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 8. TABLA: logged_sets (Series Registradas en Vivo)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.logged_sets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID NOT NULL REFERENCES public.workout_sessions(id) ON DELETE CASCADE,
    exercise_id UUID NOT NULL REFERENCES public.exercises(id) ON DELETE RESTRICT,
    numero_serie INT NOT NULL,
    peso_kg NUMERIC(6,2) NOT NULL DEFAULT 0.0,
    reps_realizadas INT NOT NULL DEFAULT 0,
    tipo_serie TEXT NOT NULL DEFAULT 'efectiva',
    rpe NUMERIC(3,1),
    rir INT,
    estimado_1rm_kg NUMERIC(6,2),
    completada BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- ÍNDICES
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_training_days_plan ON public.training_days(plan_id, dia_semana);
CREATE INDEX IF NOT EXISTS idx_planned_exercises_day ON public.planned_exercises(training_day_id, orden_en_dia);
CREATE INDEX IF NOT EXISTS idx_sessions_user_fecha ON public.workout_sessions(user_id, fecha_inicio DESC);
CREATE INDEX IF NOT EXISTS idx_logged_sets_session ON public.logged_sets(session_id, exercise_id);
CREATE INDEX IF NOT EXISTS idx_logged_sets_exercise ON public.logged_sets(exercise_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_body_measurements_user ON public.body_measurements(user_id, fecha DESC);

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.body_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planned_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logged_sets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir lectura publica ejercicios" ON public.exercises FOR SELECT USING (true);
CREATE POLICY "Permitir acceso body_measurements" ON public.body_measurements FOR ALL USING (true);
CREATE POLICY "Permitir acceso planes" ON public.plans FOR ALL USING (true);
CREATE POLICY "Permitir acceso training_days" ON public.training_days FOR ALL USING (true);
CREATE POLICY "Permitir acceso planned_exercises" ON public.planned_exercises FOR ALL USING (true);
CREATE POLICY "Permitir acceso workout_sessions" ON public.workout_sessions FOR ALL USING (true);
CREATE POLICY "Permitir acceso logged_sets" ON public.logged_sets FOR ALL USING (true);
CREATE POLICY "Permitir acceso users" ON public.users FOR ALL USING (true);

-- =============================================================================
-- SEED DATA: GYM RECOMP COACH
-- Rutina Precargada: "Plan Base — Recomp (6 días)"
-- Enfocada en ganancia de masa en piernas y reducción de grasa abdominal.
-- =============================================================================

-- 1. Insertar Usuario por Defecto
INSERT INTO public.users (id, email, nombre, peso_corporal_kg)
VALUES ('00000000-0000-0000-0000-000000000001', 'atleta@gym.local', 'Atleta Recomp', 75.0)
ON CONFLICT (id) DO NOTHING;

-- 2. Insertar Catálogo Maestro de Ejercicios
INSERT INTO public.exercises (id, nombre, grupo_muscular, tipo_ejercicio, tipo_equipo, tasa_incremento_default, instrucciones)
VALUES
    -- LUNES / CUÁDRICEPS & CORE
    ('e0000000-0000-0000-0000-000000000001', 'Prensa de piernas', 'cuadriceps', 'compuesto', 'maquina', 0.050, 'Pies a anchura de hombros, bajar profundo sin despegar el sacro del respaldo.'),
    ('e0000000-0000-0000-0000-000000000002', 'Sentadilla en máquina / Goblet Squat', 'cuadriceps', 'compuesto', 'maquina', 0.050, 'Mantener el torso erguido y descender controlado rompiendo el paralelo.'),
    ('e0000000-0000-0000-0000-000000000003', 'Extensión de cuádriceps en máquina', 'cuadriceps', 'aislado', 'maquina', 0.050, 'Pausa de 1 segundo en máxima contracción en el tope del movimiento.'),
    ('e0000000-0000-0000-0000-000000000004', 'Zancadas con mancuernas', 'cuadriceps', 'compuesto', 'mancuernas', 0.050, 'Paso largo, tronco ligeramente inclinado hacia adelante para activar glúteo/cuádriceps.'),
    ('e0000000-0000-0000-0000-000000000005', 'Elevaciones de talón de pie', 'pantorrillas', 'aislado', 'maquina', 0.050, 'Estiramiento completo abajo y contracción máxima arriba.'),
    ('e0000000-0000-0000-0000-000000000006', 'Planchas de abdomen', 'abdomen', 'aislado', 'peso_corporal', 0.000, 'Activar transverso abdominal y glúteos. Mantener postura neutra.'),

    -- MARTES / TORSO (PECHO, HOMBROS, TRÍCEPS)
    ('e0000000-0000-0000-0000-000000000007', 'Press de pecho en máquina', 'pecho', 'compuesto', 'maquina', 0.025, 'Retracción escapular firme, empujar con control sintiendo el pectoral.'),
    ('e0000000-0000-0000-0000-000000000008', 'Press inclinado con mancuernas', 'pecho', 'compuesto', 'mancuernas', 0.025, 'Banco a 30 grados, trayectoria convergente al subir.'),
    ('e0000000-0000-0000-0000-000000000009', 'Press militar de hombros', 'hombros', 'compuesto', 'mancuernas', 0.025, 'Empuje vertical sin arquear la zona lumbar.'),
    ('e0000000-0000-0000-0000-000000000010', 'Elevaciones laterales con mancuerna/polea', 'hombros', 'aislado', 'mancuernas', 0.025, 'Codos ligeramente flexionados, elevar en el plano escapular.'),
    ('e0000000-0000-0000-0000-000000000011', 'Tríceps en polea alta (cuerda o barra)', 'triceps', 'aislado', 'polea', 0.025, 'Mantener codos pegados a los costados y bloquear abajo.'),

    -- MIÉRCOLES / PIERNAS (GLÚTEOS & FEMORALES)
    ('e0000000-0000-0000-0000-000000000012', 'Peso muerto rumano con mancuernas', 'gluteos_femorales', 'compuesto', 'mancuernas', 0.050, 'Empujar la cadera hacia atrás manteniendo la espalda recta.'),
    ('e0000000-0000-0000-0000-000000000013', 'Hip Thrust con barra / máquina', 'gluteos_femorales', 'compuesto', 'libre_barra', 0.050, 'Bloqueo pélvico arriba con máxima contracción glútea de 1-2 segundos.'),
    ('e0000000-0000-0000-0000-000000000014', 'Curl femoral tumbado o sentado', 'gluteos_femorales', 'aislado', 'maquina', 0.050, 'Flexión controlada con fase excéntrica lenta de 2 a 3 segundos.'),
    ('e0000000-0000-0000-0000-000000000015', 'Prensa con pies altos y anchos', 'gluteos_femorales', 'compuesto', 'maquina', 0.050, 'Pies en la parte superior de la plataforma para enfatizar glúteo e isquios.'),
    ('e0000000-0000-0000-0000-000000000016', 'Abducciones de cadera en máquina', 'gluteos_femorales', 'aislado', 'maquina', 0.050, 'Abrir con fuerza y aguantar 1 segundo en máxima apertura.'),
    ('e0000000-0000-0000-0000-000000000017', 'Elevaciones de talón sentado', 'pantorrillas', 'aislado', 'maquina', 0.050, 'Enfocado en el músculo sóleo.'),

    -- JUEVES / ESPALDA, BÍCEPS & CORE
    ('e0000000-0000-0000-0000-000000000018', 'Jalón al pecho (agarre neutro o prono)', 'espalda', 'compuesto', 'polea', 0.025, 'Llevar la barra hacia la parte superior del pecho tirando con los dorsales.'),
    ('e0000000-0000-0000-0000-000000000019', 'Remo sentado en polea baja', 'espalda', 'compuesto', 'polea', 0.025, 'Jalar hacia el abdomen bajo apretando los omóplatos.'),
    ('e0000000-0000-0000-0000-000000000020', 'Remo con pecho apoyado en máquina/banco', 'espalda', 'compuesto', 'maquina', 0.025, 'Aislar la espalda media sin fatiga lumbar.'),
    ('e0000000-0000-0000-0000-000000000021', 'Face pulls en polea', 'hombros', 'aislado', 'polea', 0.025, 'Rotación externa al final para deltoides posterior y salud del manguito.'),
    ('e0000000-0000-0000-0000-000000000022', 'Curl de bíceps con mancuernas o barra Z', 'biceps', 'aislado', 'mancuernas', 0.025, 'Subida explosiva y bajada controlada sin balanceo del torso.'),
    ('e0000000-0000-0000-0000-000000000023', 'Crunch abdominal en polea / máquina', 'abdomen', 'aislado', 'polea', 0.025, 'Flexionar la columna vertebral contrayendo el recto abdominal.'),

    -- VIERNES / PIERNAS COMPLETAS
    ('e0000000-0000-0000-0000-000000000024', 'Sentadilla Hack / Multipower', 'cuadriceps', 'compuesto', 'maquina', 0.050, 'Máxima estabilidad para hipertrofia pura de cuádriceps.'),
    ('e0000000-0000-0000-0000-000000000025', 'Zancada búlgara con mancuerna', 'gluteos_femorales', 'compuesto', 'mancuernas', 0.050, 'Pie trasero elevado, foco unilateral intenso en cuádriceps y glúteo.'),
    ('e0000000-0000-0000-0000-000000000026', 'Planchas laterales', 'abdomen', 'aislado', 'peso_corporal', 0.000, 'Trabajo isométrico de oblicuos y estabilidad central.'),

    -- SÁBADO / TREN SUPERIOR LIGERO & CARDIO
    ('e0000000-0000-0000-0000-000000000027', 'Press de pecho ligero en máquina', 'pecho', 'compuesto', 'maquina', 0.025, 'Enfoque en bombeo y técnica limpia.'),
    ('e0000000-0000-0000-0000-000000000028', 'Remo ligero en polea', 'espalda', 'compuesto', 'polea', 0.025, 'Bombeo controlado y buena conexión mente-músculo.'),
    ('e0000000-0000-0000-0000-000000000029', 'Cardio moderado Zona 2 (20-30 min)', 'cardio', 'aislado', 'cardio', 0.000, 'Caminata inclinada, elíptica o bici a 120-135 ppm para oxidar grasa.')
ON CONFLICT (id) DO NOTHING;

-- 3. Insertar Plan de Entrenamiento Base
INSERT INTO public.plans (id, user_id, nombre, descripcion, objetivo, es_activo)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'Plan Base — Recomp (6 días)',
    'Rutina optimizada de 6 días para recomposición corporal: desarrollo enfático de tren inferior (piernas y glúteos) y reducción de grasa abdominal con soporte de sobrecarga progresiva.',
    'recomposicion_corporal',
    TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 4. Insertar los 6 Días de Entrenamiento
INSERT INTO public.training_days (id, plan_id, dia_semana, nombre, orden, notas_dia)
VALUES
    ('d0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 1, 'Lunes — Piernas: cuádriceps', 1, 'Enfoque en tensión mecánica sobre cuádriceps y activación central.'),
    ('d0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 2, 'Martes — Pecho, hombros y tríceps', 2, 'Empujes controlados y aislamiento lateral de hombro.'),
    ('d0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 3, 'Miércoles — Piernas: glúteos y femorales', 3, 'Máxima bisagra de cadera y estímulo a isquios y glúteos.'),
    ('d0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 4, 'Jueves — Espalda, bíceps y abdomen', 4, 'Tracciones verticales y horizontales más flexión espinal.'),
    ('d0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 5, 'Viernes — Piernas completas', 5, 'Sesión intensa combinada de tren inferior y estabilidad lateral.'),
    ('d0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 6, 'Sábado — Tren superior ligero + cardio', 6, 'Bombeo de torso sin fatiga residual y 20-30 min de cardio zona 2.')
ON CONFLICT (id) DO NOTHING;

-- 5. Insertar Ejercicios Planificados para cada Día

-- Lunes: Piernas (cuádriceps)
INSERT INTO public.planned_exercises (training_day_id, exercise_id, orden_en_dia, series_objetivo, reps_min, reps_max, descanso_segundos_default)
VALUES
    ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 1, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000002', 2, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000003', 3, 3, 12, 15, 60),
    ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000004', 4, 3, 10, 12, 75),
    ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000005', 5, 3, 12, 15, 60),
    ('d0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000006', 6, 3, 10, 15, 60);

-- Martes: Pecho, hombros y tríceps
INSERT INTO public.planned_exercises (training_day_id, exercise_id, orden_en_dia, series_objetivo, reps_min, reps_max, descanso_segundos_default)
VALUES
    ('d0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000007', 1, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000008', 2, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000009', 3, 3, 8, 12, 75),
    ('d0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000010', 4, 3, 12, 15, 60),
    ('d0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000011', 5, 3, 12, 15, 60);

-- Miércoles: Piernas (glúteos y femorales)
INSERT INTO public.planned_exercises (training_day_id, exercise_id, orden_en_dia, series_objetivo, reps_min, reps_max, descanso_segundos_default)
VALUES
    ('d0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000012', 1, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000013', 2, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000014', 3, 3, 10, 15, 75),
    ('d0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000015', 4, 3, 10, 12, 90),
    ('d0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000016', 5, 3, 12, 15, 60),
    ('d0000000-0000-0000-0000-000000000003', 'e0000000-0000-0000-0000-000000000017', 6, 3, 12, 20, 60);

-- Jueves: Espalda, bíceps y abdomen
INSERT INTO public.planned_exercises (training_day_id, exercise_id, orden_en_dia, series_objetivo, reps_min, reps_max, descanso_segundos_default)
VALUES
    ('d0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000018', 1, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000019', 2, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000020', 3, 3, 8, 12, 75),
    ('d0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000021', 4, 3, 12, 15, 60),
    ('d0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000022', 5, 3, 12, 15, 60),
    ('d0000000-0000-0000-0000-000000000004', 'e0000000-0000-0000-0000-000000000023', 6, 3, 12, 15, 60);

-- Viernes: Piernas completas
INSERT INTO public.planned_exercises (training_day_id, exercise_id, orden_en_dia, series_objetivo, reps_min, reps_max, descanso_segundos_default)
VALUES
    ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000024', 1, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000013', 2, 3, 8, 12, 90),
    ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000025', 3, 3, 8, 12, 75),
    ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000014', 4, 3, 10, 12, 60),
    ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000003', 5, 3, 12, 15, 60),
    ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000005', 6, 3, 15, 20, 60),
    ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000026', 7, 3, 10, 15, 45);

-- Sábado: Tren superior ligero + cardio moderado
INSERT INTO public.planned_exercises (training_day_id, exercise_id, orden_en_dia, series_objetivo, reps_min, reps_max, descanso_segundos_default)
VALUES
    ('d0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000027', 1, 2, 10, 15, 60),
    ('d0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000028', 2, 2, 10, 15, 60),
    ('d0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000010', 3, 2, 12, 15, 45),
    ('d0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000022', 4, 2, 12, 15, 45),
    ('d0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000011', 5, 2, 12, 15, 45),
    ('d0000000-0000-0000-0000-000000000006', 'e0000000-0000-0000-0000-000000000029', 6, 1, 1, 1, 0);

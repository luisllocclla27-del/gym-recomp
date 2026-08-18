// =============================================================================
// CAPA DE ACCESO A DATOS, MEDIDAS DE RECOMPOSICIÓN Y RESPALDO (STORAGE)
// =============================================================================

import {
  PlanEntrenamiento,
  DiaEntrenamiento,
  SesionEntrenamiento,
  SerieRegistrada,
  EstadisticaVolumenMuscular,
  RecordPersonal,
  GrupoMuscular,
  Ejercicio,
  MedidaCorporal,
  EjercicioPlanificado,
} from '@/types/database';
import { INITIAL_PLAN, INITIAL_EXERCISES } from './initialData';
import { supabase, DEFAULT_USER_ID } from './supabase';
import { calcularRecomendacionSobrecarga, calcular1RM } from './progression';

const STORAGE_KEYS = {
  PLAN: 'gym_recomp_plan_v1',
  SESSIONS: 'gym_recomp_sessions_v1',
  ACTIVE_SESSION: 'gym_recomp_active_session_v1',
  EXERCISES: 'gym_recomp_exercises_v1',
  MEASUREMENTS: 'gym_recomp_measurements_v1',
};

// =============================================================================
// 1. GESTIÓN DE MEDIDAS DE RECOMPOSICIÓN CORPORAL (CINTURA, MUSLO, PESO)
// =============================================================================

export function getBodyMeasurements(): MedidaCorporal[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEYS.MEASUREMENTS);
  if (!stored) return [];
  try {
    const list: MedidaCorporal[] = JSON.parse(stored);
    return list.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  } catch {
    return [];
  }
}

export async function saveBodyMeasurement(measurement: Omit<MedidaCorporal, 'id' | 'created_at'> & { id?: string }): Promise<MedidaCorporal> {
  const newRecord: MedidaCorporal = {
    id: measurement.id || `meas-${Date.now()}`,
    user_id: measurement.user_id || DEFAULT_USER_ID,
    fecha: measurement.fecha || new Date().toISOString(),
    peso_kg: measurement.peso_kg,
    cintura_cm: measurement.cintura_cm,
    muslo_cm: measurement.muslo_cm,
    cadera_cm: measurement.cadera_cm,
    notas: measurement.notas,
    created_at: new Date().toISOString(),
  };

  const list = getBodyMeasurements();
  const updatedList = [newRecord, ...list.filter((m) => m.id !== newRecord.id)];
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(updatedList));
  }

  // Sincronizar en Supabase si está disponible
  if (supabase) {
    try {
      await supabase.from('body_measurements').upsert({
        id: newRecord.id,
        user_id: newRecord.user_id,
        fecha: newRecord.fecha,
        peso_kg: newRecord.peso_kg,
        cintura_cm: newRecord.cintura_cm,
        muslo_cm: newRecord.muslo_cm,
        cadera_cm: newRecord.cadera_cm,
        notas: newRecord.notas,
      });
    } catch (err) {
      console.warn('Sync de medida con Supabase omitido (modo offline):', err);
    }
  }

  return newRecord;
}

export function deleteBodyMeasurement(id: string): void {
  if (typeof window === 'undefined') return;
  const list = getBodyMeasurements();
  const updated = list.filter((m) => m.id !== id);
  localStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(updated));

  if (supabase) {
    supabase
      .from('body_measurements')
      .delete()
      .eq('id', id)
      .then(({ error }) => {
        if (error) console.warn('Error al eliminar medida en Supabase:', error);
      });
  }
}

// =============================================================================
// 2. GESTIÓN DEL CATÁLOGO DE EJERCICIOS Y PERSONALIZACIÓN DE PLANES
// =============================================================================

export function getExercises(): Ejercicio[] {
  if (typeof window === 'undefined') return INITIAL_EXERCISES;
  const stored = localStorage.getItem(STORAGE_KEYS.EXERCISES);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(INITIAL_EXERCISES));
    return INITIAL_EXERCISES;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_EXERCISES;
  }
}

export function saveCustomExercise(exercise: Omit<Ejercicio, 'id'> & { id?: string }): Ejercicio {
  const newEx: Ejercicio = {
    id: exercise.id || `ex-${Date.now()}`,
    nombre: exercise.nombre,
    grupo_muscular: exercise.grupo_muscular,
    tipo_ejercicio: exercise.tipo_ejercicio,
    tipo_equipo: exercise.tipo_equipo,
    tasa_incremento_default: exercise.tasa_incremento_default || 0.05,
    instrucciones: exercise.instrucciones,
  };

  const list = getExercises();
  const updated = [...list.filter((e) => e.id !== newEx.id), newEx];
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(updated));
  }
  return newEx;
}

export function getPlan(): PlanEntrenamiento {
  if (typeof window === 'undefined') return INITIAL_PLAN;
  const stored = localStorage.getItem(STORAGE_KEYS.PLAN);
  if (!stored) {
    localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(INITIAL_PLAN));
    return INITIAL_PLAN;
  }
  try {
    return JSON.parse(stored);
  } catch {
    return INITIAL_PLAN;
  }
}

export function savePlan(plan: PlanEntrenamiento): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(plan));
}

// Añade un nuevo ejercicio a un día específico de la rutina
export function addExerciseToDay(
  dayId: string,
  exerciseId: string,
  series: number = 3,
  repsMin: number = 8,
  repsMax: number = 12,
  rest: number = 90
): void {
  const plan = getPlan();
  const exercises = getExercises();
  const targetExercise = exercises.find((e) => e.id === exerciseId);
  if (!targetExercise) return;

  const targetDay = plan.dias?.find((d) => d.id === dayId);
  if (!targetDay) return;

  const currentCount = targetDay.ejercicios?.length || 0;
  const newPlanned: EjercicioPlanificado = {
    id: `pe-${Date.now()}`,
    training_day_id: dayId,
    exercise_id: exerciseId,
    orden_en_dia: currentCount + 1,
    series_objetivo: series,
    reps_min: repsMin,
    reps_max: repsMax,
    descanso_segundos_default: rest,
  };

  const updatedExercises = [
    ...(targetDay.ejercicios || []),
    { ...newPlanned, ejercicio: targetExercise },
  ];

  targetDay.ejercicios = updatedExercises;
  savePlan(plan);
}

// Elimina un ejercicio de un día de entrenamiento
export function removeExerciseFromDay(dayId: string, plannedExerciseId: string): void {
  const plan = getPlan();
  const targetDay = plan.dias?.find((d) => d.id === dayId);
  if (!targetDay || !targetDay.ejercicios) return;

  targetDay.ejercicios = targetDay.ejercicios
    .filter((pe) => pe.id !== plannedExerciseId)
    .map((pe, idx) => ({ ...pe, orden_en_dia: idx + 1 }));

  savePlan(plan);
}

// Actualiza parámetros de un ejercicio planificado (series, reps, descanso)
export function updatePlannedExercise(
  dayId: string,
  plannedExerciseId: string,
  updates: Partial<Pick<EjercicioPlanificado, 'series_objetivo' | 'reps_min' | 'reps_max' | 'descanso_segundos_default'>>
): void {
  const plan = getPlan();
  const targetDay = plan.dias?.find((d) => d.id === dayId);
  if (!targetDay || !targetDay.ejercicios) return;

  targetDay.ejercicios = targetDay.ejercicios.map((pe) => {
    if (pe.id === plannedExerciseId) {
      return { ...pe, ...updates };
    }
    return pe;
  });

  savePlan(plan);
}

// =============================================================================
// 3. CONSULTA DE DÍAS Y MOTOR DE PROGRESIÓN
// =============================================================================

export function getTrainingDayById(dayId: string): DiaEntrenamiento | null {
  const plan = getPlan();
  const day = plan.dias?.find((d) => d.id === dayId);
  if (!day) return null;

  const enrichedExercises = day.ejercicios?.map((pe) => {
    const history = getExerciseHistory(pe.exercise_id);
    const recomendacion = calcularRecomendacionSobrecarga(history, pe);

    let ultima_sesion = undefined;
    if (history.length > 0) {
      const lastSessionSets = history[0];
      const effectiveSets = lastSessionSets.sets.filter((s) => s.tipo_serie !== 'calentamiento');
      const maxWeight = Math.max(...effectiveSets.map((s) => s.peso_kg), 0);
      const reps = effectiveSets.map((s) => s.reps_realizadas);
      ultima_sesion = {
        peso_kg: maxWeight,
        reps: reps,
        fecha: lastSessionSets.fecha,
      };
    }

    return {
      ...pe,
      ultima_sesion,
      recomendacion_progresion: recomendacion,
    };
  });

  return {
    ...day,
    ejercicios: enrichedExercises,
  };
}

export function getExerciseHistory(exerciseId: string): { fecha: string; sets: SerieRegistrada[] }[] {
  const sessions = getWorkoutHistory();
  const history: { fecha: string; sets: SerieRegistrada[] }[] = [];

  for (const session of sessions) {
    if (!session.completada || !session.series) continue;
    const exerciseSets = session.series.filter((s) => s.exercise_id === exerciseId && s.completada);
    if (exerciseSets.length > 0) {
      history.push({
        fecha: session.fecha_inicio,
        sets: exerciseSets,
      });
    }
  }

  return history;
}

export function getWorkoutHistory(): SesionEntrenamiento[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEYS.SESSIONS);
  if (!stored) return [];
  try {
    const sessions: SesionEntrenamiento[] = JSON.parse(stored);
    return sessions.sort((a, b) => new Date(b.fecha_inicio).getTime() - new Date(a.fecha_inicio).getTime());
  } catch {
    return [];
  }
}

export function saveActiveSession(session: SesionEntrenamiento | null): void {
  if (typeof window === 'undefined') return;
  if (!session) {
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
  } else {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, JSON.stringify(session));
  }
}

export function getActiveSession(): SesionEntrenamiento | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export async function finishAndSaveWorkoutSession(session: SesionEntrenamiento): Promise<void> {
  let totalVolumen = 0;
  const completedSets = (session.series || []).filter((s) => s.completada);

  for (const set of completedSets) {
    if (set.tipo_serie !== 'calentamiento') {
      totalVolumen += set.peso_kg * set.reps_realizadas;
    }
    set.estimado_1rm_kg = calcular1RM(set.peso_kg, set.reps_realizadas);
  }

  const setsWithRpe = completedSets.filter((s) => s.rpe && s.rpe > 0);
  const avgRpe = setsWithRpe.length > 0
    ? Number((setsWithRpe.reduce((acc, curr) => acc + (curr.rpe || 0), 0) / setsWithRpe.length).toFixed(1))
    : undefined;

  const finalSession: SesionEntrenamiento = {
    ...session,
    fecha_fin: new Date().toISOString(),
    duracion_segundos: Math.max(
      0,
      Math.floor((new Date().getTime() - new Date(session.fecha_inicio).getTime()) / 1000)
    ),
    volumen_total_kg: Number(totalVolumen.toFixed(2)),
    total_series: completedSets.length,
    rpe_promedio: avgRpe,
    completada: true,
    series: completedSets,
  };

  const currentHistory = getWorkoutHistory();
  const updatedHistory = [finalSession, ...currentHistory.filter((s) => s.id !== finalSession.id)];
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(updatedHistory));
  }
  saveActiveSession(null);

  if (supabase) {
    try {
      await syncSessionToSupabase(finalSession);
    } catch (err) {
      console.warn('Sincronización con Supabase diferida (modo offline activo):', err);
    }
  }
}

async function syncSessionToSupabase(session: SesionEntrenamiento) {
  if (!supabase) return;

  const { error: sessionError } = await supabase.from('workout_sessions').upsert({
    id: session.id,
    user_id: session.user_id || DEFAULT_USER_ID,
    plan_id: session.plan_id,
    training_day_id: session.training_day_id,
    nombre_sesion: session.nombre_sesion,
    fecha_inicio: session.fecha_inicio,
    fecha_fin: session.fecha_fin,
    duracion_segundos: session.duracion_segundos,
    volumen_total_kg: session.volumen_total_kg,
    total_series: session.total_series,
    rpe_promedio: session.rpe_promedio,
    notas_sesion: session.notas_sesion,
    es_deload: session.es_deload,
    completada: true,
  });

  if (sessionError) throw sessionError;

  if (session.series && session.series.length > 0) {
    const setsToInsert = session.series.map((s) => ({
      id: s.id,
      session_id: session.id,
      exercise_id: s.exercise_id,
      numero_serie: s.numero_serie,
      peso_kg: s.peso_kg,
      reps_realizadas: s.reps_realizadas,
      tipo_serie: s.tipo_serie,
      rpe: s.rpe,
      rir: s.rir,
      estimado_1rm_kg: s.estimado_1rm_kg,
      completada: s.completada,
    }));

    const { error: setsError } = await supabase.from('logged_sets').upsert(setsToInsert);
    if (setsError) throw setsError;
  }
}

export function getMuscleVolumeStats(): EstadisticaVolumenMuscular[] {
  const sessions = getWorkoutHistory();
  const exercises = getExercises();
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));

  const volumeByMuscle: Record<GrupoMuscular, { volumen: number; series: number }> = {
    cuadriceps: { volumen: 0, series: 0 },
    gluteos_femorales: { volumen: 0, series: 0 },
    pecho: { volumen: 0, series: 0 },
    espalda: { volumen: 0, series: 0 },
    hombros: { volumen: 0, series: 0 },
    biceps: { volumen: 0, series: 0 },
    triceps: { volumen: 0, series: 0 },
    pantorrillas: { volumen: 0, series: 0 },
    abdomen: { volumen: 0, series: 0 },
    cardio: { volumen: 0, series: 0 },
  };

  const labelsMap: Record<GrupoMuscular, string> = {
    cuadriceps: 'Cuádriceps (Pierna)',
    gluteos_femorales: 'Glúteos y Femorales',
    pecho: 'Pecho',
    espalda: 'Espalda',
    hombros: 'Hombros',
    biceps: 'Bíceps',
    triceps: 'Tríceps',
    pantorrillas: 'Pantorrillas',
    abdomen: 'Abdomen / Core',
    cardio: 'Cardio Zona 2',
  };

  let totalVolumeAll = 0;

  for (const session of sessions) {
    if (!session.series) continue;
    for (const set of session.series) {
      if (!set.completada || set.tipo_serie === 'calentamiento') continue;
      const ex = exerciseMap.get(set.exercise_id);
      if (ex && volumeByMuscle[ex.grupo_muscular]) {
        const vol = set.peso_kg * set.reps_realizadas;
        volumeByMuscle[ex.grupo_muscular].volumen += vol;
        volumeByMuscle[ex.grupo_muscular].series += 1;
        totalVolumeAll += vol;
      }
    }
  }

  const result: EstadisticaVolumenMuscular[] = Object.keys(volumeByMuscle).map((key) => {
    const muscle = key as GrupoMuscular;
    const vol = volumeByMuscle[muscle].volumen;
    return {
      grupo_muscular: muscle,
      nombre_etiqueta: labelsMap[muscle],
      volumen_kg: Math.round(vol),
      total_series: volumeByMuscle[muscle].series,
      porcentaje_volumen: totalVolumeAll > 0 ? Math.round((vol / totalVolumeAll) * 100) : 0,
    };
  });

  return result.sort((a, b) => b.volumen_kg - a.volumen_kg);
}

export function getExercisePRs(): RecordPersonal[] {
  const sessions = getWorkoutHistory();
  const exercises = getExercises();
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));
  const prsMap = new Map<string, RecordPersonal>();

  for (const session of sessions) {
    if (!session.series) continue;
    for (const set of session.series) {
      if (!set.completada || set.tipo_serie === 'calentamiento') continue;
      const ex = exerciseMap.get(set.exercise_id);
      if (!ex) continue;

      const oneRm = set.estimado_1rm_kg || calcular1RM(set.peso_kg, set.reps_realizadas);
      const existing = prsMap.get(set.exercise_id);

      if (!existing) {
        prsMap.set(set.exercise_id, {
          exercise_id: ex.id,
          ejercicio_nombre: ex.nombre,
          grupo_muscular: ex.grupo_muscular,
          max_peso_kg: set.peso_kg,
          max_1rm_estimado_kg: oneRm,
          fecha_ultimo_registro: session.fecha_inicio,
        });
      } else {
        if (set.peso_kg > existing.max_peso_kg) {
          existing.max_peso_kg = set.peso_kg;
        }
        if (oneRm > existing.max_1rm_estimado_kg) {
          existing.max_1rm_estimado_kg = oneRm;
        }
      }
    }
  }

  return Array.from(prsMap.values()).sort((a, b) => b.max_1rm_estimado_kg - a.max_1rm_estimado_kg);
}

// =============================================================================
// 4. EXPORTACIÓN Y RESPALDO DE DATOS (CSV Y JSON)
// =============================================================================

export function exportDataAsJSON(): string {
  const data = {
    exportDate: new Date().toISOString(),
    plan: getPlan(),
    exercises: getExercises(),
    sessions: getWorkoutHistory(),
    measurements: getBodyMeasurements(),
  };
  return JSON.stringify(data, null, 2);
}

export function exportSessionsAsCSV(): string {
  const sessions = getWorkoutHistory();
  const exercises = getExercises();
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));

  const headers = ['Fecha', 'Sesion', 'Ejercicio', 'GrupoMuscular', 'Serie', 'TipoSerie', 'PesoKg', 'Reps', 'RPE', '1RMEstimadoKg', 'VolumenKg'];
  const rows: string[] = [headers.join(',')];

  for (const session of sessions) {
    const fecha = session.fecha_inicio.split('T')[0];
    const nombreSesion = `"${session.nombre_sesion.replace(/"/g, '""')}"`;

    for (const set of session.series || []) {
      const ex = exerciseMap.get(set.exercise_id);
      const exNombre = `"${(ex?.nombre || 'Ejercicio').replace(/"/g, '""')}"`;
      const grupo = ex?.grupo_muscular || '';
      const volumen = set.tipo_serie !== 'calentamiento' ? set.peso_kg * set.reps_realizadas : 0;

      rows.push([
        fecha,
        nombreSesion,
        exNombre,
        grupo,
        set.numero_serie,
        set.tipo_serie,
        set.peso_kg,
        set.reps_realizadas,
        set.rpe || '',
        set.estimado_1rm_kg || '',
        volumen,
      ].join(','));
    }
  }

  return rows.join('\n');
}

export function importDataFromJSON(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    if (data.plan && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.PLAN, JSON.stringify(data.plan));
    }
    if (data.exercises && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(data.exercises));
    }
    if (data.sessions && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(data.sessions));
    }
    if (data.measurements && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.MEASUREMENTS, JSON.stringify(data.measurements));
    }
    return true;
  } catch (err) {
    console.error('Error al importar datos JSON:', err);
    return false;
  }
}

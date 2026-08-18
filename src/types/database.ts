// =============================================================================
// MODELOS DE DOMINIO Y TIPOS TYPESCRIPT
// Aplicación: Gym Recomp Coach
// =============================================================================

export type GrupoMuscular =
  | 'cuadriceps'
  | 'gluteos_femorales'
  | 'pecho'
  | 'espalda'
  | 'hombros'
  | 'biceps'
  | 'triceps'
  | 'pantorrillas'
  | 'abdomen'
  | 'cardio';

export type TipoEjercicio = 'compuesto' | 'aislado';
export type TipoEquipo = 'maquina' | 'libre_barra' | 'mancuernas' | 'polea' | 'peso_corporal' | 'cardio';
export type TipoSerie = 'efectiva' | 'calentamiento' | 'al_fallo' | 'dropset';

export interface Usuario {
  id: string;
  email?: string;
  nombre: string;
  peso_corporal_kg?: number;
  created_at: string;
  updated_at: string;
}

export interface MedidaCorporal {
  id: string;
  user_id: string;
  fecha: string;
  peso_kg?: number;
  cintura_cm: number; // Perímetro abdominal en cm
  muslo_cm?: number; // Perímetro de muslo en cm
  cadera_cm?: number; // Perímetro de glúteo / cadera en cm
  notas?: string;
  created_at: string;
}

export interface PlanEntrenamiento {
  id: string;
  user_id: string;
  nombre: string;
  descripcion?: string;
  objetivo: 'recomposicion_corporal' | 'hipertrofia' | 'fuerza';
  es_activo: boolean;
  dias?: DiaEntrenamiento[];
  created_at: string;
}

export interface DiaEntrenamiento {
  id: string;
  plan_id: string;
  dia_semana: number; // 1 a 7
  nombre: string; // ej: "Lunes — Piernas: cuádriceps"
  orden: number;
  notas_dia?: string;
  ejercicios?: EjercicioPlanificadoConDetalle[];
}

export interface Ejercicio {
  id: string;
  nombre: string;
  grupo_muscular: GrupoMuscular;
  tipo_ejercicio: TipoEjercicio;
  tipo_equipo: TipoEquipo;
  tasa_incremento_default: number; // 0.05 = 5%
  instrucciones?: string;
}

export interface EjercicioPlanificado {
  id: string;
  training_day_id: string;
  exercise_id: string;
  orden_en_dia: number;
  series_objetivo: number;
  reps_min: number;
  reps_max: number;
  descanso_segundos_default: number;
  tipo_serie_default?: TipoSerie;
  notas?: string;
}

export interface EjercicioPlanificadoConDetalle extends EjercicioPlanificado {
  ejercicio: Ejercicio;
  ultima_sesion?: {
    peso_kg: number;
    reps: number[];
    fecha: string;
  };
  recomendacion_progresion?: RecomendacionProgresion;
}

export interface SesionEntrenamiento {
  id: string;
  user_id: string;
  plan_id?: string;
  training_day_id?: string;
  nombre_sesion: string;
  fecha_inicio: string;
  fecha_fin?: string;
  duracion_segundos: number;
  volumen_total_kg: number;
  total_series: number;
  rpe_promedio?: number;
  notas_sesion?: string;
  es_deload: boolean;
  completada: boolean;
  series?: SerieRegistrada[];
}

export interface SerieRegistrada {
  id: string;
  session_id: string;
  exercise_id: string;
  numero_serie: number;
  peso_kg: number;
  reps_realizadas: number;
  tipo_serie: TipoSerie;
  rpe?: number; // 6.0 a 10.0
  rir?: number; // 0 a 4
  estimado_1rm_kg?: number;
  completada: boolean;
  created_at: string;
}

export interface SerieCalentamientoSugerida {
  numero_serie: number;
  porcentaje_peso: number;
  peso_kg: number;
  reps_objetivo: number;
  descanso_segundos: number;
}

export interface RecomendacionProgresion {
  ejercicio_id: string;
  accion: 'SUBIR_PESO' | 'MANTENER' | 'REDUCIR_PESO' | 'DESCARGA_DELOAD';
  peso_actual_kg: number;
  peso_sugerido_kg: number;
  reps_objetivo_sugeridas: { min: number; max: number };
  mensaje: string;
  razon: string;
  porcentaje_cambio: number;
}

export interface EstadisticaVolumenMuscular {
  grupo_muscular: GrupoMuscular;
  nombre_etiqueta: string;
  volumen_kg: number;
  total_series: number;
  porcentaje_volumen: number;
}

export interface RecordPersonal {
  exercise_id: string;
  ejercicio_nombre: string;
  grupo_muscular: GrupoMuscular;
  max_peso_kg: number;
  max_1rm_estimado_kg: number;
  fecha_ultimo_registro: string;
}

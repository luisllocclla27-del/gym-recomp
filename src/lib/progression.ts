// =============================================================================
// MOTOR DE SOBRECARGA PROGRESIVA, DELOAD Y CALENTAMIENTO INTELIGENTE
// Aplicación: Gym Recomp Coach
// =============================================================================

import {
  EjercicioPlanificado,
  SerieRegistrada,
  RecomendacionProgresion,
  SerieCalentamientoSugerida,
} from '@/types/database';

/**
 * Calcula el 1RM estimado utilizando la fórmula clásica de Epley.
 * Para 1 repetición realizada, el 1RM es exactamente el peso levantado.
 */
export function calcular1RM(pesoKg: number, reps: number): number {
  if (pesoKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return pesoKg;
  // Fórmula Epley: 1RM = Peso * (1 + Reps / 30)
  const oneRm = pesoKg * (1 + reps / 30);
  return Number(oneRm.toFixed(1));
}

/**
 * Redondea un peso al incremento práctico disponible en el gimnasio más cercano.
 * Para pesos mayores o iguales a 20kg redondea a múltiplos de 2.5kg.
 * Para pesos menores redondea a 1.25kg.
 */
export function redondearPesoGym(peso: number): number {
  const step = peso >= 20 ? 2.5 : 1.25;
  const rounded = Math.round(peso / step) * step;
  return Number(rounded.toFixed(2));
}

/**
 * Genera una secuencia piramidal de series de calentamiento/aproximación
 * calculada a partir del peso objetivo de trabajo para evitar fatiga prematura
 * y preparar el sistema neuromuscular.
 */
export function generarSeriesCalentamiento(pesoObjetivoKg: number): SerieCalentamientoSugerida[] {
  if (pesoObjetivoKg <= 15) {
    return [
      {
        numero_serie: 1,
        porcentaje_peso: 0.5,
        peso_kg: redondearPesoGym(pesoObjetivoKg * 0.5),
        reps_objetivo: 8,
        descanso_segundos: 45,
      },
    ];
  }

  if (pesoObjetivoKg <= 50) {
    return [
      {
        numero_serie: 1,
        porcentaje_peso: 0.5,
        peso_kg: redondearPesoGym(pesoObjetivoKg * 0.5),
        reps_objetivo: 8,
        descanso_segundos: 60,
      },
      {
        numero_serie: 2,
        porcentaje_peso: 0.75,
        peso_kg: redondearPesoGym(pesoObjetivoKg * 0.75),
        reps_objetivo: 4,
        descanso_segundos: 60,
      },
    ];
  }

  // Para cargas más pesadas (> 50kg), 3 series de aproximación progresiva
  return [
    {
      numero_serie: 1,
      porcentaje_peso: 0.5,
      peso_kg: redondearPesoGym(pesoObjetivoKg * 0.5),
      reps_objetivo: 8,
      descanso_segundos: 60,
    },
    {
      numero_serie: 2,
      porcentaje_peso: 0.7,
      peso_kg: redondearPesoGym(pesoObjetivoKg * 0.7),
      reps_objetivo: 4,
      descanso_segundos: 60,
    },
    {
      numero_serie: 3,
      porcentaje_peso: 0.85,
      peso_kg: redondearPesoGym(pesoObjetivoKg * 0.85),
      reps_objetivo: 2,
      descanso_segundos: 90,
    },
  ];
}

/**
 * Evalúa el historial reciente de un ejercicio y emite una recomendación inteligente
 * de sobrecarga progresiva (doble progresión), micro-reset o deload.
 */
export function calcularRecomendacionSobrecarga(
  historialSesiones: { fecha: string; sets: SerieRegistrada[] }[],
  planificado: EjercicioPlanificado
): RecomendacionProgresion {
  const repsMin = planificado.reps_min;
  const repsMax = planificado.reps_max;
  const exerciseId = planificado.exercise_id;

  // Si no hay historial previo, se recomienda empezar en la base del rango
  if (!historialSesiones || historialSesiones.length === 0) {
    return {
      ejercicio_id: exerciseId,
      accion: 'MANTENER',
      peso_actual_kg: 0,
      peso_sugerido_kg: 0,
      reps_objetivo_sugeridas: { min: repsMin, max: repsMax },
      mensaje: 'Primera sesión: Elige un peso que te permita completar las repeticiones con RPE 7-8.',
      razon: 'Sin historial previo registrado.',
      porcentaje_cambio: 0,
    };
  }

  // Filtrar solo series efectivas completadas de las últimas 2 sesiones
  const ultimasSesiones = historialSesiones.slice(0, 2).map((s) => ({
    fecha: s.fecha,
    sets: s.sets.filter((st) => st.completada && st.tipo_serie !== 'calentamiento'),
  }));

  const sesionReciente = ultimasSesiones[0];
  if (!sesionReciente || sesionReciente.sets.length === 0) {
    return {
      ejercicio_id: exerciseId,
      accion: 'MANTENER',
      peso_actual_kg: 0,
      peso_sugerido_kg: 0,
      reps_objetivo_sugeridas: { min: repsMin, max: repsMax },
      mensaje: 'Continúa con el peso de la última sesión.',
      razon: 'Datos insuficientes de series efectivas.',
      porcentaje_cambio: 0,
    };
  }

  // Peso representativo de la última sesión (peso máximo de serie efectiva)
  const pesoActual = Math.max(...sesionReciente.sets.map((s) => s.peso_kg), 0);
  const sesionPrevia = ultimasSesiones[1];

  // Comprobar si una sesión completó todas las series al máximo del rango
  const cumplioTopeMaximo = (sets: SerieRegistrada[]) => {
    if (sets.length === 0) return false;
    return sets.every((s) => s.reps_realizadas >= repsMax);
  };

  // Comprobar si una sesión falló en alcanzar el mínimo de repeticiones en la mayoría de series
  const falloMinimo = (sets: SerieRegistrada[]) => {
    if (sets.length === 0) return false;
    const seriesBajoMinimo = sets.filter((s) => s.reps_realizadas < repsMin).length;
    return seriesBajoMinimo >= Math.ceil(sets.length / 2);
  };

  const cumplioTopeReciente = cumplioTopeMaximo(sesionReciente.sets);
  const cumplioTopePrevio = sesionPrevia ? cumplioTopeMaximo(sesionPrevia.sets) : false;

  // 1. REGLA DE SUBIDA DE PESO (SOBRECARGA PROGRESIVA - 2 SESIONES CONSECUTIVAS EN TOPE MÁXIMO)
  if (cumplioTopeReciente && cumplioTopePrevio && pesoActual > 0) {
    const esPierna = ['cuadriceps', 'gluteos_femorales', 'pantorrillas'].some((g) =>
      exerciseId.toLowerCase().includes(g)
    );

    // 5-10% en piernas, 2.5-5% en torso
    const factorIncremento = esPierna ? 0.075 : 0.035;
    const nuevoPeso = redondearPesoGym(pesoActual * (1 + factorIncremento));
    const pesoFinal = nuevoPeso === pesoActual ? pesoActual + (pesoActual >= 20 ? 2.5 : 1.25) : nuevoPeso;

    return {
      ejercicio_id: exerciseId,
      accion: 'SUBIR_PESO',
      peso_actual_kg: pesoActual,
      peso_sugerido_kg: pesoFinal,
      reps_objetivo_sugeridas: { min: repsMin, max: repsMin + 2 },
      mensaje: `🔥 ¡Objetivo cumplido! Has dominado el rango máximo en 2 sesiones consecutivas. Sube el peso a ${pesoFinal} kg.`,
      razon: `Completaste todas las series en el extremo alto (${repsMax} reps) en las últimas 2 sesiones.`,
      porcentaje_cambio: Number(((pesoFinal - pesoActual) / pesoActual).toFixed(3)),
    };
  }

  // 2. REGLA DE CONFIRMACIÓN (1 SESIÓN EN EL TOPE)
  if (cumplioTopeReciente && !cumplioTopePrevio) {
    return {
      ejercicio_id: exerciseId,
      accion: 'MANTENER',
      peso_actual_kg: pesoActual,
      peso_sugerido_kg: pesoActual,
      reps_objetivo_sugeridas: { min: repsMax, max: repsMax },
      mensaje: `💪 ¡Gran sesión anterior! Mantén ${pesoActual} kg e intenta repetir ${repsMax} reps en todas las series para consolidar la sobrecarga.`,
      razon: `Completaste el tope en 1 sesión. Se requieren 2 consecutivas para subir peso de forma segura.`,
      porcentaje_cambio: 0,
    };
  }

  // 3. REGLA DE FATIGA CRÍTICA / DESCARGA (DELOAD)
  const rpePromedioReciente =
    sesionReciente.sets.reduce((sum, s) => sum + (s.rpe || 8), 0) / sesionReciente.sets.length;

  if (rpePromedioReciente >= 9.8 && sesionPrevia && sesionPrevia.sets.length > 0) {
    const repsRecientes = sesionReciente.sets.reduce((sum, s) => sum + s.reps_realizadas, 0);
    const repsPrevias = sesionPrevia.sets.reduce((sum, s) => sum + s.reps_realizadas, 0);

    if (repsRecientes < repsPrevias) {
      return {
        ejercicio_id: exerciseId,
        accion: 'DESCARGA_DELOAD',
        peso_actual_kg: pesoActual,
        peso_sugerido_kg: redondearPesoGym(pesoActual * 0.8),
        reps_objetivo_sugeridas: { min: repsMin, max: repsMax },
        mensaje: '⚠️ Fatiga alta acumulada. Se recomienda una descarga (deload con -20% peso).',
        razon: `RPE máximo sostenido (${rpePromedioReciente.toFixed(1)}) con caída en repeticiones respecto a la sesión previa.`,
        porcentaje_cambio: -0.2,
      };
    }
  }

  // 4. REGLA DE ESTANCAMIENTO / REGRESIÓN (2 SESIONES CONSECUTIVAS BAJO EL MÍNIMO)
  const falloMinReciente = falloMinimo(sesionReciente.sets);
  const falloMinPrevio = sesionPrevia ? falloMinimo(sesionPrevia.sets) : false;

  if (falloMinReciente && falloMinPrevio && pesoActual > 0) {
    const pesoReducido = redondearPesoGym(pesoActual * 0.9); // Reducción del 10%
    return {
      ejercicio_id: exerciseId,
      accion: 'REDUCIR_PESO',
      peso_actual_kg: pesoActual,
      peso_sugerido_kg: pesoReducido,
      reps_objetivo_sugeridas: { min: repsMin, max: repsMax },
      mensaje: `🛡️ Micro-reset recomendado: Reduce a ${pesoReducido} kg para recuperar rango completo (${repsMin}-${repsMax} reps) con técnica limpia.`,
      razon: `No se alcanzó el mínimo de ${repsMin} reps en las últimas 2 sesiones consecutivas.`,
      porcentaje_cambio: -0.1,
    };
  }

  // 5. MANTENER PESO Y BUSCAR PROGRESIÓN EN REPETICIONES
  return {
    ejercicio_id: exerciseId,
    accion: 'MANTENER',
    peso_actual_kg: pesoActual,
    peso_sugerido_kg: pesoActual,
    reps_objetivo_sugeridas: { min: repsMin, max: repsMax },
    mensaje: `🎯 Mantén ${pesoActual} kg y busca sumar +1 repetición en tus series respecto a la sesión anterior.`,
    razon: `Progresando dentro del rango objetivo (${repsMin} - ${repsMax} reps).`,
    porcentaje_cambio: 0,
  };
}

/**
 * Analiza las sesiones de las últimas 2 semanas para detectar si el usuario
 * necesita una semana completa de descarga sistémica.
 */
export function evaluarNecesidadDescargaSistemica(
  sesiones: { fecha_inicio: string; rpe_promedio?: number; total_series: number; volumen_total_kg: number }[]
): { sugerir_deload: boolean; motivo?: string } {
  if (sesiones.length < 4) return { sugerir_deload: false };

  const ultimas4 = sesiones.slice(0, 4);
  const rpesValidos = ultimas4.map((s) => s.rpe_promedio).filter((r): r is number => r !== undefined && r > 0);

  if (rpesValidos.length >= 3) {
    const promedioRpe = rpesValidos.reduce((a, b) => a + b, 0) / rpesValidos.length;
    if (promedioRpe >= 9.2) {
      return {
        sugerir_deload: true,
        motivo: `Tu esfuerzo percibido promedio en las últimas sesiones es de ${promedioRpe.toFixed(1)}/10. Tu sistema nervioso central necesita una semana de descarga para permitir la supercompensación muscular.`,
      };
    }
  }

  return { sugerir_deload: false };
}

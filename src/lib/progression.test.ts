import { describe, it, expect } from 'vitest';
import {
  calcular1RM,
  redondearPesoGym,
  calcularRecomendacionSobrecarga,
  evaluarNecesidadDescargaSistemica,
  generarSeriesCalentamiento,
} from './progression';
import { EjercicioPlanificado, SerieRegistrada } from '@/types/database';

describe('Motor de Sobrecarga Progresiva y Analíticas de Fuerza', () => {
  it('calcular1RM: debe calcular el 1RM estimado con fórmula Epley de forma precisa', () => {
    expect(calcular1RM(100, 1)).toBe(100);
    expect(calcular1RM(100, 10)).toBe(133.3);
    expect(calcular1RM(80, 12)).toBe(112);
    expect(calcular1RM(0, 10)).toBe(0);
  });

  it('redondearPesoGym: debe redondear a múltiplos de 2.5kg para cargas >=20kg y 1.25kg para menores', () => {
    expect(redondearPesoGym(81.2)).toBe(80.0);
    expect(redondearPesoGym(82.3)).toBe(82.5);
    expect(redondearPesoGym(84.0)).toBe(85.0);
    expect(redondearPesoGym(14.8)).toBe(15.0);
  });

  it('generarSeriesCalentamiento: debe generar pirámide adecuada según peso objetivo', () => {
    // Para 100kg debe generar 3 series de calentamiento (50kg x 8, 70kg x 4, 85kg x 2)
    const series100 = generarSeriesCalentamiento(100);
    expect(series100.length).toBe(3);
    expect(series100[0].peso_kg).toBe(50);
    expect(series100[0].reps_objetivo).toBe(8);
    expect(series100[1].peso_kg).toBe(70);
    expect(series100[2].peso_kg).toBe(85);

    // Para 40kg debe generar 2 series (20kg x 8, 30kg x 4)
    const series40 = generarSeriesCalentamiento(40);
    expect(series40.length).toBe(2);
    expect(series40[0].peso_kg).toBe(20);
    expect(series40[1].peso_kg).toBe(30);
  });

  const planificadoBase: EjercicioPlanificado = {
    id: 'pe-01',
    training_day_id: 'day-01',
    exercise_id: 'e0000000-0000-0000-0000-000000000001',
    orden_en_dia: 1,
    series_objetivo: 3,
    reps_min: 8,
    reps_max: 12,
    descanso_segundos_default: 90,
  };

  const crearSets = (reps: number[], peso: number, rpe = 8): SerieRegistrada[] => {
    return reps.map((r, i) => ({
      id: `s-${i}`,
      session_id: 'session-1',
      exercise_id: planificadoBase.exercise_id,
      numero_serie: i + 1,
      peso_kg: peso,
      reps_realizadas: r,
      tipo_serie: 'efectiva',
      rpe: rpe,
      completada: true,
      created_at: new Date().toISOString(),
    }));
  };

  it('calcularRecomendacionSobrecarga: recomienda SUBIR_PESO tras 2 sesiones completando el tope máximo (12 reps)', () => {
    const historial = [
      { fecha: '2026-08-15', sets: crearSets([12, 12, 12], 80, 8.5) },
      { fecha: '2026-08-08', sets: crearSets([12, 12, 12], 80, 8.0) },
    ];

    const rec = calcularRecomendacionSobrecarga(historial, planificadoBase);
    expect(rec.accion).toBe('SUBIR_PESO');
    expect(rec.peso_sugerido_kg).toBeGreaterThan(80);
    expect(rec.reps_objetivo_sugeridas.min).toBe(8);
  });

  it('calcularRecomendacionSobrecarga: recomienda MANTENER si solo 1 sesión alcanzó el tope de 12 reps', () => {
    const historial = [
      { fecha: '2026-08-15', sets: crearSets([12, 12, 12], 80, 8.5) },
      { fecha: '2026-08-08', sets: crearSets([10, 9, 8], 80, 8.0) },
    ];

    const rec = calcularRecomendacionSobrecarga(historial, planificadoBase);
    expect(rec.accion).toBe('MANTENER');
    expect(rec.peso_sugerido_kg).toBe(80);
  });

  it('calcularRecomendacionSobrecarga: recomienda REDUCIR_PESO tras 2 sesiones consecutivas estancado bajo el mínimo (<8 reps)', () => {
    const historial = [
      { fecha: '2026-08-15', sets: crearSets([6, 5, 5], 100, 8.5) },
      { fecha: '2026-08-08', sets: crearSets([7, 6, 5], 100, 8.5) },
    ];

    const rec = calcularRecomendacionSobrecarga(historial, planificadoBase);
    expect(rec.accion).toBe('REDUCIR_PESO');
    expect(rec.peso_sugerido_kg).toBeLessThan(100);
  });

  it('calcularRecomendacionSobrecarga: recomienda DESCARGA_DELOAD si el RPE es crítico (>=9.8) con caída de repeticiones', () => {
    const historial = [
      { fecha: '2026-08-15', sets: crearSets([6, 5, 4], 100, 10.0) },
      { fecha: '2026-08-08', sets: crearSets([9, 8, 8], 100, 9.0) },
    ];

    const rec = calcularRecomendacionSobrecarga(historial, planificadoBase);
    expect(rec.accion).toBe('DESCARGA_DELOAD');
    expect(rec.peso_sugerido_kg).toBeLessThan(100);
  });

  it('evaluarNecesidadDescargaSistemica: alerta si el RPE promedio es >= 9.2 sostenido', () => {
    const sesionesFatigadas = [
      { fecha_inicio: '2026-08-15', rpe_promedio: 9.5, total_series: 18, volumen_total_kg: 12000 },
      { fecha_inicio: '2026-08-13', rpe_promedio: 9.3, total_series: 18, volumen_total_kg: 11500 },
      { fecha_inicio: '2026-08-11', rpe_promedio: 9.2, total_series: 18, volumen_total_kg: 11000 },
      { fecha_inicio: '2026-08-09', rpe_promedio: 9.4, total_series: 18, volumen_total_kg: 10800 },
    ];

    const evaluacion = evaluarNecesidadDescargaSistemica(sesionesFatigadas);
    expect(evaluacion.sugerir_deload).toBe(true);
    expect(evaluacion.motivo).toBeDefined();
  });
});

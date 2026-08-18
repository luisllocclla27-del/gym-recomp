'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Circle,
  Clock,
  Dumbbell,
  Flame,
  Plus,
  Minus,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Info,
  Check,
  Save,
  RotateCcw,
} from 'lucide-react';
import {
  getPlan,
  getTrainingDayById,
  saveActiveSession,
  getActiveSession,
  finishAndSaveWorkoutSession,
} from '@/lib/storage';
import {
  DiaEntrenamiento,
  EjercicioPlanificadoConDetalle,
  SesionEntrenamiento,
  SerieRegistrada,
  TipoSerie,
  SerieCalentamientoSugerida,
} from '@/types/database';
import { RestTimer } from '@/components/RestTimer';
import { WarmupCalculatorModal } from '@/components/WarmupCalculatorModal';
import { calcular1RM } from '@/lib/progression';

function EntrenamientoContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const requestedDayId = searchParams.get('dayId');

  const [dia, setDia] = useState<DiaEntrenamiento | null>(null);
  const [session, setSession] = useState<SesionEntrenamiento | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isFinishing, setIsFinishing] = useState(false);
  const [sessionNotes, setSessionNotes] = useState('');

  // Estado para la Calculadora de Calentamiento
  const [warmupModalState, setWarmupModalState] = useState<{
    isOpen: boolean;
    exerciseName: string;
    exerciseId: string;
    targetWeightKg: number;
  }>({
    isOpen: false,
    exerciseName: '',
    exerciseId: '',
    targetWeightKg: 60,
  });

  // Estado del Temporizador de Descanso
  const [restTimerState, setRestTimerState] = useState<{
    isOpen: boolean;
    durationSeconds: number;
    exerciseName: string;
    nextSetNumber: number;
  }>({
    isOpen: false,
    durationSeconds: 90,
    exerciseName: '',
    nextSetNumber: 1,
  });

  // Inicialización de la sesión
  useEffect(() => {
    const plan = getPlan();
    let targetDayId = requestedDayId;

    if (!targetDayId) {
      const currentDayNumber = new Date().getDay() === 0 ? 7 : new Date().getDay();
      const todayDay = plan.dias?.find((d) => d.dia_semana === currentDayNumber) || plan.dias?.[0];
      targetDayId = todayDay?.id || '';
    }

    const loadedDay = getTrainingDayById(targetDayId);
    if (!loadedDay) return;
    setDia(loadedDay);

    const active = getActiveSession();
    if (active && active.training_day_id === loadedDay.id && !active.completada) {
      setSession(active);
      const startMs = new Date(active.fecha_inicio).getTime();
      setElapsedSeconds(Math.floor((Date.now() - startMs) / 1000));
    } else {
      const newSets: SerieRegistrada[] = [];
      loadedDay.ejercicios?.forEach((pe) => {
        const lastWeight = pe.recomendacion_progresion?.accion === 'SUBIR_PESO'
          ? pe.recomendacion_progresion.peso_sugerido_kg
          : pe.ultima_sesion?.peso_kg || 0;

        for (let i = 1; i <= pe.series_objetivo; i++) {
          newSets.push({
            id: `set-${pe.exercise_id}-${i}-${Date.now()}-${Math.random()}`,
            session_id: `ses-${Date.now()}`,
            exercise_id: pe.exercise_id,
            numero_serie: i,
            peso_kg: lastWeight,
            reps_realizadas: pe.reps_min,
            tipo_serie: pe.tipo_serie_default || 'efectiva',
            rpe: 8,
            completada: false,
            created_at: new Date().toISOString(),
          });
        }
      });

      const newSession: SesionEntrenamiento = {
        id: `session-${Date.now()}`,
        user_id: '00000000-0000-0000-0000-000000000001',
        plan_id: loadedDay.plan_id,
        training_day_id: loadedDay.id,
        nombre_sesion: loadedDay.nombre,
        fecha_inicio: new Date().toISOString(),
        duracion_segundos: 0,
        volumen_total_kg: 0,
        total_series: 0,
        es_deload: false,
        completada: false,
        series: newSets,
      };

      setSession(newSession);
      saveActiveSession(newSession);
    }
  }, [requestedDayId]);

  // Temporizador de duración de la sesión
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatElapsed = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const updateSet = (
    setId: string,
    field: 'peso_kg' | 'reps_realizadas' | 'rpe' | 'tipo_serie',
    value: number | string
  ) => {
    if (!session || !session.series) return;
    const updatedSets = session.series.map((s) => {
      if (s.id === setId) {
        const updated = { ...s, [field]: value };
        if (field === 'peso_kg' || field === 'reps_realizadas') {
          updated.estimado_1rm_kg = calcular1RM(
            field === 'peso_kg' ? (value as number) : s.peso_kg,
            field === 'reps_realizadas' ? (value as number) : s.reps_realizadas
          );
        }
        return updated;
      }
      return s;
    });

    const updatedSession = { ...session, series: updatedSets };
    setSession(updatedSession);
    saveActiveSession(updatedSession);
  };

  const adjustValue = (
    setId: string,
    field: 'peso_kg' | 'reps_realizadas',
    delta: number
  ) => {
    const targetSet = session?.series?.find((s) => s.id === setId);
    if (!targetSet) return;
    const current = (targetSet[field] as number) || 0;
    const newVal = Math.max(0, current + delta);
    updateSet(setId, field, newVal);
  };

  const toggleCompleteSet = (
    set: SerieRegistrada,
    exercise: EjercicioPlanificadoConDetalle
  ) => {
    if (!session || !session.series) return;
    const nextCompletedState = !set.completada;

    const updatedSets = session.series.map((s) =>
      s.id === set.id ? { ...s, completada: nextCompletedState } : s
    );

    const updatedSession = { ...session, series: updatedSets };
    setSession(updatedSession);
    saveActiveSession(updatedSession);

    if (nextCompletedState) {
      setRestTimerState({
        isOpen: true,
        durationSeconds: exercise.descanso_segundos_default || 90,
        exerciseName: exercise.ejercicio.nombre,
        nextSetNumber: set.numero_serie + 1,
      });
    }
  };

  // Insertar series de calentamiento piramidal
  const handleApplyWarmupSets = (warmupList: SerieCalentamientoSugerida[]) => {
    if (!session || !session.series || !warmupModalState.exerciseId) return;

    const currentSets = [...session.series];
    const nonTargetSets = currentSets.filter((s) => s.exercise_id !== warmupModalState.exerciseId);
    const targetEffectiveSets = currentSets.filter((s) => s.exercise_id === warmupModalState.exerciseId && s.tipo_serie !== 'calentamiento');

    const newWarmupSets: SerieRegistrada[] = warmupList.map((w, idx) => ({
      id: `warmup-${warmupModalState.exerciseId}-${idx}-${Date.now()}`,
      session_id: session.id,
      exercise_id: warmupModalState.exerciseId,
      numero_serie: idx + 1,
      peso_kg: w.peso_kg,
      reps_realizadas: w.reps_objetivo,
      tipo_serie: 'calentamiento',
      rpe: 6,
      completada: false,
      created_at: new Date().toISOString(),
    }));

    // Renumerar las series efectivas
    const renumberedEffective = targetEffectiveSets.map((s, idx) => ({
      ...s,
      numero_serie: warmupList.length + idx + 1,
    }));

    const combinedExerciseSets = [...newWarmupSets, ...renumberedEffective];
    
    // Mantener orden relativo de ejercicios
    const finalSets: SerieRegistrada[] = [];
    const exerciseOrder = dia?.ejercicios?.map((e) => e.exercise_id) || [];

    for (const exId of exerciseOrder) {
      if (exId === warmupModalState.exerciseId) {
        finalSets.push(...combinedExerciseSets);
      } else {
        finalSets.push(...currentSets.filter((s) => s.exercise_id === exId));
      }
    }

    const updatedSession = { ...session, series: finalSets };
    setSession(updatedSession);
    saveActiveSession(updatedSession);
  };

  const handleFinishSession = async () => {
    if (!session) return;
    const finalSession = {
      ...session,
      notas_sesion: sessionNotes,
    };
    await finishAndSaveWorkoutSession(finalSession);
    router.push('/historial');
  };

  if (!dia || !session) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalSets = session.series?.length || 0;
  const completedSetsCount = session.series?.filter((s) => s.completada).length || 0;
  const currentVolume = session.series
    ?.filter((s) => s.completada && s.tipo_serie !== 'calentamiento')
    .reduce((sum, s) => sum + s.peso_kg * s.reps_realizadas, 0) || 0;

  return (
    <div className="space-y-5 pb-16">
      {/* Cabecera Flotante con Cronómetro y Finalizar */}
      <header className="sticky top-0 z-30 bg-zinc-950/95 backdrop-blur-md pt-2 pb-3 border-b border-zinc-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            Sesión en Vivo
          </span>
          <h1 className="text-base font-black text-white truncate max-w-[200px]">
            {dia.nombre}
          </h1>
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300">
            <Clock className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            {formatElapsed(elapsedSeconds)}
          </div>

          <button
            onClick={() => setIsFinishing(true)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 font-bold text-xs text-black transition-all shadow-md shadow-emerald-500/20"
          >
            Finalizar
          </button>
        </div>
      </header>

      {/* Barra de Progreso de Series */}
      <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-400 font-medium">Progreso del entrenamiento</span>
          <span className="font-bold text-emerald-400">
            {completedSetsCount} / {totalSets} series ({Math.round((completedSetsCount / (totalSets || 1)) * 100)}%)
          </span>
        </div>
        <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300"
            style={{ width: `${(completedSetsCount / (totalSets || 1)) * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-zinc-500 pt-1">
          <span>Volumen efectivo: <strong className="text-zinc-300">{Math.round(currentVolume)} kg</strong></span>
          <span>{dia.ejercicios?.length} Ejercicios</span>
        </div>
      </div>

      {/* Lista de Ejercicios y Series */}
      <div className="space-y-4">
        {dia.ejercicios?.map((pe, exIndex) => {
          const exerciseSets = session.series?.filter((s) => s.exercise_id === pe.exercise_id) || [];
          const allCompleted = exerciseSets.length > 0 && exerciseSets.every((s) => s.completada);
          const rec = pe.recomendacion_progresion;
          const maxSetWeight = Math.max(...exerciseSets.map((s) => s.peso_kg), 0);

          return (
            <div
              key={pe.id}
              className={`rounded-3xl border transition-all duration-200 ${
                allCompleted
                  ? 'bg-zinc-900/90 border-emerald-500/40'
                  : 'bg-zinc-900/60 border-zinc-800'
              } p-4 space-y-3.5`}
            >
              {/* Encabezado del Ejercicio */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black px-2 py-0.5 rounded-lg bg-zinc-800 text-zinc-300">
                      #{exIndex + 1}
                    </span>
                    <h2 className="text-sm font-bold text-white">
                      {pe.ejercicio.nombre}
                    </h2>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Objetivo: {pe.series_objetivo} series × {pe.reps_min}-{pe.reps_max} reps · Descanso: {pe.descanso_segundos_default}s
                  </p>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() =>
                      setWarmupModalState({
                        isOpen: true,
                        exerciseName: pe.ejercicio.nombre,
                        exerciseId: pe.exercise_id,
                        targetWeightKg: maxSetWeight > 0 ? maxSetWeight : 60,
                      })
                    }
                    className="p-1.5 rounded-xl bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-black text-xs font-semibold flex items-center space-x-1 transition-all"
                    title="Calcular series de calentamiento piramidal"
                  >
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span className="text-[10px] hidden sm:inline">Calentar</span>
                  </button>

                  <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-md bg-zinc-800/80 text-zinc-400 capitalize">
                    {pe.ejercicio.grupo_muscular.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Banner de Recomendación del Coach / Sobrecarga Progresiva */}
              {rec && rec.accion === 'SUBIR_PESO' && (
                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-2.5 flex items-center space-x-2.5">
                  <Flame className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div className="text-xs text-emerald-300">
                    <strong>¡Sobrecarga Progresiva!</strong> {rec.mensaje}
                  </div>
                </div>
              )}

              {rec && rec.accion === 'REDUCIR_PESO' && (
                <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-2.5 flex items-center space-x-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <div className="text-xs text-amber-300">
                    <strong>Ajuste Inteligente:</strong> {rec.mensaje}
                  </div>
                </div>
              )}

              {pe.ultima_sesion && (
                <div className="text-[11px] text-zinc-400 bg-zinc-950/40 rounded-xl px-3 py-1.5 flex items-center justify-between border border-zinc-800/40">
                  <span>Última sesión:</span>
                  <strong className="text-zinc-200">
                    {pe.ultima_sesion.peso_kg} kg × ({pe.ultima_sesion.reps.join(', ')})
                  </strong>
                </div>
              )}

              {/* Filas de Series */}
              <div className="space-y-2.5">
                {exerciseSets.map((st) => (
                  <div
                    key={st.id}
                    className={`rounded-2xl p-3 border transition-all ${
                      st.completada
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-zinc-300'
                        : st.tipo_serie === 'calentamiento'
                        ? 'bg-amber-950/15 border-amber-500/30'
                        : 'bg-zinc-950/70 border-zinc-800/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {/* Número de serie */}
                      <div className="w-8 flex flex-col items-center">
                        <span className="text-xs font-bold text-zinc-400">
                          S{st.numero_serie}
                        </span>
                        <span className={`text-[8px] uppercase font-bold ${st.tipo_serie === 'calentamiento' ? 'text-amber-400' : 'text-zinc-500'}`}>
                          {st.tipo_serie === 'calentamiento' ? 'Cal' : 'Efec'}
                        </span>
                      </div>

                      {/* Control de Peso (Kg) */}
                      <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl p-1.5 flex items-center justify-between">
                        <button
                          onClick={() => adjustValue(st.id, 'peso_kg', -2.5)}
                          className="w-7 h-7 rounded-lg bg-zinc-800 active:scale-90 flex items-center justify-center text-xs font-bold text-zinc-300"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>

                        <div className="text-center px-1">
                          <input
                            type="number"
                            step="0.5"
                            value={st.peso_kg}
                            onChange={(e) => updateSet(st.id, 'peso_kg', parseFloat(e.target.value) || 0)}
                            className="w-12 bg-transparent text-center font-bold text-sm text-white focus:outline-none"
                          />
                          <span className="text-[9px] text-zinc-500 block -mt-1 font-semibold">kg</span>
                        </div>

                        <button
                          onClick={() => adjustValue(st.id, 'peso_kg', 2.5)}
                          className="w-7 h-7 rounded-lg bg-zinc-800 active:scale-90 flex items-center justify-center text-xs font-bold text-zinc-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Control de Repeticiones */}
                      <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl p-1.5 flex items-center justify-between">
                        <button
                          onClick={() => adjustValue(st.id, 'reps_realizadas', -1)}
                          className="w-7 h-7 rounded-lg bg-zinc-800 active:scale-90 flex items-center justify-center text-xs font-bold text-zinc-300"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>

                        <div className="text-center px-1">
                          <input
                            type="number"
                            value={st.reps_realizadas}
                            onChange={(e) => updateSet(st.id, 'reps_realizadas', parseInt(e.target.value, 10) || 0)}
                            className="w-10 bg-transparent text-center font-bold text-sm text-white focus:outline-none"
                          />
                          <span className="text-[9px] text-zinc-500 block -mt-1 font-semibold">reps</span>
                        </div>

                        <button
                          onClick={() => adjustValue(st.id, 'reps_realizadas', 1)}
                          className="w-7 h-7 rounded-lg bg-zinc-800 active:scale-90 flex items-center justify-center text-xs font-bold text-zinc-300"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Selector RPE con ayuda descriptiva */}
                      <div className="flex flex-col items-center">
                        <select
                          value={st.rpe || 8}
                          onChange={(e) => updateSet(st.id, 'rpe', parseFloat(e.target.value))}
                          className="bg-zinc-800 text-[10px] font-bold text-zinc-300 rounded-lg px-1.5 py-1.5 border border-zinc-700 focus:outline-none"
                          title="RPE: Esfuerzo Percibido (Repeticiones en Reserva)"
                        >
                          <option value="6">RPE 6 (Sobran 4+)</option>
                          <option value="7">RPE 7 (Sobran 3)</option>
                          <option value="8">RPE 8 (Sobran 2 · Ideal)</option>
                          <option value="9">RPE 9 (Sobra 1 · Duro)</option>
                          <option value="10">RPE 10 (Fallo total)</option>
                        </select>
                      </div>

                      {/* Botón de Completar Serie con Respuesta Táctil */}
                      <button
                        onClick={() => toggleCompleteSet(st, pe)}
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center active:scale-90 transition-all ${
                          st.completada
                            ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/25'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 border border-zinc-700'
                        }`}
                        title={st.completada ? 'Serie completada' : 'Marcar serie'}
                      >
                        <Check className={`w-5 h-5 stroke-[3] ${st.completada ? 'text-black' : 'text-zinc-500'}`} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de Calentamiento */}
      {warmupModalState.isOpen && (
        <WarmupCalculatorModal
          exerciseName={warmupModalState.exerciseName}
          targetWeightKg={warmupModalState.targetWeightKg}
          onClose={() => setWarmupModalState((prev) => ({ ...prev, isOpen: false }))}
          onApplyWarmup={handleApplyWarmupSets}
        />
      )}

      {/* Modal de Finalización de Entrenamiento */}
      {isFinishing && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-t-3xl sm:rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center mb-2">
                <Dumbbell className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white">¡Gran Entrenamiento!</h3>
              <p className="text-xs text-zinc-400">Revisa tu resumen de recomposición de hoy.</p>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-zinc-950/70 border border-zinc-800 p-3.5 rounded-2xl text-center">
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Tiempo</span>
                <p className="text-sm font-bold text-zinc-200 mt-0.5">{formatElapsed(elapsedSeconds)}</p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Volumen</span>
                <p className="text-sm font-bold text-emerald-400 mt-0.5">{Math.round(currentVolume)} kg</p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-500 uppercase font-bold">Series</span>
                <p className="text-sm font-bold text-zinc-200 mt-0.5">{completedSetsCount}</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300">
                Notas rápidas de sensaciones:
              </label>
              <textarea
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="Ej: Buena congestión en cuádriceps, peso fácil en sentadilla..."
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setIsFinishing(false)}
                className="py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 font-bold text-xs text-zinc-300"
              >
                Volver a entrenar
              </button>

              <button
                onClick={handleFinishSession}
                className="py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 font-bold text-xs text-black shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Guardar y Salir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Temporizador Visual Circular de Descanso */}
      {restTimerState.isOpen && (
        <RestTimer
          initialSeconds={restTimerState.durationSeconds}
          exerciseName={restTimerState.exerciseName}
          nextSetNumber={restTimerState.nextSetNumber}
          onComplete={() => setRestTimerState((prev) => ({ ...prev, isOpen: false }))}
          onClose={() => setRestTimerState((prev) => ({ ...prev, isOpen: false }))}
        />
      )}
    </div>
  );
}

export default function EntrenamientoPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <EntrenamientoContent />
    </Suspense>
  );
}

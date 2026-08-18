'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Dumbbell,
  ChevronRight,
  Flame,
  Activity,
  Award,
  Zap,
  Info,
  Layers,
  Sparkles,
  Edit3,
} from 'lucide-react';
import { getPlan, getWorkoutHistory } from '@/lib/storage';
import { PlanEntrenamiento, DiaEntrenamiento, SesionEntrenamiento } from '@/types/database';
import { ExerciseEditorModal } from '@/components/ExerciseEditorModal';

export default function RutinasPage() {
  const [plan, setPlan] = useState<PlanEntrenamiento | null>(null);
  const [history, setHistory] = useState<SesionEntrenamiento[]>([]);
  const [selectedDayPreview, setSelectedDayPreview] = useState<DiaEntrenamiento | null>(null);
  const [editingDay, setEditingDay] = useState<DiaEntrenamiento | null>(null);

  const refreshPlan = () => {
    setPlan(getPlan());
    setHistory(getWorkoutHistory());
  };

  useEffect(() => {
    refreshPlan();
  }, []);

  if (!plan) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const currentDayNumber = new Date().getDay() === 0 ? 7 : new Date().getDay();
  const todayDay = plan.dias?.find((d) => d.dia_semana === currentDayNumber) || plan.dias?.[0];

  const totalSesiones = history.length;
  const volumenTotalAcumulado = Math.round(
    history.reduce((sum, s) => sum + (s.volumen_total_kg || 0), 0)
  );

  return (
    <div className="space-y-6 pt-2 pb-12">
      {/* Cabecera Principal */}
      <header className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-3 h-3 mr-1.5" />
            Recomposición Corporal
          </span>
          <span className="text-xs text-zinc-400 font-medium">v1.1 (Custom + Medidas)</span>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-white">
          Gym Recomp Coach
        </h1>
        <p className="text-xs text-zinc-400">
          Gana masa muscular en piernas y reduce grasa abdominal con sobrecarga progresiva.
        </p>
      </header>

      {/* Tarjeta de Inicio Rápido (Día de Hoy) */}
      {todayDay && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950/60 via-zinc-900 to-zinc-900 border border-emerald-500/30 p-5 shadow-xl shadow-black/50">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Dumbbell className="w-28 h-28 text-emerald-400" />
          </div>

          <div className="relative z-10 space-y-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Día Sugerido de Hoy
                </span>
              </div>
              <h2 className="text-lg font-bold text-white mt-1">
                {todayDay.nombre}
              </h2>
              <p className="text-xs text-zinc-300 mt-1 line-clamp-2">
                {todayDay.notas_dia}
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-zinc-400 font-medium">
                {todayDay.ejercicios?.length || 6} ejercicios planificados
              </span>
              <Link
                href={`/entrenamiento?dayId=${todayDay.id}`}
                className="inline-flex items-center px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 font-bold text-xs text-zinc-950 transition-all shadow-lg shadow-emerald-500/25"
              >
                <Zap className="w-4 h-4 mr-1.5 fill-current" />
                Iniciar Sesión
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Resumen de Métricas */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3.5 flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500">Sesiones</span>
            <p className="text-base font-bold text-white">{totalSesiones} completadas</p>
          </div>
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3.5 flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500">Volumen Total</span>
            <p className="text-base font-bold text-white">{volumenTotalAcumulado.toLocaleString()} kg</p>
          </div>
        </div>
      </div>

      {/* Lista de Días de la Rutina con Botón de Edición */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
            Estructura del Plan (6 Días)
          </h2>
          <span className="text-xs text-emerald-400 font-semibold">
            {plan.nombre}
          </span>
        </div>

        <div className="space-y-2.5">
          {plan.dias?.map((dia) => {
            const isToday = dia.dia_semana === currentDayNumber;
            return (
              <div
                key={dia.id}
                className={`group rounded-2xl p-4 transition-all border ${
                  isToday
                    ? 'bg-zinc-900/90 border-emerald-500/40 shadow-md shadow-emerald-500/5'
                    : 'bg-zinc-900/50 hover:bg-zinc-900 border-zinc-800/80'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1 pr-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-zinc-200">
                        {dia.nombre}
                      </span>
                      {isToday && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-500 text-black uppercase">
                          Hoy
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 line-clamp-1">
                      {dia.ejercicios?.length} ejercicios · {dia.notas_dia}
                    </p>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => setEditingDay(dia)}
                      className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white active:scale-95 text-xs transition-all"
                      title="Editar ejercicios de este día"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setSelectedDayPreview(dia)}
                      className="p-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white active:scale-95 text-xs transition-all"
                      title="Ver checklist"
                    >
                      <Layers className="w-3.5 h-3.5" />
                    </button>

                    <Link
                      href={`/entrenamiento?dayId=${dia.id}`}
                      className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-black font-semibold text-xs active:scale-95 transition-all"
                      title="Iniciar entrenamiento"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal de Vista Previa de Ejercicios del Día */}
      {selectedDayPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  {selectedDayPreview.nombre}
                </h3>
                <p className="text-xs text-zinc-400">
                  {selectedDayPreview.ejercicios?.length} ejercicios planificados
                </p>
              </div>
              <button
                onClick={() => setSelectedDayPreview(null)}
                className="p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              {selectedDayPreview.ejercicios?.map((pe, idx) => (
                <div
                  key={pe.id}
                  className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3 flex items-start justify-between"
                >
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-zinc-200">
                      {idx + 1}. {pe.ejercicio.nombre}
                    </span>
                    <p className="text-[11px] text-zinc-400">
                      {pe.series_objetivo} series × {pe.reps_min}-{pe.reps_max} reps · Descanso: {pe.descanso_segundos_default}s
                    </p>
                    {pe.ejercicio.instrucciones && (
                      <p className="text-[10px] text-emerald-400/80 italic">
                        {pe.ejercicio.instrucciones}
                      </p>
                    )}
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-800 text-zinc-300 capitalize">
                    {pe.ejercicio.grupo_muscular.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  const target = selectedDayPreview;
                  setSelectedDayPreview(null);
                  setEditingDay(target);
                }}
                className="py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 font-bold text-xs text-zinc-200 active:scale-95 transition-all"
              >
                Editar Ejercicios
              </button>
              <Link
                href={`/entrenamiento?dayId=${selectedDayPreview.id}`}
                className="flex items-center justify-center py-3.5 rounded-2xl bg-emerald-500 font-bold text-xs text-black active:scale-95 transition-all shadow-lg shadow-emerald-500/25"
              >
                Iniciar Entrenamiento
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Edición de Rutina */}
      {editingDay && (
        <ExerciseEditorModal
          dia={editingDay}
          onClose={() => setEditingDay(null)}
          onUpdated={() => {
            refreshPlan();
            const updated = getPlan().dias?.find((d) => d.id === editingDay.id);
            if (updated) setEditingDay(updated);
          }}
        />
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  History,
  Calendar,
  Clock,
  Dumbbell,
  ChevronDown,
  ChevronUp,
  Flame,
  Award,
  Zap,
  Activity,
} from 'lucide-react';
import { getWorkoutHistory, getExercises } from '@/lib/storage';
import { SesionEntrenamiento, Ejercicio, SerieRegistrada } from '@/types/database';

export default function HistorialPage() {
  const [sessions, setSessions] = useState<SesionEntrenamiento[]>([]);
  const [exercises, setExercises] = useState<Ejercicio[]>([]);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  useEffect(() => {
    setSessions(getWorkoutHistory());
    setExercises(getExercises());
  }, []);

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));

  const toggleExpand = (id: string) => {
    setExpandedSessionId((prev) => (prev === id ? null : id));
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6 pt-2 pb-12">
      {/* Encabezado */}
      <header className="space-y-1">
        <div className="flex items-center space-x-2">
          <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <History className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-black text-white">Historial</h1>
            <p className="text-xs text-zinc-400">Registro cronológico de tus sesiones y volumen.</p>
          </div>
        </div>
      </header>

      {/* Lista de Sesiones */}
      {sessions.length === 0 ? (
        <div className="rounded-3xl bg-zinc-900/60 border border-zinc-800 p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-zinc-800/80 text-zinc-500 mx-auto flex items-center justify-center">
            <Dumbbell className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">No hay sesiones registradas</h3>
            <p className="text-xs text-zinc-400 max-w-xs mx-auto">
              Cuando completes tu primer entrenamiento, verás aquí el desglose detallado de series, repeticiones y volumen.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 font-bold text-xs text-black active:scale-95 transition-all shadow-lg shadow-emerald-500/25"
          >
            <Zap className="w-4 h-4 mr-1.5 fill-current" />
            Comenzar mi primer día
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {sessions.map((ses) => {
            const isExpanded = expandedSessionId === ses.id;
            const durationMins = Math.round(ses.duracion_segundos / 60);

            // Agrupar series por ejercicio
            const setsByExercise = (ses.series || []).reduce<Record<string, SerieRegistrada[]>>((acc, st) => {
              if (!acc[st.exercise_id]) {
                acc[st.exercise_id] = [];
              }
              acc[st.exercise_id].push(st);
              return acc;
            }, {});

            return (
              <div
                key={ses.id}
                className="rounded-3xl bg-zinc-900/80 border border-zinc-800 overflow-hidden transition-all"
              >
                {/* Cabecera de la Tarjeta de Sesión */}
                <div
                  onClick={() => toggleExpand(ses.id)}
                  className="p-4 cursor-pointer active:bg-zinc-800/50 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 capitalize">
                        {formatDate(ses.fecha_inicio)}
                      </span>
                      <h2 className="text-base font-bold text-white mt-0.5">
                        {ses.nombre_sesion}
                      </h2>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="p-1.5 rounded-full bg-zinc-800 text-zinc-400">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </div>
                  </div>

                  {/* Insignias de Métricas */}
                  <div className="grid grid-cols-3 gap-2 text-center bg-zinc-950/60 p-2.5 rounded-2xl border border-zinc-800/60">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-zinc-500">Volumen</span>
                      <p className="text-xs font-bold text-emerald-400">{Math.round(ses.volumen_total_kg)} kg</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-zinc-500">Series</span>
                      <p className="text-xs font-bold text-zinc-200">{ses.total_series}</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase font-bold text-zinc-500">Duración</span>
                      <p className="text-xs font-bold text-zinc-200">{durationMins > 0 ? `${durationMins}m` : '<1m'}</p>
                    </div>
                  </div>

                  {ses.notas_sesion && (
                    <p className="text-xs text-zinc-400 italic bg-zinc-950/30 p-2 rounded-xl border border-zinc-800/40">
                      &ldquo;{ses.notas_sesion}&rdquo;
                    </p>
                  )}
                </div>

                {/* Acordeón de Detalle Serie por Serie */}
                {isExpanded && (
                  <div className="border-t border-zinc-800 bg-zinc-950/40 p-4 space-y-3 animate-in fade-in duration-200">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      Detalle por Ejercicio
                    </h3>

                    <div className="space-y-2.5">
                      {Object.entries(setsByExercise).map(([exerciseId, sets]) => {
                        const ex = exerciseMap.get(exerciseId);
                        const exerciseName = ex ? ex.nombre : 'Ejercicio';

                        return (
                          <div
                            key={exerciseId}
                            className="bg-zinc-900 border border-zinc-800/80 rounded-2xl p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-zinc-200">
                                {exerciseName}
                              </span>
                              <span className="text-[10px] text-zinc-500 capitalize">
                                {ex?.grupo_muscular.replace('_', ' ')}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-1.5 pt-1">
                              {sets?.map((st) => (
                                <div
                                  key={st.id}
                                  className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-1.5 text-center"
                                >
                                  <span className="text-[9px] text-zinc-500 font-semibold block">
                                    Serie {st.numero_serie}
                                  </span>
                                  <strong className="text-xs font-bold text-emerald-400">
                                    {st.peso_kg}kg × {st.reps_realizadas}
                                  </strong>
                                  {st.rpe && (
                                    <span className="text-[8px] text-zinc-500 block">
                                      RPE {st.rpe}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

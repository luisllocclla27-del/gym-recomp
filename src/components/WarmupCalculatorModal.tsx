'use client';

import React, { useState } from 'react';
import { Flame, X, Check, Plus, Clock, Dumbbell } from 'lucide-react';
import { generarSeriesCalentamiento } from '@/lib/progression';
import { SerieCalentamientoSugerida } from '@/types/database';

interface WarmupCalculatorModalProps {
  exerciseName: string;
  targetWeightKg: number;
  onClose: () => void;
  onApplyWarmup: (sets: SerieCalentamientoSugerida[]) => void;
}

export const WarmupCalculatorModal: React.FC<WarmupCalculatorModalProps> = ({
  exerciseName,
  targetWeightKg,
  onClose,
  onApplyWarmup,
}) => {
  const [weight, setWeight] = useState(targetWeightKg > 0 ? targetWeightKg : 60);
  const warmupSets = generarSeriesCalentamiento(weight);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Calentamiento Inteligente</h3>
              <p className="text-xs text-zinc-400 truncate max-w-[220px]">{exerciseName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input de peso efectivo objetivo */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-2xl p-3.5 space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Peso de tus series efectivas de trabajo:
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              step="2.5"
              value={weight}
              onChange={(e) => setWeight(Math.max(0, parseFloat(e.target.value) || 0))}
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-base font-bold text-white focus:outline-none focus:border-amber-400"
            />
            <span className="text-xs font-bold text-zinc-400">kg</span>
          </div>
        </div>

        {/* Pirámide de aproximación sugerida */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Series de Aproximación Piramidal:
          </span>

          <div className="space-y-2">
            {warmupSets.map((ws) => (
              <div
                key={ws.numero_serie}
                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3 flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 text-xs font-bold flex items-center justify-center">
                    {ws.numero_serie}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-white">
                      {ws.peso_kg} kg <span className="text-zinc-500 font-normal">({Math.round(ws.porcentaje_peso * 100)}%)</span>
                    </span>
                    <p className="text-[10px] text-zinc-400">
                      {ws.reps_objetivo} repeticiones controladas
                    </p>
                  </div>
                </div>

                <div className="flex items-center text-[10px] text-zinc-500 font-mono">
                  <Clock className="w-3 h-3 mr-1" />
                  {ws.descanso_segundos}s
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-zinc-500 italic">
            * Las series de calentamiento no fatigan el músculo y preparan las articulaciones y el SNC.
          </p>
        </div>

        {/* Botones de acción */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={onClose}
            className="py-3.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 active:scale-95 font-bold text-xs text-zinc-300"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onApplyWarmup(warmupSets);
              onClose();
            }}
            className="py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 active:scale-95 font-bold text-xs text-black shadow-lg shadow-amber-500/20 flex items-center justify-center space-x-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Insertar Series</span>
          </button>
        </div>
      </div>
    </div>
  );
};

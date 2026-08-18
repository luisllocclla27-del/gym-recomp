'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, FastForward, Plus, RotateCcw, X, Check } from 'lucide-react';

interface RestTimerProps {
  initialSeconds: number;
  onComplete: () => void;
  onClose: () => void;
  exerciseName?: string;
  nextSetNumber?: number;
}

export const RestTimer: React.FC<RestTimerProps> = ({
  initialSeconds,
  onComplete,
  onClose,
  exerciseName,
  nextSetNumber,
}) => {
  const [totalTime, setTotalTime] = useState(initialSeconds > 0 ? initialSeconds : 90);
  const [timeLeft, setTimeLeft] = useState(initialSeconds > 0 ? initialSeconds : 90);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsActive(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  // Ajustes de tiempo rápidos
  const addSeconds = (seconds: number) => {
    setTimeLeft((prev) => Math.max(0, prev + seconds));
    setTotalTime((prev) => Math.max(prev, timeLeft + seconds));
  };

  const toggleTimer = () => setIsActive((prev) => !prev);

  const resetTimer = () => {
    setTimeLeft(totalTime);
    setIsActive(true);
  };

  // Cálculos para el círculo SVG
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const progress = totalTime > 0 ? timeLeft / totalTime : 0;
  const strokeDashoffset = circumference - progress * circumference;

  // Selección dinámica de color visual
  const isFinished = timeLeft === 0;
  const isWarning = timeLeft > 0 && timeLeft <= 15;

  const colorClass = isFinished
    ? 'text-cyan-400 stroke-cyan-400'
    : isWarning
    ? 'text-amber-400 stroke-amber-400 animate-pulse'
    : 'text-emerald-400 stroke-emerald-400';

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-x-0 bottom-16 z-50 p-4 flex justify-center animate-in fade-in slide-in-from-bottom-6 duration-300">
      <div className="w-full max-w-md bg-zinc-900/95 backdrop-blur-xl border border-zinc-700/70 rounded-3xl p-5 shadow-2xl shadow-black/80">
        {/* Cabecera del temporizador */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isFinished ? 'bg-cyan-400' : isWarning ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  isFinished ? 'bg-cyan-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
              />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              {isFinished ? '¡Tiempo Cumplido!' : 'Descanso entre series'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white active:scale-95 transition-all"
            aria-label="Cerrar temporizador"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Indicador de siguiente objetivo */}
        {(exerciseName || nextSetNumber) && (
          <p className="text-xs text-zinc-400 mb-3 truncate">
            Siguiente:{' '}
            <strong className="text-zinc-200">
              {exerciseName ? exerciseName : ''} {nextSetNumber ? `(Serie ${nextSetNumber})` : ''}
            </strong>
          </p>
        )}

        {/* Círculo visual SVG */}
        <div className="flex items-center justify-center relative my-2">
          <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 160 160">
            {/* Círculo de fondo */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className="stroke-zinc-800"
              strokeWidth="10"
              fill="transparent"
            />
            {/* Círculo de progreso */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              className={`transition-all duration-500 ease-linear ${colorClass}`}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Tiempo digital en el centro */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-black tracking-tight ${isFinished ? 'text-cyan-400' : isWarning ? 'text-amber-400' : 'text-zinc-100'}`}>
              {formatTime(timeLeft)}
            </span>
            <span className="text-[10px] uppercase font-semibold text-zinc-500 tracking-wider">
              {isFinished ? '¡Listo!' : isActive ? 'Descansando' : 'Pausado'}
            </span>
          </div>
        </div>

        {/* Botones de acción táctiles grandes para iPhone */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <button
            onClick={() => addSeconds(-15)}
            className="flex items-center justify-center py-3 bg-zinc-800 hover:bg-zinc-700 active:scale-95 rounded-2xl text-xs font-semibold text-zinc-300 transition-all"
          >
            -15s
          </button>

          <button
            onClick={() => addSeconds(30)}
            className="flex items-center justify-center py-3 bg-zinc-800 hover:bg-zinc-700 active:scale-95 rounded-2xl text-xs font-semibold text-zinc-300 transition-all"
          >
            +30s
          </button>

          <button
            onClick={toggleTimer}
            className="flex items-center justify-center py-3 bg-zinc-800 hover:bg-zinc-700 active:scale-95 rounded-2xl text-xs font-semibold text-zinc-300 transition-all"
          >
            {isActive ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={() => {
              onComplete();
              onClose();
            }}
            className="flex items-center justify-center py-3 bg-gradient-to-r from-emerald-500 to-teal-600 active:scale-95 rounded-2xl text-xs font-bold text-black transition-all shadow-lg shadow-emerald-500/20"
          >
            <FastForward className="w-4 h-4 mr-1" />
            Saltar
          </button>
        </div>
      </div>
    </div>
  );
};

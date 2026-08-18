'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  Award,
  Flame,
  Activity,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Download,
  Upload,
  FileSpreadsheet,
  FileJson,
  Check,
} from 'lucide-react';
import {
  getMuscleVolumeStats,
  getExercisePRs,
  getWorkoutHistory,
  exportSessionsAsCSV,
  exportDataAsJSON,
  importDataFromJSON,
} from '@/lib/storage';
import { EstadisticaVolumenMuscular, RecordPersonal, SesionEntrenamiento } from '@/types/database';

export default function ProgresoPage() {
  const [volumeStats, setVolumeStats] = useState<EstadisticaVolumenMuscular[]>([]);
  const [prs, setPrs] = useState<RecordPersonal[]>([]);
  const [history, setHistory] = useState<SesionEntrenamiento[]>([]);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshData = () => {
    setVolumeStats(getMuscleVolumeStats());
    setPrs(getExercisePRs());
    setHistory(getWorkoutHistory());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const totalVolumeAll = volumeStats.reduce((sum, v) => sum + v.volumen_kg, 0);
  const legVolume = volumeStats
    .filter((v) => ['cuadriceps', 'gluteos_femorales', 'pantorrillas'].includes(v.grupo_muscular))
    .reduce((sum, v) => sum + v.volumen_kg, 0);

  const legVolumePercentage = totalVolumeAll > 0 ? Math.round((legVolume / totalVolumeAll) * 100) : 0;

  const currentWeekStart = new Date();
  currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay() + 1);
  currentWeekStart.setHours(0, 0, 0, 0);

  const sessionsThisWeek = history.filter(
    (s) => new Date(s.fecha_inicio).getTime() >= currentWeekStart.getTime()
  ).length;

  // Descarga de CSV
  const handleDownloadCSV = () => {
    const csvContent = exportSessionsAsCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `gym_recomp_historial_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Descarga de JSON Backup
  const handleDownloadJSON = () => {
    const jsonContent = exportDataAsJSON();
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `gym_recomp_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Importar JSON Backup
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const success = importDataFromJSON(text);
      if (success) {
        setImportStatus('¡Respaldo importado con éxito!');
        refreshData();
        setTimeout(() => setImportStatus(null), 3500);
      } else {
        setImportStatus('Error al leer el archivo JSON.');
        setTimeout(() => setImportStatus(null), 3500);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pt-2 pb-16">
      {/* Encabezado */}
      <header className="space-y-1">
        <div className="flex items-center space-x-2">
          <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-black text-white">Progreso & Analíticas</h1>
            <p className="text-xs text-zinc-400">Sobrecarga, volumen y exportación de datos.</p>
          </div>
        </div>
      </header>

      {/* Notificación de Importación */}
      {importStatus && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 p-3 text-xs text-emerald-300 font-bold flex items-center space-x-2 animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{importStatus}</span>
        </div>
      )}

      {/* Tarjeta de Foco en Recomposición (Piernas vs Torso) */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950/40 via-zinc-900 to-zinc-900 border border-emerald-500/30 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Foco en Recomposición
            </span>
          </div>
          <span className="text-xs font-mono font-bold text-zinc-300">
            {legVolumePercentage}% en Piernas
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="w-full bg-zinc-800 h-3 rounded-full overflow-hidden flex">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
              style={{ width: `${legVolumePercentage}%` }}
              title={`Piernas: ${legVolumePercentage}%`}
            />
            <div
              className="bg-cyan-500 h-full transition-all duration-500"
              style={{ width: `${100 - legVolumePercentage}%` }}
              title={`Torso y Core: ${100 - legVolumePercentage}%`}
            />
          </div>
          <div className="flex justify-between text-[11px] text-zinc-400 pt-1">
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5" />
              Piernas: <strong>{legVolume.toLocaleString()} kg</strong>
            </span>
            <span className="flex items-center">
              <span className="w-2 h-2 rounded-full bg-cyan-400 mr-1.5" />
              Torso / Core: <strong>{(totalVolumeAll - legVolume).toLocaleString()} kg</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Consistencia Semanal */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Consistencia Semanal
            </h2>
          </div>
          <span className="text-xs font-bold text-emerald-400">
            {sessionsThisWeek} de 6 días
          </span>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {['L', 'M', 'X', 'J', 'V', 'S'].map((diaNombre, idx) => {
            const completed = idx < sessionsThisWeek;
            return (
              <div
                key={diaNombre}
                className={`py-3 rounded-2xl border text-center transition-all ${
                  completed
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-500'
                }`}
              >
                <span className="text-xs font-bold block">{diaNombre}</span>
                {completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 mx-auto mt-1 text-emerald-400" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-700 mx-auto mt-2 block" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Gráfico de Volumen por Grupo Muscular */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center space-x-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          <span>Volumen Acumulado por Músculo</span>
        </h2>

        {volumeStats.filter((v) => v.volumen_kg > 0).length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-6 text-center text-xs text-zinc-500">
            Registra entrenamientos para ver el gráfico de volumen por grupo muscular.
          </div>
        ) : (
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-4 space-y-3">
            {volumeStats
              .filter((v) => v.volumen_kg > 0)
              .map((stat) => (
                <div key={stat.grupo_muscular} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-300 font-medium">{stat.nombre_etiqueta}</span>
                    <span className="font-bold text-zinc-200">
                      {stat.volumen_kg.toLocaleString()} kg ({stat.total_series} series)
                    </span>
                  </div>
                  <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        ['cuadriceps', 'gluteos_femorales', 'pantorrillas'].includes(stat.grupo_muscular)
                          ? 'bg-emerald-400'
                          : 'bg-cyan-400'
                      }`}
                      style={{ width: `${stat.porcentaje_volumen}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* Récords Personales (PRs y 1RM Estimado) */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center space-x-2">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Mejores Marcas Personales (PRs & 1RM)</span>
        </h2>

        {prs.length === 0 ? (
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-6 text-center text-xs text-zinc-500">
            Tus récords personales y estimaciones de 1RM se actualizarán automáticamente aquí.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prs.slice(0, 8).map((pr) => (
              <div
                key={pr.exercise_id}
                className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-xs font-bold text-white line-clamp-1">
                    {pr.ejercicio_nombre}
                  </h3>
                  <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                    {pr.grupo_muscular.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-zinc-950/60 p-2 rounded-xl text-center border border-zinc-800/40">
                  <div>
                    <span className="text-[9px] text-zinc-500 uppercase font-semibold">Carga Máxima</span>
                    <p className="text-xs font-bold text-white mt-0.5">{pr.max_peso_kg} kg</p>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-500 uppercase font-semibold">1RM Estimado</span>
                    <p className="text-xs font-bold text-emerald-400 mt-0.5">{pr.max_1rm_estimado_kg} kg</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sección de Gestión y Exportación de Datos */}
      <section className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-5 space-y-3.5">
        <div className="flex items-center space-x-2">
          <Download className="w-4 h-4 text-emerald-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
            Respaldo y Exportación de Datos
          </h2>
        </div>
        <p className="text-xs text-zinc-400">
          Descarga tus datos para analizarlos en Excel o guarda una copia de seguridad en tu dispositivo.
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={handleDownloadCSV}
            className="p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center space-y-1 active:scale-95 transition-all text-center"
          >
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold text-zinc-200">Exportar a CSV</span>
            <span className="text-[9px] text-zinc-500">Historial para Excel</span>
          </button>

          <button
            onClick={handleDownloadJSON}
            className="p-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center space-y-1 active:scale-95 transition-all text-center"
          >
            <FileJson className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-bold text-zinc-200">Respaldo JSON</span>
            <span className="text-[9px] text-zinc-500">Copia completa</span>
          </button>
        </div>

        <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
          <span className="text-[11px] text-zinc-400">¿Restaurar desde archivo?</span>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 active:scale-95 rounded-xl text-xs font-bold text-zinc-300 transition-all"
          >
            <Upload className="w-3.5 h-3.5 mr-1" />
            Importar JSON
          </button>
        </div>
      </section>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import {
  Ruler,
  TrendingDown,
  TrendingUp,
  Plus,
  Trash2,
  Sparkles,
  ShieldCheck,
  Scale,
  Calendar,
  Save,
  Check,
} from 'lucide-react';
import { getBodyMeasurements, saveBodyMeasurement, deleteBodyMeasurement } from '@/lib/storage';
import { MedidaCorporal } from '@/types/database';

export default function MedidasPage() {
  const [measurements, setMeasurements] = useState<MedidaCorporal[]>([]);
  const [isAdding, setIsAdding] = useState(false);

  // Campos del formulario
  const [cintura, setCintura] = useState('');
  const [muslo, setMuslo] = useState('');
  const [cadera, setCadera] = useState('');
  const [peso, setPeso] = useState('');
  const [notas, setNotas] = useState('');

  useEffect(() => {
    setMeasurements(getBodyMeasurements());
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cintura) return;

    await saveBodyMeasurement({
      user_id: '00000000-0000-0000-0000-000000000001',
      fecha: new Date().toISOString(),
      cintura_cm: parseFloat(cintura),
      muslo_cm: muslo ? parseFloat(muslo) : undefined,
      cadera_cm: cadera ? parseFloat(cadera) : undefined,
      peso_kg: peso ? parseFloat(peso) : undefined,
      notas: notas.trim() || undefined,
    });

    setMeasurements(getBodyMeasurements());
    setIsAdding(false);
    setCintura('');
    setMuslo('');
    setCadera('');
    setPeso('');
    setNotas('');
  };

  const handleDelete = (id: string) => {
    deleteBodyMeasurement(id);
    setMeasurements(getBodyMeasurements());
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return isoString;
    }
  };

  // Cálculos de Recomposición (Cintura vs Muslo)
  const latest = measurements[0];
  const oldest = measurements[measurements.length - 1];

  const waistDelta = latest && oldest && measurements.length > 1
    ? Number((latest.cintura_cm - oldest.cintura_cm).toFixed(1))
    : 0;

  const thighDelta = latest && oldest && latest.muslo_cm && oldest.muslo_cm && measurements.length > 1
    ? Number((latest.muslo_cm - oldest.muslo_cm).toFixed(1))
    : 0;

  const waistToHipRatio = latest && latest.cadera_cm
    ? Number((latest.cintura_cm / latest.cadera_cm).toFixed(2))
    : null;

  return (
    <div className="space-y-6 pt-2 pb-12">
      {/* Encabezado */}
      <header className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Ruler className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-2xl font-black text-white">Medidas & Grasa</h1>
            <p className="text-xs text-zinc-400">Control real de recomposición corporal.</p>
          </div>
        </div>

        <button
          onClick={() => setIsAdding((prev) => !prev)}
          className="px-3.5 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 font-bold text-xs text-black shadow-lg shadow-emerald-500/25 flex items-center space-x-1.5"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Nueva Medida</span>
        </button>
      </header>

      {/* Tarjeta de Resumen de Recomposición */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950/40 via-zinc-900 to-zinc-900 border border-emerald-500/30 p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Evolución de Recomposición
            </span>
          </div>
          {latest && (
            <span className="text-xs text-zinc-400">
              Última: {formatDate(latest.fecha)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-zinc-950/70 border border-zinc-800 p-3 rounded-2xl text-center">
            <span className="text-[10px] text-zinc-500 uppercase font-bold block">Cintura Actual</span>
            <p className="text-base font-black text-white mt-0.5">
              {latest ? `${latest.cintura_cm} cm` : '--'}
            </p>
            {measurements.length > 1 && (
              <span className={`text-[10px] font-bold flex items-center justify-center mt-0.5 ${waistDelta <= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {waistDelta <= 0 ? <TrendingDown className="w-3 h-3 mr-0.5" /> : <TrendingUp className="w-3 h-3 mr-0.5" />}
                {waistDelta > 0 ? `+${waistDelta}` : waistDelta} cm
              </span>
            )}
          </div>

          <div className="bg-zinc-950/70 border border-zinc-800 p-3 rounded-2xl text-center">
            <span className="text-[10px] text-zinc-500 uppercase font-bold block">Muslo Actual</span>
            <p className="text-base font-black text-emerald-400 mt-0.5">
              {latest?.muslo_cm ? `${latest.muslo_cm} cm` : '--'}
            </p>
            {measurements.length > 1 && (
              <span className={`text-[10px] font-bold flex items-center justify-center mt-0.5 ${thighDelta >= 0 ? 'text-emerald-400' : 'text-zinc-500'}`}>
                {thighDelta >= 0 ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                {thighDelta > 0 ? `+${thighDelta}` : thighDelta} cm
              </span>
            )}
          </div>

          <div className="bg-zinc-950/70 border border-zinc-800 p-3 rounded-2xl text-center">
            <span className="text-[10px] text-zinc-500 uppercase font-bold block">Peso Corporal</span>
            <p className="text-base font-black text-white mt-0.5">
              {latest?.peso_kg ? `${latest.peso_kg} kg` : '--'}
            </p>
            <span className="text-[10px] text-zinc-500 font-medium">Báscula</span>
          </div>

          <div className="bg-zinc-950/70 border border-zinc-800 p-3 rounded-2xl text-center">
            <span className="text-[10px] text-zinc-500 uppercase font-bold block">Ratio Cintura/Cadera</span>
            <p className="text-base font-black text-cyan-400 mt-0.5">
              {waistToHipRatio ? waistToHipRatio : '--'}
            </p>
            <span className="text-[10px] text-emerald-400/90 font-medium">Salud Visceral</span>
          </div>
        </div>

        <p className="text-[11px] text-zinc-400 italic">
          💡 <strong>Regla de Recomposición:</strong> Si tu cintura baja o se mantiene mientras tus cargas en piernas suben, estás ganando músculo y perdiendo grasa abdominal.
        </p>
      </div>

      {/* Formulario de Registro */}
      {isAdding && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl bg-zinc-900 border border-emerald-500/40 p-5 space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <h3 className="text-sm font-bold text-white">Registrar Perímetros de Hoy</h3>
            <span className="text-xs text-zinc-400">Recomendado: En ayunas</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                * Cintura / Abdomen (cm):
              </label>
              <input
                type="number"
                step="0.1"
                required
                placeholder="Ej: 83.5"
                value={cintura}
                onChange={(e) => setCintura(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2.5 text-xs text-white mt-1 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                Muslo Pierna (cm):
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Ej: 58.0"
                value={muslo}
                onChange={(e) => setMuslo(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2.5 text-xs text-white mt-1 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                Cadera / Glúteo (cm):
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Ej: 98.0"
                value={cadera}
                onChange={(e) => setCadera(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2.5 text-xs text-white mt-1 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                Peso Corporal (kg):
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Ej: 74.5"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2.5 text-xs text-white mt-1 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Notas adicionales:
            </label>
            <input
              type="text"
              placeholder="Ej: Medido después de día de descanso..."
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl p-2 text-xs text-white mt-1 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="py-3 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="py-3 rounded-xl bg-emerald-500 text-black font-bold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-1"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Medida</span>
            </button>
          </div>
        </form>
      )}

      {/* Historial de Medidas */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Historial de Registros ({measurements.length})
        </h2>

        {measurements.length === 0 ? (
          <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/80 p-6 text-center text-xs text-zinc-500">
            Aún no has registrado medidas. Toca &ldquo;Nueva Medida&rdquo; arriba para empezar.
          </div>
        ) : (
          <div className="space-y-2.5">
            {measurements.map((m) => (
              <div
                key={m.id}
                className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-xs font-bold text-white capitalize">
                      {formatDate(m.fecha)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 text-xs text-zinc-300">
                    <span>Cintura: <strong className="text-emerald-400">{m.cintura_cm} cm</strong></span>
                    {m.muslo_cm && <span>Muslo: <strong>{m.muslo_cm} cm</strong></span>}
                    {m.peso_kg && <span>Peso: <strong>{m.peso_kg} kg</strong></span>}
                  </div>

                  {m.notas && (
                    <p className="text-[11px] text-zinc-500 italic">
                      &ldquo;{m.notas}&rdquo;
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-2 rounded-xl bg-zinc-800/80 text-zinc-500 hover:text-red-400 active:scale-95 transition-all"
                  title="Eliminar registro"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

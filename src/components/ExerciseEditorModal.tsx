'use client';

import React, { useState } from 'react';
import { X, Plus, Trash2, Edit2, Check, Dumbbell, Sparkles } from 'lucide-react';
import {
  DiaEntrenamiento,
  Ejercicio,
  GrupoMuscular,
  TipoEjercicio,
  TipoEquipo,
} from '@/types/database';
import {
  getExercises,
  addExerciseToDay,
  removeExerciseFromDay,
  updatePlannedExercise,
  saveCustomExercise,
} from '@/lib/storage';

interface ExerciseEditorModalProps {
  dia: DiaEntrenamiento;
  onClose: () => void;
  onUpdated: () => void;
}

export const ExerciseEditorModal: React.FC<ExerciseEditorModalProps> = ({
  dia,
  onClose,
  onUpdated,
}) => {
  const [exercisesCatalog, setExercisesCatalog] = useState<Ejercicio[]>(getExercises());
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isCreatingCustom, setIsCreatingCustom] = useState(false);

  // Estado para añadir ejercicio existente
  const [selectedExerciseId, setSelectedExerciseId] = useState(exercisesCatalog[0]?.id || '');
  const [newSeries, setNewSeries] = useState(3);
  const [newRepsMin, setNewRepsMin] = useState(8);
  const [newRepsMax, setNewRepsMax] = useState(12);
  const [newRest, setNewRest] = useState(90);

  // Estado para crear ejercicio personalizado
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState<GrupoMuscular>('cuadriceps');
  const [customType, setCustomType] = useState<TipoEjercicio>('compuesto');
  const [customEquipment, setCustomEquipment] = useState<TipoEquipo>('maquina');

  // Estado para editar ejercicio existente del día
  const [editingPlannedId, setEditingPlannedId] = useState<string | null>(null);
  const [editSeries, setEditSeries] = useState(3);
  const [editRepsMin, setEditRepsMin] = useState(8);
  const [editRepsMax, setEditRepsMax] = useState(12);
  const [editRest, setEditRest] = useState(90);

  const handleStartEdit = (pe: NonNullable<DiaEntrenamiento['ejercicios']>[0]) => {
    setEditingPlannedId(pe.id);
    setEditSeries(pe.series_objetivo);
    setEditRepsMin(pe.reps_min);
    setEditRepsMax(pe.reps_max);
    setEditRest(pe.descanso_segundos_default);
  };

  const handleSaveEdit = (peId: string) => {
    updatePlannedExercise(dia.id, peId, {
      series_objetivo: editSeries,
      reps_min: editRepsMin,
      reps_max: editRepsMax,
      descanso_segundos_default: editRest,
    });
    setEditingPlannedId(null);
    onUpdated();
  };

  const handleRemove = (peId: string) => {
    removeExerciseFromDay(dia.id, peId);
    onUpdated();
  };

  const handleAddExisting = () => {
    if (!selectedExerciseId) return;
    addExerciseToDay(dia.id, selectedExerciseId, newSeries, newRepsMin, newRepsMax, newRest);
    setIsAddingNew(false);
    onUpdated();
  };

  const handleCreateCustom = () => {
    if (!customName.trim()) return;
    const created = saveCustomExercise({
      nombre: customName.trim(),
      grupo_muscular: customMuscle,
      tipo_ejercicio: customType,
      tipo_equipo: customEquipment,
      tasa_incremento_default: ['cuadriceps', 'gluteos_femorales', 'pantorrillas'].includes(customMuscle) ? 0.05 : 0.025,
    });

    const updatedCatalog = getExercises();
    setExercisesCatalog(updatedCatalog);
    setSelectedExerciseId(created.id);
    setIsCreatingCustom(false);
    setIsAddingNew(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-700 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Editar Rutina del Día</h3>
              <p className="text-xs text-zinc-400 truncate max-w-[220px]">{dia.nombre}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lista de Ejercicios Actuales del Día */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Ejercicios Programados ({dia.ejercicios?.length || 0})
            </span>
            <button
              onClick={() => setIsAddingNew(true)}
              className="inline-flex items-center px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-black font-semibold text-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Añadir Ejercicio
            </button>
          </div>

          {dia.ejercicios?.map((pe, idx) => {
            const isEditing = editingPlannedId === pe.id;

            return (
              <div
                key={pe.id}
                className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-bold text-zinc-200">
                      {idx + 1}. {pe.ejercicio.nombre}
                    </span>
                    <span className="text-[10px] text-zinc-500 block capitalize">
                      {pe.ejercicio.grupo_muscular.replace('_', ' ')} · {pe.ejercicio.tipo_ejercicio}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => (isEditing ? handleSaveEdit(pe.id) : handleStartEdit(pe))}
                      className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white"
                      title={isEditing ? 'Guardar cambios' : 'Editar series/reps'}
                    >
                      {isEditing ? <Check className="w-4 h-4 text-emerald-400" /> : <Edit2 className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleRemove(pe.id)}
                      className="p-1.5 rounded-lg bg-zinc-800 text-red-400 hover:bg-red-500/10"
                      title="Eliminar ejercicio de la rutina"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    <div>
                      <label className="text-[9px] uppercase font-bold text-zinc-500">Series</label>
                      <input
                        type="number"
                        value={editSeries}
                        onChange={(e) => setEditSeries(parseInt(e.target.value, 10) || 1)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1 text-center font-bold text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-bold text-zinc-500">Reps Min</label>
                      <input
                        type="number"
                        value={editRepsMin}
                        onChange={(e) => setEditRepsMin(parseInt(e.target.value, 10) || 1)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1 text-center font-bold text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-bold text-zinc-500">Reps Max</label>
                      <input
                        type="number"
                        value={editRepsMax}
                        onChange={(e) => setEditRepsMax(parseInt(e.target.value, 10) || 1)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1 text-center font-bold text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-bold text-zinc-500">Descanso (s)</label>
                      <input
                        type="number"
                        step="15"
                        value={editRest}
                        onChange={(e) => setEditRest(parseInt(e.target.value, 10) || 0)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1 text-center font-bold text-xs text-white"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3 text-[11px] text-zinc-400 bg-zinc-900/60 px-2.5 py-1 rounded-xl">
                    <span><strong>{pe.series_objetivo}</strong> series</span>
                    <span>•</span>
                    <span><strong>{pe.reps_min}-{pe.reps_max}</strong> reps</span>
                    <span>•</span>
                    <span><strong>{pe.descanso_segundos_default}s</strong> descanso</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal interno para añadir ejercicio del catálogo */}
        {isAddingNew && (
          <div className="bg-zinc-950 border border-emerald-500/40 rounded-2xl p-4 space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400">Seleccionar Ejercicio</span>
              <button
                onClick={() => setIsAddingNew(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Cancelar
              </button>
            </div>

            <div className="space-y-2">
              <select
                value={selectedExerciseId}
                onChange={(e) => setSelectedExerciseId(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white focus:outline-none"
              >
                {exercisesCatalog.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.nombre} ({ex.grupo_muscular.replace('_', ' ')})
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-[9px] uppercase font-bold text-zinc-500">Series</label>
                  <input
                    type="number"
                    value={newSeries}
                    onChange={(e) => setNewSeries(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1.5 text-center font-bold text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-zinc-500">Reps Min</label>
                  <input
                    type="number"
                    value={newRepsMin}
                    onChange={(e) => setNewRepsMin(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1.5 text-center font-bold text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-zinc-500">Reps Max</label>
                  <input
                    type="number"
                    value={newRepsMax}
                    onChange={(e) => setNewRepsMax(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1.5 text-center font-bold text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-zinc-500">Descanso (s)</label>
                  <input
                    type="number"
                    step="15"
                    value={newRest}
                    onChange={(e) => setNewRest(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-1.5 text-center font-bold text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatingCustom(true)}
                  className="text-xs text-emerald-400 hover:underline flex items-center"
                >
                  <Sparkles className="w-3.5 h-3.5 mr-1" />
                  Crear nuevo ejercicio
                </button>

                <button
                  onClick={handleAddExisting}
                  className="px-4 py-2 bg-emerald-500 text-black font-bold text-xs rounded-xl shadow-md"
                >
                  Agregar a la Rutina
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal interno para crear ejercicio personalizado */}
        {isCreatingCustom && (
          <div className="bg-zinc-950 border border-cyan-500/40 rounded-2xl p-4 space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-400">Crear Nuevo Ejercicio</span>
              <button
                onClick={() => setIsCreatingCustom(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Cerrar
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="text-[10px] uppercase font-bold text-zinc-400">Nombre del Ejercicio:</label>
                <input
                  type="text"
                  placeholder="Ej: Sentadilla búlgara en multipower"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-xs text-white mt-1 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase font-bold text-zinc-400">Grupo Muscular:</label>
                  <select
                    value={customMuscle}
                    onChange={(e) => setCustomMuscle(e.target.value as GrupoMuscular)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-xs text-white mt-1"
                  >
                    <option value="cuadriceps">Cuádriceps</option>
                    <option value="gluteos_femorales">Glúteos y Femorales</option>
                    <option value="pecho">Pecho</option>
                    <option value="espalda">Espalda</option>
                    <option value="hombros">Hombros</option>
                    <option value="biceps">Bíceps</option>
                    <option value="triceps">Tríceps</option>
                    <option value="pantorrillas">Pantorrillas</option>
                    <option value="abdomen">Abdomen</option>
                    <option value="cardio">Cardio</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-zinc-400">Equipo:</label>
                  <select
                    value={customEquipment}
                    onChange={(e) => setCustomEquipment(e.target.value as TipoEquipo)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2 text-xs text-white mt-1"
                  >
                    <option value="maquina">Máquina</option>
                    <option value="mancuernas">Mancuernas</option>
                    <option value="libre_barra">Barra Libre</option>
                    <option value="polea">Polea</option>
                    <option value="peso_corporal">Peso Corporal</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleCreateCustom}
                className="w-full py-2.5 bg-cyan-500 text-black font-bold text-xs rounded-xl shadow-md mt-2"
              >
                Guardar en el Catálogo
              </button>
            </div>
          </div>
        )}

        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-xs font-bold text-zinc-200 rounded-2xl"
          >
            Listo / Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CalendarRange,
  Check,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Cloud,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Star,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { AISLES, APPLIANCES, DAYS, MEAL_TYPES, SUPERMARKETS } from '../data/catalog';
import type { AppState, DayId, MealId, SupermarketId, WeeklyMenuMap } from '../types';
import {
  formatEur,
  formatQty,
  formatSyncTime,
  getAssignedSuperForIngredient,
  getDishBreakdown,
  getIng,
  getRecipe,
  getResolvedPackPrice,
  getStepAppliance,
  isSafeHttpUrl,
} from '../utils/pricing';

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Audio playback optional
  }
}

export interface RecipeModalProps {
  state: AppState;
  dayId?: DayId;
  mealId?: MealId;
  recipeId?: string;
  batchTotalDays?: number;
  batchRole?: 'cook' | 'reheat';
  batchDayIndex?: number;
  onClose: () => void;
  onMarkCooked?: (dayId: DayId, mealId: MealId) => void;
  onAddToWeek?: (recipeId: string) => void;
  onTimerFinished: () => void;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({
  state,
  dayId,
  mealId,
  recipeId,
  batchTotalDays,
  batchRole,
  batchDayIndex,
  onClose,
  onMarkCooked,
  onAddToWeek,
  onTimerFinished,
}) => {
  const entry = dayId && mealId ? state.weeklyMenu[dayId]?.[mealId] : undefined;
  const resolvedId = recipeId || entry?.recipeId;
  const recipe = resolvedId ? getRecipe(state, resolvedId) : null;

  const effectiveBatchDays = batchTotalDays ?? entry?.batchTotalDays ?? 1;
  const effectiveBatchRole = batchRole ?? entry?.batchRole;
  const effectiveBatchDayIndex = batchDayIndex ?? entry?.batchDayIndex ?? 1;

  const [mode, setMode] = useState<'overview' | 'guided'>('overview');
  const [scaleForBatch, setScaleForBatch] = useState<boolean>(
    effectiveBatchDays > 1 && effectiveBatchRole === 'cook'
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [activeTimerStep, setActiveTimerStep] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      playBeep();
      onTimerFinished();
      return;
    }
    const id = window.setTimeout(() => {
      setSecondsLeft((s) => (s !== null ? s - 1 : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [timerRunning, secondsLeft, onTimerFinished]);

  if (!recipe) return null;

  const steps = recipe.steps?.length
    ? recipe.steps
    : [{ text: 'Prepara los ingredientes y cocina a fuego medio hasta que quede en su punto.' }];
  const currentStep = steps[Math.min(stepIdx, steps.length - 1)];
  const currentStepAppId = getStepAppliance(currentStep, recipe.appliance);
  const currentStepApp = APPLIANCES[currentStepAppId] || APPLIANCES.sin_fuego;
  const breakdown = getDishBreakdown(state, recipe);
  const portionMultiplier = scaleForBatch && effectiveBatchDays > 1 ? effectiveBatchDays : 1;
  const totalPortions = state.config.diners * portionMultiplier;
  const appInfo = APPLIANCES[recipe.appliance] || APPLIANCES.sin_fuego;
  const usedStepAppliances = Array.from(
    new Set(steps.map((s) => getStepAppliance(s, recipe.appliance)))
  );

  const startTimerForStep = (idx: number, seconds: number) => {
    setActiveTimerStep(idx);
    setSecondsLeft(seconds);
    setTimerRunning(true);
  };

  const formattedTimer =
    secondsLeft !== null
      ? secondsLeft <= 0
        ? '¡Listo!'
        : `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
            secondsLeft % 60
          ).padStart(2, '0')}`
      : null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-[#F6F8F7] w-full max-w-2xl max-h-[94vh] sm:rounded-2xl rounded-t-3xl flex flex-col overflow-hidden shadow-2xl">
        {/* Vibrant Botanical Header */}
        <div className="hero-botanical text-white px-5 py-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition-colors"
            >
              ← Cerrar
            </button>

            <div className="inline-flex bg-black/20 p-0.5 rounded-xl">
              <button
                type="button"
                onClick={() => setMode('overview')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mode === 'overview'
                    ? 'bg-white text-[#0F7650] shadow-xs'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Receta sencilla</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('guided')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mode === 'guided'
                    ? 'bg-white text-[#0F7650] shadow-xs'
                    : 'text-emerald-100 hover:text-white'
                }`}
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span>Paso a paso</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl shrink-0" aria-hidden="true">
              {recipe.emoji}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold leading-snug text-white">
                {recipe.name}
              </h2>
              <p className="text-xs text-emerald-100/90 mt-0.5 flex flex-wrap items-center gap-x-2">
                <span className="font-mono tabular-nums">{recipe.time} min</span>
                <span aria-hidden="true">·</span>
                <span>{appInfo.label}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{recipe.kcal} kcal</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-bold text-amber-300">
                  {formatEur(breakdown.totalCost * portionMultiplier)} ({totalPortions}{' '}
                  {totalPortions === 1 ? 'ración' : 'raciones'})
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {mode === 'overview' ? (
            <>
              {/* Batch Cooking Banner & Portion Scaler */}
              {effectiveBatchDays > 1 && (
                <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-amber-900">
                      {effectiveBatchRole === 'cook'
                        ? `Batch Cooking · Cocina hoy para ${effectiveBatchDays} días (x${state.config.diners * effectiveBatchDays} raciones)`
                        : `Tupper listo · Día ${effectiveBatchDayIndex} de ${effectiveBatchDays} (solo calentar)`}
                    </div>
                    <div className="inline-flex bg-white p-0.5 rounded-lg border border-amber-200">
                      <button
                        type="button"
                        onClick={() => setScaleForBatch(false)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          !scaleForBatch
                            ? 'bg-[#0F7650] text-white'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        1 día (x{state.config.diners})
                      </button>
                      <button
                        type="button"
                        onClick={() => setScaleForBatch(true)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          scaleForBatch
                            ? 'bg-[#0F7650] text-white'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Tanda {effectiveBatchDays}d (x{state.config.diners * effectiveBatchDays})
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-900/80">
                    Deja templar antes de cerrar los tuppers herméticos y consérvalos en nevera hasta 4 días (o congela las raciones sobrantes).
                  </p>
                </div>
              )}

              {/* Appliances Summary for this Recipe */}
              <div className="bg-white rounded-2xl px-4 py-3 border border-stone-200/80 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-stone-700 mr-1">Electrodomésticos usados:</span>
                {usedStepAppliances.map((aid) => {
                  const info = APPLIANCES[aid] || APPLIANCES.sin_fuego;
                  return (
                    <span
                      key={aid}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8F5EF] text-[#0F7650] font-semibold"
                    >
                      <span aria-hidden="true">{info.icon}</span>
                      <span>{info.label}</span>
                    </span>
                  );
                })}
              </div>

              {/* Simple All-at-Once Numbered Instructions with Per-Step Appliance */}
              <div className="bg-white rounded-2xl p-5 border border-stone-200/80 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-stone-900">
                    Cómo prepararlo paso a paso
                  </h3>
                  <span className="text-xs font-semibold text-[#0F7650] font-mono tabular-nums">
                    {steps.length} {steps.length === 1 ? 'paso' : 'pasos'}
                  </span>
                </div>

                <ol className="space-y-3">
                  {steps.map((s, idx) => {
                    const isTimerHere = activeTimerStep === idx && formattedTimer;
                    const stepAppId = getStepAppliance(s, recipe.appliance);
                    const stepApp = APPLIANCES[stepAppId] || APPLIANCES.sin_fuego;
                    return (
                      <li
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAF9] border border-stone-200/60"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#0F7650] text-white font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0F7650] bg-[#E8F5EF] px-2 py-0.5 rounded-md">
                            <span aria-hidden="true">{stepApp.icon}</span>
                            <span>Usar: {stepApp.label}</span>
                          </div>
                          <p className="text-sm text-stone-800 leading-relaxed font-medium">
                            {s.text}
                          </p>
                          {s.timer && (
                            <div className="flex flex-wrap items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => startTimerForStep(idx, s.timer!)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                              >
                                <Timer className="w-3.5 h-3.5" />
                                <span>
                                  Temporizador {Math.max(1, Math.round(s.timer / 60))} min
                                </span>
                              </button>
                              {isTimerHere && (
                                <span className="font-mono tabular-nums text-sm font-extrabold text-[#0F7650]">
                                  {formattedTimer}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Ingredients List with Exact Supermarket Names */}
              <div className="bg-white rounded-2xl p-5 border border-stone-200/80">
                <h3 className="font-display text-base font-bold text-stone-900 mb-3">
                  Ingredientes para {totalPortions}{' '}
                  {totalPortions === 1 ? 'ración' : 'raciones'}
                  {portionMultiplier > 1 ? ` (tanda de ${effectiveBatchDays} días)` : ''}
                </h3>
                <div className="divide-y divide-stone-100 text-xs">
                  {breakdown.lines.map((l) => {
                    const sup = SUPERMARKETS[l.superId];
                    return (
                      <div key={l.ing.id} className="flex items-center justify-between py-2.5 gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="text-stone-900 font-semibold">
                            <span className="font-mono tabular-nums text-[#0F7650] font-bold">
                              {formatQty(l.scaledQty * portionMultiplier, l.ing.unit)}
                            </span>{' '}
                            {l.productName || l.ing.name}
                          </div>
                          <div className="text-[11px] text-stone-500 mt-0.5 flex items-center gap-1.5">
                            <span
                              className="inline-block w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: sup.color }}
                              aria-hidden="true"
                            />
                            <span>{sup.name}</span>
                            {l.inPantry && <span>· En tu despensa</span>}
                          </div>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-stone-800 shrink-0">
                          {formatEur(l.propCost * portionMultiplier)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Guided Focus Mode */}
              <div className="bg-white rounded-2xl p-6 border-2 border-[#0F7650]/30 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F7650]">
                    Paso {stepIdx + 1} de {steps.length}
                  </span>
                  <div className="flex gap-1">
                    {steps.map((_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === stepIdx
                            ? 'w-6 bg-[#0F7650]'
                            : idx < stepIdx
                              ? 'w-2 bg-emerald-300'
                              : 'w-2 bg-stone-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#E8F5EF] text-[#0F7650] text-xs font-bold">
                  <span aria-hidden="true">{currentStepApp.icon}</span>
                  <span>Electrodoméstico en este paso: {currentStepApp.label}</span>
                </div>
                <p className="text-lg font-semibold text-stone-900 leading-relaxed">
                  {currentStep.text}
                </p>

                {currentStep.timer && (
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => startTimerForStep(stepIdx, currentStep.timer!)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                    >
                      <Timer className="w-4 h-4" />
                      <span>Iniciar {Math.max(1, Math.round(currentStep.timer / 60))} min</span>
                    </button>
                    {activeTimerStep === stepIdx && formattedTimer && (
                      <span className="font-mono tabular-nums text-2xl font-extrabold text-[#0F7650]">
                        {formattedTimer}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-4 border border-stone-200/80">
                <h3 className="text-xs font-bold text-[#0F7650] mb-2">
                  Ingredientes a mano ({totalPortions}{' '}
                  {totalPortions === 1 ? 'ración' : 'raciones'})
                </h3>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-stone-700">
                  {breakdown.lines.map((l) => (
                    <span key={l.ing.id}>
                      <strong className="font-mono tabular-nums text-[#0F7650]">
                        {formatQty(l.scaledQty * portionMultiplier, l.ing.unit)}
                      </strong>{' '}
                      {l.ing.name}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-stone-200 flex gap-2.5">
          {mode === 'overview' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setStepIdx(0);
                  setMode('guided');
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 min-h-[46px] rounded-xl bg-[#E8F5EF] hover:bg-[#d5ece1] text-[#0F7650] text-xs font-bold transition-colors"
              >
                <ChefHat className="w-4 h-4" />
                <span>Cocinar paso a paso</span>
              </button>

              {entry && dayId && mealId && onMarkCooked ? (
                <button
                  type="button"
                  onClick={() => onMarkCooked(dayId, mealId)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 min-h-[46px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>{entry.cooked ? 'Desmarcar cocinado' : 'Marcar como cocinado'}</span>
                </button>
              ) : (
                onAddToWeek && (
                  <button
                    type="button"
                    onClick={() => onAddToWeek(recipe.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 min-h-[46px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Añadir a mi semana</span>
                  </button>
                )
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                disabled={stepIdx === 0}
                className="px-4 py-3 min-h-[46px] rounded-xl bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-700 text-xs font-bold transition-colors"
              >
                ← Anterior
              </button>

              {stepIdx < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
                  className="flex-1 py-3 min-h-[46px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold transition-colors"
                >
                  Siguiente paso →
                </button>
              ) : entry && dayId && mealId && onMarkCooked ? (
                <button
                  type="button"
                  onClick={() => onMarkCooked(dayId, mealId)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 min-h-[46px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>{entry.cooked ? 'Desmarcar cocinado' : '¡Listo! Marcar cocinado'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 min-h-[46px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold transition-colors"
                >
                  Finalizar receta
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const AddToWeekModal: React.FC<{
  state: AppState;
  recipeId: string;
  onClose: () => void;
  onConfirm: (recipeId: string, dayId: DayId, mealId: MealId) => void;
}> = ({ state, recipeId, onClose, onConfirm }) => {
  const recipe = getRecipe(state, recipeId);
  const availableDays = DAYS.filter((d) => state.config.days.includes(d.id));
  const availableMeals = MEAL_TYPES.filter((m) => state.config.meals.includes(m.id));
  const [day, setDay] = useState<DayId>(availableDays[0]?.id || 'lun');
  const [meal, setMeal] = useState<MealId>(
    recipe && availableMeals.some((m) => m.id === recipe.mealType)
      ? recipe.mealType
      : availableMeals[0]?.id || 'comida'
  );

  if (!recipe) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-stone-900">Añadir "{recipe.name}"</h3>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          <label className="block text-xs font-bold text-stone-600">
            Día
            <select
              value={day}
              onChange={(e) => setDay(e.target.value as DayId)}
              className="mt-1 w-full bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm font-semibold outline-none"
            >
              {availableDays.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-stone-600">
            Toma
            <select
              value={meal}
              onChange={(e) => setMeal(e.target.value as MealId)}
              className="mt-1 w-full bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm font-semibold outline-none"
            >
              {availableMeals.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.icon} {m.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-stone-100 text-stone-700 text-xs font-bold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(recipeId, day, meal)}
            className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold"
          >
            Añadir
          </button>
        </div>
      </div>
    </div>
  );
};

export const SwitchSuperModal: React.FC<{
  state: AppState;
  ingId: string;
  syncingSingle: boolean;
  onClose: () => void;
  onSelectSuper: (ingId: string, superId: SupermarketId) => void;
  onSyncSingleItem: (ingId: string) => void;
}> = ({ state, ingId, syncingSingle, onClose, onSelectSuper, onSyncSingleItem }) => {
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const ing = getIng(state, ingId);
  if (!ing) return null;
  const current = getAssignedSuperForIngredient(state, ingId);

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-5 w-full max-w-md shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-stone-900">
              ¿Dónde comprar {ing.name}?
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Compara nombre exacto y precio real en cada supermercado
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-0.5">
          {state.config.selectedSupermarkets.map((sId) => {
            const sup = SUPERMARKETS[sId];
            const res = getResolvedPackPrice(state, ingId, sId);
            const active = current.superId === sId;
            const showThumb = Boolean(res.imageUrl && isSafeHttpUrl(res.imageUrl) && !failedImgs[sId]);
            return (
              <button
                key={sId}
                type="button"
                onClick={() => onSelectSuper(ingId, sId)}
                className={`w-full p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors ${
                  active
                    ? 'border-[#0F7650] bg-[#E8F5EF]/70'
                    : 'border-stone-200 bg-stone-50/70 hover:bg-stone-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {showThumb && (
                    <img
                      src={res.imageUrl!}
                      alt={res.productName || ing.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImgs((p) => ({ ...p, [sId]: true }))}
                      className="w-10 h-10 rounded-lg object-contain bg-white border border-stone-200/70 p-0.5 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: sup.color }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-extrabold text-stone-900">{sup.name}</span>
                    </div>
                    <div className="text-xs font-semibold text-stone-700 truncate mt-0.5">
                      {res.productName || ing.name}
                    </div>
                    <div className="text-[11px] text-stone-500 truncate">
                      {res.packLabel} ·{' '}
                      {res.priceOrigin === 'live'
                        ? `En vivo (${formatSyncTime(res.syncedAt)})`
                        : res.priceOrigin === 'manual'
                          ? 'Precio manual'
                          : 'Referencia base'}
                    </div>
                  </div>
                </div>
                <span className="font-mono tabular-nums text-sm font-extrabold text-[#0F7650] shrink-0">
                  {formatEur(res.price)}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSyncSingleItem(ingId)}
          disabled={syncingSingle}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 min-h-[42px] rounded-xl bg-[#E8F5EF] hover:bg-[#d6ede2] disabled:opacity-60 text-[#0F7650] text-xs font-bold transition-colors"
        >
          {syncingSingle ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          <span>{syncingSingle ? 'Consultando tiendas...' : 'Actualizar precios en vivo'}</span>
        </button>
      </div>
    </div>
  );
};

export const EditPriceModal: React.FC<{
  state: AppState;
  ingId: string;
  superId: SupermarketId;
  onClose: () => void;
  onSave: (ingId: string, superId: SupermarketId, price: number) => void;
  onResetManual: (ingId: string, superId: SupermarketId) => void;
}> = ({ state, ingId, superId, onClose, onSave, onResetManual }) => {
  const ing = getIng(state, ingId);
  const res = getResolvedPackPrice(state, ingId, superId);
  const [val, setVal] = useState(res.price.toFixed(2));

  if (!ing) return null;
  const hasManual = typeof state.customPrices[`${superId}_${ingId}`] === 'number';

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-stone-900">Precio en {SUPERMARKETS[superId].name}</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              {res.productName || ing.name} · {res.packLabel}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSafeHttpUrl(res.sourceUrl) && (
          <a
            href={res.sourceUrl!}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-sky-700 hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Ver fuente del precio sincronizado</span>
          </a>
        )}

        <div>
          <label className="block text-xs font-bold text-stone-600 mb-1.5">
            Precio del envase (€)
          </label>
          <input
            type="number"
            step="0.05"
            min="0.05"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="w-full bg-stone-100 rounded-xl px-4 py-3 font-mono tabular-nums text-lg font-extrabold text-[#0F7650] outline-none focus:ring-2 focus:ring-[#0F7650]/30"
          />
        </div>

        {hasManual && (
          <button
            type="button"
            onClick={() => onResetManual(ingId, superId)}
            className="text-xs font-bold text-stone-500 hover:text-[#0F7650] underline"
          >
            Restablecer al precio sincronizado en vivo
          </button>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-stone-100 text-stone-700 text-xs font-bold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              const num = parseFloat(val);
              if (Number.isFinite(num) && num > 0) onSave(ingId, superId, num);
            }}
            className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
};

export const AddManualItemModal: React.FC<{
  selectedSupermarkets: SupermarketId[];
  onClose: () => void;
  onAdd: (name: string, price: number, aisle: string, supermarket: SupermarketId) => void;
}> = ({ selectedSupermarkets, onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [aisle, setAisle] = useState(AISLES[0]);
  const [supermarket, setSupermarket] = useState<SupermarketId>(
    selectedSupermarkets[0] || 'mercadona'
  );

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-stone-900">Añadir artículo extra</h3>
          <button type="button" onClick={onClose} className="text-stone-400 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej. Café molido, servilletas..."
          className="w-full bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm outline-none"
        />
        <input
          type="number"
          step="0.10"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Precio (€)"
          className="w-full bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm font-mono tabular-nums outline-none"
        />
        <select
          value={aisle}
          onChange={(e) => setAisle(e.target.value)}
          className="w-full bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm outline-none"
        >
          {AISLES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <select
          value={supermarket}
          onChange={(e) => setSupermarket(e.target.value as SupermarketId)}
          className="w-full bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm outline-none"
        >
          {selectedSupermarkets.map((sId) => (
            <option key={sId} value={sId}>
              {SUPERMARKETS[sId].name}
            </option>
          ))}
        </select>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-stone-100 text-stone-700 text-xs font-bold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              const clean = name.trim();
              if (!clean) return;
              onAdd(clean, parseFloat(price) || 0, aisle, supermarket);
            }}
            className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold"
          >
            Añadir
          </button>
        </div>
      </div>
    </div>
  );
};

export const SaveMenuModal: React.FC<{
  kind: 'week' | 'month';
  summaryText?: string;
  onClose: () => void;
  onSave: (name: string) => void;
}> = ({ kind, summaryText, onClose, onSave }) => {
  const isMonth = kind === 'month';
  const defaultTitle = isMonth
    ? `Mes favorito · ${new Date().toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })}`
    : `Semana favorita · ${new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`;
  const [name, setName] = useState('');

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-zinc-900">
              {isMonth ? 'Guardar menú mensual' : 'Guardar menú semanal'}
            </h3>
            {summaryText && <p className="text-xs text-zinc-500 mt-0.5">{summaryText}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="text-zinc-400 hover:text-zinc-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSave(name.trim() || defaultTitle)}
          placeholder={
            isMonth ? 'Ej. Mes ahorro febrero · Batch' : 'Ej. Semana ligera en Airfryer'
          }
          className="w-full bg-zinc-100 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0B6B49]/30"
        />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 min-h-[42px] rounded-xl bg-zinc-100 text-zinc-700 text-xs font-bold hover:bg-zinc-200/70 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSave(name.trim() || defaultTitle)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[42px] rounded-xl bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold transition-colors"
          >
            <Star className="w-3.5 h-3.5 text-amber-300" />
            <span>Guardar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const renderMenuPreview = (state: AppState, menu: WeeklyMenuMap) => {
  const daysWithMeals = DAYS.filter((d) => {
    const slots = menu[d.id];
    return slots && Object.values(slots).some((s) => Boolean(s?.recipeId));
  });

  if (daysWithMeals.length === 0) {
    return <p className="text-xs text-zinc-400 italic">Sin platos registrados.</p>;
  }

  return (
    <div className="space-y-2">
      {daysWithMeals.map((d) => {
        const daySlots = menu[d.id] || {};
        return (
          <div key={d.id} className="bg-white rounded-xl p-2.5 border border-zinc-200/70 space-y-1">
            <div className="text-[11px] font-bold text-[#0B6B49]">{d.full}</div>
            <div className="space-y-1">
              {MEAL_TYPES.map((m) => {
                const entry = daySlots[m.id];
                if (!entry?.recipeId) return null;
                const rec = getRecipe(state, entry.recipeId);
                if (!rec) return null;
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 text-xs text-zinc-700"
                  >
                    <span className="truncate">
                      <span className="text-zinc-400 font-semibold">{m.label}:</span>{' '}
                      <span aria-hidden="true">{rec.emoji}</span> {rec.name}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-zinc-400 shrink-0">
                      {rec.kcal} kcal
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SavedWeeksModal: React.FC<{
  state: AppState;
  onClose: () => void;
  onLoadWeek: (weekId: string) => void;
  onDeleteWeek: (weekId: string) => void;
  onLoadMonth: (monthId: string) => void;
  onDeleteMonth: (monthId: string) => void;
  onAddFavoriteRecipe: (recipeId: string) => void;
  onRemoveFavoriteRecipe: (recipeId: string) => void;
  onOpenFavoriteRecipe?: (recipeId: string) => void;
  onOpenImporter?: () => void;
}> = ({
  state,
  onClose,
  onLoadWeek,
  onDeleteWeek,
  onLoadMonth,
  onDeleteMonth,
  onAddFavoriteRecipe,
  onRemoveFavoriteRecipe,
  onOpenFavoriteRecipe,
  onOpenImporter,
}) => {
  const initialTab: 'weeks' | 'months' | 'recipes' =
    state.savedWeeks.length > 0
      ? 'weeks'
      : state.savedMonths.length > 0
        ? 'months'
        : state.favoriteRecipes.length > 0
          ? 'recipes'
          : 'weeks';

  const [tab, setTab] = useState<'weeks' | 'months' | 'recipes'>(initialTab);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [monthPreviewWeek, setMonthPreviewWeek] = useState<Record<string, number>>({});

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-white sm:rounded-2xl rounded-t-3xl p-5 w-full max-w-xl shadow-2xl max-h-[88vh] flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-zinc-900">Mis Favoritos</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Consulta, revisa y recupera tus menús semanales, mensuales y recetas guardadas
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar favoritos"
            className="text-zinc-400 hover:text-zinc-700 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-tab Segmented Control */}
        <div className="grid grid-cols-3 gap-1 bg-zinc-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setTab('weeks')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              tab === 'weeks' ? 'bg-white text-[#0B6B49] shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            <span>Semanas</span>
            <span className="font-mono tabular-nums text-[11px] opacity-75">
              ({state.savedWeeks.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('months')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              tab === 'months' ? 'bg-white text-[#0B6B49] shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5 shrink-0" />
            <span>Meses</span>
            <span className="font-mono tabular-nums text-[11px] opacity-75">
              ({state.savedMonths.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('recipes')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-all ${
              tab === 'recipes' ? 'bg-white text-[#0B6B49] shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Star className="w-3.5 h-3.5 shrink-0 text-amber-500" />
            <span>Recetas</span>
            <span className="font-mono tabular-nums text-[11px] opacity-75">
              ({state.favoriteRecipes.length})
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
          {tab === 'weeks' && (
            <>
              {state.savedWeeks.length === 0 ? (
                <div className="text-center py-10 space-y-1.5">
                  <p className="text-sm font-semibold text-zinc-700">
                    Aún no has guardado ningún menú semanal
                  </p>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                    Pulsa «Guardar semana» en el panel verde de Mi Semana para conservar tu menú y recuperarlo cuando quieras.
                  </p>
                </div>
              ) : (
                state.savedWeeks.map((w) => {
                  const isOpen = expandedId === w.id;
                  const dishCount =
                    w.summary?.dishCount ??
                    Object.values(w.menu || {}).reduce(
                      (acc, d) => acc + Object.values(d || {}).filter((s) => Boolean(s?.recipeId)).length,
                      0
                    );
                  return (
                    <div
                      key={w.id}
                      className="rounded-xl bg-zinc-50 border border-zinc-200/80 overflow-hidden"
                    >
                      <div className="p-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-zinc-900 truncate">{w.name}</div>
                          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-x-2 mt-0.5">
                            <span>{w.date}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{dishCount} platos</span>
                            {typeof w.summary?.totalCost === 'number' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums font-bold text-[#0B6B49]">
                                  {formatEur(w.summary.totalCost)}
                                </span>
                              </>
                            )}
                            {w.summary?.menuStyle === 'batch' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Batch Cooking</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : w.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-700 text-xs font-bold transition-colors"
                          >
                            <span>{isOpen ? 'Ocultar' : 'Ver'}</span>
                            {isOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onLoadWeek(w.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Recuperar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteWeek(w.id)}
                            aria-label={`Eliminar ${w.name}`}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-2 border-t border-zinc-200/70 bg-zinc-100/50">
                          {renderMenuPreview(state, w.menu)}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </>
          )}

          {tab === 'months' && (
            <>
              {state.savedMonths.length === 0 ? (
                <div className="text-center py-10 space-y-1.5">
                  <p className="text-sm font-semibold text-zinc-700">
                    Aún no has guardado ningún menú mensual
                  </p>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                    Pulsa «Guardar mes» en el panel verde de la pestaña Mes para conservar tus 4 semanas y recuperarlas cuando quieras.
                  </p>
                </div>
              ) : (
                state.savedMonths.map((m) => {
                  const isOpen = expandedId === m.id;
                  const activeWk = monthPreviewWeek[m.id] ?? 0;
                  const totalDishes =
                    m.summary?.dishCount ??
                    (m.weeks || []).reduce(
                      (sum, wk) =>
                        sum +
                        Object.values(wk || {}).reduce(
                          (acc, d) =>
                            acc + Object.values(d || {}).filter((s) => Boolean(s?.recipeId)).length,
                          0
                        ),
                      0
                    );
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl bg-zinc-50 border border-zinc-200/80 overflow-hidden"
                    >
                      <div className="p-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-zinc-900 truncate">{m.name}</div>
                          <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-x-2 mt-0.5">
                            <span>{m.date}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              4 semanas ({totalDishes} platos)
                            </span>
                            {typeof m.summary?.totalCost === 'number' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums font-bold text-[#0B6B49]">
                                  {formatEur(m.summary.totalCost)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isOpen ? null : m.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-700 text-xs font-bold transition-colors"
                          >
                            <span>{isOpen ? 'Ocultar' : 'Ver'}</span>
                            {isOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onLoadMonth(m.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Recuperar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteMonth(m.id)}
                            aria-label={`Eliminar ${m.name}`}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className="px-3.5 pb-3.5 pt-2.5 border-t border-zinc-200/70 bg-zinc-100/50 space-y-2.5">
                          <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl border border-zinc-200/70">
                            {[0, 1, 2, 3].map((wkIdx) => (
                              <button
                                key={wkIdx}
                                type="button"
                                onClick={() =>
                                  setMonthPreviewWeek((prev) => ({ ...prev, [m.id]: wkIdx }))
                                }
                                className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                                  activeWk === wkIdx
                                    ? 'bg-[#0B6B49] text-white'
                                    : 'text-zinc-600 hover:bg-zinc-100'
                                }`}
                              >
                                Semana {wkIdx + 1}
                              </button>
                            ))}
                          </div>
                          {renderMenuPreview(state, m.weeks?.[activeWk] || {})}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </>
          )}

          {tab === 'recipes' && (
            <>
              {onOpenImporter && (
                <button
                  type="button"
                  onClick={onOpenImporter}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#E8F5EF] hover:bg-[#d5ece1] border border-[#0B6B49]/25 text-[#074C34] text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Importar receta desde web, texto o foto</span>
                </button>
              )}

              {state.favoriteRecipes.length === 0 ? (
                <div className="text-center py-8 space-y-1.5">
                  <p className="text-sm font-semibold text-zinc-700">
                    Aún no tienes recetas favoritas
                  </p>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                    Guarda platos desde Buscar IA o importa tus propias recetas para añadirlas a cualquier semana.
                  </p>
                </div>
              ) : (
                state.favoriteRecipes.map((rid) => {
                  const r = getRecipe(state, rid);
                  if (!r) return null;
                  return (
                    <div
                      key={rid}
                      className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/70 flex items-center justify-between gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenFavoriteRecipe?.(rid)}
                        className="min-w-0 flex-1 text-left group"
                      >
                        <div className="text-sm font-bold text-zinc-900 group-hover:text-[#0B6B49] transition-colors truncate">
                          {r.emoji} {r.name}
                        </div>
                        <div className="text-xs text-zinc-500 font-mono tabular-nums mt-0.5">
                          {r.time} min · {r.kcal} kcal · {r.protein}g prot.
                        </div>
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {onOpenFavoriteRecipe && (
                          <button
                            type="button"
                            onClick={() => onOpenFavoriteRecipe(rid)}
                            className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-bold transition-colors"
                          >
                            Ver
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onAddFavoriteRecipe(rid)}
                          className="px-3 py-1.5 rounded-lg bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold transition-colors"
                        >
                          + Semana
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFavoriteRecipe(rid)}
                          aria-label={`Quitar ${r.name} de favoritas`}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const AccountModal: React.FC<{
  user: {
    uid: string;
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  } | null;
  syncing: boolean;
  lastSyncedAt: string | null;
  authBusy: boolean;
  syncError: string | null;
  onClose: () => void;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
}> = ({
  user,
  syncing,
  lastSyncedAt,
  authBusy,
  syncError,
  onClose,
  onSignInGoogle,
  onSignOut,
  onSyncNow,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-stone-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-white sm:rounded-2xl rounded-t-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-xl font-bold text-zinc-900">
              {user ? 'Tu cuenta sincronizada' : 'Sincroniza tus menús'}
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              {user
                ? 'Tus menús, favoritos, despensa y tickets se actualizan en todos tus dispositivos'
                : 'Opcional · Puedes seguir usando CestaLibre sin cuenta en este dispositivo'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cuenta"
            className="text-zinc-400 hover:text-zinc-700 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!user ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#E6F4EE]/70 border border-[#0B6B49]/20 p-4 space-y-2 text-xs text-zinc-700">
              <div className="font-bold text-[#074C34] flex items-center gap-1.5">
                <Cloud className="w-4 h-4 text-[#0B6B49]" />
                <span>¿Qué se sincroniza al iniciar sesión?</span>
              </div>
              <ul className="space-y-1 text-zinc-600 list-disc pl-4">
                <li>Tu menú semanal, tu menú mensual y los platos de Batch Cooking</li>
                <li>Tus semanas y meses guardados en Favoritas y tus recetas creadas con IA</li>
                <li>Tu despensa y el ticket de compra tachado en tiempo real entre PC y móvil</li>
              </ul>
            </div>

            {syncError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {syncError}
              </div>
            )}

            <button
              type="button"
              onClick={onSignInGoogle}
              disabled={authBusy}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 min-h-[46px] rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 text-white text-sm font-bold transition-colors"
            >
              {authBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.94 0 3.51.68 4.75 1.81l3.48-3.48C18.14 1.44 15.36 0 12 0 7.31 0 3.25 2.69 1.28 6.6l4.06 3.15C6.31 6.9 8.92 5.04 12 5.04z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-1.99 3.72-4.92 3.72-8.69z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.34 14.25a7.17 7.17 0 0 1 0-4.5L1.28 6.6a12.01 12.01 0 0 0 0 10.8l4.06-3.15z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-3.08 0-5.69-1.86-6.66-4.71l-4.06 3.15C3.25 21.31 7.31 24 12 24z"
                  />
                </svg>
              )}
              <span>{authBusy ? 'Conectando...' : 'Continuar con Google'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 text-xs font-semibold text-zinc-500 hover:text-zinc-800 transition-colors"
            >
              Seguir sin cuenta (solo en este dispositivo)
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80">
              {user.photoURL && isSafeHttpUrl(user.photoURL) ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Avatar'}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-[#0B6B49] text-white font-bold flex items-center justify-center shrink-0">
                  {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-zinc-900 truncate">
                  {user.displayName || 'Usuario CestaLibre'}
                </div>
                <div className="text-xs text-zinc-500 truncate">{user.email}</div>
                <div className="text-[11px] font-semibold text-[#0B6B49] mt-0.5 flex items-center gap-1">
                  {syncing ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Sincronizando cambios...</span>
                    </>
                  ) : (
                    <>
                      <Cloud className="w-3 h-3" />
                      <span>
                        Nube activa
                        {lastSyncedAt ? ` · ${formatSyncTime(lastSyncedAt)}` : ''}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {syncError && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {syncError}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncing}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[42px] rounded-xl bg-[#E6F4EE] hover:bg-[#d5ece1] disabled:opacity-60 text-[#074C34] text-xs font-bold transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>Guardar ahora</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 min-h-[42px] rounded-xl bg-zinc-100 hover:bg-red-50 hover:text-red-700 text-zinc-700 text-xs font-bold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Cerrar sesión</span>
              </button>
            </div>
            <p className="text-[11px] text-zinc-400 text-center">
              Si cierras sesión, tus menús locales seguirán guardados en este navegador.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

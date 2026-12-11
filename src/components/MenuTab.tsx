import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  ExternalLink,
  Globe,
  Layers,
  Loader2,
  Lock,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { APPLIANCES, DAYS, MEAL_TYPES, SUPERMARKETS } from '../data/catalog';
import type { AppState, DayId, MealId, MenuStyle, WeeklyData } from '../types';
import {
  formatEur,
  formatQty,
  formatSyncTime,
  getDishBreakdown,
  getRecipe,
  isSafeHttpUrl,
} from '../utils/pricing';

interface MenuTabProps {
  state: AppState;
  data: WeeklyData;
  aiBusySlot: string | null;
  priceSyncing: boolean;
  priceSyncError: string | null;
  showTicket: boolean;
  ticketContent: React.ReactNode;
  onToggleTicket: () => void;
  onSelectDay: (day: DayId) => void;
  onToggleViewMode: () => void;
  onSwitchMenuStyle: (style: MenuStyle, batchDays?: 2 | 3 | 4) => void;
  onToggleStrictKcal: (strict: boolean) => void;
  onToggleQuickTime: () => void;
  onOpenConfig: (subTab?: 'budget' | 'kitchen' | 'exclude') => void;
  onOpenSaveWeek: () => void;
  onSyncLivePrices: (force: boolean) => void;
  onEnforceBudget: () => void;
  onReplaceWithAI: (dayId: DayId, mealId: MealId) => void;
  onSwapQuick: (dayId: DayId, mealId: MealId) => void;
  onOpenCooking: (dayId: DayId, mealId: MealId) => void;
}

export const MenuTab: React.FC<MenuTabProps> = ({
  state,
  data,
  aiBusySlot,
  priceSyncing,
  priceSyncError,
  showTicket,
  ticketContent,
  onToggleTicket,
  onSelectDay,
  onToggleViewMode,
  onSwitchMenuStyle,
  onToggleStrictKcal,
  onToggleQuickTime,
  onOpenConfig,
  onOpenSaveWeek,
  onSyncLivePrices,
  onEnforceBudget,
  onReplaceWithAI,
  onSwapQuick,
  onOpenCooking,
}) => {
  const [expandedDishes, setExpandedDishes] = useState<Record<string, boolean>>({});
  const cfg = state.config;
  const pendingTicketCount = Math.max(0, data.buyableCount - data.checkedCount);

  const budgetPct = Math.min(100, Math.round((data.ticketTotal / Math.max(1, cfg.budget)) * 100));
  const overBudget = data.ticketTotal > cfg.budget + 0.005;
  const remaining = Math.max(0, cfg.budget - data.ticketTotal);
  const barColor = overBudget ? 'bg-red-400' : budgetPct > 90 ? 'bg-amber-300' : 'bg-emerald-300';

  const avgDishCost =
    data.totalDishesCount > 0 ? data.totalRealConsumedCost / data.totalDishesCount : 0;
  const avgDayPersonCost =
    data.totalRealConsumedCost / Math.max(1, cfg.days.length) / Math.max(1, cfg.diners);

  const daysToShow = state.menuViewMode === 'week' ? cfg.days : [state.selectedDay];
  const superNames = cfg.selectedSupermarkets.map((s) => SUPERMARKETS[s].name).join(' + ');

  const toggleDish = (key: string) =>
    setExpandedDishes((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      {/* Vibrant Botanical Top Overview Panel */}
      <section className="hero-botanical text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-emerald-100/90">
              {superNames} · {cfg.diners} {cfg.diners === 1 ? 'comensal' : 'comensales'}
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 mt-1">
              <span className="font-display font-mono tabular-nums text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {formatEur(data.ticketTotal)}
              </span>
              <span className="font-mono tabular-nums text-sm font-semibold text-emerald-200/80">
                / {cfg.budget} € presupuesto máx.
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs">
              {overBudget ? (
                <span className="inline-flex items-center gap-1 text-amber-200 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  Supera tu límite en {formatEur(data.ticketTotal - cfg.budget)}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-100 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  Dentro de tu presupuesto · margen libre de{' '}
                  <strong className="font-mono tabular-nums text-white">{formatEur(remaining)}</strong>
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {overBudget && (
              <button
                type="button"
                onClick={onEnforceBudget}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-extrabold whitespace-nowrap shadow-xs transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Ajustar a {cfg.budget} €</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTicket}
              className={`inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl text-xs font-extrabold whitespace-nowrap shadow-xs transition-all ${
                showTicket
                  ? 'bg-white text-[#074C34] hover:bg-emerald-50'
                  : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
              }`}
            >
              {showTicket ? (
                <>
                  <CalendarDays className="w-3.5 h-3.5" />
                  <span>Ver menú semanal</span>
                </>
              ) : (
                <>
                  <ReceiptText className="w-3.5 h-3.5" />
                  <span>
                    Ticket{' '}
                    <span className="font-mono tabular-nums">
                      ({pendingTicketCount > 0 ? pendingTicketCount : data.buyableCount})
                    </span>
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSaveWeek}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/15 text-xs font-bold whitespace-nowrap transition-colors"
            >
              <Star className="w-3.5 h-3.5 text-amber-300" />
              <span>Guardar semana</span>
            </button>

            <button
              type="button"
              onClick={() => onSyncLivePrices(true)}
              disabled={priceSyncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${priceSyncing ? 'animate-spin' : ''}`} />
              <span>{priceSyncing ? 'Sincronizando...' : 'Precios en vivo'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenConfig('budget')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-white/95 text-[#074C34] hover:bg-white text-xs font-bold whitespace-nowrap transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Ajustar plan</span>
            </button>
          </div>
        </div>

        {/* Budget Progress Bar */}
        <div className="w-full h-2.5 bg-black/20 rounded-full overflow-hidden">
          <div
            className={`h-full ${barColor} rounded-full transition-all duration-300`}
            style={{ width: `${budgetPct}%` }}
          />
        </div>

        {/* Metrics & Live Price Sync Status */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="bg-white/[0.08] border border-white/[0.12] backdrop-blur-md rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-emerald-100/80">Coste real platos</div>
            <div className="font-mono tabular-nums text-base font-bold text-white mt-0.5">
              {formatEur(data.totalRealConsumedCost)}
            </div>
          </div>
          <div className="bg-white/[0.08] border border-white/[0.12] backdrop-blur-md rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-emerald-100/80">Media por plato</div>
            <div className="font-mono tabular-nums text-base font-bold text-white mt-0.5">
              {formatEur(avgDishCost)}
            </div>
          </div>
          <div className="bg-white/[0.08] border border-white/[0.12] backdrop-blur-md rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-emerald-100/80">Día por persona</div>
            <div className="font-mono tabular-nums text-base font-bold text-white mt-0.5">
              {formatEur(avgDayPersonCost)}
            </div>
          </div>
          <div className="bg-white/[0.08] border border-white/[0.12] backdrop-blur-md rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-emerald-100/80">Precios en vivo</div>
            <div className="text-sm font-bold text-amber-300 mt-0.5 font-mono tabular-nums">
              {data.liveSyncedCount}/{data.items.length}{' '}
              <span className="font-sans font-normal text-[11px] text-emerald-100/80">
                · {formatSyncTime(state.lastPriceSyncAt)}
              </span>
            </div>
          </div>
        </div>

        {priceSyncError && (
          <div className="text-xs text-amber-100 bg-black/25 border border-amber-300/40 rounded-xl px-3.5 py-2.5">
            Aviso de sincronización: {priceSyncError}
          </div>
        )}

        {cfg.veggieMode === 'puree_sauce' && (
          <div className="flex items-center justify-between gap-2 text-xs text-amber-100 bg-black/20 border border-white/15 rounded-xl px-3.5 py-2">
            <span>
              Modo Verduras sin Textura activo: solo purés, cremas y salsas trituradas sin trozos.
            </span>
            <button
              type="button"
              onClick={() => onOpenConfig('kitchen')}
              className="font-bold text-amber-300 underline whitespace-nowrap shrink-0"
            >
              Cambiar
            </button>
          </div>
        )}
      </section>

      {showTicket ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-zinc-900">
              Ticket de compra semanal ·{' '}
              <span className="font-mono tabular-nums text-[#0B6B49]">
                {data.buyableCount} productos
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleTicket}
              className="text-xs font-bold text-[#0B6B49] hover:text-[#074C34] underline underline-offset-4"
            >
              ← Volver al menú semanal
            </button>
          </div>
          {ticketContent}
        </div>
      ) : (
        <>
          {/* Quick Mode Switcher: Varied Daily vs Batch Cooking / Tuppers */}
          <div className="surface-card rounded-2xl p-3 sm:px-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-stone-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onSwitchMenuStyle('varied')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                cfg.menuStyle !== 'batch'
                  ? 'bg-white text-[#0F7650] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>Platos variados</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchMenuStyle('batch', cfg.batchDaysPerDish || 3)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                cfg.menuStyle === 'batch'
                  ? 'bg-white text-[#0F7650] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Batch Cooking / Tuppers</span>
            </button>
          </div>

          {cfg.menuStyle === 'batch' && (
            <div className="inline-flex items-center gap-1 bg-[#E8F5EF] p-1 rounded-xl">
              {([2, 3, 4] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onSwitchMenuStyle('batch', d)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold font-mono tabular-nums transition-colors ${
                    cfg.batchDaysPerDish === d
                      ? 'bg-[#0F7650] text-white'
                      : 'text-[#0F7650] hover:bg-white/70'
                  }`}
                >
                  {d} días
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          {cfg.dietMode && (
            <div className="inline-flex items-center gap-1.5 bg-zinc-100 p-1 rounded-xl">
              <span className="px-2 font-mono tabular-nums font-bold text-zinc-700 text-[11px]">
                {cfg.targetKcal} kcal:
              </span>
              <button
                type="button"
                onClick={() => onToggleStrictKcal(true)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all ${
                  cfg.strictKcalLimit
                    ? 'bg-[#0B6B49] text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Lock className="w-3 h-3" />
                <span>Estricto</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleStrictKcal(false)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all ${
                  !cfg.strictKcalLimit
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Compass className="w-3 h-3" />
                <span>Orientativo</span>
              </button>
            </div>
          )}
            <button
              type="button"
              onClick={onToggleQuickTime}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                cfg.maxCookTime === 15
                  ? 'bg-[#0B6B49] border-[#0B6B49] text-white shadow-xs'
                  : 'bg-white border-zinc-200/80 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>≤ 15 min</span>
            </button>
          <span>
            {cfg.menuStyle === 'batch'
              ? `Tandas x${cfg.diners * (cfg.batchDaysPerDish || 3)} rac. (${cfg.batchDaysPerDish || 3}d)`
              : '0 platos repetidos en la semana'}
          </span>
        </div>
      </div>

      {/* Day Selector Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {DAYS.filter((d) => cfg.days.includes(d.id)).map((d) => {
            const active = state.menuViewMode === 'day' && state.selectedDay === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectDay(d.id)}
                className={`min-w-[44px] h-11 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#0F7650] text-white shadow-xs'
                    : 'bg-white text-stone-600 border border-stone-200/80 hover:bg-stone-50'
                }`}
              >
                <span className="sm:hidden">{d.letter}</span>
                <span className="hidden sm:inline">{d.short}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleViewMode}
            className={`px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
              state.menuViewMode === 'week'
                ? 'bg-[#0B6B49] text-white'
                : 'bg-white text-zinc-700 border border-zinc-200/80 hover:bg-zinc-50'
            }`}
          >
            {state.menuViewMode === 'week' ? 'Ver por día' : 'Ver semana completa'}
          </button>
        </div>
      </div>

      {/* Days & Meal Cards */}
      <div className="space-y-8">
        {daysToShow.map((dayId) => {
          const dayObj = DAYS.find((d) => d.id === dayId);
          if (!dayObj) return null;
          const dayMeals = state.weeklyMenu[dayId] || {};
          let dayCost = 0;
          let dayKcal = 0;
          let dayProtein = 0;
          for (const m of cfg.meals) {
            const r = dayMeals[m] ? getRecipe(state, dayMeals[m]!.recipeId) : null;
            if (r) {
              dayCost += getDishBreakdown(state, r).totalCost;
              dayKcal += r.kcal;
              dayProtein += r.protein || 0;
            }
          }

          const dayOverKcal = cfg.dietMode && dayKcal > cfg.targetKcal;

          return (
            <div key={dayId} className="space-y-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-900/[0.08] pb-2.5">
                <h2 className="font-display text-xl font-bold text-zinc-900">{dayObj.full}</h2>
                <div className="text-xs font-medium text-zinc-500 font-mono tabular-nums flex flex-wrap items-center gap-x-2">
                  <span>{formatEur(dayCost)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-zinc-700 font-semibold">{dayProtein}g prot.</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      cfg.dietMode
                        ? dayOverKcal
                          ? 'text-amber-700 font-bold'
                          : 'text-[#0B6B49] font-bold'
                        : ''
                    }
                  >
                    {dayKcal} kcal/pers.
                  </span>
                  {cfg.dietMode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans text-[11px] font-semibold">
                        {dayOverKcal
                          ? `+${dayKcal - cfg.targetKcal} kcal (${cfg.strictKcalLimit ? 'tope estricto' : 'orientativo'})`
                          : cfg.strictKcalLimit
                            ? `Bajo límite ${cfg.targetKcal} kcal`
                            : `Obj. ${cfg.targetKcal} kcal`}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {cfg.meals.map((mealId) => {
                  const mealObj = MEAL_TYPES.find((m) => m.id === mealId);
                  const entry = dayMeals[mealId];
                  const recipe = entry ? getRecipe(state, entry.recipeId) : null;
                  if (!entry || !recipe || !mealObj) return null;

                  const dishKey = `${dayId}_${mealId}`;
                  const expanded = !!expandedDishes[dishKey];
                  const breakdown = getDishBreakdown(state, recipe);
                  const appInfo = APPLIANCES[recipe.appliance] || APPLIANCES.sin_fuego;
                  const isBusy = aiBusySlot === dishKey;
                  const isSmoothVeggie = ['puree', 'sauce', 'hidden'].includes(
                    recipe.veggieStyle
                  );

                  return (
                    <article
                      key={dishKey}
                      className={`surface-card card-interactive rounded-2xl p-5 flex flex-col justify-between ${
                        entry.cooked ? 'border-emerald-300 bg-emerald-50/25' : ''
                      }`}
                    >
                      <div>
                        {/* Header row: crisp icon tile + kicker + price */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className="w-10 h-10 rounded-xl bg-zinc-100/90 flex items-center justify-center text-xl shrink-0"
                              aria-hidden="true"
                            >
                              {recipe.emoji}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-zinc-500">
                                <span className="text-[#0B6B49] font-bold">{mealObj.label}</span>
                                {entry.batchTotalDays && entry.batchTotalDays > 1 && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span
                                      className={
                                        entry.batchRole === 'cook'
                                          ? 'text-amber-700 font-bold'
                                          : 'text-sky-700 font-bold'
                                      }
                                    >
                                      {entry.batchRole === 'cook'
                                        ? `Cocinar tanda (x${cfg.diners * entry.batchTotalDays} rac. · ${entry.batchTotalDays}d)`
                                        : `Tupper listo · día ${entry.batchDayIndex || 2}/${entry.batchTotalDays}`}
                                    </span>
                                  </>
                                )}
                                {entry.cooked && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                      <Check className="w-3.5 h-3.5" /> Cocinado
                                    </span>
                                  </>
                                )}
                              </div>
                              <h3 className="text-base font-bold text-zinc-900 leading-snug mt-0.5">
                                {recipe.name}
                              </h3>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="font-mono tabular-nums text-base font-extrabold text-[#0B6B49]">
                              {formatEur(breakdown.totalCost)}
                            </div>
                            {cfg.diners > 1 && (
                              <div className="font-mono tabular-nums text-[11px] text-zinc-400">
                                {formatEur(breakdown.costPerPerson)}/pers.
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Clean unboxed inline metadata (Zero-Pill Discipline) */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 mt-3">
                          <span className="font-mono tabular-nums">{recipe.time} min</span>
                          <span aria-hidden="true">·</span>
                          <span>{appInfo.short}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{recipe.kcal} kcal</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{recipe.protein} g prot.</span>
                          {isSmoothVeggie && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 font-semibold">
                                Verdura en puré/salsa
                              </span>
                            </>
                          )}
                          {recipe.isAI && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-sky-700 font-semibold">Receta IA</span>
                            </>
                          )}
                        </div>

                        {isSafeHttpUrl(recipe.sourceUrl) && (
                          <a
                            href={recipe.sourceUrl!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-sky-700 hover:underline mt-1.5 max-w-full truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              Fuente: {recipe.sourceTitle || 'Ver receta original'}
                            </span>
                          </a>
                        )}

                        {/* Expandable Ingredients Breakdown */}
                        <div className="mt-4 pt-3 border-t border-stone-100">
                          <button
                            type="button"
                            onClick={() => toggleDish(dishKey)}
                            className="w-full flex items-center justify-between text-xs font-bold text-stone-700 hover:text-[#0F7650] py-1 transition-colors"
                          >
                            <span>
                              Ver {breakdown.lines.length} ingredientes y costes ({cfg.diners}{' '}
                              pers.)
                            </span>
                            {expanded ? (
                              <ChevronUp className="w-4 h-4 text-stone-400" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-stone-400" />
                            )}
                          </button>

                          {expanded && (
                            <div className="mt-2.5 space-y-2 pt-2 border-t border-stone-100">
                              {breakdown.lines.map((line) => {
                                const supInfo = SUPERMARKETS[line.superId];
                                return (
                                  <div
                                    key={line.ing.id}
                                    className="flex items-center justify-between gap-3 text-xs py-1"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="font-semibold text-stone-900">
                                        <span className="font-mono tabular-nums text-[#0F7650]">
                                          {formatQty(line.scaledQty, line.ing.unit)}
                                        </span>{' '}
                                        {line.productName || line.ing.name}
                                      </div>
                                      <div className="text-[11px] text-stone-500 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                                        <span
                                          className="inline-block w-2 h-2 rounded-full shrink-0"
                                          style={{ backgroundColor: supInfo.color }}
                                          aria-hidden="true"
                                        />
                                        <span className="font-semibold text-stone-700">
                                          {supInfo.name}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-mono tabular-nums">
                                          {formatEur(line.packPrice)}
                                        </span>
                                        <span>/ {line.packLabel}</span>
                                        {line.priceOrigin === 'live' && (
                                          <span className="text-[#0F7650] font-semibold">· En vivo</span>
                                        )}
                                        {line.priceOrigin === 'manual' && <span>· Manual</span>}
                                        {line.inPantry && <span>· En despensa</span>}
                                      </div>
                                    </div>
                                    <span className="font-mono tabular-nums font-bold text-stone-900 shrink-0">
                                      {formatEur(line.propCost)}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-12 gap-2 mt-4 pt-3 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => onOpenCooking(dayId, mealId)}
                          className="col-span-6 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[42px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold whitespace-nowrap shadow-xs transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          <span>Ver receta</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSwapQuick(dayId, mealId)}
                          className="col-span-3 inline-flex items-center justify-center gap-1 py-2.5 px-2 min-h-[42px] rounded-xl bg-stone-100 hover:bg-stone-200/70 text-stone-800 text-xs font-bold whitespace-nowrap transition-colors"
                          title="Cambiar plato rápidamente manteniendo tu presupuesto"
                        >
                          <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                          <span>Otro</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onReplaceWithAI(dayId, mealId)}
                          disabled={!!aiBusySlot}
                          className="col-span-3 inline-flex items-center justify-center gap-1 py-2.5 px-2 min-h-[42px] rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap transition-colors"
                          title="Buscar otra receta en internet con IA"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <>
                              <Globe className="w-3.5 h-3.5 shrink-0" />
                              <span>IA</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
};

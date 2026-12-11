import React, { useState } from 'react';
import {
  BookOpen,
  CalendarRange,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Layers,
  Loader2,
  Plus,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { APPLIANCES, DAYS, MEAL_TYPES, SUPERMARKETS } from '../data/catalog';
import type { AppState, DayId, MealId, MenuStyle, SupermarketId, TicketItem } from '../types';
import {
  formatEur,
  formatQty,
  formatSyncTime,
  getDishBreakdown,
  getRecipe,
  isSafeHttpUrl,
  type MonthlyData,
} from '../utils/pricing';

interface MonthTabProps {
  state: AppState;
  monthlyData: MonthlyData;
  isSyncingPrices: boolean;
  onSelectWeek: (weekIdx: number) => void;
  onGenerateMonth: () => void;
  onSwitchMenuStyle: (style: MenuStyle, batchDays?: 2 | 3 | 4) => void;
  onEnforceMonthlyBudget: () => void;
  onSyncPrices: () => void;
  onOpenRecipe: (
    recipeId: string,
    batchMeta?: { batchTotalDays?: number; batchRole?: 'cook' | 'reheat'; batchDayIndex?: number }
  ) => void;
  onSwapMonthDish: (weekIdx: number, dayId: DayId, mealId: MealId) => void;
  onToggleMonthItemCheck: (ingId: string) => void;
  onOpenSwitchSuper: (ingId: string) => void;
  onCopyWeekToActive: (weekIdx: number) => void;
  onOpenSaveMonth: () => void;
  onCopyMonthWhatsApp: () => void;
  onOpenAddManual: () => void;
  onToggleManualItem: (id: string) => void;
  onRemoveManualItem: (id: string) => void;
}

const ProductThumb: React.FC<{ imageUrl?: string | null; alt: string }> = ({ imageUrl, alt }) => {
  const [failed, setFailed] = useState(false);
  if (!imageUrl || failed || !isSafeHttpUrl(imageUrl)) return null;
  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-10 h-10 rounded-lg object-contain bg-white border border-stone-200/80 p-0.5 shrink-0"
    />
  );
};

export const MonthTab: React.FC<MonthTabProps> = ({
  state,
  monthlyData,
  isSyncingPrices,
  onSelectWeek,
  onGenerateMonth,
  onSwitchMenuStyle,
  onEnforceMonthlyBudget,
  onSyncPrices,
  onOpenRecipe,
  onSwapMonthDish,
  onToggleMonthItemCheck,
  onOpenSwitchSuper,
  onCopyWeekToActive,
  onOpenSaveMonth,
  onCopyMonthWhatsApp,
  onOpenAddManual,
  onToggleManualItem,
  onRemoveManualItem,
}) => {
  const cfg = state.config;
  const monthlyBudget = cfg.budget * 4;
  const overBudget = monthlyData.ticketTotal > monthlyBudget + 0.005;
  const pct = Math.min(100, Math.round((monthlyData.ticketTotal / Math.max(1, monthlyBudget)) * 100));
  const activeWeekIdx = Math.max(0, Math.min(3, state.selectedMonthWeek || 0));

  const [sectionView, setSectionView] = useState<'calendar' | 'ticket'>('calendar');
  const [selectedDay, setSelectedDay] = useState<DayId>(cfg.days[0] || 'lun');
  const [ticketGroupBy, setTicketGroupBy] = useState<'supermarket' | 'aisle'>('supermarket');
  const [onlyPending, setOnlyPending] = useState(false);
  const [expandedIngs, setExpandedIngs] = useState<Record<string, boolean>>({});

  const effectiveDay = cfg.days.includes(selectedDay) ? selectedDay : cfg.days[0] || 'lun';
  const currentWeekMenu = state.monthlyMenu?.[activeWeekIdx] || {};
  const hasMonthMenu =
    Array.isArray(state.monthlyMenu) &&
    state.monthlyMenu.length === 4 &&
    monthlyData.totalDishesCount > 0;

  const toggleExpanded = (ingId: string) =>
    setExpandedIngs((prev) => ({ ...prev, [ingId]: !prev[ingId] }));

  // Build grouped ticket sections
  const buyableItems = monthlyData.items.filter((i) => !i.inPantry && (!onlyPending || !i.checked));
  const groupedSections: Array<{ key: string; title: string; color?: string; items: TicketItem[]; subtotal: number }> = [];

  if (ticketGroupBy === 'supermarket') {
    const bySuper = new Map<SupermarketId, TicketItem[]>();
    for (const it of buyableItems) {
      const list = bySuper.get(it.superId) || [];
      list.push(it);
      bySuper.set(it.superId, list);
    }
    for (const [sId, list] of bySuper.entries()) {
      const sup = SUPERMARKETS[sId];
      list.sort((a, b) => a.ing.aisle.localeCompare(b.ing.aisle));
      groupedSections.push({
        key: sId,
        title: sup?.name || sId,
        color: sup?.color,
        items: list,
        subtotal: list.reduce((acc, x) => acc + x.lineTotal, 0),
      });
    }
    groupedSections.sort((a, b) => b.subtotal - a.subtotal);
  } else {
    const byAisle = new Map<string, TicketItem[]>();
    for (const it of buyableItems) {
      const list = byAisle.get(it.ing.aisle) || [];
      list.push(it);
      byAisle.set(it.ing.aisle, list);
    }
    for (const [aisle, list] of byAisle.entries()) {
      groupedSections.push({
        key: aisle,
        title: aisle,
        items: list,
        subtotal: list.reduce((acc, x) => acc + x.lineTotal, 0),
      });
    }
    groupedSections.sort((a, b) => a.title.localeCompare(b.title));
  }

  const storeTotals = Object.entries(monthlyData.superFullTotals)
    .filter(([, val]) => typeof val === 'number')
    .map(([id, val]) => ({ id: id as SupermarketId, total: val as number }))
    .sort((a, b) => a.total - b.total);

  return (
    <div className="space-y-6">
      {/* Monthly Overview Hero Card */}
      <section className="hero-botanical text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
              <CalendarRange className="w-3.5 h-3.5 text-amber-300" />
              <span>
                Planificación mensual completa · 4 semanas ({monthlyData.plannedDaysCount} días · {cfg.diners}{' '}
                {cfg.diners === 1 ? 'persona' : 'personas'})
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Menú y ticket total del mes
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90">
              {hasMonthMenu
                ? `${monthlyData.totalDishesCount} platos planificados (${monthlyData.uniqueDishesCount} recetas distintas) respetando tus días seleccionados.`
                : 'Genera 4 semanas completas sin repetir siempre lo mismo y calcula el ticket real de compra del mes entero.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasMonthMenu && (
              <button
                type="button"
                onClick={() =>
                  setSectionView((v) => (v === 'ticket' ? 'calendar' : 'ticket'))
                }
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-extrabold whitespace-nowrap shadow-xs transition-all ${
                  sectionView === 'ticket'
                    ? 'bg-white text-[#074C34] hover:bg-emerald-50'
                    : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
                }`}
              >
                {sectionView === 'ticket' ? (
                  <>
                    <CalendarRange className="w-4 h-4" />
                    <span>Ver menú del mes</span>
                  </>
                ) : (
                  <>
                    <ReceiptText className="w-4 h-4" />
                    <span>
                      Ticket del mes{' '}
                      <span className="font-mono tabular-nums">({monthlyData.buyableCount})</span>
                    </span>
                  </>
                )}
              </button>
            )}

            {hasMonthMenu && (
              <button
                type="button"
                onClick={onOpenSaveMonth}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/15 whitespace-nowrap transition-colors"
              >
                <Star className="w-4 h-4 text-amber-300" />
                <span>Guardar mes</span>
              </button>
            )}

            <button
              type="button"
              onClick={onGenerateMonth}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-extrabold whitespace-nowrap shadow-sm transition-colors ${
                hasMonthMenu
                  ? 'bg-white/95 hover:bg-white text-[#074C34]'
                  : 'bg-amber-400 hover:bg-amber-300 text-stone-950'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{hasMonthMenu ? 'Regenerar mes' : 'Generar mes completo'}</span>
            </button>

            <button
              type="button"
              onClick={onSyncPrices}
              disabled={isSyncingPrices}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/15 whitespace-nowrap transition-colors disabled:opacity-60"
            >
              {isSyncingPrices ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>Precios en vivo</span>
            </button>
          </div>
        </div>

        {/* Monthly Budget + Ticket KPIs */}
        {hasMonthMenu && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-3 border-t border-white/15">
            <div className="md:col-span-5 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-100">
                  Ticket total compra del mes
                </span>
                <span className="text-xs text-emerald-200 font-mono tabular-nums">
                  Tope mes: {formatEur(monthlyBudget)}
                </span>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono tabular-nums text-3xl sm:text-4xl font-extrabold text-white">
                  {formatEur(monthlyData.ticketTotal)}
                </span>
                <span className="text-xs font-mono tabular-nums text-emerald-200">
                  ({formatEur(monthlyData.ticketTotal / 4)}/sem)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/25 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    overBudget ? 'bg-amber-400' : 'bg-emerald-300'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-emerald-100">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  {overBudget
                    ? `Excede en ${formatEur(monthlyData.ticketTotal - monthlyBudget)}`
                    : `Dentro del presupuesto mensual (${formatEur(monthlyBudget - monthlyData.ticketTotal)} de margen)`}
                </span>
                {overBudget && (
                  <button
                    type="button"
                    onClick={onEnforceMonthlyBudget}
                    className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-[11px] transition-colors"
                  >
                    Ajustar mes a {monthlyBudget} €
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                <div className="text-[11px] text-emerald-100/80 font-semibold">Coste / persona / día</div>
                <div className="font-mono tabular-nums text-lg font-extrabold text-white mt-0.5">
                  {formatEur(
                    monthlyData.ticketTotal /
                      Math.max(1, monthlyData.plannedDaysCount * cfg.diners)
                  )}
                </div>
                <div className="text-[11px] text-emerald-200 mt-0.5">
                  Consumo real: {formatEur(monthlyData.totalRealConsumedCost)}
                </div>
              </div>

              <div className="rounded-xl bg-white/10 border border-white/15 p-3">
                <div className="text-[11px] text-emerald-100/80 font-semibold">Variedad del mes</div>
                <div className="font-mono tabular-nums text-lg font-extrabold text-amber-300 mt-0.5">
                  {monthlyData.uniqueDishesCount} recetas
                </div>
                <div className="text-[11px] text-emerald-200 mt-0.5">
                  en {monthlyData.totalDishesCount} tomas totales
                </div>
              </div>

              <div className="rounded-xl bg-white/10 border border-white/15 p-3 col-span-2 sm:col-span-1">
                <div className="text-[11px] text-emerald-100/80 font-semibold">Ahorro cesta mes</div>
                <div className="font-mono tabular-nums text-lg font-extrabold text-emerald-300 mt-0.5">
                  {formatEur(monthlyData.savingsVsWorst)}
                </div>
                <div className="text-[11px] text-emerald-200 mt-0.5">
                  Sync: {formatSyncTime(state.lastPriceSyncAt)}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {!hasMonthMenu ? (
        <div className="bg-white rounded-2xl p-8 border border-stone-200/80 text-center space-y-4">
          <div className="text-4xl" aria-hidden="true">
            📅
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Planifica todo el mes en un clic
            </h2>
            <p className="text-sm text-stone-500 max-w-md mx-auto">
              Generaremos 4 semanas completas usando solo los días ({cfg.days.length}/semana) y
              electrodomésticos que has configurado, junto con el ticket total de compra del mes.
            </p>
          </div>
          <button
            type="button"
            onClick={onGenerateMonth}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-sm font-bold transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generar menú del mes completo</span>
          </button>
        </div>
      ) : (
        <>
          {/* Quick Mode Switcher for Monthly Plan */}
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
                  <span>Máxima variedad</span>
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

            <div className="text-xs text-stone-500">
              {cfg.menuStyle === 'batch'
                ? `Tandas de x${cfg.diners * (cfg.batchDaysPerDish || 3)} raciones (${cfg.batchDaysPerDish || 3} días por plato)`
                : '0 platos repetidos por semana · máxima rotación a lo largo del mes'}
            </div>
          </div>

          {/* Contextual Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {sectionView === 'calendar' ? (
              <>
                <div className="text-sm font-bold text-zinc-900">
                  Calendario mensual · <span className="text-[#0B6B49]">4 semanas</span>
                </div>
                <button
                  type="button"
                  onClick={() => onCopyWeekToActive(activeWeekIdx)}
                  className="text-xs font-bold text-[#0B6B49] hover:text-[#074C34] underline underline-offset-4"
                >
                  Usar Semana {activeWeekIdx + 1} como mi semana activa →
                </button>
              </>
            ) : (
              <>
                <div className="text-sm font-bold text-zinc-900">
                  Ticket total del mes ·{' '}
                  <span className="font-mono tabular-nums text-[#0B6B49]">
                    {monthlyData.buyableCount} productos
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSectionView('calendar')}
                  className="text-xs font-bold text-[#0B6B49] hover:text-[#074C34] underline underline-offset-4"
                >
                  ← Volver al calendario del mes
                </button>
              </>
            )}
          </div>

          {sectionView === 'calendar' ? (
            <div className="space-y-5">
              {/* 4-Week Selector Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((wIdx) => {
                  const active = activeWeekIdx === wIdx;
                  const sub = monthlyData.weekSubtotals[wIdx] || 0;
                  return (
                    <button
                      key={wIdx}
                      type="button"
                      onClick={() => onSelectWeek(wIdx)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'bg-[#E8F5EF] border-[#0F7650] shadow-xs'
                          : 'bg-white border-stone-200/80 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-bold ${
                            active ? 'text-[#0F7650]' : 'text-stone-900'
                          }`}
                        >
                          Semana {wIdx + 1}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-bold text-stone-600">
                          ~{formatEur(sub)}
                        </span>
                      </div>
                      <div className="text-[11px] text-stone-500 mt-1">
                        {cfg.days.length} días · {cfg.days.length * cfg.meals.length} platos
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Day Strip for Active Week + Daily Macro Readout */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {DAYS.filter((d) => cfg.days.includes(d.id)).map((d) => {
                    const active = effectiveDay === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDay(d.id)}
                        className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-colors ${
                          active
                            ? 'bg-[#0B6B49] text-white shadow-xs'
                            : 'bg-white text-zinc-700 border border-zinc-200/80 hover:bg-zinc-50'
                        }`}
                      >
                        {d.full}
                      </button>
                    );
                  })}
                </div>
                {(() => {
                  let dKcal = 0;
                  let dProt = 0;
                  for (const mId of cfg.meals) {
                    const sl = currentWeekMenu[effectiveDay]?.[mId];
                    const rec = sl ? getRecipe(state, sl.recipeId) : null;
                    if (rec) {
                      dKcal += rec.kcal;
                      dProt += rec.protein || 0;
                    }
                  }
                  return (
                    <div className="text-xs font-mono tabular-nums text-zinc-500 flex items-center gap-2">
                      <span className="font-bold text-zinc-800">{dProt}g prot.</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-[#0B6B49]">{dKcal} kcal/pers.</span>
                    </div>
                  );
                })()}
              </div>

              {/* Dishes of Active Week + Selected Day */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cfg.meals.map((mealId) => {
                  const mealMeta = MEAL_TYPES.find((m) => m.id === mealId);
                  const slot = currentWeekMenu[effectiveDay]?.[mealId];
                  const recipe = slot ? getRecipe(state, slot.recipeId) : null;
                  if (!recipe) return null;
                  const breakdown = getDishBreakdown(state, recipe);
                  const appInfo = APPLIANCES[recipe.appliance] || APPLIANCES.sin_fuego;

                  return (
                    <article
                      key={`${activeWeekIdx}_${effectiveDay}_${mealId}`}
                      className="surface-card card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="font-bold text-[#0B6B49] tracking-wide">
                              {mealMeta?.label} · Sem. {activeWeekIdx + 1}
                            </span>
                            {slot?.batchTotalDays && slot.batchTotalDays > 1 && (
                              <>
                                <span className="text-zinc-400" aria-hidden="true">·</span>
                                <span
                                  className={
                                    slot.batchRole === 'cook'
                                      ? 'text-amber-700 font-bold'
                                      : 'text-sky-700 font-bold'
                                  }
                                >
                                  {slot.batchRole === 'cook'
                                    ? `Cocinar tanda (x${cfg.diners * slot.batchTotalDays} rac.)`
                                    : `Tupper día ${slot.batchDayIndex || 2}/${slot.batchTotalDays}`}
                                </span>
                              </>
                            )}
                          </div>
                          <span className="font-mono tabular-nums font-bold text-zinc-700">
                            {formatEur(breakdown.costPerPerson)}/pers.
                          </span>
                        </div>

                        <div className="flex items-start gap-3">
                          <div
                            className="w-10 h-10 rounded-xl bg-zinc-100/90 flex items-center justify-center text-xl shrink-0"
                            aria-hidden="true"
                          >
                            {recipe.emoji}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-base font-bold text-zinc-900 leading-snug">
                              {recipe.name}
                            </h3>
                            <p className="text-xs text-zinc-500 mt-1 flex flex-wrap items-center gap-x-2">
                              <span className="font-mono tabular-nums">{recipe.time} min</span>
                              <span aria-hidden="true">·</span>
                              <span>{appInfo.short}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{recipe.kcal} kcal</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{recipe.steps.length} pasos</span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenRecipe(recipe.id, {
                              batchTotalDays: slot?.batchTotalDays,
                              batchRole: slot?.batchRole,
                              batchDayIndex: slot?.batchDayIndex,
                            })
                          }
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Ver receta</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSwapMonthDish(activeWeekIdx, effectiveDay, mealId)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[40px] rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-700 text-xs font-bold transition-colors"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Otro plato</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            /* FULL MONTH SHOPPING TICKET VIEW */
            <div className="space-y-5">
              {/* Store-by-store Monthly Total Comparison */}
              {storeTotals.length > 0 && (
                <section className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="font-display text-lg font-bold text-stone-900">
                        Comparativa del ticket mensual por supermercado
                      </h2>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Coste real de comprar todos los envases del mes completo en un solo supermercado frente a tu cesta optimizada.
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#0F7650]">
                      Tu cesta mes: {formatEur(monthlyData.ticketTotal)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {storeTotals.map((st, idx) => {
                      const sup = SUPERMARKETS[st.id];
                      const isBest = idx === 0;
                      return (
                        <div
                          key={st.id}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                            isBest
                              ? 'bg-[#E8F5EF]/70 border-[#0F7650]/60'
                              : 'bg-stone-50/70 border-stone-200/80'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: sup?.color || '#0F7650' }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-stone-900 truncate">
                                {sup?.name || st.id}
                              </div>
                              <div className="text-[11px] text-stone-500">
                                {isBest ? 'Opción más barata del mes' : `+${formatEur(st.total - storeTotals[0].total)}`}
                              </div>
                            </div>
                          </div>
                          <div className="font-mono tabular-nums text-sm font-extrabold text-stone-900 shrink-0">
                            {formatEur(st.total)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Grouping, Pending Filter, Extra Items & WhatsApp Export */}
              <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onCopyMonthWhatsApp}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold whitespace-nowrap transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar para WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAddManual}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-xs font-bold whitespace-nowrap transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir extra</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyPending((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold whitespace-nowrap border transition-colors ${
                      onlyPending
                        ? 'bg-zinc-900 border-zinc-900 text-white'
                        : 'bg-white border-zinc-200/80 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    <span>Solo pendientes</span>
                  </button>
                </div>

                <div className="inline-flex bg-zinc-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTicketGroupBy('supermarket')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      ticketGroupBy === 'supermarket'
                        ? 'bg-white text-[#0B6B49] shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Por supermercado
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketGroupBy('aisle')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      ticketGroupBy === 'aisle'
                        ? 'bg-white text-[#0B6B49] shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    Por pasillo
                  </button>
                </div>
              </div>

              {/* Extra Manual Items in Monthly Ticket */}
              {state.manualItems.filter((m) => !onlyPending || !m.checked).length > 0 && (
                <section className="surface-card rounded-2xl overflow-hidden">
                  <header className="px-4 sm:px-5 py-3 bg-amber-50/70 border-b border-amber-200/60 flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-bold text-amber-950">
                      Artículos extra ({state.manualItems.length})
                    </h3>
                    <span className="font-mono tabular-nums text-sm font-extrabold text-amber-900">
                      {formatEur(state.manualItems.reduce((acc, m) => acc + (m.price || 0), 0))}
                    </span>
                  </header>
                  <div className="divide-y divide-zinc-100">
                    {state.manualItems
                      .filter((m) => !onlyPending || !m.checked)
                      .map((m) => (
                        <div
                          key={m.id}
                          className={`px-4 sm:px-5 py-3 flex items-center justify-between gap-3 ${
                            m.checked ? 'opacity-60 bg-zinc-50' : ''
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onToggleManualItem(m.id)}
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                m.checked
                                  ? 'bg-[#0B6B49] border-[#0B6B49] text-white'
                                  : 'bg-white border-amber-400'
                              }`}
                            >
                              {m.checked && <Check className="w-3.5 h-3.5" />}
                            </button>
                            <div className="min-w-0">
                              <div
                                className={`text-sm font-bold text-zinc-900 truncate ${
                                  m.checked ? 'line-through text-zinc-400' : ''
                                }`}
                              >
                                {m.name}
                              </div>
                              <div className="text-[11px] text-zinc-500">
                                {SUPERMARKETS[m.supermarket]?.name || m.supermarket} · {m.aisle}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono tabular-nums text-sm font-bold text-zinc-900">
                              {formatEur(m.price)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveManualItem(m.id)}
                              aria-label={`Eliminar ${m.name}`}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </section>
              )}

              {/* Grouped Monthly Receipt Cards */}
              <div className="space-y-4">
                {groupedSections.map((sec) => (
                  <section
                    key={sec.key}
                    className="bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden"
                  >
                    <header className="px-4 sm:px-5 py-3.5 bg-stone-50/90 border-b border-stone-200/70 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {sec.color && (
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: sec.color }}
                            aria-hidden="true"
                          />
                        )}
                        <h3 className="font-display text-base font-bold text-stone-900 truncate">
                          {sec.title}
                        </h3>
                        <span className="text-xs text-stone-500 font-mono tabular-nums">
                          ({sec.items.length})
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-extrabold text-[#0F7650]">
                        {formatEur(sec.subtotal)}
                      </span>
                    </header>

                    <div className="divide-y divide-stone-100">
                      {sec.items.map((it) => {
                        const sup = SUPERMARKETS[it.superId];
                        const isOpen = !!expandedIngs[it.ingId];
                        return (
                          <div
                            key={it.ingId}
                            className={`px-4 sm:px-5 py-3 transition-colors ${
                              it.checked ? 'bg-stone-50/60 opacity-65' : ''
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <button
                                type="button"
                                onClick={() => onToggleMonthItemCheck(it.ingId)}
                                aria-label={`Marcar ${it.ing.name}`}
                                className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                  it.checked
                                    ? 'bg-[#0F7650] border-[#0F7650] text-white'
                                    : 'border-stone-300 bg-white hover:border-[#0F7650]'
                                }`}
                              >
                                {it.checked && <Check className="w-3.5 h-3.5" />}
                              </button>

                              <ProductThumb imageUrl={it.imageUrl} alt={it.productName || it.ing.name} />

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div
                                      className={`text-sm font-bold text-stone-900 ${
                                        it.checked ? 'line-through' : ''
                                      }`}
                                    >
                                      {it.ing.name}
                                    </div>
                                    {it.productName && (
                                      <div className="text-xs text-[#0F7650] font-semibold truncate mt-0.5">
                                        {it.productName}
                                        {it.brand ? ` · ${it.brand}` : ''}
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right shrink-0">
                                    <div className="font-mono tabular-nums text-sm font-extrabold text-stone-900">
                                      {formatEur(it.lineTotal)}
                                    </div>
                                    <div className="font-mono tabular-nums text-[11px] text-stone-500">
                                      {it.packs} × {formatEur(it.packPrice)}
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
                                  <span className="font-mono tabular-nums font-semibold text-stone-700">
                                    Mes: {formatQty(it.qtyNeeded, it.ing.unit)} ({it.packs}{' '}
                                    {it.packs === 1 ? 'envase' : 'envases'} · {it.packLabel})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onOpenSwitchSuper(it.ingId)}
                                    className="inline-flex items-center gap-1 font-semibold text-stone-600 hover:text-[#0F7650]"
                                  >
                                    <Store className="w-3 h-3" />
                                    <span>{sup?.name}</span>
                                  </button>
                                  {it.sourceUrl && isSafeHttpUrl(it.sourceUrl) && (
                                    <a
                                      href={it.sourceUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-semibold text-[#0F7650] hover:underline"
                                    >
                                      <span>Ver en tienda</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => toggleExpanded(it.ingId)}
                                    className="inline-flex items-center gap-0.5 font-semibold text-stone-500 hover:text-stone-900"
                                  >
                                    <span>{it.usedIn.length} usos en el mes</span>
                                    {isOpen ? (
                                      <ChevronUp className="w-3 h-3" />
                                    ) : (
                                      <ChevronDown className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>

                                {isOpen && (
                                  <div className="mt-2 pt-2 border-t border-stone-100 space-y-1 text-[11px] text-stone-600">
                                    {it.usedIn.map((u, idx) => (
                                      <div key={idx} className="flex items-center justify-between gap-2">
                                        <span className="truncate">
                                          <strong className="text-stone-800">{u.dayShort}</strong> ·{' '}
                                          {u.mealLabel}: {u.recipeName}
                                        </span>
                                        <span className="font-mono tabular-nums shrink-0 text-stone-500">
                                          {formatQty(u.qty, u.unit)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

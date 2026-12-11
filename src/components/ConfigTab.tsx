import React, { useState } from 'react';
import { Check, Clock, Compass, Layers, Loader2, Lock, Search, ShieldCheck, Sparkles, UtensilsCrossed, X, Zap } from 'lucide-react';
import {
  AISLES,
  ALLERGENS,
  BASE_INGREDIENTS,
  DAYS,
  MEAL_TYPES,
  SUPERMARKET_LIST,
  VEGGIE_PREF_OPTIONS,
} from '../data/catalog';
import type {
  AllergenId,
  ApplianceId,
  AppConfig,
  ConfigSubTabId,
  DayId,
  MealId,
  MenuStyle,
  SupermarketId,
  VeggieMode,
  VeggiePrefId,
} from '../types';
import { formatEur } from '../utils/pricing';
import { KitchenScene } from './KitchenScene';

interface ConfigTabProps {
  config: AppConfig;
  currentTicketTotal: number;
  compatibleRecipeCount: number;
  totalRecipeCount: number;
  subTab: ConfigSubTabId;
  isGeneratingAI: boolean;
  onSetSubTab: (st: ConfigSubTabId) => void;
  onUpdateConfig: <K extends keyof AppConfig>(key: K, value: AppConfig[K]) => void;
  onToggleSupermarket: (id: SupermarketId) => void;
  onToggleDay: (id: DayId) => void;
  onToggleMeal: (id: MealId) => void;
  onToggleAppliance: (id: ApplianceId) => void;
  onToggleVeggiePref: (id: VeggiePrefId) => void;
  onToggleAllergen: (id: AllergenId) => void;
  onToggleExcludedIngredient: (id: string) => void;
  onAddCustomExclusion: (term: string) => void;
  onRemoveCustomExclusion: (term: string) => void;
  onClearAllExclusions: () => void;
  onEnforceBudget: () => void;
  onGenerateQuick: () => void;
  onGenerateAI: () => void;
}

export const ConfigTab: React.FC<ConfigTabProps> = ({
  config,
  currentTicketTotal,
  compatibleRecipeCount,
  totalRecipeCount,
  subTab,
  isGeneratingAI,
  onSetSubTab,
  onUpdateConfig,
  onToggleSupermarket,
  onToggleDay,
  onToggleMeal,
  onToggleAppliance,
  onToggleVeggiePref,
  onToggleAllergen,
  onToggleExcludedIngredient,
  onAddCustomExclusion,
  onRemoveCustomExclusion,
  onClearAllExclusions,
  onEnforceBudget,
  onGenerateQuick,
  onGenerateAI,
}) => {
  const [excludeSearch, setExcludeSearch] = useState('');
  const [excludeAisle, setExcludeAisle] = useState('Todos');
  const [customInput, setCustomInput] = useState('');

  const totalExcluded =
    config.excludedIngredients.length + config.customExclusions.length;

  const filteredIngredients = BASE_INGREDIENTS.filter((ing) => {
    const okAisle = excludeAisle === 'Todos' || ing.aisle === excludeAisle;
    const q = excludeSearch.trim().toLowerCase();
    const okSearch = !q || ing.name.toLowerCase().includes(q);
    return okAisle && okSearch;
  });

  const handleAddCustom = () => {
    const clean = customInput.trim();
    if (!clean) return;
    onAddCustomExclusion(clean);
    setCustomInput('');
  };

  return (
    <div className="space-y-6">
      {/* Page Heading + Sub-tab segmented control */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
            Diseña tu semana a medida
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Marca tu tope de presupuesto, enciende tus electrodomésticos y elige tus supermercados en España.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1 bg-stone-200/70 p-1 rounded-xl md:w-auto">
          <button
            type="button"
            onClick={() => onSetSubTab('budget')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              subTab === 'budget'
                ? 'bg-white text-[#0F7650] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Presupuesto
          </button>
          <button
            type="button"
            onClick={() => onSetSubTab('kitchen')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              subTab === 'kitchen'
                ? 'bg-white text-[#0F7650] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Cocina y Verduras
          </button>
          <button
            type="button"
            onClick={() => onSetSubTab('exclude')}
            className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              subTab === 'exclude'
                ? 'bg-white text-[#0F7650] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Excluir{totalExcluded > 0 ? ` (${totalExcluded})` : ''}
          </button>
        </div>
      </div>

      {subTab === 'budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Budget + Diners/Days/Meals */}
          <div className="lg:col-span-6 space-y-6">
            <section className="hero-botanical text-white rounded-2xl p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Presupuesto semanal máximo
                  </h2>
                  <p className="text-xs text-emerald-100/90 mt-0.5 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>Límite estricto: el menú se ajusta para no pasarse</span>
                  </p>
                </div>
                <div className="flex items-center bg-white/15 backdrop-blur-xs rounded-xl px-3 py-2 border border-white/25">
                  <input
                    type="number"
                    min={15}
                    max={250}
                    value={config.budget}
                    aria-label="Presupuesto semanal en euros"
                    onChange={(e) =>
                      onUpdateConfig(
                        'budget',
                        Math.max(15, Math.min(250, Number(e.target.value) || 15))
                      )
                    }
                    className="w-16 bg-transparent text-right font-mono tabular-nums text-xl font-bold text-white outline-none"
                  />
                  <span className="font-mono text-base font-bold text-amber-300 ml-1">€</span>
                </div>
              </div>

              <input
                type="range"
                min={15}
                max={200}
                step={5}
                value={Math.min(200, config.budget)}
                onChange={(e) => onUpdateConfig('budget', Number(e.target.value))}
                className="w-full accent-amber-400"
              />

              <div className="grid grid-cols-5 gap-2">
                {[25, 35, 50, 70, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onUpdateConfig('budget', val)}
                    className={`py-2 min-h-[40px] rounded-xl font-mono tabular-nums text-xs font-bold transition-colors ${
                      config.budget === val
                        ? 'bg-amber-400 text-stone-950 shadow-xs'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    {val} €
                  </button>
                ))}
              </div>

              {currentTicketTotal > config.budget + 0.005 && (
                <div className="bg-black/20 border border-amber-300/40 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-amber-100">
                    Tu menú actual cuesta{' '}
                    <strong className="font-mono tabular-nums text-white">
                      {formatEur(currentTicketTotal)}
                    </strong>
                    .
                  </span>
                  <button
                    type="button"
                    onClick={onEnforceBudget}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold whitespace-nowrap transition-colors"
                  >
                    Ajustar menú a {config.budget} €
                  </button>
                </div>
              )}
            </section>

            <section className="surface-card rounded-2xl p-5 space-y-5">
              <div>
                <h2 className="text-sm font-bold text-stone-900 mb-2.5">Comensales</h2>
                <div className="grid grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onUpdateConfig('diners', n)}
                      className={`py-2 min-h-[44px] rounded-xl font-mono tabular-nums text-sm font-bold transition-colors ${
                        config.diners === n
                          ? 'bg-[#0F7650] text-white'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-stone-900 mb-2.5">Días planificados</h2>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAYS.map((d) => {
                    const active = config.days.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onToggleDay(d.id)}
                        className={`py-2 min-h-[44px] rounded-xl text-xs font-bold transition-colors ${
                          active
                            ? 'bg-[#0F7650] text-white'
                            : 'bg-stone-100 text-stone-500 hover:bg-stone-200/70'
                        }`}
                      >
                        {d.letter}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-stone-900 mb-2.5">Tomas diarias</h2>
                <div className="grid grid-cols-2 gap-2">
                  {MEAL_TYPES.map((m) => {
                    const active = config.meals.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onToggleMeal(m.id)}
                        className={`py-2.5 px-3 min-h-[44px] rounded-xl text-xs font-bold text-left flex items-center justify-between transition-colors ${
                          active
                            ? 'bg-[#0F7650] text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                        }`}
                      >
                        <span>
                          {m.icon} {m.label}
                        </span>
                        {active && <Check className="w-4 h-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 space-y-3.5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-zinc-900">
                      Control de calorías ·{' '}
                      <span className="font-mono tabular-nums text-[#0B6B49]">
                        {config.targetKcal} kcal/día
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {!config.dietMode
                        ? 'Actívalo para controlar las calorías diarias de tus recetas'
                        : config.strictKcalLimit
                          ? `Límite estricto activo: ningún día superará las ${config.targetKcal} kcal`
                          : `Objetivo orientativo: prioriza platos cercanos a ${config.targetKcal} kcal/día`}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.dietMode}
                    onClick={() => onUpdateConfig('dietMode', !config.dietMode)}
                    className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${
                      config.dietMode ? 'bg-[#0B6B49]' : 'bg-zinc-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-xs transition-transform ${
                        config.dietMode ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                {config.dietMode && (
                  <div className="space-y-3.5 pt-1">
                    <div className="space-y-1.5">
                      <input
                        type="range"
                        min={1200}
                        max={3200}
                        step={50}
                        value={config.targetKcal}
                        aria-label="Calorías objetivo por día"
                        onChange={(e) => onUpdateConfig('targetKcal', Number(e.target.value))}
                        className="w-full"
                      />
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-zinc-400">
                        <span>1200 kcal</span>
                        <span>2200 kcal</span>
                        <span>3200 kcal</span>
                      </div>
                    </div>

                    {/* Strict vs Orientative Kcal Limit Selector */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-zinc-700">
                        Cómo aplicar el límite de kcal
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 bg-zinc-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => onUpdateConfig('strictKcalLimit', true)}
                          className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[42px] rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                            config.strictKcalLimit
                              ? 'bg-[#0B6B49] text-white shadow-xs'
                              : 'text-zinc-600 hover:text-zinc-900'
                          }`}
                        >
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>Límite estricto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateConfig('strictKcalLimit', false)}
                          className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[42px] rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                            !config.strictKcalLimit
                              ? 'bg-white text-zinc-900 shadow-xs'
                              : 'text-zinc-600 hover:text-zinc-900'
                          }`}
                        >
                          <Compass className="w-3.5 h-3.5 shrink-0" />
                          <span>Solo orientativo</span>
                        </button>
                      </div>
                      <p className="text-[11px] text-zinc-500 leading-relaxed">
                        {config.strictKcalLimit
                          ? 'Las recetas de cada día (semanal, mensual y Batch Cooking) se ajustarán estrictamente para no sobrepasar este tope de kcal.'
                          : 'Se priorizan recetas próximas a tu objetivo calórico, pero con margen flexible para dar más variedad.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Cook-Time Limit Selector */}
              <div className="pt-4 border-t border-zinc-100 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#0B6B49]" />
                    <span>Tiempo máximo por receta</span>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-bold text-[#0B6B49]">
                    {config.maxCookTime ? `≤ ${config.maxCookTime} min` : 'Sin límite'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 bg-zinc-100 p-1 rounded-xl">
                  {[
                    { val: null, label: 'Sin límite' },
                    { val: 25, label: '≤ 25 min' },
                    { val: 15, label: 'Rápidas ≤ 15m' },
                  ].map((opt) => {
                    const active = (config.maxCookTime ?? null) === opt.val;
                    return (
                      <button
                        key={String(opt.val)}
                        type="button"
                        onClick={() => onUpdateConfig('maxCookTime', opt.val)}
                        className={`py-2 px-2 min-h-[38px] rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                          active
                            ? 'bg-[#0B6B49] text-white shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-zinc-500">
                  Ideal para días con prisa: prioriza y filtra platos que puedas cocinar en pocos minutos.
                </p>
              </div>
            </section>
          </div>

          {/* Right Column: Supermarkets Selection */}
          <div className="lg:col-span-6 space-y-6">
            <section className="surface-card rounded-2xl p-5 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Supermercados en España
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Precios reales y nombres exactos de cada tienda ({config.selectedSupermarkets.length}/{SUPERMARKET_LIST.length})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SUPERMARKET_LIST.map((s) => {
                  const active = config.selectedSupermarkets.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onToggleSupermarket(s.id)}
                      className={`p-3 min-h-[66px] rounded-xl border text-left transition-all ${
                        active
                          ? 'border-[#0F7650] bg-[#E8F5EF]/75 shadow-xs'
                          : 'border-stone-200 bg-stone-50/70 hover:bg-stone-100/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: s.color }}
                            aria-hidden="true"
                          />
                          <span
                            className={`text-sm font-bold truncate ${
                              active ? 'text-[#0F7650]' : 'text-stone-800'
                            }`}
                          >
                            {s.name}
                          </span>
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#0F7650] text-white'
                              : 'border border-stone-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </span>
                      </div>
                      <div className="text-xs text-stone-500 mt-1 truncate">
                        {s.brand} ·{' '}
                        <span className={s.directApi ? 'text-[#0F7650] font-semibold' : ''}>
                          {s.directApi ? 'API tienda en vivo' : 'Búsqueda web en vivo'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {config.selectedSupermarkets.length > 1 && (
                <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-stone-900">
                      Cesta inteligente combinada
                    </div>
                    <p className="text-xs text-stone-500">
                      Asigna automáticamente cada ingrediente al supermercado más barato en vivo
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.combinedCart}
                    onClick={() => onUpdateConfig('combinedCart', !config.combinedCart)}
                    className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${
                      config.combinedCart ? 'bg-[#0F7650]' : 'bg-stone-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-xs transition-transform ${
                        config.combinedCart ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>
              )}
            </section>

            {/* Menu Style: Varied Daily vs Batch Cooking / Tuppers */}
            <section className="surface-card rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-stone-900">
                  Estilo de organización del menú
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Elige entre estrenar plato en cada comida o cocinar por tandas (Batch Cooking) y guardar tuppers.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    {
                      id: 'varied' as MenuStyle,
                      title: 'Variado cada día',
                      desc: `0 platos repetidos en la semana · biblioteca de ${totalRecipeCount} recetas`,
                      icon: <UtensilsCrossed className="w-4 h-4" />,
                    },
                    {
                      id: 'batch' as MenuStyle,
                      title: 'Batch Cooking / Tuppers',
                      desc: 'Cocina varias raciones de un plato y guárdalas para los próximos días',
                      icon: <Layers className="w-4 h-4" />,
                    },
                  ] as const
                ).map((opt) => {
                  const active = config.menuStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateConfig('menuStyle', opt.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-[#0F7650] bg-[#E8F5EF]/80 shadow-xs'
                          : 'border-stone-200 bg-stone-50/70 hover:bg-stone-100/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                            active ? 'text-[#0F7650]' : 'text-stone-900'
                          }`}
                        >
                          {opt.icon}
                          <span>{opt.title}</span>
                        </span>
                        {active && <Check className="w-4 h-4 text-[#0F7650] shrink-0" />}
                      </div>
                      <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {config.menuStyle === 'batch' && (
                <div className="pt-3 border-t border-stone-100 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-stone-800">
                      Días por cada tanda cocinada
                    </span>
                    <span className="text-xs font-mono tabular-nums font-bold text-[#0F7650]">
                      x{config.diners * config.batchDaysPerDish} raciones / tanda
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {([2, 3, 4] as const).map((daysCount) => {
                      const active = config.batchDaysPerDish === daysCount;
                      return (
                        <button
                          key={daysCount}
                          type="button"
                          onClick={() => onUpdateConfig('batchDaysPerDish', daysCount)}
                          className={`py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition-colors ${
                            active
                              ? 'bg-[#0F7650] text-white shadow-xs'
                              : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                          }`}
                        >
                          {daysCount} días seguidos
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-stone-500">
                    El día 1 te indicaremos las cantidades para la tanda completa y los días siguientes solo tendrás que calentar tu tupper.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {subTab === 'kitchen' && (
        <div className="space-y-6">
          {/* Interactive Illustrated Kitchen Appliance Selector */}
          <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-stone-900">
                  Tu cocina interactiva (modo exclusivo)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Toca cada electrodoméstico para encenderlo o apagarlo. Cada paso de todos los platos generados usará exclusivamente los electrodomésticos encendidos.
                </p>
              </div>
              <div className="text-xs font-bold text-[#0F7650] font-mono tabular-nums shrink-0 text-left sm:text-right">
                <div>{config.appliances.filter((a) => a !== 'sin_fuego').length} de 7 encendidos</div>
                <div className="text-stone-500 font-sans font-semibold text-[11px] mt-0.5">
                  {compatibleRecipeCount} recetas exclusivas compatibles
                </div>
              </div>
            </div>

            <KitchenScene selected={config.appliances} onToggle={onToggleAppliance} />
          </section>

          {/* Veggie Texture Preferences */}
          <section className="bg-white rounded-2xl p-5 border border-stone-200/80 shadow-xs space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-stone-900">
                Cómo prefieres las verduras
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Evita trozos de verdura entera pasando todas las verduras a purés, cremas y salsas suaves.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {(
                [
                  {
                    id: 'normal' as VeggieMode,
                    title: 'Enteras o normal',
                    desc: 'Ensaladas, salteados, verduras al horno o a la plancha.',
                  },
                  {
                    id: 'puree_sauce' as VeggieMode,
                    title: 'Modo Verduras sin Textura (purés y salsas)',
                    desc: 'Cero trozos al morder: únicamente cremas suaves, purés y salsas 100% trituradas.',
                  },
                ] as const
              ).map((opt) => {
                const active = config.veggieMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateConfig('veggieMode', opt.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      active
                        ? opt.id === 'puree_sauce'
                          ? 'border-amber-500 bg-amber-50/70'
                          : 'border-[#0F7650] bg-[#E8F5EF]/70'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-stone-900">{opt.title}</span>
                      {active && (
                        <Check
                          className={`w-4 h-4 shrink-0 ${
                            opt.id === 'puree_sauce' ? 'text-amber-700' : 'text-[#0F7650]'
                          }`}
                        />
                      )}
                    </div>
                    <p className="text-xs text-stone-600 mt-1">{opt.desc}</p>
                  </button>
                );
              })}
            </div>

            {config.veggieMode === 'puree_sauce' && (
              <div className="pt-3 border-t border-stone-100 space-y-2">
                <div className="text-xs font-bold text-stone-700">
                  Formatos favoritos sin tropezones
                </div>
                {VEGGIE_PREF_OPTIONS.map((opt) => {
                  const on = config.veggiePrefs.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onToggleVeggiePref(opt.id)}
                      className={`w-full p-3 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                        on
                          ? 'bg-amber-50/50 border-amber-300'
                          : 'bg-stone-50/60 border-stone-200 opacity-70'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          on ? 'bg-amber-600 text-white' : 'bg-stone-200 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-stone-900">{opt.label}</div>
                        <div className="text-xs text-stone-500 mt-0.5">{opt.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'exclude' && (
        <section className="bg-white rounded-2xl p-5 border border-stone-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-stone-900">
                Alérgenos e ingredientes vetados
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {totalExcluded} ingredientes excluidos · {config.allergens.length} filtros de alérgenos activos
              </p>
            </div>
            {(totalExcluded > 0 || config.allergens.length > 0) && (
              <button
                type="button"
                onClick={onClearAllExclusions}
                className="text-xs font-bold text-red-600 hover:underline px-2 py-1"
              >
                Limpiar exclusiones
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {ALLERGENS.map((a) => {
              const active = config.allergens.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onToggleAllergen(a.id)}
                  className={`px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? 'bg-red-600 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200/70'
                  }`}
                >
                  {a.icon} {a.label}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
              placeholder="Añadir veto personalizado (ej. cilantro, setas, marisco...)"
              className="flex-1 bg-stone-100 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0F7650]/30"
            />
            <button
              type="button"
              onClick={handleAddCustom}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              Vetar
            </button>
          </div>

          {config.customExclusions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {config.customExclusions.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onRemoveCustomExclusion(term)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-50 text-red-700 border border-red-200 px-3 py-1.5 rounded-lg"
                >
                  <span>{term}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-stone-100 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={excludeSearch}
                onChange={(e) => setExcludeSearch(e.target.value)}
                placeholder={`Buscar entre los ${BASE_INGREDIENTS.length} ingredientes del catálogo...`}
                className="w-full bg-stone-100 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0F7650]/30"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {['Todos', ...AISLES].map((aisle) => (
                <button
                  key={aisle}
                  type="button"
                  onClick={() => setExcludeAisle(aisle)}
                  className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    excludeAisle === aisle
                      ? 'bg-[#0F7650] text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                  }`}
                >
                  {aisle}
                </button>
              ))}
            </div>

            <div className="max-h-[360px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
              {filteredIngredients.map((ing) => {
                const isEx = config.excludedIngredients.includes(ing.id);
                return (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => onToggleExcludedIngredient(ing.id)}
                    className={`flex items-center justify-between px-3 py-2.5 min-h-[48px] rounded-xl border text-left transition-colors ${
                      isEx
                        ? 'bg-red-50/70 border-red-200'
                        : 'bg-white border-stone-100 hover:bg-stone-50'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div
                        className={`text-xs font-bold truncate ${
                          isEx ? 'line-through text-red-700' : 'text-stone-900'
                        }`}
                      >
                        {ing.name}
                      </div>
                      <div className="text-[11px] text-stone-500">{ing.aisle}</div>
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        isEx ? 'text-red-700' : 'text-stone-400'
                      }`}
                    >
                      {isEx ? 'Excluido' : 'Incluido'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Generation CTA Bar */}
      <div className="bg-white rounded-2xl p-4 md:p-5 border border-stone-200/80 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onGenerateQuick}
          className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 min-h-[48px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-sm font-bold transition-colors active:scale-[0.99]"
        >
          <Zap className="w-4 h-4 shrink-0" />
          <span>Generar menú rápido ({config.budget} €)</span>
        </button>

        <button
          type="button"
          onClick={onGenerateAI}
          disabled={isGeneratingAI}
          className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 min-h-[48px] rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-sm font-bold transition-colors active:scale-[0.99]"
        >
          {isGeneratingAI ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Buscando recetas reales en internet...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Generar menú con recetas web (IA)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

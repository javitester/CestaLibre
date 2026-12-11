import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, FileUp, Filter, Loader2, Plus, Search, Sparkles, Star } from 'lucide-react';
import { APPLIANCES, BASE_RECIPES, MEAL_TYPES } from '../data/catalog';
import type { AppState, MealId, Recipe } from '../types';
import {
  formatEur,
  formatQty,
  getDishBreakdown,
  isRecipeCompatible,
  isSafeHttpUrl,
} from '../utils/pricing';

interface DiscoverTabProps {
  state: AppState;
  query: string;
  results: Recipe[];
  loading: boolean;
  error: string | null;
  onChangeQuery: (q: string) => void;
  onRunSearch: (customQuery?: string) => void;
  onOpenRecipe: (recipeId: string) => void;
  onAddToWeek: (recipeId: string) => void;
  onSaveFavorite: (recipeId: string) => void;
  onOpenImporter: () => void;
}

const SUGGESTIONS = [
  'Pollo crujiente en airfryer sin aceite',
  'Pasta con salsa cremosa de verduras sin trozos',
  'Guiso económico para tuppers de 3 días',
  'Cena rápida en microondas lista en 10 min',
  'Arroz meloso casero para toda la familia',
];

export const DiscoverTab: React.FC<DiscoverTabProps> = ({
  state,
  query,
  results,
  loading,
  error,
  onChangeQuery,
  onRunSearch,
  onOpenRecipe,
  onAddToWeek,
  onSaveFavorite,
  onOpenImporter,
}) => {
  const cfg = state.config;
  const exclCount = cfg.excludedIngredients.length + cfg.customExclusions.length;

  // Library Explorer state
  const [libSearch, setLibSearch] = useState('');
  const [libMeal, setLibMeal] = useState<'all' | MealId>('all');
  const [onlyMyAppliances, setOnlyMyAppliances] = useState(true);
  const [visibleCount, setVisibleCount] = useState(18);

  const allLibraryRecipes = useMemo(
    () => [...Object.values(state.customRecipes || {}), ...BASE_RECIPES],
    [state.customRecipes]
  );

  const compatibleLibraryCount = useMemo(
    () => allLibraryRecipes.filter((r) => isRecipeCompatible(state, r)).length,
    [allLibraryRecipes, state]
  );

  const filteredLibrary = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    return allLibraryRecipes.filter((r) => {
      if (onlyMyAppliances && !isRecipeCompatible(state, r)) return false;
      if (libMeal !== 'all' && r.mealType !== libMeal) return false;
      if (q) {
        const appLabel = (APPLIANCES[r.appliance]?.label || '').toLowerCase();
        const matchName = r.name.toLowerCase().includes(q);
        const matchApp = appLabel.includes(q);
        if (!matchName && !matchApp) return false;
      }
      return true;
    });
  }, [allLibraryRecipes, libMeal, libSearch, onlyMyAppliances, state]);

  const activeApplianceNames = cfg.appliances
    .filter((a) => a !== 'sin_fuego')
    .map((a) => APPLIANCES[a]?.short || a);

  return (
    <div className="space-y-6">
      {/* AI Recipe Finder Hero */}
      <section className="hero-botanical text-white rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Buscador inteligente + catálogo de {allLibraryRecipes.length} recetas</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
              Descubre recetas a tu medida
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
              Pide cualquier plato a la IA usando tus electrodomésticos o importa recetas desde cualquier web, texto o foto.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenImporter}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors self-start"
          >
            <FileUp className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Importar receta (web / foto)</span>
          </button>
        </div>

        {/* Clean unboxed active constraints */}
        <div className="text-xs text-emerald-100/90 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-white">
            Solo: {activeApplianceNames.length > 0 ? activeApplianceNames.join(', ') : 'Sin fuego'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{exclCount} vetados</span>
          <span aria-hidden="true">·</span>
          <span>
            {cfg.veggieMode === 'puree_sauce' ? 'Verduras en puré/salsa' : 'Verduras normales'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums font-bold text-amber-300">
            {cfg.budget} €/sem
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => onChangeQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onRunSearch()}
              placeholder="Ej. pollo crujiente en airfryer, crema de calabacín, guiso para tuppers..."
              className="w-full bg-white text-stone-900 placeholder:text-stone-400 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-amber-300/60"
            />
          </div>
          <button
            type="button"
            onClick={() => onRunSearch()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-stone-950 text-sm font-extrabold whitespace-nowrap shrink-0 shadow-xs transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? 'Buscando...' : 'Buscar con IA'}</span>
          </button>
        </div>

        {/* Interactive suggestion buttons */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pt-0.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onRunSearch(s)}
              disabled={loading}
              className="shrink-0 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/15 px-3.5 py-2 rounded-xl whitespace-nowrap transition-colors"
            >
              {s}
            </button>
          ))}
        </div>

        {error && (
          <div className="text-xs text-amber-100 bg-black/30 border border-amber-300/40 rounded-xl p-3">
            {error}
          </div>
        )}
      </section>

      {/* AI Search Loading */}
      {loading && (
        <div className="surface-card rounded-2xl p-10 text-center space-y-2">
          <Loader2 className="w-7 h-7 animate-spin text-[#0F7650] mx-auto" />
          <div className="text-sm font-bold text-stone-900">
            Creando 3 recetas exclusivas para tu cocina...
          </div>
          <p className="text-xs text-stone-500">
            Respetando tus electrodomésticos encendidos, ingredientes vetados y presupuesto.
          </p>
        </div>
      )}

      {/* AI Search Results */}
      {!loading && results.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Resultados de tu búsqueda IA
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#0F7650] font-bold">
              {results.length} recetas generadas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((r) => {
              const breakdown = getDishBreakdown(state, r);
              const appInfo = APPLIANCES[r.appliance] || APPLIANCES.sin_fuego;
              const isSmooth = ['puree', 'sauce', 'hidden'].includes(r.veggieStyle);
              const isFav = state.favoriteRecipes.includes(r.id);

              return (
                <article
                  key={r.id}
                  className="surface-card rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-emerald-300/80 transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0" aria-hidden="true">
                          {r.emoji}
                        </span>
                        <h3 className="text-base font-bold text-stone-900 leading-snug">
                          {r.name}
                        </h3>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-extrabold text-[#0F7650] shrink-0">
                        {formatEur(breakdown.totalCost)}
                      </span>
                    </div>

                    <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-mono tabular-nums">{r.time} min</span>
                      <span aria-hidden="true">·</span>
                      <span>{appInfo.short}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{r.kcal} kcal</span>
                      {isSmooth && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-700 font-semibold">Puré/salsa</span>
                        </>
                      )}
                    </div>

                    <div className="text-xs text-stone-600 bg-stone-50 rounded-xl p-3 leading-relaxed">
                      <strong className="text-stone-800">Ingredientes ({cfg.diners} pers.):</strong>{' '}
                      {breakdown.lines
                        .map((l) => `${l.ing.name} (${formatQty(l.scaledQty, l.ing.unit)})`)
                        .join(', ')}
                    </div>

                    {isSafeHttpUrl(r.sourceUrl) && (
                      <a
                        href={r.sourceUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-sky-700 hover:underline max-w-full truncate"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate">{r.sourceTitle || 'Ver fuente web'}</span>
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(r.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[42px] rounded-xl bg-[#E8F5EF] hover:bg-[#d5ece1] text-[#0F7650] text-xs font-bold whitespace-nowrap transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Ver receta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToWeek(r.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 min-h-[42px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold whitespace-nowrap transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Añadir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSaveFavorite(r.id)}
                      aria-label="Guardar receta en favoritas"
                      className={`px-3 py-2.5 min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                        isFav
                          ? 'bg-amber-50 border-amber-300 text-amber-700'
                          : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-500 text-amber-500' : ''}`} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Built-In Culinary Library Explorer */}
      <section className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-stone-900">
              Biblioteca completa de recetas
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              <span className="font-mono tabular-nums font-bold text-[#0F7650]">
                {compatibleLibraryCount}
              </span>{' '}
              compatibles con tu cocina actual de{' '}
              <span className="font-mono tabular-nums font-bold text-stone-700">
                {allLibraryRecipes.length}
              </span>{' '}
              recetas totales
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setOnlyMyAppliances((v) => !v);
              setVisibleCount(18);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors self-start sm:self-auto ${
              onlyMyAppliances
                ? 'bg-[#E8F5EF] border-[#0F7650]/40 text-[#0F7650]'
                : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>
              {onlyMyAppliances
                ? 'Solo mis electrodomésticos y filtros'
                : 'Mostrando toda la biblioteca'}
            </span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={libSearch}
              onChange={(e) => {
                setLibSearch(e.target.value);
                setVisibleCount(18);
              }}
              placeholder="Filtrar por plato o electrodoméstico (ej. airfryer, pollo, lentejas, crema...)"
              className="w-full bg-stone-100 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0F7650]/30"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setLibMeal('all');
                setVisibleCount(18);
              }}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                libMeal === 'all'
                  ? 'bg-[#0F7650] text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
              }`}
            >
              Todas
            </button>
            {MEAL_TYPES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setLibMeal(m.id);
                  setVisibleCount(18);
                }}
                className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  libMeal === m.id
                    ? 'bg-[#0F7650] text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {filteredLibrary.length === 0 ? (
          <div className="text-center py-8 text-xs text-stone-500">
            No hay recetas que coincidan con ese filtro. Prueba a limpiar la búsqueda o ampliar tus electrodomésticos.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredLibrary.slice(0, visibleCount).map((r) => {
                const breakdown = getDishBreakdown(state, r);
                const appInfo = APPLIANCES[r.appliance] || APPLIANCES.sin_fuego;
                const mealLabel = MEAL_TYPES.find((m) => m.id === r.mealType)?.label || r.mealType;
                const isFav = state.favoriteRecipes.includes(r.id);

                return (
                  <article
                    key={r.id}
                    className="rounded-xl p-4 border border-stone-200/80 bg-[#FAFBF9] hover:bg-white hover:border-emerald-300/80 transition-all flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#0F7650] uppercase tracking-wide">
                          {r.emoji} {mealLabel}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-extrabold text-stone-800 shrink-0">
                          {formatEur(breakdown.costPerPerson)}/pers.
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-stone-900 leading-snug mt-1">
                        {r.name}
                      </h3>
                      <div className="text-[11px] text-stone-500 mt-1.5 flex flex-wrap items-center gap-x-1.5">
                        <span className="font-mono tabular-nums">{r.time} min</span>
                        <span aria-hidden="true">·</span>
                        <span>{appInfo.short}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{r.kcal} kcal</span>
                        {r.batchFriendly && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 font-semibold">Ideal tupper</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-2.5 border-t border-stone-200/60">
                      <button
                        type="button"
                        onClick={() => onOpenRecipe(r.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg bg-[#E8F5EF] hover:bg-[#d5ece1] text-[#0F7650] text-xs font-bold transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Receta</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToWeek(r.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-lg bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Añadir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSaveFavorite(r.id)}
                        aria-label={`Guardar ${r.name} en favoritas`}
                        className={`p-2 rounded-lg border transition-colors ${
                          isFav
                            ? 'bg-amber-50 border-amber-300 text-amber-700'
                            : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500 text-amber-500' : ''}`} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {filteredLibrary.length > visibleCount && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 24)}
                  className="px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-800 text-xs font-bold transition-colors"
                >
                  Mostrar más recetas ({filteredLibrary.length - visibleCount} restantes)
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

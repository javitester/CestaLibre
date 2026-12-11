import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, Refrigerator, Search, Sparkles } from 'lucide-react';
import { AISLES, APPLIANCES } from '../data/catalog';
import type { AppState } from '../types';
import { findFridgeRecipes, getAllIngredients } from '../utils/pricing';

interface PantryTabProps {
  state: AppState;
  onTogglePantry: (ingId: string) => void;
  onMarkBasics: () => void;
  onOpenRecipe: (recipeId: string) => void;
  onAddToWeek: (recipeId: string) => void;
  onSearchFridgeAI: (ingredientsText: string) => void;
}

const QUICK_FRIDGE_CHIPS = ['pollo', 'huevos', 'calabacín', 'atún', 'arroz', 'patata', 'tomate'];

export const PantryTab: React.FC<PantryTabProps> = ({
  state,
  onTogglePantry,
  onMarkBasics,
  onOpenRecipe,
  onAddToWeek,
  onSearchFridgeAI,
}) => {
  const [search, setSearch] = useState('');
  const [aisle, setAisle] = useState('Todos');
  const [fridgeInput, setFridgeInput] = useState('');
  const [includePantry, setIncludePantry] = useState(true);
  const [showFridgeResults, setShowFridgeResults] = useState(false);

  const count = Object.values(state.pantry).filter(Boolean).length;
  const q = search.trim().toLowerCase();
  const filtered = getAllIngredients(state).filter(
    (i) => (aisle === 'Todos' || i.aisle === aisle) && (!q || i.name.toLowerCase().includes(q))
  );

  const parsedTerms = useMemo(
    () =>
      fridgeInput
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 2),
    [fridgeInput]
  );

  const fridgeMatches = useMemo(() => {
    if (!showFridgeResults && parsedTerms.length === 0) return [];
    return findFridgeRecipes(state, parsedTerms, includePantry);
  }, [state, parsedTerms, includePantry, showFridgeResults]);

  const appendChip = (term: string) => {
    setShowFridgeResults(true);
    setFridgeInput((prev) => {
      const existing = prev
        .split(/[,;\n]+/)
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (existing.includes(term.toLowerCase())) return prev;
      return prev.trim() ? `${prev.trim()}, ${term}` : term;
    });
  };

  return (
    <div className="space-y-5">
      {/* Fridge-First: Cook with what you already have */}
      <section className="hero-botanical text-white rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
              <Refrigerator className="w-3.5 h-3.5 text-amber-300" />
              <span>Aprovechamiento · Sin desperdicio</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Cocinar con lo que tienes en la nevera
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90">
              Escribe ingredientes a punto de caducar o usa tu despensa marcada para encontrar platos compatibles con tus electrodomésticos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFridgeResults(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-extrabold whitespace-nowrap transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Usar mi despensa ({count})</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={fridgeInput}
            onChange={(e) => {
              setFridgeInput(e.target.value);
              if (e.target.value.trim()) setShowFridgeResults(true);
            }}
            placeholder="Ej. pollo, calabacín, huevos, tomate..."
            className="flex-1 bg-white/15 border border-white/20 placeholder:text-emerald-100/70 text-white rounded-xl px-4 py-2.5 text-sm outline-none focus:bg-white/20 focus:border-amber-300"
          />
          <button
            type="button"
            onClick={() => {
              const query =
                fridgeInput.trim() ||
                getAllIngredients(state)
                  .filter((i) => state.pantry[i.id] && !i.isBasic)
                  .slice(0, 5)
                  .map((i) => i.name)
                  .join(', ') ||
                'ingredientes de nevera';
              onSearchFridgeAI(query);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-white text-[#074C34] hover:bg-emerald-50 text-xs font-extrabold whitespace-nowrap transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pedir más ideas a la IA</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-emerald-200/80 text-[11px] font-semibold">Añadir rápido:</span>
            {QUICK_FRIDGE_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => appendChip(chip)}
                className="px-2.5 py-1 rounded-lg bg-white/12 hover:bg-white/22 text-white text-[11px] font-semibold transition-colors"
              >
                + {chip}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-[11px] text-emerald-100 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includePantry}
              onChange={(e) => setIncludePantry(e.target.checked)}
              className="rounded accent-amber-400"
            />
            <span>Combinar con mi despensa</span>
          </label>
        </div>
      </section>

      {/* Matched Fridge Recipes */}
      {(showFridgeResults || parsedTerms.length > 0) && (
        <section className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-zinc-900">
                Platos que aprovechan lo que tienes ({fridgeMatches.length})
              </h3>
              <p className="text-xs text-zinc-500">
                Ordenados por mayor aprovechamiento de tus ingredientes y compatibles con tu cocina
              </p>
            </div>
            {(fridgeInput || showFridgeResults) && (
              <button
                type="button"
                onClick={() => {
                  setFridgeInput('');
                  setShowFridgeResults(false);
                }}
                className="text-xs font-bold text-zinc-500 hover:text-zinc-900 underline underline-offset-4"
              >
                Ocultar sugerencias
              </button>
            )}
          </div>

          {fridgeMatches.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4 text-center">
              No encontramos recetas exactas con esa combinación en el catálogo local. Prueba «Pedir más ideas a la IA» arriba.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {fridgeMatches.map(({ recipe, matchedNames, missingCount }) => {
                const appInfo = APPLIANCES[recipe.appliance] || APPLIANCES.sin_fuego;
                return (
                  <article
                    key={recipe.id}
                    className="rounded-xl p-4 bg-zinc-50/80 border border-zinc-200/80 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start gap-2.5">
                        <div
                          className="w-9 h-9 rounded-lg bg-white border border-zinc-200/80 flex items-center justify-center text-lg shrink-0"
                          aria-hidden="true"
                        >
                          {recipe.emoji}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-zinc-900 leading-snug">
                            {recipe.name}
                          </div>
                          <div className="text-[11px] text-zinc-500 font-mono tabular-nums mt-0.5">
                            {recipe.time} min · {appInfo.short} · {recipe.kcal} kcal · {recipe.protein}g prot.
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-[#0B6B49] font-semibold">
                        Aprovecha ({matchedNames.length}):{' '}
                        <span className="font-normal text-zinc-700">
                          {matchedNames.slice(0, 4).join(', ')}
                          {matchedNames.length > 4 ? ` +${matchedNames.length - 4}` : ''}
                        </span>
                        {missingCount > 0 && (
                          <span className="text-zinc-400 font-normal">
                            {' '}
                            · faltan {missingCount}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenRecipe(recipe.id)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white border border-zinc-200 hover:bg-zinc-100 text-zinc-800 text-xs font-bold transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-[#0B6B49]" />
                        <span>Ver receta</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToWeek(recipe.id)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Añadir a semana</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Standard Pantry Checklist */}
      <section className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
              Mi Despensa
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              Todo lo que marques aquí se descuenta automáticamente de tus tickets ·{' '}
              <span className="font-mono tabular-nums font-bold text-[#0B6B49]">
                {count} en casa
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onMarkBasics}
            className="px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 text-xs font-bold whitespace-nowrap transition-colors"
          >
            + Marcar básicos (aceite, sal, ajo...)
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ingrediente en la despensa..."
            className="w-full bg-zinc-100 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0B6B49]/30"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {['Todos', ...AISLES].map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAisle(a)}
              className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                aisle === a
                  ? 'bg-[#0B6B49] text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </section>

      <section className="surface-card rounded-2xl p-3 grid grid-cols-1 md:grid-cols-2 gap-1.5">
        {filtered.map((ing) => {
          const has = !!state.pantry[ing.id];
          return (
            <div
              key={ing.id}
              className="flex items-center justify-between px-3.5 py-3 rounded-xl hover:bg-stone-50 transition-colors"
            >
              <div className="min-w-0 pr-3">
                <div className="text-sm font-bold text-stone-900 truncate">{ing.name}</div>
                <div className="text-xs text-stone-500">
                  {ing.aisle} · {ing.packLabel}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={has}
                aria-label={`Marcar ${ing.name} en despensa`}
                onClick={() => onTogglePantry(ing.id)}
                className={`w-12 h-7 rounded-full transition-colors relative shrink-0 ${
                  has ? 'bg-[#0B6B49]' : 'bg-stone-200'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-xs transition-transform ${
                    has ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
};

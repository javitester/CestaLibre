import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Clock,
  FileText,
  Flame,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { APPLIANCES, MEAL_TYPES } from '../data/catalog';
import type { AIRawRecipe, ApplianceId, AppState, Ingredient, MealId, Recipe } from '../types';
import {
  formatEur,
  formatQty,
  getAllIngredients,
  getDishBreakdown,
  ingestAIRecipe,
} from '../utils/pricing';

interface ImportRecipeModalProps {
  state: AppState;
  onClose: () => void;
  onSaveImported: (
    recipe: Recipe,
    newCustomIngredients: Record<string, Ingredient>,
    addToWeekAfter: boolean
  ) => void;
}

type ImportMode = 'url' | 'text' | 'image';

async function compressImageToJpegBase64(file: File): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        const maxSide = 1280;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ base64, mimeType: 'image/jpeg', previewUrl: dataUrl });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const ImportRecipeModal: React.FC<ImportRecipeModalProps> = ({
  state,
  onClose,
  onSaveImported,
}) => {
  const [mode, setMode] = useState<ImportMode>('url');
  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [imageNote, setImageNote] = useState('');
  const [imageData, setImageData] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
    fileName: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Parsed & editable preview state
  const [draft, setDraft] = useState<{
    recipe: Recipe;
    newCustomIngredients: Record<string, Ingredient>;
    servingsOriginal: number;
  } | null>(null);

  const catalogHints = useMemo(() => {
    const names = getAllIngredients(state)
      .slice(0, 140)
      .map((i) => i.name);
    return names.join(', ');
  }, [state]);

  const previewBreakdown = useMemo(() => {
    if (!draft) return null;
    const tempState: AppState = {
      ...state,
      customIngredients: {
        ...state.customIngredients,
        ...draft.newCustomIngredients,
      },
    };
    return getDishBreakdown(tempState, draft.recipe);
  }, [draft, state]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressImageToJpegBase64(file);
      setImageData({
        ...compressed,
        fileName: file.name,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error leyendo la imagen.');
    }
  };

  const handleRunImport = async () => {
    setError(null);
    if (mode === 'url' && !urlInput.trim()) {
      setError('Pega el enlace de la receta (https://...).');
      return;
    }
    if (mode === 'text' && textInput.trim().length < 15) {
      setError('Pega el texto de la receta con sus ingredientes o pasos.');
      return;
    }
    if (mode === 'image' && !imageData) {
      setError('Selecciona una foto o captura de la receta.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/recipes/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          url: mode === 'url' ? urlInput.trim() : undefined,
          text: mode === 'text' ? textInput.trim() : mode === 'image' ? imageNote.trim() : undefined,
          imageBase64: mode === 'image' ? imageData?.base64 : undefined,
          imageMimeType: mode === 'image' ? imageData?.mimeType : undefined,
          catalogHints,
        }),
      });
      const payload = (await res.json()) as {
        recipe?: AIRawRecipe;
        servingsOriginal?: number;
        sourceUrl?: string | null;
        sourceTitle?: string;
        error?: string;
      };
      if (!res.ok || !payload.recipe) {
        throw new Error(payload.error || 'No se pudo importar la receta.');
      }

      const sources =
        payload.sourceUrl
          ? [{ uri: payload.sourceUrl, title: payload.sourceTitle || 'Fuente importada' }]
          : [];
      const { recipe, newCustomIngredients } = ingestAIRecipe(
        state,
        payload.recipe,
        payload.recipe.mealType || 'comida',
        sources,
        true
      );
      setDraft({
        recipe,
        newCustomIngredients,
        servingsOriginal: payload.servingsOriginal || 1,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error importando la receta.');
    } finally {
      setLoading(false);
    }
  };

  const updateDraftRecipe = (patch: Partial<Recipe>) => {
    setDraft((prev) => (prev ? { ...prev, recipe: { ...prev.recipe, ...patch } } : prev));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Importar receta externa"
    >
      <div
        className="bg-white w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {draft && (
              <button
                type="button"
                onClick={() => setDraft(null)}
                aria-label="Volver al formulario de importación"
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-stone-900 truncate">
                {draft ? 'Revisa tu receta importada' : 'Importar receta'}
              </h2>
              <p className="text-xs text-stone-500 truncate">
                {draft
                  ? 'Calculada por persona y enlazada a tus supermercados'
                  : 'Desde cualquier web, texto copiado o foto de un libro/captura'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar importador"
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {!draft ? (
            <>
              {/* Mode Tabs */}
              <div className="grid grid-cols-3 gap-1.5 bg-stone-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMode('url');
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                    mode === 'url'
                      ? 'bg-white text-[#074C34] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Enlace web</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('text');
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                    mode === 'text'
                      ? 'bg-white text-[#074C34] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>Pegar texto</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('image');
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                    mode === 'image'
                      ? 'bg-white text-[#074C34] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 shrink-0" />
                  <span>Foto / Captura</span>
                </button>
              </div>

              {mode === 'url' && (
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-stone-700">
                    URL de la receta
                  </label>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !loading && handleRunImport()}
                    placeholder="https://www.directoalpaladar.com/recetas-de-..."
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 focus:bg-white px-3.5 py-3 text-sm text-stone-900 outline-none focus:ring-2 focus:ring-[#0B6B49]/30"
                  />
                  <p className="text-xs text-stone-500 leading-relaxed">
                    Compatible con Directo al Paladar, RecetasGratis, Cookpad, Bon Viveur y casi cualquier blog de cocina. Si es un post de Instagram o TikTok, usa mejor <strong>Pegar texto</strong> o <strong>Foto / Captura</strong>.
                  </p>
                </div>
              )}

              {mode === 'text' && (
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-stone-700">
                    Pega la receta completa (WhatsApp, Instagram, YouTube o tus notas)
                  </label>
                  <textarea
                    rows={7}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={`Ej.\nPollo al limón de la abuela (4 personas)\nIngredientes: 600g pechuga de pollo, 2 limones, 3 dientes de ajo, 400g patatas...\nPasos: 1. Trocear el pollo y dorar 8 min...`}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 focus:bg-white p-3.5 text-sm text-stone-900 outline-none focus:ring-2 focus:ring-[#0B6B49]/30 resize-none"
                  />
                  <p className="text-xs text-stone-500">
                    La IA ajustará automáticamente las cantidades a 1 persona y las enlazará con los precios de tu supermercado.
                  </p>
                </div>
              )}

              {mode === 'image' && (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {!imageData ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-stone-300 hover:border-[#0B6B49] rounded-2xl p-8 flex flex-col items-center justify-center gap-2 text-center bg-stone-50/70 hover:bg-[#E8F5EF]/40 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-[#E8F5EF] text-[#0B6B49] flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-bold text-stone-800">
                        Subir foto o captura de pantalla
                      </div>
                      <p className="text-xs text-stone-500 max-w-xs">
                        Haz una foto a una página de libro, una receta escrita a mano o sube una captura de Instagram/TikTok.
                      </p>
                    </button>
                  ) : (
                    <div className="relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-100">
                      <img
                        src={imageData.previewUrl}
                        alt="Vista previa de la receta"
                        className="w-full max-h-56 object-contain bg-stone-900/5"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageData(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-900/80 hover:bg-stone-900 text-white text-xs font-bold"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Cambiar</span>
                      </button>
                    </div>
                  )}

                  <input
                    type="text"
                    value={imageNote}
                    onChange={(e) => setImageNote(e.target.value)}
                    placeholder="Opcional: indica para cuántas personas es o algún detalle extra"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 focus:bg-white px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:ring-2 focus:ring-[#0B6B49]/30"
                  />
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium p-3">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleRunImport}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0B6B49] hover:bg-[#074C34] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Extrayendo ingredientes, pasos y costes...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Importar receta con IA</span>
                  </>
                )}
              </button>
            </>
          ) : (
            /* Step 2: Editable Preview */
            <div className="space-y-4">
              {/* Cost & nutrition summary strip */}
              {previewBreakdown && (
                <div className="rounded-2xl bg-[#E8F5EF] border border-[#0B6B49]/20 p-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#074C34]">
                      Coste estimado en tu súper ({state.config.diners} pers.)
                    </div>
                    <div className="font-mono tabular-nums text-lg font-extrabold text-[#062E20]">
                      {formatEur(previewBreakdown.totalCost)}{' '}
                      <span className="text-xs font-semibold text-[#0B6B49]">
                        ({formatEur(previewBreakdown.costPerPerson)}/pers.)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#074C34] font-bold">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {draft.recipe.time}m
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-600" />
                      {draft.recipe.kcal} kcal
                    </span>
                    <span>{draft.recipe.protein}g prot.</span>
                  </div>
                </div>
              )}

              {/* Editable Title & Metadata */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wide text-stone-500 mb-1">
                    Nombre de la receta
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl select-none">{draft.recipe.emoji}</span>
                    <input
                      type="text"
                      value={draft.recipe.name}
                      onChange={(e) => updateDraftRecipe({ name: e.target.value })}
                      className="flex-1 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white px-3 py-2 text-sm font-bold text-stone-900 outline-none focus:ring-2 focus:ring-[#0B6B49]/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-stone-500 mb-1">
                      Toma
                    </label>
                    <select
                      value={draft.recipe.mealType}
                      onChange={(e) => updateDraftRecipe({ mealType: e.target.value as MealId })}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-800 outline-none focus:ring-2 focus:ring-[#0B6B49]/30"
                    >
                      {MEAL_TYPES.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wide text-stone-500 mb-1">
                      Electrodoméstico
                    </label>
                    <select
                      value={draft.recipe.appliance}
                      onChange={(e) =>
                        updateDraftRecipe({ appliance: e.target.value as ApplianceId })
                      }
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-800 outline-none focus:ring-2 focus:ring-[#0B6B49]/30"
                    >
                      {(Object.keys(APPLIANCES) as ApplianceId[]).map((appId) => (
                        <option key={appId} value={appId}>
                          {APPLIANCES[appId].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Ingredients preview */}
              {previewBreakdown && (
                <div className="rounded-xl bg-stone-50 border border-stone-200/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-stone-800">
                      Ingredientes ({state.config.diners} pers.)
                    </h3>
                    {draft.servingsOriginal > 1 && (
                      <span className="text-[11px] text-stone-500">
                        Normalizado desde {draft.servingsOriginal} raciones
                      </span>
                    )}
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-stone-700">
                    {previewBreakdown.lines.map((line) => (
                      <li
                        key={line.ing.id}
                        className="flex items-center justify-between gap-2 bg-white rounded-lg px-2.5 py-1.5 border border-stone-100"
                      >
                        <span className="truncate font-medium">{line.ing.name}</span>
                        <span className="font-mono tabular-nums text-stone-500 shrink-0">
                          {formatQty(line.scaledQty, line.ing.unit)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Steps preview */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-stone-800">
                  Pasos ({draft.recipe.steps.length})
                </h3>
                <ol className="space-y-1.5 text-xs text-stone-700">
                  {draft.recipe.steps.map((s, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl bg-stone-50 p-2.5 border border-stone-100"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#0B6B49] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{s.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTAs in Preview mode */}
        {draft && (
          <div className="px-5 py-3.5 border-t border-stone-200/80 bg-stone-50/70 flex flex-col sm:flex-row gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onSaveImported(draft.recipe, draft.newCustomIngredients, false)
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 text-xs font-bold transition-colors"
            >
              <Check className="w-4 h-4 text-[#0B6B49]" />
              <span>Guardar en Favoritas</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onSaveImported(draft.recipe, draft.newCustomIngredients, true)
              }
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#0B6B49] hover:bg-[#074C34] text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Guardar y añadir a semana</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

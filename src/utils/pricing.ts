import {
  AISLES,
  APPLIANCES,
  BASE_INGREDIENTS,
  BASE_RECIPES,
  DAYS,
  MEAL_TYPES,
  SUPERMARKETS,
  VEGGIE_PREF_OPTIONS,
} from '../data/catalog';
import type {
  AIRawRecipe,
  ApplianceId,
  AppState,
  DayId,
  DishBreakdown,
  GroundingSource,
  Ingredient,
  LivePriceEntry,
  MealId,
  Recipe,
  RecipeStep,
  SupermarketId,
  TicketItem,
  WeeklyData,
  WeeklyMenuMap,
} from '../types';

export function deepClone<T>(value: T): T {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value);
    } catch {
      // Fall through to JSON clone if browser rejects value
    }
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function getStepAppliance(step: RecipeStep, fallback: ApplianceId): ApplianceId {
  if (step.appliance && APPLIANCES[step.appliance]) return step.appliance;
  const t = (step.text || '').toLowerCase();
  if (/airfryer|freidora de aire/.test(t)) return 'airfryer';
  if (
    /batidora|robot de cocina|licua|licúa|tritura (con|todo|la salsa|las verduras|bien|en|hasta|a potencia|a máxima)|pasa por la batidora|emulsiona/.test(
      t
    )
  ) {
    return 'batidora';
  }
  if (/microondas/.test(t)) return 'microondas';
  if (/horno|hornea|gratina/.test(t)) return 'horno';
  if (/plancha|tostadora|sandwichera|tuést/.test(t)) return 'plancha';
  if (/olla|cazuela|cazo|cuece|hierve|guisa|chup-chup/.test(t)) return 'olla';
  if (/sartén|sarten|sofrí|sofri|saltea|pocha|dora|cuaja|fuego/.test(t)) return 'induccion';
  if (
    /corta|pela|lava|sirve|unta|enjuaga|mezcla en un bol|emplata|escurre|casca|chafa|aplasta|coloca|reparte|decora|aliña/.test(
      t
    )
  ) {
    return 'sin_fuego';
  }
  return fallback;
}

export function getRecipeRequiredAppliances(recipe: Recipe): ApplianceId[] {
  const req = new Set<ApplianceId>();
  if (recipe.appliance && recipe.appliance !== 'sin_fuego') {
    req.add(recipe.appliance);
  }
  for (const step of recipe.steps || []) {
    const app = getStepAppliance(step, recipe.appliance);
    if (app && app !== 'sin_fuego') {
      req.add(app);
    }
  }
  return Array.from(req);
}

export function isRecipeApplianceCompatible(
  selectedAppliances: ApplianceId[],
  recipe: Recipe
): boolean {
  if (!selectedAppliances || selectedAppliances.length === 0) return true;
  const required = getRecipeRequiredAppliances(recipe);
  // Every cooking appliance used anywhere in the recipe MUST be in the user's selected list
  return required.every((a) => selectedAppliances.includes(a));
}

export function usesSelectedApplianceDirectly(
  selectedAppliances: ApplianceId[],
  recipe: Recipe
): boolean {
  if (!selectedAppliances || selectedAppliances.length === 0) return true;
  const required = getRecipeRequiredAppliances(recipe);
  if (required.length === 0) {
    return selectedAppliances.includes('sin_fuego');
  }
  return required.every((a) => selectedAppliances.includes(a));
}

export function isBatchFriendlyRecipe(recipe: Recipe): boolean {
  if (typeof recipe.batchFriendly === 'boolean') return recipe.batchFriendly;
  const low = recipe.name.toLowerCase();
  if (/tostada|tosta|bikini|sándwich|sandwich|bocadillo|panini|huevos rotos|revuelto/.test(low)) {
    return false;
  }
  if (
    /guiso|estofado|lentejas|garbanzos|alubias|potaje|marmitako|crema|puré|pure|salmorejo|gazpacho|arroz|pasta|macarrones|espaguetis|ñoquis|albóndigas|pollo|pavo|salmón|merluza|bacalao|lomo|ternera|pisto|pastel|quiche|tortilla|ensalada de |overnight|avena horneada|compota/.test(
      low
    )
  ) {
    return true;
  }
  return recipe.mealType === 'comida' || recipe.mealType === 'cena';
}

export function formatEur(n: number): string {
  return (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';
}

export function formatQty(qty: number, unit: string): string {
  return `${Math.round(qty * 10) / 10} ${unit}`;
}

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatSyncTime(iso: string | null | undefined): string {
  if (!iso) return 'Sin sincronizar';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Actualizado';
  }
}

export function getAllIngredients(state: AppState): Ingredient[] {
  return [...BASE_INGREDIENTS, ...Object.values(state.customIngredients || {})];
}

export function getIng(state: AppState, id: string): Ingredient | null {
  return BASE_INGREDIENTS.find((i) => i.id === id) || state.customIngredients?.[id] || null;
}

export function getRecipe(state: AppState, id: string): Recipe | null {
  return BASE_RECIPES.find((r) => r.id === id) || state.customRecipes?.[id] || null;
}

export interface ResolvedPackPrice {
  price: number;
  packLabel: string;
  packSize: number;
  productName?: string;
  brand?: string;
  imageUrl?: string | null;
  priceOrigin: 'manual' | 'live' | 'estimate';
  syncedAt?: string;
  sourceUrl?: string | null;
}

export function getResolvedPackPrice(
  state: AppState,
  ingId: string,
  superId: SupermarketId
): ResolvedPackPrice {
  const ing = getIng(state, ingId);
  const key = `${superId}_${ingId}`;
  const live: LivePriceEntry | undefined = state.livePrices?.[key];

  if (typeof state.customPrices?.[key] === 'number') {
    return {
      price: state.customPrices[key],
      packLabel: live?.packLabel || ing?.packLabel || 'Envase',
      packSize: live?.packSize || ing?.packSize || 1,
      productName: live?.productName,
      brand: live?.brand,
      imageUrl: live?.imageUrl || null,
      priceOrigin: 'manual',
      syncedAt: live?.syncedAt,
      sourceUrl: live?.sourceUrl,
    };
  }

  if (live && typeof live.price === 'number' && live.price > 0) {
    return {
      price: live.price,
      packLabel: live.packLabel || ing?.packLabel || 'Envase',
      packSize: live.packSize && live.packSize > 0 ? live.packSize : ing?.packSize || 1,
      productName: live.productName,
      brand: live.brand,
      imageUrl: live.imageUrl || null,
      priceOrigin: 'live',
      syncedAt: live.syncedAt,
      sourceUrl: live.sourceUrl,
    };
  }

  const sup = SUPERMARKETS[superId] || SUPERMARKETS.mercadona;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
  }
  const jitter = ((Math.abs(hash) % 19) - 9) / 100;
  const raw = Math.max(0.25, (ing?.basePrice || 1.5) * sup.factor * (1 + jitter));
  const est = Math.round(raw * 20) / 20;

  return {
    price: est,
    packLabel: ing?.packLabel || 'Envase',
    packSize: ing?.packSize || 1,
    priceOrigin: 'estimate',
  };
}

export function getAssignedSuperForIngredient(
  state: AppState,
  ingId: string
): { superId: SupermarketId; resolved: ResolvedPackPrice } {
  const selected = state.config.selectedSupermarkets;
  if (selected.length === 1) {
    return { superId: selected[0], resolved: getResolvedPackPrice(state, ingId, selected[0]) };
  }
  const override = state.superOverrides[ingId];
  if (override && selected.includes(override)) {
    return { superId: override, resolved: getResolvedPackPrice(state, ingId, override) };
  }
  if (!state.config.combinedCart) {
    return { superId: selected[0], resolved: getResolvedPackPrice(state, ingId, selected[0]) };
  }

  let bestId = selected[0];
  let bestResolved = getResolvedPackPrice(state, ingId, selected[0]);
  for (const sId of selected) {
    const res = getResolvedPackPrice(state, ingId, sId);
    if (res.price < bestResolved.price) {
      bestId = sId;
      bestResolved = res;
    }
  }
  return { superId: bestId, resolved: bestResolved };
}

export function getDishBreakdown(state: AppState, recipe: Recipe): DishBreakdown {
  const diners = state.config.diners || 1;
  let totalCost = 0;
  let liveCount = 0;

  const lines = (recipe.ingredients || [])
    .map((item) => {
      const ing = getIng(state, item.id);
      if (!ing) return null;
      const scaledQty = item.qty * diners;
      const { superId, resolved } = getAssignedSuperForIngredient(state, item.id);
      const propCost = (scaledQty / (resolved.packSize || 1)) * resolved.price;
      totalCost += propCost;
      if (resolved.priceOrigin === 'live') liveCount++;
      return {
        ing,
        scaledQty,
        superId,
        packPrice: resolved.price,
        packLabel: resolved.packLabel,
        packSize: resolved.packSize,
        productName: resolved.productName,
        brand: resolved.brand,
        imageUrl: resolved.imageUrl,
        priceOrigin: resolved.priceOrigin,
        syncedAt: resolved.syncedAt,
        sourceUrl: resolved.sourceUrl,
        propCost,
        inPantry: !!state.pantry[item.id],
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return { lines, totalCost, costPerPerson: totalCost / diners, liveCount };
}

export function calculateWeeklyData(state: AppState): WeeklyData {
  const cfg = state.config;
  const selected = cfg.selectedSupermarkets;
  const agg: Record<
    string,
    {
      qtyNeeded: number;
      usedIn: TicketItem['usedIn'];
    }
  > = {};

  let totalRealConsumedCost = 0;
  let totalDishesCount = 0;

  for (const dayId of cfg.days) {
    const dayObj = DAYS.find((d) => d.id === dayId);
    const dayMeals = state.weeklyMenu[dayId] || {};
    for (const mealId of cfg.meals) {
      const mealObj = MEAL_TYPES.find((m) => m.id === mealId);
      const entry = dayMeals[mealId];
      if (!entry) continue;
      const recipe = getRecipe(state, entry.recipeId);
      if (!recipe) continue;

      totalDishesCount++;
      const breakdown = getDishBreakdown(state, recipe);
      totalRealConsumedCost += breakdown.totalCost;

      for (const line of breakdown.lines) {
        const id = line.ing.id;
        if (!agg[id]) agg[id] = { qtyNeeded: 0, usedIn: [] };
        agg[id].qtyNeeded += line.scaledQty;
        agg[id].usedIn.push({
          dayShort: dayObj?.short || dayId,
          mealLabel: mealObj?.label || mealId,
          recipeName: recipe.name,
          qty: line.scaledQty,
          unit: line.ing.unit,
          propCost: line.propCost,
        });
      }
    }
  }

  const items: TicketItem[] = Object.entries(agg)
    .map(([ingId, info]): TicketItem | null => {
      const ing = getIng(state, ingId);
      if (!ing) return null;
      const inPantry = !!state.pantry[ingId];
      const { superId, resolved } = getAssignedSuperForIngredient(state, ingId);
      const packs = Math.max(1, Math.ceil(info.qtyNeeded / (resolved.packSize || 1)));
      const lineTotal = inPantry ? 0 : resolved.price * packs;
      return {
        ing,
        ingId,
        qtyNeeded: info.qtyNeeded,
        usedIn: info.usedIn,
        packs,
        inPantry,
        superId,
        packPrice: resolved.price,
        packLabel: resolved.packLabel,
        productName: resolved.productName,
        brand: resolved.brand,
        imageUrl: resolved.imageUrl,
        priceOrigin: resolved.priceOrigin,
        syncedAt: resolved.syncedAt,
        sourceUrl: resolved.sourceUrl,
        lineTotal,
        checked: !!state.checkedItems[ingId],
      };
    })
    .filter((x): x is TicketItem => x !== null);

  const superFullTotals: Partial<Record<SupermarketId, number>> = {};
  for (const sId of selected) {
    let sum = 0;
    for (const it of items) {
      if (!it.inPantry) {
        const res = getResolvedPackPrice(state, it.ingId, sId);
        const packsForStore = Math.max(1, Math.ceil(it.qtyNeeded / (res.packSize || 1)));
        sum += res.price * packsForStore;
      }
    }
    for (const m of state.manualItems) sum += m.price || 0;
    superFullTotals[sId] = sum;
  }

  let ticketTotal = 0;
  let pendingToPay = 0;
  let buyableCount = 0;
  let checkedCount = 0;
  let liveSyncedCount = 0;

  for (const it of items) {
    if (it.priceOrigin === 'live') liveSyncedCount++;
    if (it.inPantry) continue;
    buyableCount++;
    ticketTotal += it.lineTotal;
    if (it.checked) checkedCount++;
    else pendingToPay += it.lineTotal;
  }

  for (const m of state.manualItems) {
    buyableCount++;
    const p = m.price || 0;
    ticketTotal += p;
    if (m.checked) checkedCount++;
    else pendingToPay += p;
  }

  const singleTotals = Object.values(superFullTotals).filter(
    (v): v is number => typeof v === 'number'
  );
  const maxSingle = singleTotals.length ? Math.max(...singleTotals) : ticketTotal;
  const savingsVsWorst = Math.max(0, maxSingle - ticketTotal);

  return {
    items,
    superFullTotals,
    ticketTotal,
    pendingToPay,
    buyableCount,
    checkedCount,
    liveSyncedCount,
    savingsVsWorst,
    totalRealConsumedCost,
    totalDishesCount,
  };
}

export function isRecipeCompatible(
  state: AppState,
  recipe: Recipe,
  options?: { ignoreVeggieMode?: boolean; ignoreMaxCookTime?: boolean }
): boolean {
  const cfg = state.config;
  // STRICT EXCLUSIVE APPLIANCE CHECK: every step's appliance must be selected (or sin_fuego)
  if (!isRecipeApplianceCompatible(cfg.appliances, recipe)) return false;
  if (!options?.ignoreVeggieMode && cfg.veggieMode === 'puree_sauce' && recipe.veggieStyle === 'whole') {
    return false;
  }
  if (
    !options?.ignoreMaxCookTime &&
    typeof cfg.maxCookTime === 'number' &&
    cfg.maxCookTime > 0 &&
    recipe.time > cfg.maxCookTime
  ) {
    return false;
  }

  for (const item of recipe.ingredients || []) {
    if (cfg.excludedIngredients.includes(item.id)) return false;
    const ing = getIng(state, item.id);
    if (!ing) continue;
    for (const a of ing.allergens || []) {
      if (cfg.allergens.includes(a)) return false;
    }
    const lowName = ing.name.toLowerCase();
    for (const custom of cfg.customExclusions || []) {
      if (custom && lowName.includes(custom.toLowerCase())) return false;
    }
  }
  return true;
}

export function getCompatiblePoolForMeal(
  state: AppState,
  mealId: MealId,
  minDesiredCount = 1
): Recipe[] {
  const cfg = state.config;
  const allRecipes = [...BASE_RECIPES, ...Object.values(state.customRecipes || {})].filter(
    (r) => r.mealType === mealId
  );

  // Tier 1: Fully compatible AND directly uses the user's selected cooking appliance(s)
  const directStrict = allRecipes.filter(
    (r) => isRecipeCompatible(state, r) && usesSelectedApplianceDirectly(cfg.appliances, r)
  );
  if (directStrict.length >= minDesiredCount) return directStrict;

  // Tier 2: Fully compatible (includes pure sin_fuego cold dishes that need no extra appliance)
  const allStrict = allRecipes.filter((r) => isRecipeCompatible(state, r));
  if (allStrict.length >= minDesiredCount) return allStrict;

  // Tier 2b: If maxCookTime left too few recipes, relax maxCookTime ONLY (NEVER appliances or allergens!)
  if (typeof cfg.maxCookTime === 'number' && cfg.maxCookTime > 0) {
    const relaxedTimeDirect = allRecipes.filter(
      (r) =>
        isRecipeCompatible(state, r, { ignoreMaxCookTime: true }) &&
        usesSelectedApplianceDirectly(cfg.appliances, r)
    );
    if (relaxedTimeDirect.length >= minDesiredCount) return relaxedTimeDirect;

    const relaxedTimeAll = allRecipes.filter((r) =>
      isRecipeCompatible(state, r, { ignoreMaxCookTime: true })
    );
    if (relaxedTimeAll.length >= minDesiredCount) return relaxedTimeAll;
  }

  // Tier 3: If veggieMode left too few recipes for a single appliance, relax veggieMode ONLY (NEVER appliances or allergens!)
  const relaxedDirect = allRecipes.filter(
    (r) =>
      isRecipeCompatible(state, r, { ignoreVeggieMode: true, ignoreMaxCookTime: true }) &&
      usesSelectedApplianceDirectly(cfg.appliances, r)
  );
  if (relaxedDirect.length >= minDesiredCount) return relaxedDirect;

  const relaxedAll = allRecipes.filter((r) =>
    isRecipeCompatible(state, r, { ignoreVeggieMode: true, ignoreMaxCookTime: true })
  );
  if (relaxedAll.length > 0) return relaxedAll;

  // Absolute last resort: strictly appliance-exclusive recipes for this meal type
  const applianceOnly = allRecipes.filter((r) => isRecipeApplianceCompatible(cfg.appliances, r));
  return applianceOnly.length > 0 ? applianceOnly : allRecipes;
}

export function countCompatibleRecipes(state: AppState): number {
  const allRecipes = [...BASE_RECIPES, ...Object.values(state.customRecipes || {})];
  return allRecipes.filter((r) => isRecipeCompatible(state, r)).length;
}

export function buildUserConstraintsText(state: AppState): string {
  const cfg = state.config;
  const appNames = cfg.appliances.map((a) => `${a} (${APPLIANCES[a]?.label || a})`).join(', ');
  const supNames = cfg.selectedSupermarkets.map((s) => SUPERMARKETS[s]?.name || s).join(', ');
  const exNames = [
    ...cfg.excludedIngredients.map((id) => getIng(state, id)?.name).filter(Boolean),
    ...(cfg.customExclusions || []),
  ];
  const allergensText = cfg.allergens.length ? cfg.allergens.join(', ') : 'ninguno';
  let veggieRule = 'Verduras normales permitidas.';
  if (cfg.veggieMode === 'puree_sauce') {
    const prefs = cfg.veggiePrefs
      .map((p) => VEGGIE_PREF_OPTIONS.find((o) => o.id === p)?.label)
      .filter(Boolean)
      .join('; ');
    veggieRule = `REGLA ESTRICTA DE TEXTURA DE VERDURAS: El usuario NO tolera morder trozos de verdura entera. Cualquier verdura que lleve la receta DEBE ir 100% triturada en puré, crema suave o salsa batida sin tropezones (${prefs}).`;
  }
  const recentNames = state.usedRecipeHistory.slice(0, 25).join(', ');
  let kcalRule = 'Sin restricción específica de calorías.';
  if (cfg.dietMode) {
    const perMealShare = Math.round(cfg.targetKcal / Math.max(1, cfg.meals.length));
    kcalRule = cfg.strictKcalLimit
      ? `LÍMITE ESTRICTO DE CALORÍAS: El total diario por persona NO debe superar ${cfg.targetKcal} kcal (máximo orientativo por plato ~${perMealShare} kcal). Prioriza recetas ligeras que garanticen quedar por debajo del límite.`
      : `Objetivo calórico orientativo: aproximadamente ${cfg.targetKcal} kcal/día por persona (~${perMealShare} kcal por toma, con margen flexible).`;
  }
  const timeRule =
    typeof cfg.maxCookTime === 'number' && cfg.maxCookTime > 0
      ? `Tiempo máximo de preparación: máximo ${cfg.maxCookTime} minutos por plato.`
      : 'Sin límite estricto de tiempo de preparación.';
  return [
    `- Supermercados del usuario en España: ${supNames}`,
    `- Presupuesto semanal total: ${cfg.budget} € para ${cfg.diners} comensales`,
    `- ${kcalRule}`,
    `- ${timeRule}`,
    `- REGLA ABSOLUTA DE ELECTRODOMÉSTICOS (EXCLUSIVA): El usuario SOLO dispone de [${appNames}]. TODOS los pasos de cocinado deben hacerse EXCLUSIVAMENTE con estos electrodomésticos (más "sin_fuego" para cortar/mezclar/emplatar). PROHIBIDO usar sartén, olla, horno, batidora, microondas o plancha si NO están en esa lista.`,
    `- Alérgenos a evitar estrictamente: ${allergensText}`,
    `- Ingredientes VETADOS (PROHIBIDO incluirlos): ${exNames.length ? exNames.join(', ') : 'ninguno'}`,
    `- ${veggieRule}`,
    `- Recetas recientes que NO debes repetir: ${recentNames || 'ninguna'}`,
  ].join('\n');
}

export function ingestAIRecipe(
  state: AppState,
  raw: AIRawRecipe,
  fallbackMealType: MealId,
  sources: GroundingSource[] = [],
  preserveAnyAppliance = false
): {
  recipe: Recipe;
  newCustomIngredients: Record<string, Ingredient>;
} {
  const id = 'ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const allExisting = getAllIngredients(state);
  const newCustomIngredients: Record<string, Ingredient> = {};
  const mappedIngredients: Recipe['ingredients'] = [];

  for (const item of raw.ingredients || []) {
    const nameClean = (item.name || '').trim();
    if (!nameClean) continue;
    const existing = allExisting.find(
      (i) => i.name.toLowerCase() === nameClean.toLowerCase()
    );
    let ingId: string;
    if (existing) {
      ingId = existing.id;
    } else {
      ingId =
        'ing_ai_' +
        nameClean
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '_')
          .slice(0, 24);
      if (!getIng(state, ingId) && !newCustomIngredients[ingId]) {
        const aisle = item.aisle && AISLES.includes(item.aisle) ? item.aisle : 'Despensa y Pasta';
        newCustomIngredients[ingId] = {
          id: ingId,
          name: nameClean,
          aisle,
          unit: item.unit || 'g',
          packSize: Number(item.packSize) || (item.unit === 'ud' ? 4 : 500),
          packLabel: item.packLabel || (item.unit === 'ud' ? 'Pack 4 uds' : 'Envase 500 g'),
          basePrice: Number(item.packPriceEur) || 1.8,
          allergens: [],
          branded: true,
        };
      }
    }
    mappedIngredients.push({ id: ingId, qty: Number(item.qtyPerPerson) || 100 });
  }

  const allowedSet = new Set<ApplianceId>([...state.config.appliances, 'sin_fuego']);
  const primaryFallback: ApplianceId = state.config.appliances[0] || 'sin_fuego';
  const validApp: ApplianceId =
    raw.appliance && APPLIANCES[raw.appliance] && (preserveAnyAppliance || allowedSet.has(raw.appliance))
      ? raw.appliance
      : primaryFallback;

  const validMeal: MealId =
    raw.mealType && ['desayuno', 'comida', 'merienda', 'cena'].includes(raw.mealType)
      ? raw.mealType
      : fallbackMealType;

  const candidateUrl = raw.sourceUrl || sources[0]?.uri || null;
  const safeUrl = isSafeHttpUrl(candidateUrl) ? candidateUrl : null;

  const recipe: Recipe = {
    id,
    name: raw.name || 'Receta Web IA',
    mealType: validMeal,
    emoji: raw.emoji || '🍽️',
    time: Number(raw.timeMinutes) || 20,
    appliance: validApp,
    kcal: Number(raw.kcal) || 480,
    protein: Number(raw.protein) || 25,
    veggieStyle:
      raw.veggieStyle || (state.config.veggieMode === 'puree_sauce' ? 'sauce' : 'none'),
    isAI: true,
    sourceUrl: safeUrl,
    sourceTitle: raw.sourceTitle || sources[0]?.title || 'Receta generada con IA',
    ingredients: mappedIngredients,
    steps: (raw.steps || []).map((s) => {
      if (typeof s === 'string') return { text: s, appliance: validApp };
      const stepApp =
        s.appliance && APPLIANCES[s.appliance] && allowedSet.has(s.appliance)
          ? s.appliance
          : validApp;
      return {
        text: s.text || '',
        timer: s.timerSeconds || undefined,
        appliance: stepApp,
      };
    }),
  };

  return { recipe, newCustomIngredients };
}

export function getDayKcal(
  state: AppState,
  menu: AppState['weeklyMenu'],
  dayId: DayId
): number {
  let total = 0;
  for (const mealId of state.config.meals) {
    const rid = menu[dayId]?.[mealId]?.recipeId;
    if (!rid) continue;
    const r = getRecipe(state, rid);
    if (r) total += r.kcal;
  }
  return total;
}

export function getDayProtein(
  state: AppState,
  menu: AppState['weeklyMenu'],
  dayId: DayId
): number {
  let total = 0;
  for (const mealId of state.config.meals) {
    const rid = menu[dayId]?.[mealId]?.recipeId;
    if (!rid) continue;
    const r = getRecipe(state, rid);
    if (r) total += r.protein || 0;
  }
  return total;
}

export interface FridgeRecipeMatch {
  recipe: Recipe;
  matchedNames: string[];
  missingCount: number;
  coveragePct: number;
}

/**
 * Matches compatible recipes against ingredients the user currently has in the fridge or pantry.
 */
export function findFridgeRecipes(
  state: AppState,
  rawTerms: string[],
  usePantryToo = true
): FridgeRecipeMatch[] {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  const cleanTerms = rawTerms.map(normalize).filter((t) => t.length >= 2);
  const pantryIds = usePantryToo
    ? new Set(Object.entries(state.pantry || {}).filter(([, v]) => v).map(([k]) => k))
    : new Set<string>();

  if (cleanTerms.length === 0 && pantryIds.size === 0) return [];

  const allRecipes = [...BASE_RECIPES, ...Object.values(state.customRecipes || {})];
  const matches: FridgeRecipeMatch[] = [];

  for (const recipe of allRecipes) {
    if (!isRecipeCompatible(state, recipe)) continue;
    const matchedNames: string[] = [];
    let explicitTermHits = 0;
    let totalCounted = 0;

    for (const ref of recipe.ingredients || []) {
      const ing = getIng(state, ref.id);
      if (!ing) continue;
      if (ing.isBasic) continue; // Ignore salt/olive oil when computing main fridge matches
      totalCounted++;
      const normName = normalize(ing.name);
      const hitByTerm = cleanTerms.some((t) => normName.includes(t) || t.includes(normName));
      const hitByPantry = pantryIds.has(ing.id);

      if (hitByTerm) {
        explicitTermHits++;
        matchedNames.push(ing.name);
      } else if (hitByPantry) {
        matchedNames.push(ing.name);
      }
    }

    if (cleanTerms.length > 0 && explicitTermHits === 0) continue;
    if (matchedNames.length === 0) continue;

    const denom = Math.max(1, totalCounted);
    const missingCount = Math.max(0, totalCounted - matchedNames.length);
    const coveragePct = Math.round((matchedNames.length / denom) * 100);
    matches.push({ recipe, matchedNames, missingCount, coveragePct });
  }

  matches.sort((a, b) => {
    if (b.matchedNames.length !== a.matchedNames.length) {
      return b.matchedNames.length - a.matchedNames.length;
    }
    if (b.coveragePct !== a.coveragePct) return b.coveragePct - a.coveragePct;
    return a.missingCount - b.missingCount;
  });

  return matches.slice(0, 12);
}

/**
 * Strictly enforces daily calorie limit (dayKcal <= targetKcal) for every day
 * in a weekly menu when `dietMode && strictKcalLimit` is active.
 * Respects zero-duplicates (varied mode), atomic multi-day blocks (batch mode),
 * exclusive appliances, and tries to preserve budget.
 */
export function enforceWeeklyKcalLimit(
  state: AppState,
  menuInput: AppState['weeklyMenu'] = state.weeklyMenu
): {
  weeklyMenu: AppState['weeklyMenu'];
  withinKcal: boolean;
  maxDayKcal: number;
  swapsMade: number;
} {
  const cfg = state.config;
  const workingMenu: AppState['weeklyMenu'] = deepClone(menuInput);
  if (!cfg.dietMode || !cfg.strictKcalLimit) {
    const maxDayKcal = Math.max(0, ...cfg.days.map((d) => getDayKcal(state, workingMenu, d)));
    return { weeklyMenu: workingMenu, withinKcal: true, maxDayKcal, swapsMade: 0 };
  }

  const maxKcal = cfg.targetKcal;
  const isBatchMode = cfg.menuStyle === 'batch';
  let swapsMade = 0;

  if (isBatchMode) {
    const blocks: Array<{ mealId: MealId; days: DayId[]; recipeId: string }> = [];
    for (const mealId of cfg.meals) {
      let curDays: DayId[] = [];
      let curRid = '';
      for (const d of cfg.days) {
        const slot = workingMenu[d]?.[mealId];
        if (!slot) continue;
        if (slot.recipeId === curRid && slot.batchRole === 'reheat') {
          curDays.push(d);
        } else {
          if (curDays.length > 0 && curRid) {
            blocks.push({ mealId, days: curDays, recipeId: curRid });
          }
          curDays = [d];
          curRid = slot.recipeId;
        }
      }
      if (curDays.length > 0 && curRid) {
        blocks.push({ mealId, days: curDays, recipeId: curRid });
      }
    }

    for (let iter = 0; iter < 30; iter++) {
      const overDays = cfg.days.filter((d) => getDayKcal(state, workingMenu, d) > maxKcal);
      if (overDays.length === 0) break;

      const worstDay = overDays.sort(
        (a, b) => getDayKcal(state, workingMenu, b) - getDayKcal(state, workingMenu, a)
      )[0];

      const usedIds = new Set(blocks.map((b) => b.recipeId));
      let bestMove: { blockIdx: number; recipeId: string; drop: number; costDelta: number } | null =
        null;

      for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
        const blk = blocks[bIdx];
        if (!blk.days.includes(worstDay)) continue;
        const currentRecipe = getRecipe(state, blk.recipeId);
        if (!currentRecipe) continue;
        const currentCost = getDishBreakdown(state, currentRecipe).costPerPerson;

        const pool = getCompatiblePoolForMeal(state, blk.mealId, cfg.days.length);
        for (const cand of pool) {
          if (cand.id === blk.recipeId || usedIds.has(cand.id)) continue;
          const drop = currentRecipe.kcal - cand.kcal;
          if (drop <= 5) continue;
          const costDelta = getDishBreakdown(state, cand).costPerPerson - currentCost;
          if (
            !bestMove ||
            drop - costDelta * 35 > bestMove.drop - bestMove.costDelta * 35
          ) {
            bestMove = { blockIdx: bIdx, recipeId: cand.id, drop, costDelta };
          }
        }
      }

      if (!bestMove) break;
      const target = blocks[bestMove.blockIdx];
      target.recipeId = bestMove.recipeId;
      for (const d of target.days) {
        const prev = workingMenu[d]![target.mealId]!;
        workingMenu[d]![target.mealId] = { ...prev, recipeId: bestMove.recipeId };
      }
      swapsMade++;
    }
  } else {
    for (let iter = 0; iter < 45; iter++) {
      const overDays = cfg.days.filter((d) => getDayKcal(state, workingMenu, d) > maxKcal);
      if (overDays.length === 0) break;

      const worstDay = overDays.sort(
        (a, b) => getDayKcal(state, workingMenu, b) - getDayKcal(state, workingMenu, a)
      )[0];

      const weekUsedIds = new Set<string>();
      for (const d of cfg.days) {
        for (const m of cfg.meals) {
          const rid = workingMenu[d]?.[m]?.recipeId;
          if (rid) weekUsedIds.add(rid);
        }
      }

      let bestMove: { mealId: MealId; recipeId: string; score: number } | null = null;
      const excess = getDayKcal(state, workingMenu, worstDay) - maxKcal;

      for (const mealId of cfg.meals) {
        const curSlot = workingMenu[worstDay]?.[mealId];
        if (!curSlot) continue;
        const curRec = getRecipe(state, curSlot.recipeId);
        if (!curRec) continue;
        const curCost = getDishBreakdown(state, curRec).costPerPerson;

        const pool = getCompatiblePoolForMeal(state, mealId, cfg.days.length);
        for (const cand of pool) {
          if (cand.id === curSlot.recipeId || weekUsedIds.has(cand.id)) continue;
          const drop = curRec.kcal - cand.kcal;
          if (drop <= 5) continue;
          const costDelta = getDishBreakdown(state, cand).costPerPerson - curCost;
          // Prefer candidates that resolve the excess cleanly without skyrocketing price
          const coversExcessBonus = drop >= excess ? 80 : 0;
          const score = Math.min(drop, excess + 120) + coversExcessBonus - costDelta * 30;
          if (!bestMove || score > bestMove.score) {
            bestMove = { mealId, recipeId: cand.id, score };
          }
        }
      }

      if (!bestMove) break;
      const prev = workingMenu[worstDay]![bestMove.mealId]!;
      workingMenu[worstDay]![bestMove.mealId] = {
        recipeId: bestMove.recipeId,
        cooked: prev.cooked,
      };
      swapsMade++;
    }
  }

  const maxDayKcal = Math.max(0, ...cfg.days.map((d) => getDayKcal(state, workingMenu, d)));
  return {
    weeklyMenu: workingMenu,
    withinKcal: maxDayKcal <= maxKcal,
    maxDayKcal,
    swapsMade,
  };
}

/**
 * Strictly optimizes a weekly menu so the real whole-pack shopping ticket
 * stays at or below `maxBudget`, NEVER violating selected appliances,
 * NEVER introducing duplicate dishes within the same week (varied mode),
 * and respecting strictKcalLimit when enabled.
 */
export function enforceWeeklyBudget(
  state: AppState,
  maxBudget = state.config.budget
): {
  weeklyMenu: AppState['weeklyMenu'];
  usedNames: string[];
  finalTicketTotal: number;
  withinBudget: boolean;
  withinKcal: boolean;
  swapsMade: number;
} {
  const cfg = state.config;
  let workingMenu: AppState['weeklyMenu'] = deepClone(state.weeklyMenu);
  const isBatchMode = cfg.menuStyle === 'batch';
  const strictKcal = cfg.dietMode && cfg.strictKcalLimit;

  let swapsMade = 0;

  if (strictKcal) {
    const kcalFirst = enforceWeeklyKcalLimit(state, workingMenu);
    workingMenu = kcalFirst.weeklyMenu;
    swapsMade += kcalFirst.swapsMade;
  }

  const evalTicket = (menu: AppState['weeklyMenu']) =>
    calculateWeeklyData({ ...state, weeklyMenu: menu }).ticketTotal;

  let currentTotal = evalTicket(workingMenu);

  if (isBatchMode) {
    // Batch mode: identify contiguous blocks per mealId and optimize block-by-block
    const blocks: Array<{ mealId: MealId; days: DayId[]; recipeId: string }> = [];
    for (const mealId of cfg.meals) {
      let curDays: DayId[] = [];
      let curRid = '';
      for (const d of cfg.days) {
        const slot = workingMenu[d]?.[mealId];
        if (!slot) continue;
        if (slot.recipeId === curRid && slot.batchRole === 'reheat') {
          curDays.push(d);
        } else {
          if (curDays.length > 0 && curRid) {
            blocks.push({ mealId, days: curDays, recipeId: curRid });
          }
          curDays = [d];
          curRid = slot.recipeId;
        }
      }
      if (curDays.length > 0 && curRid) {
        blocks.push({ mealId, days: curDays, recipeId: curRid });
      }
    }

    for (let iter = 0; iter < 24 && currentTotal > maxBudget + 0.005; iter++) {
      let bestImprovement = 0.01;
      let bestMove: { blockIdx: number; recipeId: string; nextTotal: number } | null = null;

      const usedIds = new Set(blocks.map((b) => b.recipeId));

      for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
        const blk = blocks[bIdx];
        const pool = getCompatiblePoolForMeal(state, blk.mealId, cfg.days.length);

        const curRec = getRecipe(state, blk.recipeId);
        for (const candidate of pool) {
          if (candidate.id === blk.recipeId || usedIds.has(candidate.id)) continue;

          if (strictKcal && curRec && candidate.kcal > curRec.kcal) {
            const wouldExceed = blk.days.some(
              (d) => getDayKcal(state, workingMenu, d) - curRec.kcal + candidate.kcal > cfg.targetKcal
            );
            if (wouldExceed) continue;
          }

          // Temporarily swap entire block
          const saved = blk.days.map((d) => workingMenu[d]![blk.mealId]!);
          blk.days.forEach((d, idx) => {
            workingMenu[d]![blk.mealId] = {
              ...saved[idx],
              recipeId: candidate.id,
            };
          });
          const candidateTotal = evalTicket(workingMenu);
          blk.days.forEach((d, idx) => {
            workingMenu[d]![blk.mealId] = saved[idx];
          });

          const savings = currentTotal - candidateTotal + (isBatchFriendlyRecipe(candidate) ? 0.15 : 0);
          if (savings > bestImprovement) {
            bestImprovement = savings;
            bestMove = { blockIdx: bIdx, recipeId: candidate.id, nextTotal: candidateTotal };
          }
        }
      }

      if (!bestMove) break;
      const target = blocks[bestMove.blockIdx];
      target.recipeId = bestMove.recipeId;
      for (const d of target.days) {
        const prev = workingMenu[d]![target.mealId]!;
        workingMenu[d]![target.mealId] = { ...prev, recipeId: bestMove.recipeId };
      }
      currentTotal = bestMove.nextTotal;
      swapsMade++;
    }
  } else {
    // Varied mode: STRICT ZERO DUPLICATES within the entire week!
    for (let iter = 0; iter < 40 && currentTotal > maxBudget + 0.005; iter++) {
      let bestImprovement = 0.01;
      let bestMove: { dayId: DayId; mealId: MealId; recipeId: string; nextTotal: number } | null =
        null;

      const weekUsedIds = new Set<string>();
      for (const d of cfg.days) {
        for (const m of cfg.meals) {
          const rid = workingMenu[d]?.[m]?.recipeId;
          if (rid) weekUsedIds.add(rid);
        }
      }

      for (const dayId of cfg.days) {
        for (const mealId of cfg.meals) {
          const currentSlot = workingMenu[dayId]?.[mealId];
          if (!currentSlot) continue;

          const pool = getCompatiblePoolForMeal(state, mealId, cfg.days.length);
          const curRec = getRecipe(state, currentSlot.recipeId);
          const curDayKcal = strictKcal ? getDayKcal(state, workingMenu, dayId) : 0;

          for (const candidate of pool) {
            // Strictly forbid duplicates within the same week
            if (candidate.id === currentSlot.recipeId || weekUsedIds.has(candidate.id)) continue;
            // Strictly respect daily kcal limit when enabled
            if (strictKcal && curRec && curDayKcal - curRec.kcal + candidate.kcal > cfg.targetKcal) {
              continue;
            }

            workingMenu[dayId]![mealId] = { recipeId: candidate.id, cooked: currentSlot.cooked };
            const candidateTotal = evalTicket(workingMenu);
            workingMenu[dayId]![mealId] = currentSlot;

            const savings = currentTotal - candidateTotal;
            const adjustedSavings = savings + (Math.random() - 0.5) * 0.12;

            if (adjustedSavings > bestImprovement) {
              bestImprovement = adjustedSavings;
              bestMove = {
                dayId,
                mealId,
                recipeId: candidate.id,
                nextTotal: candidateTotal,
              };
            }
          }
        }
      }

      if (!bestMove) break;
      const prevSlot = workingMenu[bestMove.dayId]![bestMove.mealId]!;
      workingMenu[bestMove.dayId]![bestMove.mealId] = {
        recipeId: bestMove.recipeId,
        cooked: prevSlot.cooked,
      };
      currentTotal = bestMove.nextTotal;
      swapsMade++;
    }
  }

  const usedNames: string[] = [];
  for (const dayId of cfg.days) {
    for (const mealId of cfg.meals) {
      const rid = workingMenu[dayId]?.[mealId]?.recipeId;
      const r = rid ? getRecipe(state, rid) : null;
      if (r && !usedNames.includes(r.name)) usedNames.push(r.name);
    }
  }

  const maxDayKcal = Math.max(0, ...cfg.days.map((d) => getDayKcal(state, workingMenu, d)));
  const withinKcal = !strictKcal || maxDayKcal <= cfg.targetKcal;

  return {
    weeklyMenu: workingMenu,
    usedNames,
    finalTicketTotal: currentTotal,
    withinBudget: currentTotal <= maxBudget + 0.005,
    withinKcal,
    swapsMade,
  };
}

export function findBudgetFriendlySwap(
  state: AppState,
  dayId: DayId,
  mealId: MealId
): Recipe | null {
  const current = state.weeklyMenu[dayId]?.[mealId];
  if (!current) return null;

  const weekIds = new Set<string>();
  Object.values(state.weeklyMenu).forEach((d) =>
    Object.values(d || {}).forEach((e) => {
      if (e) weekIds.add(e.recipeId);
    })
  );

  const compatiblePool = getCompatiblePoolForMeal(state, mealId, state.config.days.length + 1);
  let pool = compatiblePool.filter((r) => !weekIds.has(r.id));
  if (pool.length === 0) {
    pool = compatiblePool.filter((r) => r.id !== current.recipeId);
  }
  if (pool.length === 0) return null;

  const strictKcal = state.config.dietMode && state.config.strictKcalLimit;
  const curRecipe = getRecipe(state, current.recipeId);
  const curDayKcal = strictKcal ? getDayKcal(state, state.weeklyMenu, dayId) : 0;

  if (strictKcal && curRecipe) {
    const kcalOk = pool.filter(
      (r) => curDayKcal - curRecipe.kcal + r.kcal <= state.config.targetKcal
    );
    if (kcalOk.length > 0) pool = kcalOk;
  }

  const evaluated = pool.map((r) => {
    const testMenu: WeeklyMenuMap = {
      ...state.weeklyMenu,
      [dayId]: {
        ...(state.weeklyMenu[dayId] || {}),
        [mealId]: { recipeId: r.id, cooked: false },
      },
    };
    const nextTotal = calculateWeeklyData({ ...state, weeklyMenu: testMenu }).ticketTotal;
    return { recipe: r, nextTotal };
  });

  const withinBudget = evaluated.filter((x) => x.nextTotal <= state.config.budget + 0.005);
  if (withinBudget.length > 0) {
    return withinBudget[Math.floor(Math.random() * withinBudget.length)].recipe;
  }

  evaluated.sort((a, b) => a.nextTotal - b.nextTotal);
  const topSlice = evaluated.slice(0, Math.min(5, evaluated.length));
  return topSlice[Math.floor(Math.random() * topSlice.length)].recipe;
}

function buildRandomizedWeekDraft(
  state: AppState,
  avoidIds: Set<string> = new Set(),
  recentHistoryNames: Set<string> = new Set()
): WeeklyMenuMap {
  const cfg = state.config;
  const newMenu: WeeklyMenuMap = {};
  const usedThisWeek = new Set<string>();
  const totalSlots = Math.max(1, cfg.days.length * cfg.meals.length);
  const targetPortionBudget = (cfg.budget / cfg.diners / totalSlots) * 1.25;

  for (const dayId of cfg.days) {
    newMenu[dayId] = {};
  }

  for (const mealId of cfg.meals) {
    const pool = getCompatiblePoolForMeal(state, mealId, cfg.days.length);

    if (cfg.menuStyle === 'batch') {
      // BATCH COOKING MODE: group consecutive days into blocks of `batchDaysPerDish` (2, 3, or 4 days)
      const span = Math.max(2, Math.min(4, cfg.batchDaysPerDish || 3));
      const chunks: DayId[][] = [];
      for (let i = 0; i < cfg.days.length; i += span) {
        chunks.push(cfg.days.slice(i, i + span));
      }

      for (const chunk of chunks) {
        let candidates = pool.filter(
          (r) => !usedThisWeek.has(r.id) && !avoidIds.has(r.id) && isBatchFriendlyRecipe(r)
        );
        if (candidates.length === 0) {
          candidates = pool.filter((r) => !usedThisWeek.has(r.id) && !avoidIds.has(r.id));
        }
        if (candidates.length === 0) {
          candidates = pool.filter((r) => !usedThisWeek.has(r.id) && isBatchFriendlyRecipe(r));
        }
        if (candidates.length === 0) {
          candidates = pool.filter((r) => !usedThisWeek.has(r.id));
        }
        if (candidates.length === 0) {
          candidates = pool;
        }

        const mealKcalShare =
          mealId === 'comida'
            ? 0.36
            : mealId === 'cena'
              ? 0.28
              : mealId === 'desayuno'
                ? 0.22
                : 0.14;
        const mealTargetKcal = cfg.targetKcal * mealKcalShare;

        const scored = candidates
          .map((r) => {
            const cost = getDishBreakdown(state, r).costPerPerson;
            let score = Math.random() * 14;
            if (isBatchFriendlyRecipe(r)) score += 6;
            if (usesSelectedApplianceDirectly(cfg.appliances, r)) score += 4;
            if (cost <= targetPortionBudget) score += 5;
            else score -= (cost - targetPortionBudget) * 3.0;
            if (recentHistoryNames.has(r.name)) score -= 8;
            if (cfg.dietMode) {
              if (cfg.strictKcalLimit && r.kcal > mealTargetKcal) {
                score -= (r.kcal - mealTargetKcal) / 22;
              } else {
                score -= Math.abs(r.kcal - mealTargetKcal) / 90;
              }
            }
            return { r, score };
          })
          .sort((a, b) => b.score - a.score);

        const topPool = scored.slice(0, Math.min(4, scored.length));
        const chosen = topPool[Math.floor(Math.random() * topPool.length)].r;
        usedThisWeek.add(chosen.id);

        chunk.forEach((dId, idx) => {
          newMenu[dId]![mealId] = {
            recipeId: chosen.id,
            cooked: false,
            batchRole: idx === 0 ? 'cook' : 'reheat',
            batchTotalDays: chunk.length,
            batchDayIndex: idx + 1,
          };
        });
      }
      continue;
    }

    // VARIED MODE: EVERY dish for this mealType in the week MUST be unique (0 repetitions!)
    for (const dayId of cfg.days) {
      let candidates = pool.filter((r) => !usedThisWeek.has(r.id) && !avoidIds.has(r.id));
      if (candidates.length === 0) {
        candidates = pool.filter((r) => !usedThisWeek.has(r.id));
      }
      if (candidates.length === 0) {
        // Only if the user's ultra-restrictive filter literally has < days compatible recipes
        candidates = pool;
      }

      const scored = candidates
        .map((r) => {
          const cost = getDishBreakdown(state, r).costPerPerson;
          let score = Math.random() * 20;
          if (usesSelectedApplianceDirectly(cfg.appliances, r)) score += 5;
          if (cost <= targetPortionBudget) score += 5;
          else score -= (cost - targetPortionBudget) * 3.0;

          if (recentHistoryNames.has(r.name)) score -= 9;

          if (
            cfg.veggieMode === 'puree_sauce' &&
            ['puree', 'sauce', 'hidden'].includes(r.veggieStyle)
          ) {
            score += 3;
          }
          if (cfg.dietMode) {
            const share =
              mealId === 'comida'
                ? 0.36
                : mealId === 'cena'
                  ? 0.28
                  : mealId === 'desayuno'
                    ? 0.22
                    : 0.14;
            const mealTarget = cfg.targetKcal * share;
            if (cfg.strictKcalLimit && r.kcal > mealTarget) {
              score -= (r.kcal - mealTarget) / 22;
            } else {
              score -= Math.abs(r.kcal - mealTarget) / 90;
            }
          }
          return { r, score };
        })
        .sort((a, b) => b.score - a.score);

      const topPool = scored.slice(0, Math.min(5, scored.length));
      const chosen = topPool[Math.floor(Math.random() * topPool.length)].r;
      usedThisWeek.add(chosen.id);
      newMenu[dayId]![mealId] = { recipeId: chosen.id, cooked: false };
    }
  }

  return newMenu;
}

export function generateQuickWeeklyMenu(state: AppState): {
  weeklyMenu: WeeklyMenuMap;
  usedNames: string[];
  finalTicketTotal: number;
  withinBudget: boolean;
  withinKcal: boolean;
} {
  const cfg = state.config;
  const currentWeekIds = new Set<string>();
  Object.values(state.weeklyMenu || {}).forEach((d) =>
    Object.values(d || {}).forEach((slot) => {
      if (slot?.recipeId) currentWeekIds.add(slot.recipeId);
    })
  );
  const recentHistoryNames = new Set((state.usedRecipeHistory || []).slice(0, 35));

  const draft = buildRandomizedWeekDraft(state, currentWeekIds, recentHistoryNames);
  const enforced = enforceWeeklyBudget({ ...state, weeklyMenu: draft }, cfg.budget);
  return {
    weeklyMenu: enforced.weeklyMenu,
    usedNames: enforced.usedNames,
    finalTicketTotal: enforced.finalTicketTotal,
    withinBudget: enforced.withinBudget,
    withinKcal: enforced.withinKcal,
  };
}

// =========================================================================
// MONTHLY PLANNER (4 WEEKS) & FULL-MONTH SHOPPING TICKET ENGINE
// =========================================================================

export interface MonthlyData extends WeeklyData {
  weekSubtotals: number[];
  uniqueDishesCount: number;
  plannedDaysCount: number;
}

export function calculateMonthlyData(
  state: AppState,
  weeksOverride?: WeeklyMenuMap[]
): MonthlyData {
  const cfg = state.config;
  const selected = cfg.selectedSupermarkets;
  const weeks = weeksOverride || state.monthlyMenu || [];

  const agg: Record<
    string,
    {
      qtyNeeded: number;
      usedIn: TicketItem['usedIn'];
    }
  > = {};

  let totalRealConsumedCost = 0;
  let totalDishesCount = 0;
  const uniqueIds = new Set<string>();
  const weekSubtotals: number[] = [];

  for (let wIdx = 0; wIdx < 4; wIdx++) {
    const weekMenu = weeks[wIdx] || {};
    let weekConsumed = 0;

    for (const dayId of cfg.days) {
      const dayObj = DAYS.find((d) => d.id === dayId);
      const dayMeals = weekMenu[dayId] || {};
      for (const mealId of cfg.meals) {
        const mealObj = MEAL_TYPES.find((m) => m.id === mealId);
        const entry = dayMeals[mealId];
        if (!entry) continue;
        const recipe = getRecipe(state, entry.recipeId);
        if (!recipe) continue;

        totalDishesCount++;
        uniqueIds.add(recipe.id);
        const breakdown = getDishBreakdown(state, recipe);
        totalRealConsumedCost += breakdown.totalCost;
        weekConsumed += breakdown.totalCost;

        for (const line of breakdown.lines) {
          const id = line.ing.id;
          if (!agg[id]) agg[id] = { qtyNeeded: 0, usedIn: [] };
          agg[id].qtyNeeded += line.scaledQty;
          agg[id].usedIn.push({
            dayShort: `S${wIdx + 1} ${dayObj?.short || dayId}`,
            mealLabel: mealObj?.label || mealId,
            recipeName: recipe.name,
            qty: line.scaledQty,
            unit: line.ing.unit,
            propCost: line.propCost,
          });
        }
      }
    }
    weekSubtotals.push(weekConsumed);
  }

  const items: TicketItem[] = Object.entries(agg)
    .map(([ingId, info]): TicketItem | null => {
      const ing = getIng(state, ingId);
      if (!ing) return null;
      const inPantry = !!state.pantry[ingId];
      const { superId, resolved } = getAssignedSuperForIngredient(state, ingId);
      const packs = Math.max(1, Math.ceil(info.qtyNeeded / (resolved.packSize || 1)));
      const lineTotal = inPantry ? 0 : resolved.price * packs;
      return {
        ing,
        ingId,
        qtyNeeded: info.qtyNeeded,
        usedIn: info.usedIn,
        packs,
        inPantry,
        superId,
        packPrice: resolved.price,
        packLabel: resolved.packLabel,
        productName: resolved.productName,
        brand: resolved.brand,
        imageUrl: resolved.imageUrl,
        priceOrigin: resolved.priceOrigin,
        syncedAt: resolved.syncedAt,
        sourceUrl: resolved.sourceUrl,
        lineTotal,
        checked: !!state.checkedItems[`month_${ingId}`],
      };
    })
    .filter((x): x is TicketItem => x !== null);

  const superFullTotals: Partial<Record<SupermarketId, number>> = {};
  for (const sId of selected) {
    let sum = 0;
    for (const it of items) {
      if (!it.inPantry) {
        const res = getResolvedPackPrice(state, it.ingId, sId);
        const packsForStore = Math.max(1, Math.ceil(it.qtyNeeded / (res.packSize || 1)));
        sum += res.price * packsForStore;
      }
    }
    superFullTotals[sId] = sum;
  }

  let ticketTotal = 0;
  let pendingToPay = 0;
  let buyableCount = 0;
  let checkedCount = 0;
  let liveSyncedCount = 0;

  for (const it of items) {
    if (it.priceOrigin === 'live') liveSyncedCount++;
    if (it.inPantry) continue;
    buyableCount++;
    ticketTotal += it.lineTotal;
    if (it.checked) checkedCount++;
    else pendingToPay += it.lineTotal;
  }

  const singleTotals = Object.values(superFullTotals).filter(
    (v): v is number => typeof v === 'number'
  );
  const maxSingle = singleTotals.length ? Math.max(...singleTotals) : ticketTotal;
  const savingsVsWorst = Math.max(0, maxSingle - ticketTotal);

  return {
    items,
    superFullTotals,
    ticketTotal,
    pendingToPay,
    buyableCount,
    checkedCount,
    liveSyncedCount,
    savingsVsWorst,
    totalRealConsumedCost,
    totalDishesCount,
    weekSubtotals,
    uniqueDishesCount: uniqueIds.size,
    plannedDaysCount: cfg.days.length * 4,
  };
}

export function enforceMonthlyBudget(
  state: AppState,
  weeksInput: WeeklyMenuMap[],
  maxMonthlyBudget = state.config.budget * 4
): {
  monthlyMenu: WeeklyMenuMap[];
  finalTicketTotal: number;
  withinBudget: boolean;
  swapsMade: number;
} {
  const cfg = state.config;
  const workingWeeks: WeeklyMenuMap[] = deepClone(weeksInput);

  const evalMonth = (w: WeeklyMenuMap[]) => calculateMonthlyData(state, w).ticketTotal;
  let currentTotal = evalMonth(workingWeeks);
  let swapsMade = 0;

  if (currentTotal <= maxMonthlyBudget + 0.005) {
    return {
      monthlyMenu: workingWeeks,
      finalTicketTotal: currentTotal,
      withinBudget: true,
      swapsMade: 0,
    };
  }

  // First pass: optimize each individual week toward its weekly share while checking the full-month total
  for (let wIdx = 0; wIdx < 4 && currentTotal > maxMonthlyBudget + 0.005; wIdx++) {
    const res = enforceWeeklyBudget(
      { ...state, weeklyMenu: workingWeeks[wIdx] || {} },
      cfg.budget
    );
    workingWeeks[wIdx] = res.weeklyMenu;
    swapsMade += res.swapsMade;
    currentTotal = evalMonth(workingWeeks);
  }

  // Second pass (varied mode only, if still slightly above monthly budget): swap highest-cost slots globally
  for (
    let iter = 0;
    cfg.menuStyle !== 'batch' && iter < 24 && currentTotal > maxMonthlyBudget + 0.005;
    iter++
  ) {
    let bestDrop = 0.05;
    let bestMove: { wIdx: number; dayId: DayId; mealId: MealId; recipeId: string; nextTotal: number } | null =
      null;

    // Pick the 6 priciest dishes across the month to test replacing
    const slots: Array<{ wIdx: number; dayId: DayId; mealId: MealId; cost: number; recipeId: string }> = [];
    for (let wIdx = 0; wIdx < 4; wIdx++) {
      for (const dayId of cfg.days) {
        for (const mealId of cfg.meals) {
          const rid = workingWeeks[wIdx]?.[dayId]?.[mealId]?.recipeId;
          if (!rid) continue;
          const r = getRecipe(state, rid);
          if (!r) continue;
          slots.push({
            wIdx,
            dayId,
            mealId,
            cost: getDishBreakdown(state, r).totalCost,
            recipeId: rid,
          });
        }
      }
    }
    slots.sort((a, b) => b.cost - a.cost);

    for (const slot of slots.slice(0, 6)) {
      const weekUsedIds = new Set<string>();
      for (const d of cfg.days) {
        for (const m of cfg.meals) {
          const id = workingWeeks[slot.wIdx]?.[d]?.[m]?.recipeId;
          if (id) weekUsedIds.add(id);
        }
      }

      const pool = getCompatiblePoolForMeal(state, slot.mealId, cfg.days.length).filter(
        (r) => r.id !== slot.recipeId && !weekUsedIds.has(r.id)
      );
      if (pool.length === 0) continue;

      // Test 10 economical candidates without duplicating within that week (or breaching strict kcal)
      const strictKcal = cfg.dietMode && cfg.strictKcalLimit;
      const curRec = getRecipe(state, slot.recipeId);
      const curDayKcal = strictKcal
        ? getDayKcal(state, workingWeeks[slot.wIdx] || {}, slot.dayId)
        : 0;
      const cheapCandidates = pool
        .filter((r) => {
          if (!strictKcal || !curRec) return true;
          return curDayKcal - curRec.kcal + r.kcal <= cfg.targetKcal;
        })
        .map((r) => ({ r, c: getDishBreakdown(state, r).totalCost }))
        .sort((a, b) => a.c - b.c)
        .slice(0, 10);

      for (const { r } of cheapCandidates) {
        const prev = workingWeeks[slot.wIdx]![slot.dayId]![slot.mealId]!;
        workingWeeks[slot.wIdx]![slot.dayId]![slot.mealId] = { recipeId: r.id, cooked: prev.cooked };
        const nextTotal = evalMonth(workingWeeks);
        workingWeeks[slot.wIdx]![slot.dayId]![slot.mealId] = prev;

        const drop = currentTotal - nextTotal;
        if (drop > bestDrop) {
          bestDrop = drop;
          bestMove = {
            wIdx: slot.wIdx,
            dayId: slot.dayId,
            mealId: slot.mealId,
            recipeId: r.id,
            nextTotal,
          };
        }
      }
    }

    if (!bestMove) break;
    const prev = workingWeeks[bestMove.wIdx]![bestMove.dayId]![bestMove.mealId]!;
    workingWeeks[bestMove.wIdx]![bestMove.dayId]![bestMove.mealId] = {
      recipeId: bestMove.recipeId,
      cooked: prev.cooked,
    };
    currentTotal = bestMove.nextTotal;
    swapsMade++;
  }

  return {
    monthlyMenu: workingWeeks,
    finalTicketTotal: currentTotal,
    withinBudget: currentTotal <= maxMonthlyBudget + 0.005,
    swapsMade,
  };
}

export function generateMonthlyMenu(state: AppState): {
  monthlyMenu: WeeklyMenuMap[];
  finalTicketTotal: number;
  withinBudget: boolean;
  uniqueDishesCount: number;
} {
  const usedAcrossMonth = new Set<string>();
  const recentHistoryNames = new Set((state.usedRecipeHistory || []).slice(0, 15));
  const rawWeeks: WeeklyMenuMap[] = [];

  for (let wIdx = 0; wIdx < 4; wIdx++) {
    let draft = buildRandomizedWeekDraft(state, usedAcrossMonth, recentHistoryNames);
    if (state.config.dietMode && state.config.strictKcalLimit) {
      draft = enforceWeeklyKcalLimit(state, draft).weeklyMenu;
    }
    Object.values(draft).forEach((d) =>
      Object.values(d || {}).forEach((slot) => {
        if (slot?.recipeId) usedAcrossMonth.add(slot.recipeId);
      })
    );
    rawWeeks.push(draft);
  }

  const enforced = enforceMonthlyBudget(state, rawWeeks, state.config.budget * 4);
  const data = calculateMonthlyData(state, enforced.monthlyMenu);

  return {
    monthlyMenu: enforced.monthlyMenu,
    finalTicketTotal: enforced.finalTicketTotal,
    withinBudget: enforced.withinBudget,
    uniqueDishesCount: data.uniqueDishesCount,
  };
}

export function findMonthlyBudgetFriendlySwap(
  state: AppState,
  weekIdx: number,
  dayId: DayId,
  mealId: MealId
): Recipe | null {
  const weeks = state.monthlyMenu || [];
  const current = weeks[weekIdx]?.[dayId]?.[mealId];
  if (!current) return null;

  const sameWeekIds = new Set<string>();
  Object.values(weeks[weekIdx] || {}).forEach((d) =>
    Object.values(d || {}).forEach((e) => {
      if (e) sameWeekIds.add(e.recipeId);
    })
  );

  const monthIds = new Set<string>();
  weeks.forEach((w) =>
    Object.values(w || {}).forEach((d) =>
      Object.values(d || {}).forEach((e) => {
        if (e) monthIds.add(e.recipeId);
      })
    )
  );

  const compatiblePool = getCompatiblePoolForMeal(state, mealId, state.config.days.length + 1);
  let pool = compatiblePool.filter((r) => !monthIds.has(r.id));
  if (pool.length === 0) {
    pool = compatiblePool.filter((r) => !sameWeekIds.has(r.id));
  }
  if (pool.length === 0) {
    pool = compatiblePool.filter((r) => r.id !== current.recipeId);
  }
  if (pool.length === 0) return null;

  const strictKcal = state.config.dietMode && state.config.strictKcalLimit;
  const curRecipe = getRecipe(state, current.recipeId);
  if (strictKcal && curRecipe) {
    const curDayKcal = getDayKcal(state, weeks[weekIdx] || {}, dayId);
    const kcalOk = pool.filter(
      (r) => curDayKcal - curRecipe.kcal + r.kcal <= state.config.targetKcal
    );
    if (kcalOk.length > 0) pool = kcalOk;
  }

  const maxMonthlyBudget = state.config.budget * 4;
  const evaluated = pool.map((r) => {
    const testWeeks = weeks.map((w, idx) =>
      idx !== weekIdx
        ? w
        : {
            ...w,
            [dayId]: {
              ...(w?.[dayId] || {}),
              [mealId]: { recipeId: r.id, cooked: false },
            },
          }
    );
    const nextTotal = calculateMonthlyData(state, testWeeks).ticketTotal;
    return { recipe: r, nextTotal };
  });

  const withinBudget = evaluated.filter((x) => x.nextTotal <= maxMonthlyBudget + 0.005);
  if (withinBudget.length > 0) {
    return withinBudget[Math.floor(Math.random() * withinBudget.length)].recipe;
  }

  evaluated.sort((a, b) => a.nextTotal - b.nextTotal);
  const topSlice = evaluated.slice(0, Math.min(5, evaluated.length));
  return topSlice[Math.floor(Math.random() * topSlice.length)].recipe;
}

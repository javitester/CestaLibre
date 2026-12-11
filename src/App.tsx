import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BASE_INGREDIENTS, BASE_RECIPES, MEAL_TYPES, SUPERMARKETS } from './data/catalog';
import { ConfigTab } from './components/ConfigTab';
import { DiscoverTab } from './components/DiscoverTab';
import { Header, type AuthUserSummary } from './components/Header';
import { ImportRecipeModal } from './components/ImportRecipeModal';
import { MenuTab } from './components/MenuTab';
import { MonthTab } from './components/MonthTab';
import {
  AccountModal,
  AddManualItemModal,
  AddToWeekModal,
  EditPriceModal,
  RecipeModal,
  SaveMenuModal,
  SavedWeeksModal,
  SwitchSuperModal,
} from './components/Modals';
import { PantryTab } from './components/PantryTab';
import { OfflineIndicator } from './components/PWAInstallButton';
import { TicketTab } from './components/TicketTab';
import {
  ensureUserProfile,
  fetchCloudPlannerState,
  savePlannerStateToCloud,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
  subscribePlannerSync,
  type SyncedPlannerPayload,
} from './firebase';
import type {
  AIRawRecipe,
  AllergenId,
  ApplianceId,
  AppConfig,
  AppState,
  ConfigSubTabId,
  DayId,
  GroundingSource,
  Ingredient,
  LivePriceEntry,
  MealId,
  MenuStyle,
  Recipe,
  SupermarketId,
  TabId,
  VeggiePrefId,
  WeeklyMenuMap,
} from './types';
import {
  buildUserConstraintsText,
  calculateMonthlyData,
  calculateWeeklyData,
  countCompatibleRecipes,
  deepClone,
  enforceMonthlyBudget,
  enforceWeeklyBudget,
  enforceWeeklyKcalLimit,
  findBudgetFriendlySwap,
  findMonthlyBudgetFriendlySwap,
  formatEur,
  generateMonthlyMenu,
  generateQuickWeeklyMenu,
  getIng,
  ingestAIRecipe,
} from './utils/pricing';

const STORAGE_KEY = 'cestalibre_pro_ai_v4';

const DEFAULT_CONFIG: AppConfig = {
  budget: 65,
  selectedSupermarkets: ['carrefour', 'mercadona', 'lidl', 'dia'],
  combinedCart: true,
  diners: 2,
  days: ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'],
  meals: ['desayuno', 'comida', 'cena'],
  dietMode: false,
  targetKcal: 2000,
  strictKcalLimit: true,
  maxCookTime: null,
  menuStyle: 'varied',
  batchDaysPerDish: 3,
  appliances: ['airfryer', 'induccion', 'microondas', 'horno', 'batidora', 'olla', 'plancha'],
  veggieMode: 'puree_sauce',
  veggiePrefs: ['pures', 'salsas', 'ocultas'],
  allergens: [],
  excludedIngredients: [],
  customExclusions: [],
};

function createInitialState(): AppState {
  const base: AppState = {
    activeTab: 'menu',
    configSubTab: 'budget',
    selectedDay: 'lun',
    menuViewMode: 'day',
    ticketGroupBy: 'supermarket',
    moveCheckedDown: true,
    config: { ...DEFAULT_CONFIG },
    weeklyMenu: {},
    monthlyMenu: [],
    selectedMonthWeek: 0,
    customRecipes: {},
    customIngredients: {},
    usedRecipeHistory: [],
    pantry: { aceite_oliva: true, sal: true, pimenton: true, ajo: true },
    checkedItems: {},
    superOverrides: {},
    customPrices: {},
    livePrices: {},
    liveSources: [],
    lastPriceSyncAt: null,
    manualItems: [],
    savedWeeks: [],
    savedMonths: [],
    favoriteRecipes: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState> & { activeTab?: string };
      const validTab: TabId =
        parsed.activeTab === 'config' ||
        parsed.activeTab === 'menu' ||
        parsed.activeTab === 'month' ||
        parsed.activeTab === 'discover' ||
        parsed.activeTab === 'pantry'
          ? parsed.activeTab
          : 'menu';
      const merged: AppState = {
        ...base,
        ...parsed,
        activeTab: validTab,
        monthlyMenu: Array.isArray(parsed.monthlyMenu) ? parsed.monthlyMenu : [],
        savedWeeks: Array.isArray(parsed.savedWeeks) ? parsed.savedWeeks : [],
        savedMonths: Array.isArray(parsed.savedMonths) ? parsed.savedMonths : [],
        selectedMonthWeek:
          typeof parsed.selectedMonthWeek === 'number' ? parsed.selectedMonthWeek : 0,
        config: {
          ...DEFAULT_CONFIG,
          ...(parsed.config || {}),
        },
      };
      if (!merged.config.selectedSupermarkets?.length) {
        merged.config.selectedSupermarkets = ['mercadona'];
      }
      if (Object.keys(merged.weeklyMenu || {}).length === 0) {
        const gen = generateQuickWeeklyMenu(merged);
        merged.weeklyMenu = gen.weeklyMenu;
        merged.usedRecipeHistory = gen.usedNames.slice(0, 45);
      }
      if (merged.monthlyMenu.length !== 4) {
        const mGen = generateMonthlyMenu(merged);
        merged.monthlyMenu = mGen.monthlyMenu;
      }
      return merged;
    }
  } catch {
    // Ignore corrupt storage
  }

  const gen = generateQuickWeeklyMenu(base);
  base.weeklyMenu = gen.weeklyMenu;
  base.usedRecipeHistory = gen.usedNames.slice(0, 45);
  base.monthlyMenu = generateMonthlyMenu(base).monthlyMenu;
  return base;
}

type ActiveModal =
  | {
      type: 'recipe';
      dayId?: DayId;
      mealId?: MealId;
      recipeId?: string;
      batchTotalDays?: number;
      batchRole?: 'cook' | 'reheat';
      batchDayIndex?: number;
    }
  | { type: 'addToWeek'; recipeId: string }
  | { type: 'switchSuper'; ingId: string }
  | { type: 'editPrice'; ingId: string; superId: SupermarketId }
  | { type: 'addManual' }
  | { type: 'saveWeek' }
  | { type: 'saveMonth' }
  | { type: 'savedWeeks' }
  | { type: 'account' }
  | { type: 'importRecipe' }
  | null;

export default function App() {
  const [state, setState] = useState<AppState>(() => createInitialState());
  const [modal, setModal] = useState<ActiveModal>(null);
  const [weekShowTicket, setWeekShowTicket] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Optional Google Auth + Firestore real-time sync state
  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<string | null>(null);
  const cloudDocExistsRef = useRef(false);
  const applyingRemoteRef = useRef(false);
  const lastSyncedSignatureRef = useRef<string>('');
  const stateRef = useRef(state);
  stateRef.current = state;

  // Async states
  const [aiBusySlot, setAiBusySlot] = useState<string | null>(null);
  const [priceSyncing, setPriceSyncing] = useState(false);
  const [singleItemSyncing, setSingleItemSyncing] = useState(false);
  const [priceSyncError, setPriceSyncError] = useState<string | null>(null);

  // Discover state
  const [discoverQuery, setDiscoverQuery] = useState('');
  const [discoverResults, setDiscoverResults] = useState<Recipe[]>([]);
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);

  const lastAutoSyncSignatureRef = useRef<string>('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2800);
  }, []);

  const applyRemotePlannerData = useCallback((remote: Partial<SyncedPlannerPayload>) => {
    applyingRemoteRef.current = true;
    setState((prev) => {
      const next: AppState = {
        ...prev,
        config: remote.config ? { ...DEFAULT_CONFIG, ...remote.config } : prev.config,
        weeklyMenu: remote.weeklyMenu ?? prev.weeklyMenu,
        monthlyMenu: Array.isArray(remote.monthlyMenu) ? remote.monthlyMenu : prev.monthlyMenu,
        customRecipes: remote.customRecipes ?? prev.customRecipes,
        customIngredients: remote.customIngredients ?? prev.customIngredients,
        usedRecipeHistory: Array.isArray(remote.usedRecipeHistory)
          ? remote.usedRecipeHistory
          : prev.usedRecipeHistory,
        pantry: remote.pantry ?? prev.pantry,
        checkedItems: remote.checkedItems ?? prev.checkedItems,
        superOverrides: remote.superOverrides ?? prev.superOverrides,
        customPrices: remote.customPrices ?? prev.customPrices,
        manualItems: Array.isArray(remote.manualItems) ? remote.manualItems : prev.manualItems,
        savedWeeks: Array.isArray(remote.savedWeeks) ? remote.savedWeeks : prev.savedWeeks,
        savedMonths: Array.isArray(remote.savedMonths) ? remote.savedMonths : prev.savedMonths,
        favoriteRecipes: Array.isArray(remote.favoriteRecipes)
          ? remote.favoriteRecipes
          : prev.favoriteRecipes,
      };
      lastSyncedSignatureRef.current = JSON.stringify({
        config: next.config,
        weeklyMenu: next.weeklyMenu,
        monthlyMenu: next.monthlyMenu,
        customRecipes: next.customRecipes,
        customIngredients: next.customIngredients,
        usedRecipeHistory: next.usedRecipeHistory,
        pantry: next.pantry,
        checkedItems: next.checkedItems,
        superOverrides: next.superOverrides,
        customPrices: next.customPrices,
        manualItems: next.manualItems,
        savedWeeks: next.savedWeeks,
        savedMonths: next.savedMonths,
        favoriteRecipes: next.favoriteRecipes,
      });
      return next;
    });
    setLastCloudSyncAt(new Date().toISOString());
    window.setTimeout(() => {
      applyingRemoteRef.current = false;
    }, 300);
  }, []);

  // Optional Firebase Auth listener + initial & live Firestore cross-device sync
  useEffect(() => {
    let unsubPlanner: (() => void) | null = null;
    let active = true;

    const unsubAuth = subscribeAuthState((user) => {
      if (unsubPlanner) {
        unsubPlanner();
        unsubPlanner = null;
      }
      if (!user) {
        setAuthUser(null);
        cloudDocExistsRef.current = false;
        setCloudSyncing(false);
        setCloudSyncError(null);
        return;
      }

      setAuthUser({
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
      });

      (async () => {
        setCloudSyncing(true);
        setCloudSyncError(null);
        try {
          await ensureUserProfile(user);
          if (!active) return;

          const existingCloud = await fetchCloudPlannerState(user.uid);
          if (!active) return;

          if (existingCloud.exists && existingCloud.data) {
            cloudDocExistsRef.current = true;
            applyRemotePlannerData(existingCloud.data);
          } else {
            await savePlannerStateToCloud(user.uid, stateRef.current, false);
            cloudDocExistsRef.current = true;
            setLastCloudSyncAt(new Date().toISOString());
          }

          if (!active) return;
          unsubPlanner = subscribePlannerSync(
            user.uid,
            (remoteData) => {
              if (!active) return;
              cloudDocExistsRef.current = true;
              applyRemotePlannerData(remoteData);
            },
            (errMsg) => {
              if (!active) return;
              setCloudSyncError(errMsg);
            }
          );
        } catch (err) {
          if (!active) return;
          const msg = err instanceof Error ? err.message : 'No se pudo sincronizar con la nube';
          setCloudSyncError(msg);
        } finally {
          if (active) setCloudSyncing(false);
        }
      })();
    });

    return () => {
      active = false;
      unsubAuth();
      if (unsubPlanner) unsubPlanner();
    };
  }, [applyRemotePlannerData]);

  // Debounced auto-save to Firestore whenever signed-in user modifies synced data
  const syncableSignature = useMemo(
    () =>
      JSON.stringify({
        config: state.config,
        weeklyMenu: state.weeklyMenu,
        monthlyMenu: state.monthlyMenu,
        customRecipes: state.customRecipes,
        customIngredients: state.customIngredients,
        usedRecipeHistory: state.usedRecipeHistory,
        pantry: state.pantry,
        checkedItems: state.checkedItems,
        superOverrides: state.superOverrides,
        customPrices: state.customPrices,
        manualItems: state.manualItems,
        savedWeeks: state.savedWeeks,
        savedMonths: state.savedMonths,
        favoriteRecipes: state.favoriteRecipes,
      }),
    [
      state.config,
      state.weeklyMenu,
      state.monthlyMenu,
      state.customRecipes,
      state.customIngredients,
      state.usedRecipeHistory,
      state.pantry,
      state.checkedItems,
      state.superOverrides,
      state.customPrices,
      state.manualItems,
      state.savedWeeks,
      state.savedMonths,
      state.favoriteRecipes,
    ]
  );

  useEffect(() => {
    if (!authUser || applyingRemoteRef.current || !cloudDocExistsRef.current) return;
    if (syncableSignature === lastSyncedSignatureRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const timer = window.setTimeout(async () => {
      if (applyingRemoteRef.current) return;
      if (syncableSignature === lastSyncedSignatureRef.current) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      setCloudSyncing(true);
      try {
        await savePlannerStateToCloud(authUser.uid, stateRef.current, cloudDocExistsRef.current);
        cloudDocExistsRef.current = true;
        lastSyncedSignatureRef.current = syncableSignature;
        setLastCloudSyncAt(new Date().toISOString());
        setCloudSyncError(null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Error guardando en la nube';
        setCloudSyncError(msg);
      } finally {
        setCloudSyncing(false);
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [authUser, syncableSignature]);

  const handleSignInGoogle = useCallback(async () => {
    setAuthBusy(true);
    setCloudSyncError(null);
    try {
      await signInWithGoogle();
      showToast('Sesión iniciada · Sincronizando tus menús');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google';
      setCloudSyncError(msg);
    } finally {
      setAuthBusy(false);
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutUser();
      setModal(null);
      showToast('Sesión cerrada · Tus menús locales siguen guardados');
    } catch {
      showToast('No se pudo cerrar sesión');
    }
  }, [showToast]);

  const handleForceCloudSync = useCallback(async () => {
    if (!authUser) return;
    setCloudSyncing(true);
    setCloudSyncError(null);
    try {
      await savePlannerStateToCloud(authUser.uid, stateRef.current, cloudDocExistsRef.current);
      cloudDocExistsRef.current = true;
      setLastCloudSyncAt(new Date().toISOString());
      showToast('Datos sincronizados en la nube');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al sincronizar';
      setCloudSyncError(msg);
    } finally {
      setCloudSyncing(false);
    }
  }, [authUser, showToast]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or restricted
    }
  }, [state]);

  const weeklyData = useMemo(() => calculateWeeklyData(state), [state]);
  const monthlyData = useMemo(() => calculateMonthlyData(state), [state]);
  const compatibleRecipeCount = useMemo(() => countCompatibleRecipes(state), [state]);
  const totalRecipeCount = BASE_RECIPES.length + Object.keys(state.customRecipes || {}).length;

  // Core Live Price Synchronization against /api/prices/sync
  const syncIngredientsLivePrices = useCallback(
    async (
      ingredientsToSync: Ingredient[],
      supermarkets: SupermarketId[],
      forceRefresh: boolean,
      silent = false
    ) => {
      if (ingredientsToSync.length === 0 || supermarkets.length === 0) return;

      setPriceSyncError(null);
      if (ingredientsToSync.length === 1) {
        setSingleItemSyncing(true);
      } else {
        setPriceSyncing(true);
      }

      try {
        const response = await fetch('/api/prices/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            supermarkets,
            forceRefresh,
            ingredients: ingredientsToSync.map((i) => ({
              id: i.id,
              name: i.name,
              aisle: i.aisle,
              packLabel: i.packLabel,
              packSize: i.packSize,
              unit: i.unit,
              basePrice: i.basePrice,
              branded: i.branded,
            })),
          }),
        });

        const payload = (await response.json()) as {
          prices?: Record<string, LivePriceEntry>;
          sources?: GroundingSource[];
          syncedAt?: string;
          syncedCount?: number;
          warning?: string | null;
          error?: string;
        };

        if (!response.ok) {
          throw new Error(payload.error || `Error HTTP ${response.status}`);
        }

        if (payload.warning) {
          setPriceSyncError(payload.warning);
        }

        const incomingPrices = payload.prices || {};
        const incomingSources = payload.sources || [];
        const syncedAt = payload.syncedAt || new Date().toISOString();
        let autoAdjustedCount = 0;

        setState((prev) => {
          const freshDedup: GroundingSource[] = [];
          const freshSeen = new Set<string>();
          for (const s of [...incomingSources, ...prev.liveSources]) {
            if (!freshSeen.has(s.uri)) {
              freshSeen.add(s.uri);
              freshDedup.push(s);
            }
          }
          const withPrices: AppState = {
            ...prev,
            livePrices: { ...prev.livePrices, ...incomingPrices },
            liveSources: freshDedup.slice(0, 16),
            lastPriceSyncAt: syncedAt,
          };

          let nextWeeklyMenu = withPrices.weeklyMenu;
          let nextMonthlyMenu = withPrices.monthlyMenu;

          // Strictly keep the weekly menu within the configured weekly budget after live prices update
          const postSyncTotal = calculateWeeklyData(withPrices).ticketTotal;
          if (postSyncTotal > withPrices.config.budget + 0.005) {
            const enforced = enforceWeeklyBudget(withPrices, withPrices.config.budget);
            autoAdjustedCount += enforced.swapsMade;
            if (enforced.swapsMade > 0) {
              nextWeeklyMenu = enforced.weeklyMenu;
            }
          }

          // Also keep the monthly menu within 4x weekly budget after live prices update
          if (Array.isArray(withPrices.monthlyMenu) && withPrices.monthlyMenu.length === 4) {
            const postMonthTotal = calculateMonthlyData(withPrices).ticketTotal;
            if (postMonthTotal > withPrices.config.budget * 4 + 0.005) {
              const enforcedM = enforceMonthlyBudget(
                withPrices,
                withPrices.monthlyMenu,
                withPrices.config.budget * 4
              );
              autoAdjustedCount += enforcedM.swapsMade;
              if (enforcedM.swapsMade > 0) {
                nextMonthlyMenu = enforcedM.monthlyMenu;
              }
            }
          }

          return {
            ...withPrices,
            weeklyMenu: nextWeeklyMenu,
            monthlyMenu: nextMonthlyMenu,
          };
        });

        if (!silent) {
          const count = Object.keys(incomingPrices).length;
          showToast(
            autoAdjustedCount > 0
              ? `Precios actualizados (${count}) y menú ajustado para no superar tu presupuesto`
              : `Precios en vivo sincronizados (${count} productos actualizados)`
          );
        } else if (autoAdjustedCount > 0) {
          showToast('Precios en vivo cargados · menú ajustado a tu presupuesto');
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo conectar para sincronizar precios en vivo.';
        setPriceSyncError(msg);
        if (!silent) showToast(`Error al sincronizar precios: ${msg}`);
      } finally {
        setPriceSyncing(false);
        setSingleItemSyncing(false);
      }
    },
    [showToast]
  );

  // Automatic background sync whenever the active view (week or month) has unsynced ingredients for selected supermarkets
  useEffect(() => {
    const selectedSupers = state.config.selectedSupermarkets;
    const sourceItems = state.activeTab === 'month' ? monthlyData.items : weeklyData.items;
    const missingIngs: Ingredient[] = [];
    for (const item of sourceItems) {
      const needsAny = selectedSupers.some((sId) => !state.livePrices[`${sId}_${item.ingId}`]);
      if (needsAny) missingIngs.push(item.ing);
      if (missingIngs.length >= 42) break;
    }
    if (missingIngs.length === 0) return;

    const sig = `${state.activeTab}|${selectedSupers.join(',')}|${missingIngs
      .map((i) => i.id)
      .sort()
      .join(',')}`;
    if (lastAutoSyncSignatureRef.current === sig) return;
    lastAutoSyncSignatureRef.current = sig;

    void syncIngredientsLivePrices(missingIngs, selectedSupers, false, true);
  }, [
    state.activeTab,
    weeklyData.items,
    monthlyData.items,
    state.config.selectedSupermarkets,
    state.livePrices,
    syncIngredientsLivePrices,
  ]);

  const handleSyncAllActive = useCallback(
    (force: boolean) => {
      const activeIngs = weeklyData.items.map((it) => it.ing);
      void syncIngredientsLivePrices(activeIngs, state.config.selectedSupermarkets, force, false);
    },
    [weeklyData.items, state.config.selectedSupermarkets, syncIngredientsLivePrices]
  );

  const handleSyncMonthPrices = useCallback(() => {
    const monthIngs = monthlyData.items.slice(0, 48).map((it) => it.ing);
    void syncIngredientsLivePrices(monthIngs, state.config.selectedSupermarkets, true, false);
  }, [monthlyData.items, state.config.selectedSupermarkets, syncIngredientsLivePrices]);

  const handleSyncSingleItem = useCallback(
    (ingId: string) => {
      const ing = getIng(state, ingId);
      if (!ing) return;
      void syncIngredientsLivePrices([ing], state.config.selectedSupermarkets, true, false);
    },
    [state, syncIngredientsLivePrices]
  );

  // Monthly Planner Handlers
  const handleGenerateMonth = useCallback(() => {
    const res = generateMonthlyMenu(state);
    setState((prev) => ({
      ...prev,
      monthlyMenu: res.monthlyMenu,
      selectedMonthWeek: 0,
      checkedItems: Object.fromEntries(
        Object.entries(prev.checkedItems).filter(([k]) => !k.startsWith('month_'))
      ),
    }));
    if (res.withinBudget) {
      showToast(
        `Mes completo generado (${res.uniqueDishesCount} platos distintos · ${formatEur(res.finalTicketTotal)} / ${state.config.budget * 4} €)`
      );
    } else {
      showToast(
        `Mes generado al mínimo posible (${formatEur(res.finalTicketTotal)}). Sube el presupuesto o reduce tomas para bajar más.`
      );
    }
  }, [state, showToast]);

  const handleEnforceMonthlyBudget = useCallback(() => {
    const maxMonth = state.config.budget * 4;
    const enforced = enforceMonthlyBudget(state, state.monthlyMenu, maxMonth);
    setState((prev) => ({
      ...prev,
      monthlyMenu: enforced.monthlyMenu,
    }));
    if (enforced.withinBudget) {
      showToast(`Mes ajustado dentro del presupuesto (${formatEur(enforced.finalTicketTotal)})`);
    } else {
      showToast(
        `Mínimo mensual posible: ${formatEur(enforced.finalTicketTotal)} (sube presupuesto o reduce días/tomas)`
      );
    }
  }, [state, showToast]);

  const handleSwapMonthDish = useCallback(
    (weekIdx: number, dayId: DayId, mealId: MealId) => {
      const candidate = findMonthlyBudgetFriendlySwap(state, weekIdx, dayId, mealId);
      if (!candidate) {
        showToast('No hay otro plato compatible con tus filtros actuales');
        return;
      }
      setState((prev) => ({
        ...prev,
        monthlyMenu: prev.monthlyMenu.map((w, idx) => {
          if (idx !== weekIdx) return w;
          const nextW: WeeklyMenuMap = deepClone(w || {});
          const targetSlot = nextW[dayId]?.[mealId];
          if (targetSlot && (targetSlot.batchTotalDays || 1) > 1) {
            // Swap the entire contiguous batch block in this week together
            const dayIndex = prev.config.days.indexOf(dayId);
            const startIdx = Math.max(0, dayIndex - ((targetSlot.batchDayIndex || 1) - 1));
            const span = targetSlot.batchTotalDays || 1;
            for (let offset = 0; offset < span; offset++) {
              const d = prev.config.days[startIdx + offset];
              if (!d) continue;
              const existing = nextW[d]?.[mealId];
              if (existing && existing.recipeId === targetSlot.recipeId) {
                nextW[d]![mealId] = { ...existing, recipeId: candidate.id, cooked: false };
              }
            }
          } else {
            if (!nextW[dayId]) nextW[dayId] = {};
            nextW[dayId]![mealId] = { recipeId: candidate.id, cooked: false };
          }
          return nextW;
        }),
      }));
      showToast(`Semana ${weekIdx + 1}: cambiado a ${candidate.name}`);
    },
    [state, showToast]
  );

  const handleSwitchMenuStyle = useCallback(
    (style: MenuStyle, batchDays?: 2 | 3 | 4, scope: 'week' | 'month' = 'week') => {
      const nextBatchDays = batchDays ?? state.config.batchDaysPerDish ?? 3;
      const nextState: AppState = {
        ...state,
        config: {
          ...state.config,
          menuStyle: style,
          batchDaysPerDish: nextBatchDays,
        },
      };

      if (scope === 'month') {
        const res = generateMonthlyMenu(nextState);
        setState((prev) => ({
          ...prev,
          config: { ...prev.config, menuStyle: style, batchDaysPerDish: nextBatchDays },
          monthlyMenu: res.monthlyMenu,
          selectedMonthWeek: 0,
        }));
        showToast(
          style === 'batch'
            ? `Mes en Batch Cooking (${nextBatchDays}d/tanda · ${formatEur(res.finalTicketTotal)})`
            : `Mes variado generado (${res.uniqueDishesCount} platos distintos · ${formatEur(res.finalTicketTotal)})`
        );
      } else {
        const res = generateQuickWeeklyMenu(nextState);
        setState((prev) => ({
          ...prev,
          config: { ...prev.config, menuStyle: style, batchDaysPerDish: nextBatchDays },
          weeklyMenu: res.weeklyMenu,
          checkedItems: {},
          usedRecipeHistory: Array.from(
            new Set([...res.usedNames, ...prev.usedRecipeHistory])
          ).slice(0, 45),
        }));
        showToast(
          style === 'batch'
            ? `Menú Batch Cooking activado (${nextBatchDays} días por tanda · ${formatEur(res.finalTicketTotal)})`
            : `Menú variado sin repeticiones generado (${formatEur(res.finalTicketTotal)})`
        );
      }
    },
    [state, showToast]
  );

  const handleToggleStrictKcal = useCallback(
    (strict: boolean) => {
      const nextState: AppState = {
        ...state,
        config: { ...state.config, strictKcalLimit: strict },
      };
      if (strict && nextState.config.dietMode) {
        const enforced = enforceWeeklyKcalLimit(nextState, nextState.weeklyMenu);
        setState((prev) => ({
          ...prev,
          config: { ...prev.config, strictKcalLimit: true },
          weeklyMenu: enforced.weeklyMenu,
        }));
        showToast(
          enforced.swapsMade > 0
            ? `Límite estricto activo: menú ajustado por debajo de ${state.config.targetKcal} kcal/día`
            : `Límite estricto activo: todos los días ≤ ${state.config.targetKcal} kcal`
        );
      } else {
        setState((prev) => ({
          ...prev,
          config: { ...prev.config, strictKcalLimit: strict },
        }));
        showToast(
          strict
            ? `Límite estricto de ${state.config.targetKcal} kcal activado`
            : `Calorías en modo orientativo (~${state.config.targetKcal} kcal/día)`
        );
      }
    },
    [state, showToast]
  );

  const handleCopyWeekToActive = useCallback(
    (weekIdx: number) => {
      const targetWeek = state.monthlyMenu?.[weekIdx];
      if (!targetWeek) return;
      setState((prev) => ({
        ...prev,
        weeklyMenu: deepClone(targetWeek),
        activeTab: 'menu',
        selectedDay: prev.config.days[0] || 'lun',
      }));
      showToast(`Semana ${weekIdx + 1} del mes cargada como tu semana activa`);
    },
    [state.monthlyMenu, showToast]
  );

  // Config mutators
  const updateConfig = <K extends keyof AppConfig>(key: K, value: AppConfig[K]) => {
    setState((prev) => ({ ...prev, config: { ...prev.config, [key]: value } }));
  };

  const toggleSupermarket = (id: SupermarketId) => {
    setState((prev) => {
      const arr = prev.config.selectedSupermarkets;
      if (arr.includes(id)) {
        if (arr.length <= 1) {
          showToast('Mantén al menos 1 supermercado seleccionado');
          return prev;
        }
        return {
          ...prev,
          config: { ...prev.config, selectedSupermarkets: arr.filter((x) => x !== id) },
        };
      }
      return {
        ...prev,
        config: { ...prev.config, selectedSupermarkets: [...arr, id] },
      };
    });
  };

  const toggleDay = (id: DayId) => {
    setState((prev) => {
      const arr = prev.config.days;
      if (arr.includes(id)) {
        if (arr.length <= 1) return prev;
        const nextDays = arr.filter((x) => x !== id);
        return {
          ...prev,
          selectedDay: nextDays.includes(prev.selectedDay) ? prev.selectedDay : nextDays[0],
          config: { ...prev.config, days: nextDays },
        };
      }
      return { ...prev, config: { ...prev.config, days: [...arr, id] } };
    });
  };

  const toggleMeal = (id: MealId) => {
    setState((prev) => {
      const arr = prev.config.meals;
      if (arr.includes(id)) {
        if (arr.length <= 1) return prev;
        return { ...prev, config: { ...prev.config, meals: arr.filter((x) => x !== id) } };
      }
      return { ...prev, config: { ...prev.config, meals: [...arr, id] } };
    });
  };

  const toggleAppliance = (id: ApplianceId) => {
    setState((prev) => {
      const arr = prev.config.appliances;
      if (arr.includes(id)) {
        if (arr.length <= 1) return prev;
        return { ...prev, config: { ...prev.config, appliances: arr.filter((x) => x !== id) } };
      }
      return { ...prev, config: { ...prev.config, appliances: [...arr, id] } };
    });
  };

  const toggleVeggiePref = (id: VeggiePrefId) => {
    setState((prev) => {
      const arr = prev.config.veggiePrefs;
      if (arr.includes(id)) {
        if (arr.length <= 1) return prev;
        return { ...prev, config: { ...prev.config, veggiePrefs: arr.filter((x) => x !== id) } };
      }
      return { ...prev, config: { ...prev.config, veggiePrefs: [...arr, id] } };
    });
  };

  const toggleAllergen = (id: AllergenId) => {
    setState((prev) => {
      const arr = prev.config.allergens;
      const next = arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
      return { ...prev, config: { ...prev.config, allergens: next } };
    });
  };

  const toggleExcludedIngredient = (id: string) => {
    setState((prev) => {
      const arr = prev.config.excludedIngredients;
      const next = arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
      return { ...prev, config: { ...prev.config, excludedIngredients: next } };
    });
  };

  // Strict Budget Enforcement
  const handleEnforceBudget = useCallback(() => {
    const enforced = enforceWeeklyBudget(state, state.config.budget);
    setState((prev) => ({
      ...prev,
      weeklyMenu: enforced.weeklyMenu,
      usedRecipeHistory: Array.from(
        new Set([...enforced.usedNames, ...prev.usedRecipeHistory])
      ).slice(0, 45),
    }));
    if (enforced.withinBudget) {
      showToast(`Menú ajustado dentro de tu presupuesto (${formatEur(enforced.finalTicketTotal)})`);
    } else {
      showToast(
        `Mínimo posible con estos días y comensales: ${formatEur(enforced.finalTicketTotal)} (sube presupuesto o reduce días/tomas)`
      );
    }
  }, [state, showToast]);

  // Menu Generation & Swapping
  const handleGenerateQuick = () => {
    const gen = generateQuickWeeklyMenu(state);
    setState((prev) => {
      const nextHistory = [
        ...gen.usedNames,
        ...prev.usedRecipeHistory.filter((n) => !gen.usedNames.includes(n)),
      ].slice(0, 45);
      return {
        ...prev,
        weeklyMenu: gen.weeklyMenu,
        checkedItems: {},
        selectedDay: prev.config.days.includes(prev.selectedDay)
          ? prev.selectedDay
          : prev.config.days[0] || 'lun',
        usedRecipeHistory: nextHistory,
        activeTab: 'menu',
      };
    });
    if (gen.withinBudget) {
      showToast(
        `Menú generado dentro de tu presupuesto (${formatEur(gen.finalTicketTotal)} / ${state.config.budget} €)`
      );
    } else {
      showToast(
        `Menú al mínimo posible (${formatEur(gen.finalTicketTotal)}). Sube el presupuesto o reduce tomas para bajar más.`
      );
    }
  };

  const handleGenerateWeeklyAI = async () => {
    if (aiBusySlot) return;
    setAiBusySlot('full_week');

    const { weeklyMenu: baseMenu, usedNames } = generateQuickWeeklyMenu(state);
    const mealsToAI = state.config.meals.filter((m) => m === 'comida' || m === 'cena');
    const targetMeals: MealId[] = mealsToAI.length ? mealsToAI : [state.config.meals[0]];
    const countNeeded = Math.min(8, state.config.days.length * targetMeals.length);

    try {
      const response = await fetch('/api/recipes/weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          countNeeded,
          constraints: buildUserConstraintsText(state),
        }),
      });
      const payload = (await response.json()) as {
        recipes?: AIRawRecipe[];
        sources?: GroundingSource[];
        error?: string;
      };
      if (!response.ok || !Array.isArray(payload.recipes) || payload.recipes.length === 0) {
        throw new Error(payload.error || 'No se pudieron obtener recetas web.');
      }

      const sources = payload.sources || [];
      setState((prev) => {
        const nextMenu = deepClone(baseMenu);
        const nextCustomRecipes = { ...prev.customRecipes };
        const nextCustomIngs = { ...prev.customIngredients };
        const newNames = [...usedNames];
        let idx = 0;

        for (const dayId of prev.config.days) {
          for (const mealId of targetMeals) {
            if (idx >= payload.recipes!.length) break;
            const tempState = { ...prev, customIngredients: nextCustomIngs };
            const { recipe, newCustomIngredients } = ingestAIRecipe(
              tempState,
              payload.recipes![idx],
              mealId,
              sources
            );
            Object.assign(nextCustomIngs, newCustomIngredients);
            nextCustomRecipes[recipe.id] = recipe;
            if (!nextMenu[dayId]) nextMenu[dayId] = {};
            nextMenu[dayId]![mealId] = { recipeId: recipe.id, cooked: false };
            newNames.unshift(recipe.name);
            idx++;
          }
        }

        const candidateState: AppState = {
          ...prev,
          weeklyMenu: nextMenu,
          customRecipes: nextCustomRecipes,
          customIngredients: nextCustomIngs,
          checkedItems: {},
          usedRecipeHistory: Array.from(new Set([...newNames, ...prev.usedRecipeHistory])).slice(
            0,
            45
          ),
          activeTab: 'menu',
        };
        const enforced = enforceWeeklyBudget(candidateState, prev.config.budget);
        return {
          ...candidateState,
          weeklyMenu: enforced.weeklyMenu,
        };
      });
      showToast(`Menú creado con recetas web y ajustado a tu presupuesto (${state.config.budget} €)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error conectando con el servicio IA';
      showToast(`Error IA: ${msg}`);
    } finally {
      setAiBusySlot(null);
    }
  };

  const handleSwapQuick = (dayId: DayId, mealId: MealId) => {
    const next = findBudgetFriendlySwap(state, dayId, mealId);
    if (!next) {
      showToast('No hay más platos en el catálogo con estos filtros. Prueba "IA".');
      return;
    }

    setState((prev) => {
      const nextMenu: WeeklyMenuMap = deepClone(prev.weeklyMenu);
      const targetSlot = nextMenu[dayId]?.[mealId];
      if (targetSlot && (targetSlot.batchTotalDays || 1) > 1) {
        // Swap the entire batch block together so tupper days stay synchronized
        const dayIndex = prev.config.days.indexOf(dayId);
        const startIdx = Math.max(0, dayIndex - ((targetSlot.batchDayIndex || 1) - 1));
        const span = targetSlot.batchTotalDays || 1;
        for (let offset = 0; offset < span; offset++) {
          const d = prev.config.days[startIdx + offset];
          if (!d) continue;
          const existing = nextMenu[d]?.[mealId];
          if (existing && existing.recipeId === targetSlot.recipeId) {
            nextMenu[d]![mealId] = { ...existing, recipeId: next.id, cooked: false };
          }
        }
      } else {
        if (!nextMenu[dayId]) nextMenu[dayId] = {};
        nextMenu[dayId]![mealId] = { recipeId: next.id, cooked: false };
      }
      return {
        ...prev,
        weeklyMenu: nextMenu,
        usedRecipeHistory: [
          next.name,
          ...prev.usedRecipeHistory.filter((n) => n !== next.name),
        ].slice(0, 45),
      };
    });
    showToast(`Cambiado a ${next.name}`);
  };

  const handleReplaceWithAI = async (dayId: DayId, mealId: MealId) => {
    const slotKey = `${dayId}_${mealId}`;
    if (aiBusySlot) return;
    setAiBusySlot(slotKey);

    const mealLabel = MEAL_TYPES.find((m) => m.id === mealId)?.label || mealId;
    try {
      const response = await fetch('/api/recipes/replace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mealLabel,
          constraints: buildUserConstraintsText(state),
        }),
      });
      const payload = (await response.json()) as {
        recipe?: AIRawRecipe;
        sources?: GroundingSource[];
        error?: string;
      };
      if (!response.ok || !payload.recipe) {
        throw new Error(payload.error || 'No se pudo obtener una nueva receta web.');
      }

      const { recipe, newCustomIngredients } = ingestAIRecipe(
        state,
        payload.recipe,
        mealId,
        payload.sources || []
      );

      setState((prev) => ({
        ...prev,
        customRecipes: { ...prev.customRecipes, [recipe.id]: recipe },
        customIngredients: { ...prev.customIngredients, ...newCustomIngredients },
        weeklyMenu: {
          ...prev.weeklyMenu,
          [dayId]: {
            ...(prev.weeklyMenu[dayId] || {}),
            [mealId]: { recipeId: recipe.id, cooked: false },
          },
        },
        usedRecipeHistory: [
          recipe.name,
          ...prev.usedRecipeHistory.filter((n) => n !== recipe.name),
        ].slice(0, 45),
      }));
      showToast(`Nueva receta web: ${recipe.name}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error buscando receta web';
      showToast(`Error IA: ${msg}`);
    } finally {
      setAiBusySlot(null);
    }
  };

  const handleDiscoverSearch = async (customQuery?: string) => {
    const q = (customQuery !== undefined ? customQuery : discoverQuery).trim();
    if (!q) {
      showToast('Escribe qué te apetece cocinar');
      return;
    }
    setDiscoverQuery(q);
    setDiscoverLoading(true);
    setDiscoverError(null);

    try {
      const response = await fetch('/api/recipes/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          constraints: buildUserConstraintsText(state),
        }),
      });
      const payload = (await response.json()) as {
        recipes?: AIRawRecipe[];
        sources?: GroundingSource[];
        error?: string;
      };
      if (!response.ok || !Array.isArray(payload.recipes) || payload.recipes.length === 0) {
        throw new Error(payload.error || 'No se encontraron recetas web.');
      }

      const newCustomRecipes: Record<string, Recipe> = {};
      const newCustomIngs: Record<string, Ingredient> = {};
      const ingested: Recipe[] = [];

      for (const raw of payload.recipes.slice(0, 3)) {
        const tempState = {
          ...state,
          customIngredients: { ...state.customIngredients, ...newCustomIngs },
        };
        const { recipe, newCustomIngredients } = ingestAIRecipe(
          tempState,
          raw,
          raw.mealType || 'comida',
          payload.sources || []
        );
        Object.assign(newCustomIngs, newCustomIngredients);
        newCustomRecipes[recipe.id] = recipe;
        ingested.push(recipe);
      }

      setState((prev) => ({
        ...prev,
        customRecipes: { ...prev.customRecipes, ...newCustomRecipes },
        customIngredients: { ...prev.customIngredients, ...newCustomIngs },
      }));
      setDiscoverResults(ingested);
      showToast(`${ingested.length} recetas reales encontradas`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error buscando recetas en internet';
      setDiscoverError(msg);
    } finally {
      setDiscoverLoading(false);
    }
  };

  const handleCopyWhatsApp = async () => {
    const lines = ['LISTA DE LA COMPRA — CESTALIBRE PRO AI'];
    const pending = weeklyData.items.filter((i) => !i.inPantry && !i.checked);
    for (const sId of state.config.selectedSupermarkets) {
      const sItems = pending.filter((i) => i.superId === sId);
      const sManual = state.manualItems.filter(
        (m) =>
          !m.checked &&
          (state.config.selectedSupermarkets.includes(m.supermarket)
            ? m.supermarket
            : state.config.selectedSupermarkets[0]) === sId
      );
      if (!sItems.length && !sManual.length) continue;
      lines.push(`\n*${SUPERMARKETS[sId].name.toUpperCase()}*`);
      sItems.forEach((i) =>
        lines.push(
          `- ${i.packs}× ${i.productName || i.ing.name} (${i.packLabel}) — ${formatEur(i.lineTotal)}`
        )
      );
      sManual.forEach((m) => lines.push(`- ${m.name} — ${formatEur(m.price)}`));
    }
    lines.push(`\nPendiente estimado: ${formatEur(weeklyData.pendingToPay)}`);
    const text = lines.join('\n');

    try {
      await navigator.clipboard.writeText(text);
      showToast('Lista copiada para WhatsApp');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Lista copiada para WhatsApp');
    }
  };

  const handleCopyMonthWhatsApp = async () => {
    const lines = ['LISTA DE LA COMPRA MENSUAL (4 SEMANAS) — CESTALIBRE'];
    const pending = monthlyData.items.filter((i) => !i.inPantry && !i.checked);
    for (const sId of state.config.selectedSupermarkets) {
      const sItems = pending.filter((i) => i.superId === sId);
      const sManual = state.manualItems.filter(
        (m) =>
          !m.checked &&
          (state.config.selectedSupermarkets.includes(m.supermarket)
            ? m.supermarket
            : state.config.selectedSupermarkets[0]) === sId
      );
      if (!sItems.length && !sManual.length) continue;
      lines.push(`\n*${SUPERMARKETS[sId].name.toUpperCase()}*`);
      sItems.forEach((i) =>
        lines.push(
          `- ${i.packs}× ${i.productName || i.ing.name} (${i.packLabel}) — ${formatEur(i.lineTotal)}`
        )
      );
      sManual.forEach((m) => lines.push(`- ${m.name} — ${formatEur(m.price)}`));
    }
    const manualTotal = state.manualItems
      .filter((m) => !m.checked)
      .reduce((acc, m) => acc + (m.price || 0), 0);
    lines.push(`\nTotal mensual estimado: ${formatEur(monthlyData.ticketTotal + manualTotal)}`);
    const text = lines.join('\n');

    try {
      await navigator.clipboard.writeText(text);
      showToast('Ticket mensual copiado para WhatsApp');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Ticket mensual copiado para WhatsApp');
    }
  };

  const handleToggleQuickTime = useCallback(() => {
    const nextMax = state.config.maxCookTime === 15 ? null : 15;
    const nextState: AppState = {
      ...state,
      config: { ...state.config, maxCookTime: nextMax },
    };
    const gen = generateQuickWeeklyMenu(nextState);
    setState((prev) => ({
      ...prev,
      config: { ...prev.config, maxCookTime: nextMax },
      weeklyMenu: gen.weeklyMenu,
      usedRecipeHistory: [...gen.usedNames, ...prev.usedRecipeHistory].slice(0, 60),
      checkedItems: Object.fromEntries(
        Object.entries(prev.checkedItems).filter(([k]) => k.startsWith('month_'))
      ),
    }));
    showToast(
      nextMax === 15
        ? 'Filtro rápido ≤ 15 min activado · menú actualizado'
        : 'Sin límite de tiempo · menú actualizado'
    );
  }, [state, showToast]);

  const handleSearchFridgeAI = useCallback(
    (ingredientsText: string) => {
      const prompt = `Recetas de aprovechamiento usando: ${ingredientsText}`;
      setDiscoverQuery(prompt);
      setState((prev) => ({ ...prev, activeTab: 'discover' }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void handleDiscoverSearch(prompt);
    },
    [handleDiscoverSearch]
  );

  const savedCount =
    state.savedWeeks.length + state.savedMonths.length + state.favoriteRecipes.length;

  return (
    <div className="min-h-screen text-stone-900 flex flex-col">
      <Header
        activeTab={state.activeTab}
        savedCount={savedCount}
        authUser={authUser}
        cloudSyncing={cloudSyncing}
        onSelectTab={(tab: TabId) => {
          setWeekShowTicket(false);
          setState((prev) => ({ ...prev, activeTab: tab }));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenFavorites={() => setModal({ type: 'savedWeeks' })}
        onOpenAccount={() => setModal({ type: 'account' })}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 pt-5 pb-24 md:pb-12">
        {state.activeTab === 'config' && (
          <ConfigTab
            config={state.config}
            currentTicketTotal={weeklyData.ticketTotal}
            compatibleRecipeCount={compatibleRecipeCount}
            totalRecipeCount={totalRecipeCount}
            subTab={state.configSubTab}
            isGeneratingAI={aiBusySlot === 'full_week'}
            onSetSubTab={(st: ConfigSubTabId) =>
              setState((prev) => ({ ...prev, configSubTab: st }))
            }
            onUpdateConfig={updateConfig}
            onToggleSupermarket={toggleSupermarket}
            onToggleDay={toggleDay}
            onToggleMeal={toggleMeal}
            onToggleAppliance={toggleAppliance}
            onToggleVeggiePref={toggleVeggiePref}
            onToggleAllergen={toggleAllergen}
            onToggleExcludedIngredient={toggleExcludedIngredient}
            onAddCustomExclusion={(term) =>
              setState((prev) => ({
                ...prev,
                config: {
                  ...prev.config,
                  customExclusions: prev.config.customExclusions.includes(term)
                    ? prev.config.customExclusions
                    : [...prev.config.customExclusions, term],
                },
              }))
            }
            onRemoveCustomExclusion={(term) =>
              setState((prev) => ({
                ...prev,
                config: {
                  ...prev.config,
                  customExclusions: prev.config.customExclusions.filter((c) => c !== term),
                },
              }))
            }
            onClearAllExclusions={() => {
              setState((prev) => ({
                ...prev,
                config: {
                  ...prev.config,
                  excludedIngredients: [],
                  customExclusions: [],
                  allergens: [],
                },
              }));
              showToast('Exclusiones limpiadas');
            }}
            onEnforceBudget={handleEnforceBudget}
            onGenerateQuick={handleGenerateQuick}
            onGenerateAI={handleGenerateWeeklyAI}
          />
        )}

        {state.activeTab === 'menu' && (
          <MenuTab
            state={state}
            data={weeklyData}
            aiBusySlot={aiBusySlot}
            priceSyncing={priceSyncing}
            priceSyncError={priceSyncError}
            showTicket={weekShowTicket}
            onToggleTicket={() => setWeekShowTicket((v) => !v)}
            ticketContent={
              <TicketTab
                state={state}
                data={weeklyData}
                priceSyncing={priceSyncing}
                priceSyncError={priceSyncError}
                onSyncLivePrices={handleSyncAllActive}
                onEnforceBudget={handleEnforceBudget}
                onSetGroupBy={(mode) => setState((prev) => ({ ...prev, ticketGroupBy: mode }))}
                onToggleMoveCheckedDown={() =>
                  setState((prev) => ({ ...prev, moveCheckedDown: !prev.moveCheckedDown }))
                }
                onUncheckAll={() =>
                  setState((prev) => ({
                    ...prev,
                    checkedItems: {},
                    manualItems: prev.manualItems.map((m) => ({ ...m, checked: false })),
                  }))
                }
                onToggleTicketItem={(ingId) =>
                  setState((prev) => ({
                    ...prev,
                    checkedItems: { ...prev.checkedItems, [ingId]: !prev.checkedItems[ingId] },
                  }))
                }
                onToggleManualItem={(id) =>
                  setState((prev) => ({
                    ...prev,
                    manualItems: prev.manualItems.map((m) =>
                      m.id === id ? { ...m, checked: !m.checked } : m
                    ),
                  }))
                }
                onRemoveManualItem={(id) =>
                  setState((prev) => ({
                    ...prev,
                    manualItems: prev.manualItems.filter((m) => m.id !== id),
                  }))
                }
                onTogglePantryItem={(ingId) =>
                  setState((prev) => ({
                    ...prev,
                    pantry: { ...prev.pantry, [ingId]: !prev.pantry[ingId] },
                  }))
                }
                onOpenSwitchSuper={(ingId) => setModal({ type: 'switchSuper', ingId })}
                onOpenEditPrice={(ingId, superId) =>
                  setModal({ type: 'editPrice', ingId, superId })
                }
                onOpenAddManual={() => setModal({ type: 'addManual' })}
                onCopyWhatsApp={handleCopyWhatsApp}
              />
            }
            onSelectDay={(dayId) =>
              setState((prev) => ({ ...prev, selectedDay: dayId, menuViewMode: 'day' }))
            }
            onToggleViewMode={() =>
              setState((prev) => ({
                ...prev,
                menuViewMode: prev.menuViewMode === 'day' ? 'week' : 'day',
              }))
            }
            onSwitchMenuStyle={(style, batchDays) => handleSwitchMenuStyle(style, batchDays, 'week')}
            onToggleStrictKcal={handleToggleStrictKcal}
            onToggleQuickTime={handleToggleQuickTime}
            onOpenConfig={(subTab) =>
              setState((prev) => ({
                ...prev,
                activeTab: 'config',
                configSubTab: subTab || prev.configSubTab,
              }))
            }
            onOpenSaveWeek={() => setModal({ type: 'saveWeek' })}
            onSyncLivePrices={handleSyncAllActive}
            onEnforceBudget={handleEnforceBudget}
            onReplaceWithAI={handleReplaceWithAI}
            onSwapQuick={handleSwapQuick}
            onOpenCooking={(dayId, mealId) => setModal({ type: 'recipe', dayId, mealId })}
          />
        )}

        {state.activeTab === 'month' && (
          <MonthTab
            state={state}
            monthlyData={monthlyData}
            isSyncingPrices={priceSyncing}
            onSelectWeek={(weekIdx) =>
              setState((prev) => ({ ...prev, selectedMonthWeek: weekIdx }))
            }
            onGenerateMonth={handleGenerateMonth}
            onSwitchMenuStyle={(style, batchDays) =>
              handleSwitchMenuStyle(style, batchDays, 'month')
            }
            onEnforceMonthlyBudget={handleEnforceMonthlyBudget}
            onSyncPrices={handleSyncMonthPrices}
            onOpenRecipe={(recipeId, batchMeta) =>
              setModal({
                type: 'recipe',
                recipeId,
                batchTotalDays: batchMeta?.batchTotalDays,
                batchRole: batchMeta?.batchRole,
                batchDayIndex: batchMeta?.batchDayIndex,
              })
            }
            onSwapMonthDish={handleSwapMonthDish}
            onToggleMonthItemCheck={(ingId) =>
              setState((prev) => ({
                ...prev,
                checkedItems: {
                  ...prev.checkedItems,
                  [`month_${ingId}`]: !prev.checkedItems[`month_${ingId}`],
                },
              }))
            }
            onOpenSwitchSuper={(ingId) => setModal({ type: 'switchSuper', ingId })}
            onCopyWeekToActive={handleCopyWeekToActive}
            onOpenSaveMonth={() => setModal({ type: 'saveMonth' })}
            onCopyMonthWhatsApp={handleCopyMonthWhatsApp}
            onOpenAddManual={() => setModal({ type: 'addManual' })}
            onToggleManualItem={(id) =>
              setState((prev) => ({
                ...prev,
                manualItems: prev.manualItems.map((m) =>
                  m.id === id ? { ...m, checked: !m.checked } : m
                ),
              }))
            }
            onRemoveManualItem={(id) =>
              setState((prev) => ({
                ...prev,
                manualItems: prev.manualItems.filter((m) => m.id !== id),
              }))
            }
          />
        )}

        {state.activeTab === 'discover' && (
          <DiscoverTab
            state={state}
            query={discoverQuery}
            results={discoverResults}
            loading={discoverLoading}
            error={discoverError}
            onChangeQuery={setDiscoverQuery}
            onRunSearch={handleDiscoverSearch}
            onOpenRecipe={(recipeId) => setModal({ type: 'recipe', recipeId })}
            onAddToWeek={(recipeId) => setModal({ type: 'addToWeek', recipeId })}
            onSaveFavorite={(recipeId) => {
              setState((prev) => ({
                ...prev,
                favoriteRecipes: prev.favoriteRecipes.includes(recipeId)
                  ? prev.favoriteRecipes
                  : [recipeId, ...prev.favoriteRecipes],
              }));
              showToast('Receta guardada en Favoritas');
            }}
            onOpenImporter={() => setModal({ type: 'importRecipe' })}
          />
        )}

        {state.activeTab === 'pantry' && (
          <PantryTab
            state={state}
            onTogglePantry={(ingId) =>
              setState((prev) => ({
                ...prev,
                pantry: { ...prev.pantry, [ingId]: !prev.pantry[ingId] },
              }))
            }
            onMarkBasics={() => {
              setState((prev) => {
                const nextPantry = { ...prev.pantry };
                BASE_INGREDIENTS.filter((i) => i.isBasic).forEach((i) => {
                  nextPantry[i.id] = true;
                });
                return { ...prev, pantry: nextPantry };
              });
              showToast('Básicos marcados en la despensa');
            }}
            onOpenRecipe={(recipeId) => setModal({ type: 'recipe', recipeId })}
            onAddToWeek={(recipeId) => setModal({ type: 'addToWeek', recipeId })}
            onSearchFridgeAI={handleSearchFridgeAI}
          />
        )}
      </main>

      {/* Modals */}
      {modal?.type === 'recipe' && (
        <RecipeModal
          state={state}
          dayId={modal.dayId}
          mealId={modal.mealId}
          recipeId={modal.recipeId}
          batchTotalDays={modal.batchTotalDays}
          batchRole={modal.batchRole}
          batchDayIndex={modal.batchDayIndex}
          onClose={() => setModal(null)}
          onTimerFinished={() => showToast('Temporizador terminado')}
          onAddToWeek={(recipeId) => setModal({ type: 'addToWeek', recipeId })}
          onMarkCooked={(dayId, mealId) => {
            setState((prev) => {
              const cur = prev.weeklyMenu[dayId]?.[mealId];
              if (!cur) return prev;
              return {
                ...prev,
                weeklyMenu: {
                  ...prev.weeklyMenu,
                  [dayId]: {
                    ...(prev.weeklyMenu[dayId] || {}),
                    [mealId]: { ...cur, cooked: !cur.cooked },
                  },
                },
              };
            });
            setModal(null);
          }}
        />
      )}

      {modal?.type === 'addToWeek' && (
        <AddToWeekModal
          state={state}
          recipeId={modal.recipeId}
          onClose={() => setModal(null)}
          onConfirm={(recipeId, dayId, mealId) => {
            setState((prev) => ({
              ...prev,
              weeklyMenu: {
                ...prev.weeklyMenu,
                [dayId]: {
                  ...(prev.weeklyMenu[dayId] || {}),
                  [mealId]: { recipeId, cooked: false },
                },
              },
              selectedDay: dayId,
              activeTab: 'menu',
            }));
            setModal(null);
            showToast('Receta añadida a tu semana y al Ticket');
          }}
        />
      )}

      {modal?.type === 'switchSuper' && (
        <SwitchSuperModal
          state={state}
          ingId={modal.ingId}
          syncingSingle={singleItemSyncing}
          onClose={() => setModal(null)}
          onSyncSingleItem={handleSyncSingleItem}
          onSelectSuper={(ingId, superId) => {
            setState((prev) => ({
              ...prev,
              superOverrides: { ...prev.superOverrides, [ingId]: superId },
            }));
            setModal(null);
          }}
        />
      )}

      {modal?.type === 'editPrice' && (
        <EditPriceModal
          state={state}
          ingId={modal.ingId}
          superId={modal.superId}
          onClose={() => setModal(null)}
          onSave={(ingId, superId, price) => {
            setState((prev) => ({
              ...prev,
              customPrices: { ...prev.customPrices, [`${superId}_${ingId}`]: price },
            }));
            setModal(null);
            showToast('Precio manual actualizado');
          }}
          onResetManual={(ingId, superId) => {
            setState((prev) => {
              const next = { ...prev.customPrices };
              delete next[`${superId}_${ingId}`];
              return { ...prev, customPrices: next };
            });
            setModal(null);
            showToast('Precio restablecido al valor en vivo');
          }}
        />
      )}

      {modal?.type === 'addManual' && (
        <AddManualItemModal
          selectedSupermarkets={state.config.selectedSupermarkets}
          onClose={() => setModal(null)}
          onAdd={(name, price, aisle, supermarket) => {
            setState((prev) => ({
              ...prev,
              manualItems: [
                ...prev.manualItems,
                { id: 'm_' + Date.now(), name, price, aisle, supermarket, checked: false },
              ],
            }));
            setModal(null);
            showToast(`Añadido: ${name}`);
          }}
        />
      )}

      {modal?.type === 'saveWeek' && (
        <SaveMenuModal
          kind="week"
          summaryText={`${state.config.days.length} días · ${weeklyData.totalDishesCount} platos · ${formatEur(weeklyData.ticketTotal)}`}
          onClose={() => setModal(null)}
          onSave={(name) => {
            setState((prev) => ({
              ...prev,
              savedWeeks: [
                {
                  id: 'w_' + Date.now(),
                  name,
                  date: new Date().toLocaleDateString('es-ES'),
                  menu: deepClone(prev.weeklyMenu),
                  summary: {
                    totalCost: weeklyData.ticketTotal,
                    dishCount: weeklyData.totalDishesCount,
                    daysCount: prev.config.days.length,
                    menuStyle: prev.config.menuStyle,
                    diners: prev.config.diners,
                  },
                },
                ...prev.savedWeeks,
              ],
            }));
            setModal(null);
            showToast('Menú semanal guardado en Favoritas');
          }}
        />
      )}

      {modal?.type === 'saveMonth' && (
        <SaveMenuModal
          kind="month"
          summaryText={`4 semanas · ${monthlyData.totalDishesCount} platos · ${formatEur(monthlyData.ticketTotal)}`}
          onClose={() => setModal(null)}
          onSave={(name) => {
            setState((prev) => ({
              ...prev,
              savedMonths: [
                {
                  id: 'm_' + Date.now(),
                  name,
                  date: new Date().toLocaleDateString('es-ES'),
                  weeks: deepClone(prev.monthlyMenu),
                  summary: {
                    totalCost: monthlyData.ticketTotal,
                    dishCount: monthlyData.totalDishesCount,
                    uniqueDishesCount: monthlyData.uniqueDishesCount,
                    daysCount: monthlyData.plannedDaysCount,
                    menuStyle: prev.config.menuStyle,
                    diners: prev.config.diners,
                  },
                },
                ...prev.savedMonths,
              ],
            }));
            setModal(null);
            showToast('Menú mensual guardado en Favoritas');
          }}
        />
      )}

      {modal?.type === 'savedWeeks' && (
        <SavedWeeksModal
          state={state}
          onClose={() => setModal(null)}
          onLoadWeek={(weekId) => {
            const found = state.savedWeeks.find((w) => w.id === weekId);
            if (!found) return;
            setWeekShowTicket(false);
            setState((prev) => ({
              ...prev,
              weeklyMenu: deepClone(found.menu),
              checkedItems: Object.fromEntries(
                Object.entries(prev.checkedItems).filter(([k]) => k.startsWith('month_'))
              ),
              activeTab: 'menu',
            }));
            setModal(null);
            showToast(`Menú semanal recuperado: ${found.name}`);
          }}
          onDeleteWeek={(weekId) =>
            setState((prev) => ({
              ...prev,
              savedWeeks: prev.savedWeeks.filter((w) => w.id !== weekId),
            }))
          }
          onLoadMonth={(monthId) => {
            const found = state.savedMonths.find((m) => m.id === monthId);
            if (!found) return;
            setState((prev) => ({
              ...prev,
              monthlyMenu: deepClone(found.weeks),
              selectedMonthWeek: 0,
              checkedItems: Object.fromEntries(
                Object.entries(prev.checkedItems).filter(([k]) => !k.startsWith('month_'))
              ),
              activeTab: 'month',
            }));
            setModal(null);
            showToast(`Menú mensual recuperado: ${found.name}`);
          }}
          onDeleteMonth={(monthId) =>
            setState((prev) => ({
              ...prev,
              savedMonths: prev.savedMonths.filter((m) => m.id !== monthId),
            }))
          }
          onAddFavoriteRecipe={(recipeId) => setModal({ type: 'addToWeek', recipeId })}
          onRemoveFavoriteRecipe={(recipeId) =>
            setState((prev) => ({
              ...prev,
              favoriteRecipes: prev.favoriteRecipes.filter((id) => id !== recipeId),
            }))
          }
          onOpenFavoriteRecipe={(recipeId) => setModal({ type: 'recipe', recipeId })}
          onOpenImporter={() => setModal({ type: 'importRecipe' })}
        />
      )}

      {modal?.type === 'importRecipe' && (
        <ImportRecipeModal
          state={state}
          onClose={() => setModal(null)}
          onSaveImported={(recipe, newCustomIngredients, addToWeekAfter) => {
            setState((prev) => ({
              ...prev,
              customRecipes: { ...prev.customRecipes, [recipe.id]: recipe },
              customIngredients: { ...prev.customIngredients, ...newCustomIngredients },
              favoriteRecipes: prev.favoriteRecipes.includes(recipe.id)
                ? prev.favoriteRecipes
                : [recipe.id, ...prev.favoriteRecipes],
            }));
            if (addToWeekAfter) {
              setModal({ type: 'addToWeek', recipeId: recipe.id });
              showToast(`Importada: ${recipe.name}. Elige día y toma.`);
            } else {
              setModal(null);
              showToast(`Receta importada y guardada en Favoritas: ${recipe.name}`);
            }
          }}
        />
      )}

      {modal?.type === 'account' && (
        <AccountModal
          user={authUser}
          syncing={cloudSyncing}
          lastSyncedAt={lastCloudSyncAt}
          authBusy={authBusy}
          syncError={cloudSyncError}
          onClose={() => setModal(null)}
          onSignInGoogle={handleSignInGoogle}
          onSignOut={handleSignOut}
          onSyncNow={handleForceCloudSync}
        />
      )}

      {/* Offline PWA connectivity banner */}
      <OfflineIndicator />

      {/* Floating Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] pointer-events-none"
        >
          <div className="bg-stone-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg max-w-[90vw] truncate">
            {toastMsg}
          </div>
        </div>
      )}
    </div>
  );
}

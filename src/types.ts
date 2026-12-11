export type SupermarketId =
  | 'mercadona'
  | 'dia'
  | 'consum'
  | 'bm'
  | 'lidl'
  | 'carrefour'
  | 'alcampo'
  | 'aldi'
  | 'eroski';

export type ApplianceId =
  | 'airfryer'
  | 'induccion'
  | 'microondas'
  | 'horno'
  | 'batidora'
  | 'olla'
  | 'plancha'
  | 'sin_fuego';

export type DayId = 'lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab' | 'dom';
export type MealId = 'desayuno' | 'comida' | 'merienda' | 'cena';
export type VeggieStyle = 'none' | 'whole' | 'puree' | 'sauce' | 'hidden';
export type VeggieMode = 'normal' | 'puree_sauce';
export type VeggiePrefId = 'pures' | 'salsas' | 'ocultas';
export type AllergenId = 'gluten' | 'lactosa' | 'frutos_secos' | 'pescado' | 'huevo';
export type TabId = 'config' | 'menu' | 'month' | 'discover' | 'pantry';
export type ConfigSubTabId = 'budget' | 'kitchen' | 'exclude';
export type MenuStyle = 'varied' | 'batch';

export interface SupermarketInfo {
  id: SupermarketId;
  name: string;
  brand: string;
  factor: number;
  domain: string;
  color: string;
  directApi: boolean;
}

export interface ApplianceInfo {
  id: ApplianceId;
  label: string;
  short: string;
  icon: string;
}

export interface Ingredient {
  id: string;
  name: string;
  aisle: string;
  unit: string;
  packSize: number;
  packLabel: string;
  basePrice: number;
  allergens: AllergenId[];
  branded: boolean;
  isBasic?: boolean;
}

export interface RecipeIngredientRef {
  id: string;
  qty: number;
}

export interface RecipeStep {
  text: string;
  timer?: number;
  appliance?: ApplianceId;
}

export interface Recipe {
  id: string;
  name: string;
  mealType: MealId;
  emoji: string;
  time: number;
  appliance: ApplianceId;
  kcal: number;
  protein: number;
  veggieStyle: VeggieStyle;
  ingredients: RecipeIngredientRef[];
  steps: RecipeStep[];
  batchFriendly?: boolean;
  isAI?: boolean;
  sourceUrl?: string | null;
  sourceTitle?: string | null;
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface LivePriceEntry {
  superId: SupermarketId;
  ingId: string;
  price: number;
  productName?: string;
  brand?: string;
  imageUrl?: string | null;
  packLabel?: string;
  packSize?: number;
  sourceUrl?: string | null;
  sourceTitle?: string | null;
  syncedAt: string;
}

export interface MealSlotEntry {
  recipeId: string;
  cooked: boolean;
  batchRole?: 'cook' | 'reheat';
  batchTotalDays?: number;
  batchDayIndex?: number;
}

export type WeeklyMenuMap = Partial<Record<DayId, Partial<Record<MealId, MealSlotEntry>>>>;

export interface ManualItem {
  id: string;
  name: string;
  price: number;
  aisle: string;
  supermarket: SupermarketId;
  checked: boolean;
}

export interface SavedWeek {
  id: string;
  name: string;
  date: string;
  menu: WeeklyMenuMap;
  summary?: {
    totalCost: number;
    dishCount: number;
    daysCount: number;
    menuStyle?: MenuStyle;
    diners?: number;
  };
}

export interface SavedMonth {
  id: string;
  name: string;
  date: string;
  weeks: WeeklyMenuMap[];
  summary?: {
    totalCost: number;
    dishCount: number;
    uniqueDishesCount: number;
    daysCount: number;
    menuStyle?: MenuStyle;
    diners?: number;
  };
}

export interface AppConfig {
  budget: number;
  selectedSupermarkets: SupermarketId[];
  combinedCart: boolean;
  diners: number;
  days: DayId[];
  meals: MealId[];
  dietMode: boolean;
  targetKcal: number;
  strictKcalLimit: boolean;
  maxCookTime?: number | null;
  appliances: ApplianceId[];
  veggieMode: VeggieMode;
  veggiePrefs: VeggiePrefId[];
  allergens: AllergenId[];
  excludedIngredients: string[];
  customExclusions: string[];
  menuStyle: MenuStyle;
  batchDaysPerDish: 2 | 3 | 4;
}

export interface AppState {
  activeTab: TabId;
  configSubTab: ConfigSubTabId;
  selectedDay: DayId;
  menuViewMode: 'day' | 'week';
  ticketGroupBy: 'supermarket' | 'aisle';
  moveCheckedDown: boolean;
  config: AppConfig;
  weeklyMenu: WeeklyMenuMap;
  monthlyMenu: WeeklyMenuMap[];
  selectedMonthWeek: number;
  customRecipes: Record<string, Recipe>;
  customIngredients: Record<string, Ingredient>;
  usedRecipeHistory: string[];
  pantry: Record<string, boolean>;
  checkedItems: Record<string, boolean>;
  superOverrides: Record<string, SupermarketId>;
  customPrices: Record<string, number>;
  livePrices: Record<string, LivePriceEntry>;
  liveSources: GroundingSource[];
  lastPriceSyncAt: string | null;
  manualItems: ManualItem[];
  savedWeeks: SavedWeek[];
  savedMonths: SavedMonth[];
  favoriteRecipes: string[];
}

export interface DishBreakdownLine {
  ing: Ingredient;
  scaledQty: number;
  superId: SupermarketId;
  packPrice: number;
  packLabel: string;
  packSize: number;
  productName?: string;
  brand?: string;
  imageUrl?: string | null;
  priceOrigin: 'manual' | 'live' | 'estimate';
  syncedAt?: string;
  sourceUrl?: string | null;
  propCost: number;
  inPantry: boolean;
}

export interface DishBreakdown {
  lines: DishBreakdownLine[];
  totalCost: number;
  costPerPerson: number;
  liveCount: number;
}

export interface TicketUsedInEntry {
  dayShort: string;
  mealLabel: string;
  recipeName: string;
  qty: number;
  unit: string;
  propCost: number;
}

export interface TicketItem {
  ing: Ingredient;
  ingId: string;
  qtyNeeded: number;
  usedIn: TicketUsedInEntry[];
  packs: number;
  inPantry: boolean;
  superId: SupermarketId;
  packPrice: number;
  packLabel: string;
  productName?: string;
  brand?: string;
  imageUrl?: string | null;
  priceOrigin: 'manual' | 'live' | 'estimate';
  syncedAt?: string;
  sourceUrl?: string | null;
  lineTotal: number;
  checked: boolean;
}

export interface WeeklyData {
  items: TicketItem[];
  superFullTotals: Partial<Record<SupermarketId, number>>;
  ticketTotal: number;
  pendingToPay: number;
  buyableCount: number;
  checkedCount: number;
  liveSyncedCount: number;
  savingsVsWorst: number;
  totalRealConsumedCost: number;
  totalDishesCount: number;
}

export interface AIRawRecipe {
  name: string;
  mealType?: MealId;
  emoji?: string;
  timeMinutes?: number;
  appliance?: ApplianceId;
  kcal?: number;
  protein?: number;
  veggieStyle?: VeggieStyle;
  sourceTitle?: string;
  sourceUrl?: string;
  ingredients?: Array<{
    name: string;
    qtyPerPerson: number;
    unit: string;
    packSize?: number;
    packLabel?: string;
    packPriceEur?: number;
    aisle?: string;
  }>;
  steps?: Array<{ text: string; timerSeconds?: number; appliance?: ApplianceId } | string>;
}

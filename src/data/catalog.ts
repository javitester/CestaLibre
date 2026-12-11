import type {
  AllergenId,
  ApplianceId,
  ApplianceInfo,
  DayId,
  Ingredient,
  MealId,
  Recipe,
  SupermarketId,
  SupermarketInfo,
  VeggiePrefId,
} from '../types';

import { EXTRA_RECIPES } from './extraRecipes';
import { EXTENDED_CATALOG_RECIPES } from './extendedCatalog';

export const SUPERMARKETS: Record<SupermarketId, SupermarketInfo> = {
  carrefour: { id: 'carrefour', name: 'Carrefour', brand: 'Carrefour', factor: 1.02, domain: 'carrefour.es', color: '#004E9E', directApi: true },
  mercadona: { id: 'mercadona', name: 'Mercadona', brand: 'Hacendado', factor: 1.0, domain: 'tienda.mercadona.es', color: '#007A3D', directApi: true },
  lidl: { id: 'lidl', name: 'Lidl', brand: 'Milbona / Chef Select', factor: 0.94, domain: 'lidl.es', color: '#0050AA', directApi: true },
  dia: { id: 'dia', name: 'Dia', brand: 'Dia', factor: 0.98, domain: 'dia.es', color: '#D91E2A', directApi: true },
  consum: { id: 'consum', name: 'Consum', brand: 'Consum', factor: 1.03, domain: 'tienda.consum.es', color: '#E65C00', directApi: true },
  bm: { id: 'bm', name: 'BM Supermercados', brand: 'BM', factor: 1.02, domain: 'online.bmsupermercados.es', color: '#C8102E', directApi: true },
  alcampo: { id: 'alcampo', name: 'Alcampo', brand: 'Auchan', factor: 0.96, domain: 'compraonline.alcampo.es', color: '#D3122A', directApi: false },
  aldi: { id: 'aldi', name: 'Aldi', brand: 'El Mercado / Milsani', factor: 0.95, domain: 'aldi.es', color: '#004488', directApi: false },
  eroski: { id: 'eroski', name: 'Eroski', brand: 'Eroski', factor: 1.05, domain: 'supermercado.eroski.es', color: '#D41423', directApi: false },
};

export const SUPERMARKET_LIST: SupermarketInfo[] = Object.values(SUPERMARKETS);

export const AISLES: string[] = [
  'Frutas y Verduras',
  'Carnicería',
  'Pescadería',
  'Lácteos y Huevos',
  'Despensa y Pasta',
  'Legumbres y Conservas',
  'Panadería',
  'Congelados',
  'Aceites y Especias',
];

export const APPLIANCES: Record<ApplianceId, ApplianceInfo> = {
  airfryer: { id: 'airfryer', label: 'Freidora de aire', short: 'Airfryer', icon: '🍟' },
  induccion: { id: 'induccion', label: 'Vitrocerámica / Inducción', short: 'Sartén/Vitro', icon: '🍳' },
  microondas: { id: 'microondas', label: 'Microondas', short: 'Microondas', icon: '⚡' },
  horno: { id: 'horno', label: 'Horno', short: 'Horno', icon: '🔥' },
  batidora: { id: 'batidora', label: 'Batidora / Robot', short: 'Batidora', icon: '🌪️' },
  olla: { id: 'olla', label: 'Olla express / Olla', short: 'Olla', icon: '🍲' },
  plancha: { id: 'plancha', label: 'Plancha / Tostadora', short: 'Plancha', icon: '🥪' },
  sin_fuego: { id: 'sin_fuego', label: 'Sin fuego', short: 'Sin fuego', icon: '🥗' },
};

export const VEGGIE_PREF_OPTIONS: Array<{ id: VeggiePrefId; label: string; desc: string }> = [
  { id: 'pures', label: 'Purés y cremas suaves', desc: 'Calabacín, brócoli, zanahoria, puerro, calabaza...' },
  { id: 'salsas', label: 'Salsas trituradas para pasta/arroz', desc: 'Boloñesa batida, salsa cremosa de calabacín o pimiento...' },
  { id: 'ocultas', label: 'Verduras ocultas en guisos/carnes', desc: 'Trituradas en salsas de carne, albóndigas o tortillas sin tropezones' },
];

export const ALLERGENS: Array<{ id: AllergenId; label: string; icon: string }> = [
  { id: 'gluten', label: 'Sin gluten', icon: '🌾' },
  { id: 'lactosa', label: 'Sin lactosa', icon: '🥛' },
  { id: 'frutos_secos', label: 'Sin frutos secos', icon: '🥜' },
  { id: 'pescado', label: 'Sin pescado', icon: '🐟' },
  { id: 'huevo', label: 'Sin huevo', icon: '🥚' },
];

export const DAYS: Array<{ id: DayId; letter: string; short: string; full: string }> = [
  { id: 'lun', letter: 'L', short: 'Lun', full: 'Lunes' },
  { id: 'mar', letter: 'M', short: 'Mar', full: 'Martes' },
  { id: 'mie', letter: 'X', short: 'Mié', full: 'Miércoles' },
  { id: 'jue', letter: 'J', short: 'Jue', full: 'Jueves' },
  { id: 'vie', letter: 'V', short: 'Vie', full: 'Viernes' },
  { id: 'sab', letter: 'S', short: 'Sáb', full: 'Sábado' },
  { id: 'dom', letter: 'D', short: 'Dom', full: 'Domingo' },
];

export const MEAL_TYPES: Array<{ id: MealId; label: string; icon: string }> = [
  { id: 'desayuno', label: 'Desayuno', icon: '☕' },
  { id: 'comida', label: 'Comida', icon: '🍽️' },
  { id: 'merienda', label: 'Merienda', icon: '🍎' },
  { id: 'cena', label: 'Cena', icon: '🌙' },
];

export const BASE_INGREDIENTS: Ingredient[] = [
  // 1. Frutas y Verduras (26)
  { id: 'patatas', name: 'Patatas', aisle: 'Frutas y Verduras', unit: 'g', packSize: 2000, packLabel: 'Malla 2 kg', basePrice: 2.60, allergens: [], branded: false },
  { id: 'boniato', name: 'Boniato / Batata', aisle: 'Frutas y Verduras', unit: 'g', packSize: 1000, packLabel: 'Malla 1 kg', basePrice: 2.10, allergens: [], branded: false },
  { id: 'calabaza', name: 'Calabaza pelada en dados', aisle: 'Frutas y Verduras', unit: 'g', packSize: 500, packLabel: 'Bandeja 500 g', basePrice: 1.75, allergens: [], branded: true },
  { id: 'cebolla', name: 'Cebolla dulce', aisle: 'Frutas y Verduras', unit: 'g', packSize: 1000, packLabel: 'Malla 1 kg', basePrice: 1.45, allergens: [], branded: false },
  { id: 'puerro', name: 'Puerros frescos', aisle: 'Frutas y Verduras', unit: 'g', packSize: 500, packLabel: 'Manojo 500 g', basePrice: 1.65, allergens: [], branded: false },
  { id: 'ajo', name: 'Ajos morados', aisle: 'Frutas y Verduras', unit: 'ud', packSize: 4, packLabel: 'Malla 4 cabezas', basePrice: 1.25, allergens: [], branded: false, isBasic: true },
  { id: 'tomate_ensalada', name: 'Tomate de ensalada', aisle: 'Frutas y Verduras', unit: 'g', packSize: 1000, packLabel: 'Malla 1 kg', basePrice: 2.15, allergens: [], branded: false },
  { id: 'tomate_pera', name: 'Tomate pera maduro', aisle: 'Frutas y Verduras', unit: 'g', packSize: 1000, packLabel: 'Bolsa 1 kg', basePrice: 1.95, allergens: [], branded: false },
  { id: 'tomate_cherry', name: 'Tomates cherry', aisle: 'Frutas y Verduras', unit: 'g', packSize: 250, packLabel: 'Tarrina 250 g', basePrice: 1.35, allergens: [], branded: false },
  { id: 'calabacin', name: 'Calabacín verde', aisle: 'Frutas y Verduras', unit: 'g', packSize: 600, packLabel: '2 uds (~600 g)', basePrice: 1.25, allergens: [], branded: false },
  { id: 'berenjena', name: 'Berenjena', aisle: 'Frutas y Verduras', unit: 'g', packSize: 500, packLabel: '2 uds (~500 g)', basePrice: 1.35, allergens: [], branded: false },
  { id: 'brocoli', name: 'Brócoli fresco', aisle: 'Frutas y Verduras', unit: 'g', packSize: 500, packLabel: 'Pieza 500 g', basePrice: 1.35, allergens: [], branded: false },
  { id: 'coliflor', name: 'Coliflor fresca', aisle: 'Frutas y Verduras', unit: 'g', packSize: 800, packLabel: 'Pieza 800 g', basePrice: 1.85, allergens: [], branded: false },
  { id: 'zanahoria', name: 'Zanahorias', aisle: 'Frutas y Verduras', unit: 'g', packSize: 1000, packLabel: 'Bolsa 1 kg', basePrice: 1.05, allergens: [], branded: false },
  { id: 'pimiento_rojo', name: 'Pimiento rojo', aisle: 'Frutas y Verduras', unit: 'g', packSize: 500, packLabel: '2 uds (~500 g)', basePrice: 1.50, allergens: [], branded: false },
  { id: 'pimiento_verde', name: 'Pimiento verde italiano', aisle: 'Frutas y Verduras', unit: 'g', packSize: 400, packLabel: 'Bolsa 400 g', basePrice: 1.25, allergens: [], branded: false },
  { id: 'espinacas', name: 'Espinacas baby lavadas', aisle: 'Frutas y Verduras', unit: 'g', packSize: 200, packLabel: 'Bolsa 200 g', basePrice: 1.30, allergens: [], branded: true },
  { id: 'lechuga_romana', name: 'Lechuga romana / Cogollos', aisle: 'Frutas y Verduras', unit: 'g', packSize: 300, packLabel: 'Pack 300 g', basePrice: 1.15, allergens: [], branded: false },
  { id: 'brotes_tiernos', name: 'Mezcla de brotes tiernos', aisle: 'Frutas y Verduras', unit: 'g', packSize: 150, packLabel: 'Bolsa 150 g', basePrice: 1.15, allergens: [], branded: true },
  { id: 'champinones', name: 'Champiñones laminados', aisle: 'Frutas y Verduras', unit: 'g', packSize: 250, packLabel: 'Bandeja 250 g', basePrice: 1.45, allergens: [], branded: false },
  { id: 'aguacate', name: 'Aguacate maduro', aisle: 'Frutas y Verduras', unit: 'ud', packSize: 2, packLabel: 'Pack 2 uds', basePrice: 2.35, allergens: [], branded: false },
  { id: 'pepino', name: 'Pepino', aisle: 'Frutas y Verduras', unit: 'ud', packSize: 2, packLabel: '2 uds', basePrice: 0.95, allergens: [], branded: false },
  { id: 'limon', name: 'Limones', aisle: 'Frutas y Verduras', unit: 'ud', packSize: 4, packLabel: 'Malla 500 g', basePrice: 1.10, allergens: [], branded: false },
  { id: 'platano', name: 'Plátano de Canarias', aisle: 'Frutas y Verduras', unit: 'ud', packSize: 6, packLabel: 'Manojo 6 uds', basePrice: 1.95, allergens: [], branded: false },
  { id: 'manzana', name: 'Manzana roja', aisle: 'Frutas y Verduras', unit: 'ud', packSize: 6, packLabel: 'Bolsa 1 kg', basePrice: 1.85, allergens: [], branded: false },
  { id: 'mandarina', name: 'Mandarinas', aisle: 'Frutas y Verduras', unit: 'ud', packSize: 10, packLabel: 'Malla 1 kg', basePrice: 1.90, allergens: [], branded: false },

  // 2. Carnicería (12)
  { id: 'pechuga_pollo', name: 'Pechuga de pollo fileteada', aisle: 'Carnicería', unit: 'g', packSize: 500, packLabel: 'Bandeja 500 g', basePrice: 3.60, allergens: [], branded: false },
  { id: 'contramuslo', name: 'Contramuslo de pollo', aisle: 'Carnicería', unit: 'g', packSize: 500, packLabel: 'Bandeja 500 g', basePrice: 3.25, allergens: [], branded: false },
  { id: 'pechuga_pavo', name: 'Filetes de pechuga de pavo', aisle: 'Carnicería', unit: 'g', packSize: 500, packLabel: 'Bandeja 500 g', basePrice: 3.95, allergens: [], branded: false },
  { id: 'carne_picada', name: 'Carne picada mixta', aisle: 'Carnicería', unit: 'g', packSize: 500, packLabel: 'Bandeja 500 g', basePrice: 4.30, allergens: [], branded: false },
  { id: 'ternera_guisar', name: 'Ternera para guisar', aisle: 'Carnicería', unit: 'g', packSize: 500, packLabel: 'Bandeja 500 g', basePrice: 5.90, allergens: [], branded: false },
  { id: 'albondigas', name: 'Albóndigas frescas mixtas', aisle: 'Carnicería', unit: 'g', packSize: 400, packLabel: 'Bandeja 400 g', basePrice: 3.50, allergens: ['gluten', 'huevo'], branded: false },
  { id: 'hamburguesa_vac', name: 'Hamburguesa de vacuno', aisle: 'Carnicería', unit: 'ud', packSize: 4, packLabel: 'Pack 4 uds', basePrice: 3.90, allergens: [], branded: false },
  { id: 'lomo_cerdo', name: 'Cinta de lomo de cerdo', aisle: 'Carnicería', unit: 'g', packSize: 500, packLabel: 'Bandeja 500 g', basePrice: 3.55, allergens: [], branded: false },
  { id: 'pavo_lonchas', name: 'Pechuga de pavo en lonchas', aisle: 'Carnicería', unit: 'g', packSize: 200, packLabel: 'Pack 200 g', basePrice: 2.10, allergens: [], branded: true },
  { id: 'jamon_york', name: 'Jamón cocido extra', aisle: 'Carnicería', unit: 'g', packSize: 200, packLabel: 'Pack 200 g', basePrice: 1.95, allergens: [], branded: true },
  { id: 'jamon_serrano', name: 'Jamón serrano en lonchas', aisle: 'Carnicería', unit: 'g', packSize: 120, packLabel: 'Sobre 120 g', basePrice: 2.30, allergens: [], branded: true },
  { id: 'bacon_tiras', name: 'Bacon en tiras ahumado', aisle: 'Carnicería', unit: 'g', packSize: 200, packLabel: 'Pack 2x100 g', basePrice: 1.90, allergens: [], branded: true },

  // 3. Pescadería (5)
  { id: 'salmon_fresco', name: 'Lomos de salmón fresco', aisle: 'Pescadería', unit: 'g', packSize: 300, packLabel: 'Bandeja 300 g', basePrice: 5.80, allergens: ['pescado'], branded: false },
  { id: 'salmon_ahumado', name: 'Salmón ahumado en lonchas', aisle: 'Pescadería', unit: 'g', packSize: 100, packLabel: 'Sobre 100 g', basePrice: 3.15, allergens: ['pescado'], branded: true },
  { id: 'merluza_fresca', name: 'Filetes de merluza', aisle: 'Pescadería', unit: 'g', packSize: 400, packLabel: 'Bandeja 400 g', basePrice: 4.10, allergens: ['pescado'], branded: false },
  { id: 'dorada_filete', name: 'Filetes de dorada', aisle: 'Pescadería', unit: 'g', packSize: 350, packLabel: 'Bandeja 350 g', basePrice: 4.60, allergens: ['pescado'], branded: false },
  { id: 'bacalao_lomo', name: 'Lomos de bacalao al punto', aisle: 'Pescadería', unit: 'g', packSize: 350, packLabel: 'Bandeja 350 g', basePrice: 4.95, allergens: ['pescado'], branded: false },

  // 4. Lácteos y Huevos (13)
  { id: 'huevos', name: 'Huevos frescos talla L', aisle: 'Lácteos y Huevos', unit: 'ud', packSize: 12, packLabel: 'Docena 12 ud', basePrice: 2.40, allergens: ['huevo'], branded: true },
  { id: 'leche', name: 'Leche semidesnatada', aisle: 'Lácteos y Huevos', unit: 'ml', packSize: 1000, packLabel: 'Brik 1 L', basePrice: 0.92, allergens: ['lactosa'], branded: true },
  { id: 'bebida_avena', name: 'Bebida de avena sin azúcar', aisle: 'Lácteos y Huevos', unit: 'ml', packSize: 1000, packLabel: 'Brik 1 L', basePrice: 1.15, allergens: [], branded: true },
  { id: 'yogur_griego', name: 'Yogur griego natural', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 500, packLabel: 'Pack 4x125 g', basePrice: 1.60, allergens: ['lactosa'], branded: true },
  { id: 'kefir', name: 'Kéfir natural', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 500, packLabel: 'Tarrina 500 g', basePrice: 1.50, allergens: ['lactosa'], branded: true },
  { id: 'queso_fresco', name: 'Queso fresco de Burgos', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 250, packLabel: 'Pack 4x62 g', basePrice: 1.55, allergens: ['lactosa'], branded: true },
  { id: 'queso_batido', name: 'Queso fresco batido 0%', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 500, packLabel: 'Tarrina 500 g', basePrice: 1.35, allergens: ['lactosa'], branded: true },
  { id: 'queso_crema', name: 'Queso crema / Quesitos', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 200, packLabel: 'Tarrina 200 g', basePrice: 1.25, allergens: ['lactosa'], branded: true },
  { id: 'queso_lonchas', name: 'Queso tierno en lonchas', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 200, packLabel: 'Envase 200 g', basePrice: 1.85, allergens: ['lactosa'], branded: true },
  { id: 'queso_rallado', name: 'Queso mozzarella rallado', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 200, packLabel: 'Bolsa 200 g', basePrice: 1.70, allergens: ['lactosa'], branded: true },
  { id: 'queso_parmesano', name: 'Queso grana padano rallado', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 150, packLabel: 'Bolsa 150 g', basePrice: 2.25, allergens: ['lactosa'], branded: true },
  { id: 'nata_cocinar', name: 'Nata ligera para cocinar', aisle: 'Lácteos y Huevos', unit: 'ml', packSize: 200, packLabel: 'Brik 200 ml', basePrice: 0.85, allergens: ['lactosa'], branded: true },
  { id: 'mantequilla', name: 'Mantequilla tradicional', aisle: 'Lácteos y Huevos', unit: 'g', packSize: 250, packLabel: 'Pastilla 250 g', basePrice: 2.15, allergens: ['lactosa'], branded: true },

  // 5. Despensa y Pasta (12)
  { id: 'arroz_redondo', name: 'Arroz redondo extra', aisle: 'Despensa y Pasta', unit: 'g', packSize: 1000, packLabel: 'Paquete 1 kg', basePrice: 1.30, allergens: [], branded: true },
  { id: 'arroz_basmati', name: 'Arroz basmati aromático', aisle: 'Despensa y Pasta', unit: 'g', packSize: 1000, packLabel: 'Paquete 1 kg', basePrice: 1.85, allergens: [], branded: true },
  { id: 'espaguetis', name: 'Espaguetis de trigo', aisle: 'Despensa y Pasta', unit: 'g', packSize: 500, packLabel: 'Paquete 500 g', basePrice: 0.90, allergens: ['gluten'], branded: true },
  { id: 'macarrones', name: 'Macarrones / Hélices pasta', aisle: 'Despensa y Pasta', unit: 'g', packSize: 500, packLabel: 'Paquete 500 g', basePrice: 0.90, allergens: ['gluten'], branded: true },
  { id: 'noquis', name: 'Ñoquis de patata frescos', aisle: 'Despensa y Pasta', unit: 'g', packSize: 500, packLabel: 'Bolsa 500 g', basePrice: 1.35, allergens: ['gluten'], branded: true },
  { id: 'fideos_sopa', name: 'Fideos finos para sopa', aisle: 'Despensa y Pasta', unit: 'g', packSize: 500, packLabel: 'Paquete 500 g', basePrice: 0.85, allergens: ['gluten'], branded: true },
  { id: 'copos_avena', name: 'Copos de avena integrales', aisle: 'Despensa y Pasta', unit: 'g', packSize: 500, packLabel: 'Bolsa 500 g', basePrice: 0.90, allergens: ['gluten'], branded: true },
  { id: 'nueces', name: 'Nueces naturales peladas', aisle: 'Despensa y Pasta', unit: 'g', packSize: 200, packLabel: 'Bolsa 200 g', basePrice: 2.55, allergens: ['frutos_secos'], branded: true },
  { id: 'almendras', name: 'Almendras naturales', aisle: 'Despensa y Pasta', unit: 'g', packSize: 200, packLabel: 'Bolsa 200 g', basePrice: 2.35, allergens: ['frutos_secos'], branded: true },
  { id: 'crema_cacahuete', name: 'Crema 100% cacahuete', aisle: 'Despensa y Pasta', unit: 'g', packSize: 500, packLabel: 'Bote 500 g', basePrice: 3.00, allergens: ['frutos_secos'], branded: true },
  { id: 'cacao_puro', name: 'Cacao puro desgrasado', aisle: 'Despensa y Pasta', unit: 'g', packSize: 250, packLabel: 'Bote 250 g', basePrice: 2.45, allergens: [], branded: true },
  { id: 'miel', name: 'Miel de flores', aisle: 'Despensa y Pasta', unit: 'g', packSize: 350, packLabel: 'Bote 350 g', basePrice: 2.35, allergens: [], branded: true, isBasic: true },

  // 6. Legumbres y Conservas (12)
  { id: 'lentejas_bote', name: 'Lentejas cocidas', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 400, packLabel: 'Bote 400 g', basePrice: 0.80, allergens: [], branded: true },
  { id: 'garbanzos_bote', name: 'Garbanzos cocidos', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 400, packLabel: 'Bote 400 g', basePrice: 0.80, allergens: [], branded: true },
  { id: 'alubias_bote', name: 'Alubias blancas cocidas', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 400, packLabel: 'Bote 400 g', basePrice: 0.85, allergens: [], branded: true },
  { id: 'atun_lata', name: 'Atún claro al natural', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 180, packLabel: 'Pack 3 latas', basePrice: 2.30, allergens: ['pescado'], branded: true },
  { id: 'tomate_triturado', name: 'Tomate natural triturado', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 400, packLabel: 'Lata 400 g', basePrice: 0.72, allergens: [], branded: true },
  { id: 'tomate_frito', name: 'Tomate frito estilo casero', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 350, packLabel: 'Brik 350 g', basePrice: 0.92, allergens: [], branded: true },
  { id: 'caldo_pollo', name: 'Caldo casero de pollo', aisle: 'Legumbres y Conservas', unit: 'ml', packSize: 1000, packLabel: 'Brik 1 L', basePrice: 1.00, allergens: [], branded: true },
  { id: 'caldo_verduras', name: 'Caldo de verduras', aisle: 'Legumbres y Conservas', unit: 'ml', packSize: 1000, packLabel: 'Brik 1 L', basePrice: 0.95, allergens: [], branded: true },
  { id: 'leche_coco', name: 'Leche de coco para cocinar', aisle: 'Legumbres y Conservas', unit: 'ml', packSize: 400, packLabel: 'Lata 400 ml', basePrice: 1.45, allergens: [], branded: true },
  { id: 'maiz_dulce', name: 'Maíz dulce en conserva', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 280, packLabel: 'Pack 2 latas', basePrice: 1.10, allergens: [], branded: true },
  { id: 'aceitunas', name: 'Aceitunas sin hueso', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 200, packLabel: 'Bote 200 g', basePrice: 1.00, allergens: [], branded: true },
  { id: 'hummus', name: 'Hummus clásico', aisle: 'Legumbres y Conservas', unit: 'g', packSize: 240, packLabel: 'Tarrina 240 g', basePrice: 1.20, allergens: [], branded: true },

  // 7. Panadería (7)
  { id: 'pan_integral', name: 'Pan de molde 100% integral', aisle: 'Panadería', unit: 'g', packSize: 450, packLabel: 'Bolsa 450 g', basePrice: 1.20, allergens: ['gluten'], branded: true },
  { id: 'pan_barra', name: 'Barra de pan rústico', aisle: 'Panadería', unit: 'ud', packSize: 2, packLabel: '2 barras', basePrice: 1.25, allergens: ['gluten'], branded: false },
  { id: 'pan_tostado', name: 'Tostas integrales crujientes', aisle: 'Panadería', unit: 'g', packSize: 250, packLabel: 'Paquete 250 g', basePrice: 1.15, allergens: ['gluten'], branded: true },
  { id: 'tortillas_trigo', name: 'Tortillas de trigo fajitas', aisle: 'Panadería', unit: 'ud', packSize: 8, packLabel: 'Pack 8 uds', basePrice: 1.35, allergens: ['gluten'], branded: true },
  { id: 'picatostes', name: 'Picatostes tostados', aisle: 'Panadería', unit: 'g', packSize: 120, packLabel: 'Bolsa 120 g', basePrice: 0.85, allergens: ['gluten'], branded: true },
  { id: 'pan_hamburguesa', name: 'Pan de hamburguesa brioche', aisle: 'Panadería', unit: 'ud', packSize: 4, packLabel: 'Pack 4 uds', basePrice: 1.40, allergens: ['gluten'], branded: true },
  { id: 'tortitas_arroz', name: 'Tortitas de arroz integral', aisle: 'Panadería', unit: 'ud', packSize: 16, packLabel: 'Paquete 16 ud', basePrice: 1.10, allergens: [], branded: true },

  // 8. Congelados (5)
  { id: 'frutos_rojos', name: 'Frutos rojos congelados', aisle: 'Congelados', unit: 'g', packSize: 300, packLabel: 'Bolsa 300 g', basePrice: 2.25, allergens: [], branded: true },
  { id: 'guisantes_cong', name: 'Guisantes finos congelados', aisle: 'Congelados', unit: 'g', packSize: 450, packLabel: 'Bolsa 450 g', basePrice: 1.15, allergens: [], branded: true },
  { id: 'gambas_peladas', name: 'Gambas peladas congeladas', aisle: 'Congelados', unit: 'g', packSize: 300, packLabel: 'Bolsa 300 g', basePrice: 3.85, allergens: ['pescado'], branded: true },
  { id: 'salteado_verd', name: 'Salteado de verduras', aisle: 'Congelados', unit: 'g', packSize: 450, packLabel: 'Bolsa 450 g', basePrice: 1.55, allergens: [], branded: true },
  { id: 'merluza_cong', name: 'Lomos de merluza congelados', aisle: 'Congelados', unit: 'g', packSize: 400, packLabel: 'Bolsa 400 g', basePrice: 3.60, allergens: ['pescado'], branded: true },

  // 9. Aceites y Especias (6)
  { id: 'aceite_oliva', name: 'Aceite de oliva virgen extra', aisle: 'Aceites y Especias', unit: 'ml', packSize: 1000, packLabel: 'Botella 1 L', basePrice: 6.95, allergens: [], branded: true, isBasic: true },
  { id: 'sal', name: 'Sal fina yodada', aisle: 'Aceites y Especias', unit: 'g', packSize: 1000, packLabel: 'Paquete 1 kg', basePrice: 0.35, allergens: [], branded: true, isBasic: true },
  { id: 'salsa_soja', name: 'Salsa de soja', aisle: 'Aceites y Especias', unit: 'ml', packSize: 250, packLabel: 'Botella 250 ml', basePrice: 1.40, allergens: ['gluten'], branded: true },
  { id: 'curry', name: 'Curry en polvo', aisle: 'Aceites y Especias', unit: 'g', packSize: 50, packLabel: 'Bote 50 g', basePrice: 1.05, allergens: [], branded: true, isBasic: true },
  { id: 'canela', name: 'Canela molida', aisle: 'Aceites y Especias', unit: 'g', packSize: 45, packLabel: 'Bote 45 g', basePrice: 0.95, allergens: [], branded: true, isBasic: true },
  { id: 'pimenton', name: 'Pimentón dulce / Especias', aisle: 'Aceites y Especias', unit: 'g', packSize: 60, packLabel: 'Bote 60 g', basePrice: 1.15, allergens: [], branded: true, isBasic: true },
];

export const BASE_RECIPES: Recipe[] = [
  // --- 10 DESAYUNOS ---
  {
    id: 'des_tostada_tomate', name: 'Tostadas con tomate triturado y AOVE', mealType: 'desayuno', emoji: '🥖',
    time: 5, appliance: 'plancha', kcal: 310, protein: 9, veggieStyle: 'sauce',
    ingredients: [{ id: 'pan_barra', qty: 0.5 }, { id: 'tomate_triturado', qty: 80 }, { id: 'aceite_oliva', qty: 10 }, { id: 'sal', qty: 1 }],
    steps: [
      { text: 'Abre el pan por la mitad y tuéstalo 2 minutos en la tostadora o plancha hasta que quede crujiente.' },
      { text: 'Echa un chorrito de aceite de oliva virgen extra sobre la miga caliente.' },
      { text: 'Extiende el tomate triturado fino por encima y añade una pizca de sal al gusto.' }
    ]
  },
  {
    id: 'des_porridge', name: 'Porridge de avena y plátano', mealType: 'desayuno', emoji: '🥣',
    time: 5, appliance: 'microondas', kcal: 365, protein: 12, veggieStyle: 'none',
    ingredients: [{ id: 'copos_avena', qty: 50 }, { id: 'bebida_avena', qty: 200 }, { id: 'platano', qty: 1 }, { id: 'canela', qty: 2 }],
    steps: [
      { text: 'Pon los copos de avena en un bol hondo, añade la bebida de avena y espolvorea la canela.' },
      { text: 'Calienta en el microondas 2 minutos a máxima potencia, removiendo a mitad de tiempo para que quede cremoso.', timer: 120 },
      { text: 'Deja reposar 1 minuto, corta el plátano en rodajas y colócalo por encima.' }
    ]
  },
  {
    id: 'des_yogur_nueces', name: 'Yogur griego con fruta y nueces', mealType: 'desayuno', emoji: '🥜',
    time: 3, appliance: 'sin_fuego', kcal: 340, protein: 12, veggieStyle: 'none',
    ingredients: [{ id: 'yogur_griego', qty: 125 }, { id: 'manzana', qty: 0.5 }, { id: 'nueces', qty: 20 }, { id: 'miel', qty: 10 }],
    steps: [
      { text: 'Lava la manzana, quítale el corazón y córtala en daditos pequeños.' },
      { text: 'Sirve el yogur griego en un bol y remueve ligeramente para suavizarlo.' },
      { text: 'Reparte la manzana y las nueces troceadas por encima y termina con un hilo de miel.' }
    ]
  },
  {
    id: 'des_tortitas_avena', name: 'Tortitas de avena y plátano', mealType: 'desayuno', emoji: '🥞',
    time: 10, appliance: 'induccion', kcal: 360, protein: 16, veggieStyle: 'none',
    ingredients: [{ id: 'copos_avena', qty: 40 }, { id: 'platano', qty: 1 }, { id: 'huevos', qty: 1 }, { id: 'leche', qty: 50 }],
    steps: [
      { text: 'Chafa bien el plátano con un tenedor (o tritura todo en batidora) y mézclalo con el huevo, la avena y la leche.' },
      { text: 'Calienta una sartén antiadherente a fuego medio con una gotita de aceite y echa cucharadas de masa.' },
      { text: 'Cocina 2 minutos por cada lado hasta que salgan burbujitas y estén doradas.', timer: 240 }
    ]
  },
  {
    id: 'des_bocadillo_pavo', name: 'Tostada de pavo y queso fresco', mealType: 'desayuno', emoji: '🥪',
    time: 4, appliance: 'plancha', kcal: 330, protein: 24, veggieStyle: 'none',
    ingredients: [{ id: 'pan_barra', qty: 0.5 }, { id: 'pavo_lonchas', qty: 60 }, { id: 'queso_fresco', qty: 60 }],
    steps: [
      { text: 'Corta el pan por la mitad y tuéstalo ligeramente en la tostadora o plancha.' },
      { text: 'Corta el queso fresco en láminas finas y colócalo sobre el pan aún templado.' },
      { text: 'Añade las lonchas de pavo encima y disfruta al momento.' }
    ]
  },
  {
    id: 'des_tortilla_pan', name: 'Tortilla francesa con pan integral', mealType: 'desayuno', emoji: '🍳',
    time: 7, appliance: 'induccion', kcal: 350, protein: 20, veggieStyle: 'none',
    ingredients: [{ id: 'huevos', qty: 2 }, { id: 'pan_integral', qty: 60 }, { id: 'aceite_oliva', qty: 8 }],
    steps: [
      { text: 'Casca los huevos en un bol, añade una pizca de sal y bátelos bien con un tenedor.' },
      { text: 'Calienta el aceite en una sartén a fuego medio, vierte el huevo y cuaja 2-3 minutos doblando la tortilla.', timer: 180 },
      { text: 'Sirve enseguida acompañada del pan integral (tostado si lo prefieres).' }
    ]
  },
  {
    id: 'des_queso_batido_miel', name: 'Queso fresco batido con miel y almendras', mealType: 'desayuno', emoji: '🍯',
    time: 2, appliance: 'sin_fuego', kcal: 290, protein: 20, veggieStyle: 'none',
    ingredients: [{ id: 'queso_batido', qty: 200 }, { id: 'miel', qty: 15 }, { id: 'almendras', qty: 20 }],
    steps: [
      { text: 'Sirve el queso fresco batido bien frío en un bol.' },
      { text: 'Pica ligeramente las almendras si las prefieres más pequeñas y espárcelas encima.' },
      { text: 'Añade la miel en forma de hilo y mezcla suavemente antes de comer.' }
    ]
  },
  {
    id: 'des_pan_jamon', name: 'Pan con jamón serrano y tomate triturado', mealType: 'desayuno', emoji: '🍖',
    time: 4, appliance: 'plancha', kcal: 350, protein: 19, veggieStyle: 'sauce',
    ingredients: [{ id: 'pan_barra', qty: 0.5 }, { id: 'jamon_serrano', qty: 40 }, { id: 'tomate_triturado', qty: 60 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { text: 'Abre la barra de pan y tuéstala 2 minutos hasta que esté dorada.' },
      { text: 'Extiende el tomate triturado fino y riega con un buen chorrito de AOVE.' },
      { text: 'Coloca las lonchas de jamón serrano por encima y sirve inmediatamente.' }
    ]
  },
  {
    id: 'des_kefir_frutos', name: 'Bol de kéfir con frutos rojos y avena', mealType: 'desayuno', emoji: '🫐',
    time: 3, appliance: 'sin_fuego', kcal: 295, protein: 13, veggieStyle: 'none',
    ingredients: [{ id: 'kefir', qty: 180 }, { id: 'frutos_rojos', qty: 80 }, { id: 'copos_avena', qty: 30 }],
    steps: [
      { text: 'Saca los frutos rojos del congelador unos minutos antes (o dales 20 s de microondas).' },
      { text: 'Vierte el kéfir en un bol y añade los copos de avena.' },
      { text: 'Corona con los frutos rojos y mezcla para que tiñan el kéfir.' }
    ]
  },
  {
    id: 'des_batido_avena', name: 'Batido cremoso de avena y plátano', mealType: 'desayuno', emoji: '🥤',
    time: 3, appliance: 'batidora', kcal: 330, protein: 13, veggieStyle: 'none',
    ingredients: [{ id: 'leche', qty: 250 }, { id: 'copos_avena', qty: 40 }, { id: 'platano', qty: 1 }, { id: 'canela', qty: 2 }],
    steps: [
      { text: 'Pela el plátano en trozos y ponlo en el vaso de la batidora.' },
      { text: 'Añade la leche fría, los copos de avena y una pizca de canela.' },
      { text: 'Tritura a potencia alta durante 30-40 segundos hasta que quede espumoso y sin grumos.' }
    ]
  },

  // --- 26 COMIDAS ---
  {
    id: 'com_pasta_salsa_calabacin', name: 'Macarrones con salsa cremosa de calabacín y pollo', mealType: 'comida', emoji: '🍝',
    time: 20, appliance: 'batidora', kcal: 560, protein: 36, veggieStyle: 'sauce',
    ingredients: [{ id: 'macarrones', qty: 85 }, { id: 'calabacin', qty: 140 }, { id: 'pechuga_pollo', qty: 130 }, { id: 'queso_crema', qty: 35 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { appliance: 'olla', text: 'Cuece los macarrones en abundante agua hirviendo con sal durante 9 minutos; reserva medio vaso del agua de cocción antes de escurrir.', timer: 540 },
      { appliance: 'induccion', text: 'Trocea el calabacín (pelado si quieres salsa más blanca) y póchalo en sartén con un hilo de AOVE y sal durante 8 minutos hasta que ablande.', timer: 480 },
      { appliance: 'batidora', text: 'Tritura el calabacín con el queso crema y un chorrito del agua de la pasta hasta lograr una salsa 100% lisa y aterciopelada sin trozos.' },
      { appliance: 'induccion', text: 'Dora las tiras de pollo salpimentadas 4 minutos en la sartén, incorpora la pasta y la salsa verde y remueve 1 minuto al fuego antes de servir.', timer: 240 }
    ]
  },
  {
    id: 'com_bolonesa_batida', name: 'Espaguetis con boloñesa de verduras batidas', mealType: 'comida', emoji: '🍝',
    time: 24, appliance: 'batidora', kcal: 600, protein: 35, veggieStyle: 'sauce',
    ingredients: [{ id: 'espaguetis', qty: 90 }, { id: 'carne_picada', qty: 130 }, { id: 'tomate_triturado', qty: 120 }, { id: 'zanahoria', qty: 70 }, { id: 'cebolla', qty: 50 }, { id: 'calabacin', qty: 60 }],
    steps: [
      { appliance: 'olla', text: 'Cuece los espaguetis en agua hirviendo con sal durante 9 minutos al dente y escúrrelos.', timer: 540 },
      { appliance: 'induccion', text: 'Trocea zanahoria, cebolla y calabacín y póchalos en sartén con el tomate triturado y sal durante 12 minutos a fuego medio.', timer: 720 },
      { appliance: 'batidora', text: 'Pasa todo el sofrito al vaso de la batidora y tritúralo a máxima potencia hasta que quede una salsa roja súper fina sin ningún tropezón.' },
      { appliance: 'induccion', text: 'Dora la carne picada salpimentada 5 minutos desmenuzándola bien, mezcla con la salsa triturada 2 minutos y sirve sobre los espaguetis.', timer: 300 }
    ]
  },
  {
    id: 'com_noquis_espinacas', name: 'Ñoquis con crema suave de espinacas y queso', mealType: 'comida', emoji: '🧀',
    time: 15, appliance: 'batidora', kcal: 540, protein: 22, veggieStyle: 'sauce',
    ingredients: [{ id: 'noquis', qty: 160 }, { id: 'espinacas', qty: 90 }, { id: 'nata_cocinar', qty: 80 }, { id: 'queso_parmesano', qty: 25 }, { id: 'ajo', qty: 0.25 }],
    steps: [
      { appliance: 'induccion', text: 'Saltea las espinacas con un diente de ajo laminado y una pizca de sal 2 minutos en sartén hasta que reduzcan su volumen.', timer: 120 },
      { appliance: 'batidora', text: 'Tritura las espinacas con la nata para cocinar y el queso parmesano hasta lograr una crema verde sedosa sin hebras.' },
      { appliance: 'olla', text: 'Cuece los ñoquis en agua hirviendo con sal 2 minutos hasta que suban a la superficie y escúrrelos.', timer: 120 },
      { appliance: 'induccion', text: 'Vuelca los ñoquis en la sartén con la salsa de espinacas, mezcla 1 minuto a fuego suave para que espese y sirve caliente.' }
    ]
  },
  {
    id: 'com_arroz_salsa_zanahoria', name: 'Arroz meloso con salsa triturada de zanahoria y pimiento', mealType: 'comida', emoji: '🍚',
    time: 22, appliance: 'batidora', kcal: 520, protein: 30, veggieStyle: 'sauce',
    ingredients: [{ id: 'arroz_redondo', qty: 80 }, { id: 'pechuga_pollo', qty: 140 }, { id: 'zanahoria', qty: 80 }, { id: 'pimiento_rojo', qty: 70 }, { id: 'caldo_pollo', qty: 250 }],
    steps: [
      { appliance: 'olla', text: 'Trocea la zanahoria y el pimiento rojo y cuécelos en el caldo de pollo durante 10 minutos hasta que ablanden.', timer: 600 },
      { appliance: 'batidora', text: 'Tritura las verduras junto con el caldo a máxima potencia hasta obtener un caldo-salsa anaranjado totalmente liso.' },
      { appliance: 'induccion', text: 'Corta el pollo en dados, dóralo 3 minutos en una cazuela con aceite y añade el arroz rehogándolo 1 minuto.' },
      { appliance: 'olla', text: 'Vierte el caldo triturado caliente y cocina 15 minutos a fuego medio-suave removiendo de vez en cuando hasta dejar el arroz meloso.', timer: 900 }
    ]
  },
  {
    id: 'com_pollo_salsa_verduras', name: 'Pechuga de pollo en salsa suave de verduras trituradas', mealType: 'comida', emoji: '🍗',
    time: 22, appliance: 'batidora', kcal: 490, protein: 42, veggieStyle: 'hidden',
    ingredients: [{ id: 'pechuga_pollo', qty: 170 }, { id: 'zanahoria', qty: 70 }, { id: 'puerro', qty: 60 }, { id: 'patatas', qty: 160 }, { id: 'caldo_pollo', qty: 180 }],
    steps: [
      { appliance: 'olla', text: 'Cuece la zanahoria y el puerro troceados en el caldo de pollo 12 minutos; en paralelo cuece o haz en airfryer las patatas en dados.', timer: 720 },
      { appliance: 'batidora', text: 'Tritura las verduras con su caldo y una pizca de sal hasta conseguir una salsa dorada muy fina.' },
      { appliance: 'induccion', text: 'Marca la pechuga de pollo salpimentada en la sartén 2 minutos por cada lado a fuego medio-alto.', timer: 240 },
      { appliance: 'induccion', text: 'Baña el pollo con la salsa triturada, deja hacer chup-chup 4 minutos a fuego lento y sirve con las patatas.', timer: 240 }
    ]
  },
  {
    id: 'com_lentejas_trituradas', name: 'Lentejas guisadas con sofrito 100% triturado', mealType: 'comida', emoji: '🍲',
    time: 20, appliance: 'batidora', kcal: 465, protein: 24, veggieStyle: 'hidden',
    ingredients: [{ id: 'lentejas_bote', qty: 200 }, { id: 'zanahoria', qty: 80 }, { id: 'cebolla', qty: 50 }, { id: 'pimiento_rojo', qty: 50 }, { id: 'tomate_triturado', qty: 60 }, { id: 'patatas', qty: 90 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Pela y trocea zanahoria, cebolla, pimiento y patata en dados pequeños; enjuaga bien las lentejas cocidas.' },
      { appliance: 'olla', text: 'Cuece zanahoria, cebolla, pimiento y tomate en una olla con un vaso de agua y aceite durante 10 minutos.', timer: 600 },
      { appliance: 'batidora', text: 'Tritura todo el sofrito con la batidora hasta dejar una crema espesa con cero trozos de verdura.' },
      { appliance: 'olla', text: 'Devuelve a la olla con las lentejas escurridas y los dados de patata y cuece a fuego medio 8-10 minutos hasta que la patata esté tierna.', timer: 540 }
    ]
  },
  {
    id: 'com_albondigas_salsa_oculta', name: 'Albóndigas en salsa cremosa de verduras ocultas', mealType: 'comida', emoji: '🧆',
    time: 24, appliance: 'batidora', kcal: 575, protein: 30, veggieStyle: 'hidden',
    ingredients: [{ id: 'albondigas', qty: 160 }, { id: 'zanahoria', qty: 70 }, { id: 'cebolla', qty: 50 }, { id: 'tomate_frito', qty: 90 }, { id: 'patatas', qty: 170 }],
    steps: [
      { appliance: 'induccion', text: 'Pocha la zanahoria y la cebolla picadas en una cazuela con aceite y un chorrito de agua durante 10 minutos.', timer: 600 },
      { appliance: 'batidora', text: 'Añade el tomate frito y tritura todo a máxima potencia hasta lograr una salsa terciopelo completamente lisa.' },
      { appliance: 'olla', text: 'Sella las albóndigas 3 minutos, cúbrelas con la salsa triturada y guisa tapado a fuego medio-bajo 12 minutos.', timer: 720 },
      { appliance: 'airfryer', text: 'Acompaña con las patatas cortadas en dados cocinadas en airfryer o cocidas para mojar en la salsa.' }
    ]
  },
  {
    id: 'com_pasta_salsa_pimiento', name: 'Pasta con salsa cremosa de pimiento rojo asado', mealType: 'comida', emoji: '🍝',
    time: 18, appliance: 'batidora', kcal: 545, protein: 26, veggieStyle: 'sauce',
    ingredients: [{ id: 'espaguetis', qty: 90 }, { id: 'pimiento_rojo', qty: 110 }, { id: 'queso_crema', qty: 40 }, { id: 'pechuga_pollo', qty: 100 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { appliance: 'olla', text: 'Cuece los espaguetis en agua hirviendo con sal durante 9 minutos y reserva un poquito del agua de cocción.', timer: 540 },
      { appliance: 'induccion', text: 'Pocha el pimiento rojo troceado en sartén tapada con aceite de oliva 8 minutos hasta que esté tierno y dulce.', timer: 480 },
      { appliance: 'batidora', text: 'Tritura el pimiento rojo con el queso crema y dos cucharadas de agua de la pasta hasta obtener una salsa roja sedosa.' },
      { appliance: 'plancha', text: 'Haz las tiras de pollo salpimentadas en la plancha 4 minutos y mezcla todo con la pasta y la salsa cremosa.', timer: 240 }
    ]
  },
  {
    id: 'com_pollo_airfryer', name: 'Pechuga de pollo en airfryer con patatas especiadas', mealType: 'comida', emoji: '🍗',
    time: 22, appliance: 'airfryer', kcal: 540, protein: 44, veggieStyle: 'none',
    ingredients: [{ id: 'pechuga_pollo', qty: 180 }, { id: 'patatas', qty: 220 }, { id: 'aceite_oliva', qty: 12 }, { id: 'pimenton', qty: 4 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Lava las patatas, córtalas en gajos y mézclalas con la mitad del AOVE, pimentón y sal.' },
      { appliance: 'airfryer', text: 'Cocina solo las patatas en la freidora de aire a 200 °C durante 10 minutos agitando la cesta a mitad.', timer: 600 },
      { appliance: 'sin_fuego', text: 'Unta la pechuga de pollo con el resto del AOVE, pimentón y sal y colócala en la cesta junto a las patatas.' },
      { appliance: 'airfryer', text: 'Cocina 12 minutos más a 190 °C dando la vuelta al pollo a mitad de tiempo para que quede jugoso por dentro.', timer: 720 }
    ]
  },
  {
    id: 'com_arroz_cubana', name: 'Arroz a la cubana con huevo', mealType: 'comida', emoji: '🍚',
    time: 18, appliance: 'olla', kcal: 540, protein: 18, veggieStyle: 'none',
    ingredients: [{ id: 'arroz_redondo', qty: 85 }, { id: 'tomate_frito', qty: 100 }, { id: 'huevos', qty: 2 }, { id: 'aceite_oliva', qty: 12 }],
    steps: [
      { appliance: 'olla', text: 'Lava el arroz y cuécelo en una olla con el doble de agua con sal durante 15 minutos hasta que quede en su punto.', timer: 900 },
      { appliance: 'microondas', text: 'Calienta el tomate frito en un cuenco tapado 1 minuto en el microondas (o en un cazo pequeño).', timer: 60 },
      { appliance: 'induccion', text: 'Calienta el aceite en una sartén antiadherente y cocina los huevos a la plancha 2-3 minutos con la yema jugosa.', timer: 180 },
      { appliance: 'sin_fuego', text: 'Sirve el arroz en montañita (puedes usar una taza de molde), baña con el tomate frito y corona con los huevos.' }
    ]
  },
  {
    id: 'com_macarrones_atun', name: 'Macarrones con tomate y atún', mealType: 'comida', emoji: '🍝',
    time: 15, appliance: 'olla', kcal: 540, protein: 30, veggieStyle: 'none',
    ingredients: [{ id: 'macarrones', qty: 90 }, { id: 'tomate_frito', qty: 100 }, { id: 'atun_lata', qty: 90 }, { id: 'queso_rallado', qty: 20 }],
    steps: [
      { appliance: 'olla', text: 'Cuece los macarrones en abundante agua hirviendo con sal durante 9 minutos al dente y escúrrelos bien.', timer: 540 },
      { appliance: 'induccion', text: 'Calienta el tomate frito en la misma olla o sartén 2 minutos y añade el atún bien escurrido desmigándolo.' },
      { appliance: 'induccion', text: 'Vuelca los macarrones en la salsa, remueve a fuego suave 1 minuto para que se impregnen bien.' },
      { appliance: 'sin_fuego', text: 'Sirve inmediatamente espolvoreando el queso mozzarella rallado por encima para que se funda con el calor.' }
    ]
  },
  {
    id: 'com_pollo_curry', name: 'Pollo al curry suave con arroz basmati', mealType: 'comida', emoji: '🍛',
    time: 22, appliance: 'induccion', kcal: 590, protein: 38, veggieStyle: 'none',
    ingredients: [{ id: 'pechuga_pollo', qty: 160 }, { id: 'arroz_basmati', qty: 80 }, { id: 'leche_coco', qty: 100 }, { id: 'curry', qty: 4 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { appliance: 'olla', text: 'Lava el arroz basmati y cuécelo en agua hirviendo con sal durante 11 minutos; escúrrelo y resérvalo tapado.', timer: 660 },
      { appliance: 'sin_fuego', text: 'Corta la pechuga de pollo en dados regulares y salpimiéntala.' },
      { appliance: 'induccion', text: 'Dora el pollo en la sartén con aceite de oliva a fuego medio-alto 4 minutos; añade el curry en polvo y remueve 30 segundos.', timer: 240 },
      { appliance: 'induccion', text: 'Vierte la leche de coco, baja el fuego y reduce 5 minutos removiendo hasta lograr una salsa cremosa; sirve junto al arroz.', timer: 300 }
    ]
  },
  {
    id: 'com_pollo_soja_miel', name: 'Pollo glaseado soja-miel con arroz', mealType: 'comida', emoji: '🍗',
    time: 20, appliance: 'induccion', kcal: 565, protein: 40, veggieStyle: 'none',
    ingredients: [{ id: 'pechuga_pollo', qty: 170 }, { id: 'arroz_basmati', qty: 80 }, { id: 'salsa_soja', qty: 20 }, { id: 'miel', qty: 12 }, { id: 'limon', qty: 0.5 }],
    steps: [
      { appliance: 'olla', text: 'Cuece el arroz basmati en agua con sal durante 11 minutos y escúrrelo.', timer: 660 },
      { appliance: 'sin_fuego', text: 'Mezcla en un vasito la salsa de soja, la miel y el zumo de medio limón hasta disolver bien.' },
      { appliance: 'induccion', text: 'Dora los dados de pollo en la sartén con unas gotas de aceite durante 5 minutos a fuego vivo.', timer: 300 },
      { appliance: 'induccion', text: 'Vierte el glaseado sobre el pollo y cocina 3 minutos removiendo hasta que caramelice y brille; sirve sobre el arroz.', timer: 180 }
    ]
  },
  {
    id: 'com_pasta_carbonara', name: 'Espaguetis carbonara cremosa', mealType: 'comida', emoji: '🍝',
    time: 16, appliance: 'olla', kcal: 630, protein: 26, veggieStyle: 'none',
    ingredients: [{ id: 'espaguetis', qty: 90 }, { id: 'bacon_tiras', qty: 65 }, { id: 'nata_cocinar', qty: 80 }, { id: 'huevos', qty: 1 }, { id: 'queso_parmesano', qty: 20 }],
    steps: [
      { appliance: 'olla', text: 'Cuece los espaguetis en agua hirviendo con sal durante 9 minutos al dente y reserva medio vaso del agua de cocción.', timer: 540 },
      { appliance: 'induccion', text: 'Saltea las tiras de bacon en la sartén sin aceite 3-4 minutos hasta que queden bien doradas y crujientes.', timer: 210 },
      { appliance: 'induccion', text: 'Añade la nata ligera al bacon y deja reducir 2 minutos a fuego suave.' },
      { appliance: 'sin_fuego', text: 'Retira del fuego, incorpora los espaguetis calientes, la yema batida con parmesano y un chorrito de agua de cocción, removiendo rápido para emulsionar.' }
    ]
  },
  {
    id: 'com_contramuslo_boniato', name: 'Contramuslos asados con boniato en horno', mealType: 'comida', emoji: '🍖',
    time: 32, appliance: 'horno', kcal: 560, protein: 38, veggieStyle: 'none',
    ingredients: [{ id: 'contramuslo', qty: 180 }, { id: 'boniato', qty: 200 }, { id: 'aceite_oliva', qty: 12 }, { id: 'pimenton', qty: 4 }],
    steps: [
      { text: 'Lava y corta el boniato en bastones o dados; ponlo en una bandeja con los contramuslos.' },
      { text: 'Aliña todo con aceite de oliva, pimentón y sal, masajeando para que se impregne bien.' },
      { text: 'Hornea a 200 °C durante 30 minutos dando la vuelta a mitad de cocción.', timer: 1800 }
    ]
  },
  {
    id: 'com_salmon_patata_airfryer', name: 'Salmón en airfryer con patatas al limón', mealType: 'comida', emoji: '🐟',
    time: 18, appliance: 'airfryer', kcal: 540, protein: 34, veggieStyle: 'none',
    ingredients: [{ id: 'salmon_fresco', qty: 150 }, { id: 'patatas', qty: 180 }, { id: 'limon', qty: 0.5 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { text: 'Corta las patatas en dados pequeños, rocía con AOVE y sal, y cocina 8 min en airfryer a 195 °C.', timer: 480 },
      { text: 'Haz hueco en la cesta, añade los lomos de salmón con zumo de limón por encima y cocina 10 min más.', timer: 600 },
      { text: 'Sirve caliente exprimiendo unas gotas extra de limón si te gusta.' }
    ]
  },
  {
    id: 'com_lomo_pure_patata', name: 'Lomo de cerdo a la plancha con puré de patata', mealType: 'comida', emoji: '🥩',
    time: 18, appliance: 'plancha', kcal: 510, protein: 36, veggieStyle: 'none',
    ingredients: [{ id: 'lomo_cerdo', qty: 160 }, { id: 'patatas', qty: 200 }, { id: 'leche', qty: 50 }, { id: 'mantequilla', qty: 10 }],
    steps: [
      { text: 'Pela y trocea las patatas; cuécelas en agua con sal 15 minutos hasta que estén muy tiernas.', timer: 900 },
      { text: 'Escurre las patatas y machácalas con la leche templada y la mantequilla hasta lograr un puré cremoso.' },
      { text: 'Haz los filetes de lomo vuelta y vuelta en la plancha bien caliente (2 min por lado) y sirve.', timer: 240 }
    ]
  },
  {
    id: 'com_salmon_brocoli_entero', name: 'Salmón en airfryer con brócoli y patata', mealType: 'comida', emoji: '🐟',
    time: 18, appliance: 'airfryer', kcal: 550, protein: 36, veggieStyle: 'whole',
    ingredients: [{ id: 'salmon_fresco', qty: 150 }, { id: 'brocoli', qty: 140 }, { id: 'patatas', qty: 150 }, { id: 'limon', qty: 0.5 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { text: 'Corta la patata en dados con AOVE y sal y cocínala 8 min en airfryer a 195 °C.', timer: 480 },
      { text: 'Añade el salmón y los ramilletes de brócoli aliñados con limón y cocina 10 min más.', timer: 600 },
      { text: 'Comprueba que el salmón está jugoso en el centro y emplata todo junto.' }
    ]
  },
  {
    id: 'com_garbanzos_espinacas', name: 'Garbanzos salteados con espinacas y huevo', mealType: 'comida', emoji: '🥘',
    time: 15, appliance: 'induccion', kcal: 470, protein: 24, veggieStyle: 'whole',
    ingredients: [{ id: 'garbanzos_bote', qty: 200 }, { id: 'espinacas', qty: 80 }, { id: 'huevos', qty: 1 }, { id: 'ajo', qty: 0.25 }, { id: 'pimenton', qty: 3 }],
    steps: [
      { text: 'Cuece el huevo en agua hirviendo 9 minutos, pásalo por agua fría y pélalo.', timer: 540 },
      { text: 'Enjuaga los garbanzos. Dora el ajo picado en la sartén, retira del fuego un segundo para echar el pimentón y añade las espinacas.' },
      { text: 'Incorpora los garbanzos, saltea 5 minutos y sirve con el huevo cocido troceado encima.', timer: 300 }
    ]
  },
  {
    id: 'com_fajitas_pollo', name: 'Fajitas de pollo y pimientos', mealType: 'comida', emoji: '🌯',
    time: 18, appliance: 'induccion', kcal: 520, protein: 38, veggieStyle: 'whole',
    ingredients: [{ id: 'tortillas_trigo', qty: 2 }, { id: 'pechuga_pollo', qty: 150 }, { id: 'pimiento_rojo', qty: 60 }, { id: 'pimiento_verde', qty: 60 }, { id: 'cebolla', qty: 50 }],
    steps: [
      { text: 'Corta los pimientos, la cebolla y el pollo en tiras finas del mismo tamaño.' },
      { text: 'Saltea primero los pimientos y la cebolla a fuego medio-alto 6 minutos hasta que estén tiernos.', timer: 360 },
      { text: 'Añade el pollo sazonado, saltea 5 minutos más y sirve dentro de las tortillas templadas.', timer: 300 }
    ]
  },
  {
    id: 'com_pisto_huevo', name: 'Pisto casero con huevo y arroz', mealType: 'comida', emoji: '🍆',
    time: 24, appliance: 'induccion', kcal: 510, protein: 19, veggieStyle: 'whole',
    ingredients: [{ id: 'calabacin', qty: 100 }, { id: 'berenjena', qty: 100 }, { id: 'pimiento_rojo', qty: 60 }, { id: 'tomate_triturado', qty: 100 }, { id: 'huevos', qty: 2 }, { id: 'arroz_redondo', qty: 65 }],
    steps: [
      { text: 'Pon a cocer el arroz en agua con sal unos 15 minutos y escúrrelo.' },
      { text: 'Trocea calabacín, berenjena y pimiento en daditos y póchalos con AOVE y tomate triturado 15 min.', timer: 900 },
      { text: 'Haz los huevos a la plancha o cuájalos directamente sobre el pisto tapado y acompaña con el arroz.' }
    ]
  },
  {
    id: 'com_ensalada_pasta', name: 'Ensalada de pasta con atún y cherrys', mealType: 'comida', emoji: '🥗',
    time: 14, appliance: 'olla', kcal: 520, protein: 28, veggieStyle: 'whole',
    ingredients: [{ id: 'macarrones', qty: 80 }, { id: 'atun_lata', qty: 90 }, { id: 'tomate_cherry', qty: 80 }, { id: 'maiz_dulce', qty: 50 }, { id: 'aceitunas', qty: 30 }],
    steps: [
      { text: 'Cuece la pasta en agua hirviendo con sal durante 9 minutos.', timer: 540 },
      { text: 'Escurre y enfría la pasta bajo el grifo de agua fría para cortar la cocción.' },
      { text: 'Mezcla en un bol con el atún escurrido, los cherrys partidos por la mitad, el maíz y las aceitunas; aliña al gusto.' }
    ]
  },
  {
    id: 'com_risotto_champi', name: 'Risotto cremoso de champiñones', mealType: 'comida', emoji: '🍄',
    time: 25, appliance: 'olla', kcal: 550, protein: 18, veggieStyle: 'whole',
    ingredients: [{ id: 'arroz_redondo', qty: 85 }, { id: 'champinones', qty: 120 }, { id: 'cebolla', qty: 50 }, { id: 'caldo_verduras', qty: 300 }, { id: 'queso_parmesano', qty: 25 }],
    steps: [
      { text: 'Pica la cebolla fina y sofríela en una cazuela con los champiñones laminados 5 minutos.' },
      { text: 'Añade el arroz, remueve 1 minuto y ve echando el caldo caliente cazo a cazo durante 18 minutos sin dejar de remover.', timer: 1080 },
      { text: 'Apaga el fuego, incorpora el parmesano rallado y remueve enérgicamente para dejarlo meloso.' }
    ]
  },
  {
    id: 'com_ternera_guisada', name: 'Ternera guisada con salsa lisa y patatas', mealType: 'comida', emoji: '🥩',
    time: 35, appliance: 'olla', kcal: 530, protein: 38, veggieStyle: 'hidden',
    ingredients: [{ id: 'ternera_guisar', qty: 160 }, { id: 'patatas', qty: 180 }, { id: 'zanahoria', qty: 70 }, { id: 'cebolla', qty: 50 }, { id: 'caldo_pollo', qty: 200 }],
    steps: [
      { text: 'Dora los dados de ternera salpimentados en la olla con un chorrito de aceite.' },
      { text: 'Añade cebolla, zanahoria y el caldo y guisa tapado a fuego suave 25 minutos.', timer: 1500 },
      { text: 'Tritura la salsa de zanahoria y cebolla si la prefieres 100% fina, añade las patatas chascadas y cuece hasta que estén tiernas.' }
    ]
  },
  {
    id: 'com_burritos_carne', name: 'Burritos de carne, alubias y queso', mealType: 'comida', emoji: '🌮',
    time: 16, appliance: 'induccion', kcal: 595, protein: 34, veggieStyle: 'none',
    ingredients: [{ id: 'tortillas_trigo', qty: 2 }, { id: 'carne_picada', qty: 120 }, { id: 'alubias_bote', qty: 100 }, { id: 'tomate_frito', qty: 60 }, { id: 'queso_rallado', qty: 25 }],
    steps: [
      { text: 'Dora la carne picada en una sartén con una pizca de sal desmenuzándola bien.' },
      { text: 'Enjuaga las alubias, incorpóralas con el tomate frito y cocina 7 minutos a fuego medio.', timer: 420 },
      { text: 'Reparte el relleno y el queso rallado en las tortillas, enróllalas apretando los bordes y sirve.' }
    ]
  },
  {
    id: 'com_merluza_salsa_verde', name: 'Merluza en salsa suave de guisantes', mealType: 'comida', emoji: '🐟',
    time: 18, appliance: 'batidora', kcal: 420, protein: 35, veggieStyle: 'sauce',
    ingredients: [{ id: 'merluza_fresca', qty: 170 }, { id: 'guisantes_cong', qty: 100 }, { id: 'caldo_verduras', qty: 150 }, { id: 'patatas', qty: 140 }],
    steps: [
      { text: 'Cuece los guisantes en el caldo 6 minutos y tritúralos con la batidora hasta crear una salsa verde fina.', timer: 360 },
      { text: 'Cuece la patata cortada en rodajas finas (o hazla al vapor/microondas).' },
      { text: 'Vierte la salsa en una sartén, coloca los filetes de merluza encima y cocina tapado 5 minutos.', timer: 300 }
    ]
  },

  // --- 18 CENAS ---
  {
    id: 'cen_crema_calabacin', name: 'Crema sedosa de calabacín y quesitos', mealType: 'cena', emoji: '🍵',
    time: 20, appliance: 'batidora', kcal: 300, protein: 11, veggieStyle: 'puree',
    ingredients: [{ id: 'calabacin', qty: 200 }, { id: 'patatas', qty: 80 }, { id: 'puerro', qty: 60 }, { id: 'queso_crema', qty: 40 }, { id: 'aceite_oliva', qty: 8 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Lava y trocea el calabacín, pela la patata y limpia la parte blanca del puerro en rodajas.' },
      { appliance: 'olla', text: 'Cuece todo en una olla cubierto justo de agua con una pizca de sal durante 16 minutos hasta que quede muy tierno.', timer: 960 },
      { appliance: 'batidora', text: 'Retira el exceso de caldo (guárdalo por si acaso), añade los quesitos y el AOVE y tritura a máxima potencia hasta textura terciopelo.' },
      { appliance: 'sin_fuego', text: 'Ajusta el espesor con un poco del caldo reservado, rectifica de sal y sirve bien caliente.' }
    ]
  },
  {
    id: 'cen_pure_brocoli_zanahoria', name: 'Puré suave de brócoli, zanahoria y puerro', mealType: 'cena', emoji: '🥦',
    time: 20, appliance: 'batidora', kcal: 310, protein: 14, veggieStyle: 'puree',
    ingredients: [{ id: 'brocoli', qty: 170 }, { id: 'zanahoria', qty: 80 }, { id: 'puerro', qty: 60 }, { id: 'queso_crema', qty: 40 }, { id: 'aceite_oliva', qty: 8 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Separa el brócoli en ramilletes pequeños y pela y corta la zanahoria y el puerro en rodajas finas.' },
      { appliance: 'olla', text: 'Cuece las verduras en una olla con agua y sal durante 15 minutos hasta que se pinchen sin resistencia.', timer: 900 },
      { appliance: 'batidora', text: 'Escurre dejando un dedo de agua, añade el queso crema y el AOVE y tritura 1 minuto a máxima potencia para cero fibras.' },
      { appliance: 'sin_fuego', text: 'Sirve caliente en cuencos con un hilo extra de aceite de oliva si te apetece.' }
    ]
  },
  {
    id: 'cen_crema_calabaza_airfryer', name: 'Crema de calabaza asada en airfryer', mealType: 'cena', emoji: '🎃',
    time: 22, appliance: 'airfryer', kcal: 295, protein: 9, veggieStyle: 'puree',
    ingredients: [{ id: 'calabaza', qty: 220 }, { id: 'zanahoria', qty: 70 }, { id: 'cebolla', qty: 50 }, { id: 'caldo_verduras', qty: 200 }, { id: 'queso_crema', qty: 30 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Corta la zanahoria y la cebolla en trozos medianos y mézclalos con la calabaza en dados, sal y un poco de aceite.' },
      { appliance: 'airfryer', text: 'Asa las verduras en la freidora de aire a 190 °C durante 15 minutos hasta que los bordes caramelicen ligeramente.', timer: 900 },
      { appliance: 'microondas', text: 'Calienta el caldo de verduras 1 minuto y medio en el microondas (o en un cazo).', timer: 90 },
      { appliance: 'batidora', text: 'Tritura las verduras asadas con el caldo caliente y el queso crema hasta conseguir una crema naranja dulzona y sedosa.' }
    ]
  },
  {
    id: 'cen_salmorejo_suave', name: 'Salmorejo suave con huevo y jamón', mealType: 'cena', emoji: '🍅',
    time: 8, appliance: 'batidora', kcal: 390, protein: 19, veggieStyle: 'puree',
    ingredients: [{ id: 'tomate_pera', qty: 250 }, { id: 'pan_barra', qty: 0.3 }, { id: 'aceite_oliva', qty: 18 }, { id: 'huevos', qty: 1 }, { id: 'jamon_serrano', qty: 30 }],
    steps: [
      { appliance: 'olla', text: 'Cuece el huevo en un cazo con agua hirviendo durante 9 minutos, pásalo por agua fría, pélalo y pícalo.', timer: 540 },
      { appliance: 'sin_fuego', text: 'Lava y trocea los tomates pera maduros y remoja el pan unos segundos en agua para ablandarlo.' },
      { appliance: 'batidora', text: 'Tritura el tomate con el pan, sal y el AOVE a máxima potencia durante 1 minuto (pásalo por un colador si quieres textura ultrasuave).' },
      { appliance: 'sin_fuego', text: 'Sirve bien frío en cuencos decorado con el huevo cocido picado y los taquitos de jamón serrano.' }
    ]
  },
  {
    id: 'cen_crema_coliflor_queso', name: 'Crema de coliflor y parmesano con picatostes', mealType: 'cena', emoji: '🥣',
    time: 20, appliance: 'batidora', kcal: 330, protein: 14, veggieStyle: 'puree',
    ingredients: [{ id: 'coliflor', qty: 220 }, { id: 'patatas', qty: 80 }, { id: 'queso_parmesano', qty: 25 }, { id: 'picatostes', qty: 20 }, { id: 'leche', qty: 80 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Trocea la coliflor en ramilletes y pela y corta la patata en dados medianos.' },
      { appliance: 'olla', text: 'Cuece la coliflor y la patata en agua con sal durante 15 minutos hasta que estén muy blandas.', timer: 900 },
      { appliance: 'batidora', text: 'Escurre bien y tritura con la leche templada y el parmesano rallado hasta dejar una crema blanca muy fina.' },
      { appliance: 'sin_fuego', text: 'Sirve caliente y corona cada cuenco con los picatostes tostados justo antes de llevar a la mesa.' }
    ]
  },
  {
    id: 'cen_tortilla_patata', name: 'Tortilla de patata rápida', mealType: 'cena', emoji: '🍳',
    time: 18, appliance: 'induccion', kcal: 440, protein: 18, veggieStyle: 'none',
    ingredients: [{ id: 'patatas', qty: 180 }, { id: 'huevos', qty: 2 }, { id: 'aceite_oliva', qty: 15 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Pela las patatas y córtalas en láminas finas uniformes con una pizca de sal.' },
      { appliance: 'microondas', text: 'Pon las patatas en un bol con el aceite, tápalo y cocínalas 7 minutos al microondas (o póchalas 12 min en sartén tapada).', timer: 420 },
      { appliance: 'sin_fuego', text: 'Bate los huevos con sal en un bol grande, añade la patata tierna y deja reposar 2 minutos para que se integre.' },
      { appliance: 'induccion', text: 'Cuaja la mezcla en una sartén antiadherente caliente 2-3 minutos por cada lado ayudándote de un plato para darle la vuelta.', timer: 300 }
    ]
  },
  {
    id: 'cen_huevos_rotos_airfryer', name: 'Huevos rotos en airfryer con jamón', mealType: 'cena', emoji: '🍳',
    time: 18, appliance: 'airfryer', kcal: 470, protein: 26, veggieStyle: 'none',
    ingredients: [{ id: 'patatas', qty: 180 }, { id: 'huevos', qty: 2 }, { id: 'jamon_serrano', qty: 45 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Pela las patatas y córtalas en bastones finos; mézclalas con el aceite de oliva y una pizca de sal.' },
      { appliance: 'airfryer', text: 'Cocina las patatas en la freidora de aire a 200 °C durante 15 minutos sacudiendo la cesta a mitad para que doren por igual.', timer: 900 },
      { appliance: 'induccion', text: 'Mientras terminan las patatas, haz los huevos a la plancha en una sartén 2-3 minutos dejando las yemas líquidas.', timer: 150 },
      { appliance: 'sin_fuego', text: 'Coloca las patatas calientes en un plato, pon los huevos encima, reparte el jamón serrano y rompe las yemas en la mesa.' }
    ]
  },
  {
    id: 'cen_quesadillas_pavo', name: 'Quesadillas de pavo y queso fundido', mealType: 'cena', emoji: '🧀',
    time: 8, appliance: 'plancha', kcal: 420, protein: 28, veggieStyle: 'none',
    ingredients: [{ id: 'tortillas_trigo', qty: 1 }, { id: 'pavo_lonchas', qty: 80 }, { id: 'queso_rallado', qty: 45 }],
    steps: [
      { text: 'Extiende la tortilla, reparte el pavo y el queso rallado en una mitad y dóblala por la mitad.' },
      { text: 'Colócala en la sartén o plancha caliente a fuego medio-suave.' },
      { text: 'Dora 2 minutos por cada lado presionando ligeramente hasta que el queso se funda.', timer: 240 }
    ]
  },
  {
    id: 'cen_pavo_pure', name: 'Pavo a la plancha con puré de patata y zanahoria', mealType: 'cena', emoji: '🥩',
    time: 20, appliance: 'batidora', kcal: 440, protein: 40, veggieStyle: 'puree',
    ingredients: [{ id: 'pechuga_pavo', qty: 160 }, { id: 'patatas', qty: 160 }, { id: 'zanahoria', qty: 80 }, { id: 'leche', qty: 50 }],
    steps: [
      { text: 'Pela y trocea la patata y la zanahoria; cuécelas en agua con sal 15 minutos hasta que estén blandas.', timer: 900 },
      { text: 'Escurre y tritura con la leche y una pizca de sal hasta obtener un puré muy suave.' },
      { text: 'Haz los filetes de pavo salpimentados a la plancha 2 minutos por cada lado y sirve.', timer: 240 }
    ]
  },
  {
    id: 'cen_sopa_fideos', name: 'Sopa de fideos con pollo y huevo', mealType: 'cena', emoji: '🍜',
    time: 15, appliance: 'olla', kcal: 370, protein: 28, veggieStyle: 'none',
    ingredients: [{ id: 'caldo_pollo', qty: 350 }, { id: 'fideos_sopa', qty: 50 }, { id: 'pechuga_pollo', qty: 80 }, { id: 'huevos', qty: 1 }],
    steps: [
      { text: 'Corta el pollo en taquitos pequeños y ponlo a hervir en el caldo de pollo 6 minutos.' },
      { text: 'Añade los fideos finos y deja cocer 5 minutos a fuego medio.', timer: 300 },
      { text: 'Bate el huevo y échalo en hilo fino al final (o sírvelo cocido y picado) antes de apagar.' }
    ]
  },
  {
    id: 'cen_tostas_salmon', name: 'Tostas de salmón ahumado y queso crema', mealType: 'cena', emoji: '🐟',
    time: 5, appliance: 'plancha', kcal: 380, protein: 20, veggieStyle: 'none',
    ingredients: [{ id: 'pan_tostado', qty: 50 }, { id: 'salmon_ahumado', qty: 60 }, { id: 'queso_crema', qty: 40 }],
    steps: [
      { text: 'Coloca las tostas crujientes en un plato.' },
      { text: 'Unta una capa generosa de queso crema en cada tosta.' },
      { text: 'Dobla las lonchas de salmón ahumado encima y sirve al momento.' }
    ]
  },
  {
    id: 'cen_hamburguesa_plancha', name: 'Hamburguesa casera en pan brioche', mealType: 'cena', emoji: '🍔',
    time: 12, appliance: 'plancha', kcal: 490, protein: 30, veggieStyle: 'none',
    ingredients: [{ id: 'hamburguesa_vac', qty: 1 }, { id: 'pan_hamburguesa', qty: 1 }, { id: 'queso_lonchas', qty: 25 }],
    steps: [
      { text: 'Tuesta ligeramente el interior del pan brioche en la plancha 1 minuto y resérvalo.' },
      { text: 'Cocina la hamburguesa a fuego medio-alto 3 minutos por cada lado.', timer: 360 },
      { text: 'Coloca la loncha de queso encima el último minuto para que se funda y monta la burger.' }
    ]
  },
  {
    id: 'cen_merluza_micro', name: 'Merluza al microondas con patata al vapor', mealType: 'cena', emoji: '🐟',
    time: 10, appliance: 'microondas', kcal: 340, protein: 32, veggieStyle: 'none',
    ingredients: [{ id: 'merluza_cong', qty: 170 }, { id: 'patatas', qty: 150 }, { id: 'limon', qty: 0.5 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { text: 'Corta la patata en rodajas muy finas, ponla en un recipiente apto con 2 cucharadas de agua y tapa; cocina 6 min al microondas.', timer: 360 },
      { text: 'Coloca encima los lomos de merluza, añade sal, limón y un chorrito de AOVE.' },
      { text: 'Vuelve a tapar y cocina 4 minutos más hasta que la merluza se separe en lascas.', timer: 240 }
    ]
  },
  {
    id: 'cen_revuelto_champi', name: 'Revuelto de champiñones y espinacas', mealType: 'cena', emoji: '🍄',
    time: 10, appliance: 'induccion', kcal: 310, protein: 20, veggieStyle: 'whole',
    ingredients: [{ id: 'huevos', qty: 2 }, { id: 'champinones', qty: 120 }, { id: 'espinacas', qty: 70 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { text: 'Saltea los champiñones laminados con AOVE y sal 4 minutos hasta que suelten el agua.' },
      { text: 'Añade las espinacas y remueve 1 minuto hasta que reduzcan su volumen.', timer: 300 },
      { text: 'Vierte los huevos batidos, baja el fuego y remueve suavemente hasta que quede jugoso.' }
    ]
  },
  {
    id: 'cen_salteado_pollo_soja', name: 'Salteado de verduras y pollo con soja', mealType: 'cena', emoji: '🥢',
    time: 14, appliance: 'induccion', kcal: 390, protein: 36, veggieStyle: 'whole',
    ingredients: [{ id: 'pechuga_pollo', qty: 150 }, { id: 'salteado_verd', qty: 200 }, { id: 'salsa_soja', qty: 20 }, { id: 'aceite_oliva', qty: 10 }],
    steps: [
      { text: 'Corta la pechuga de pollo en dados y dórala a fuego fuerte 4 minutos en la sartén.' },
      { text: 'Añade el salteado de verduras directamente congelado y saltea a fuego vivo 6 minutos.', timer: 600 },
      { text: 'Riega con la salsa de soja, mezcla 1 minuto para glasear y sirve caliente.' }
    ]
  },
  {
    id: 'cen_ensalada_garbanzos', name: 'Ensalada de garbanzos, atún y pepino', mealType: 'cena', emoji: '🥗',
    time: 6, appliance: 'sin_fuego', kcal: 420, protein: 30, veggieStyle: 'whole',
    ingredients: [{ id: 'garbanzos_bote', qty: 160 }, { id: 'atun_lata', qty: 90 }, { id: 'tomate_ensalada', qty: 100 }, { id: 'pepino', qty: 0.5 }],
    steps: [
      { text: 'Enjuaga y escurre muy bien los garbanzos cocidos bajo el grifo.' },
      { text: 'Trocea el tomate y el pepino en dados pequeños y ponlos en un bol.' },
      { text: 'Añade los garbanzos y el atún escurrido, aliña con AOVE y una pizca de sal.' }
    ]
  },
  {
    id: 'cen_tacos_atun', name: 'Tacos de atún, aguacate y cherry', mealType: 'cena', emoji: '🌮',
    time: 7, appliance: 'sin_fuego', kcal: 430, protein: 28, veggieStyle: 'whole',
    ingredients: [{ id: 'tortillas_trigo', qty: 2 }, { id: 'atun_lata', qty: 90 }, { id: 'aguacate', qty: 0.5 }, { id: 'tomate_cherry', qty: 60 }],
    steps: [
      { text: 'Corta el aguacate en dados y los tomates cherry en cuartos.' },
      { text: 'Mezcla en un bol con el atún escurrido y una pizca de sal.' },
      { text: 'Reparte el relleno sobre las tortillas de trigo (puedes templarlas 15 s) y dobla como tacos.' }
    ]
  },
  {
    id: 'cen_tortilla_calabacin', name: 'Tortilla jugosa de calabacín', mealType: 'cena', emoji: '🥒',
    time: 14, appliance: 'induccion', kcal: 340, protein: 18, veggieStyle: 'whole',
    ingredients: [{ id: 'calabacin', qty: 180 }, { id: 'huevos', qty: 2 }, { id: 'cebolla', qty: 40 }, { id: 'aceite_oliva', qty: 12 }],
    steps: [
      { text: 'Corta el calabacín y la cebolla en láminas finas y póchalos en sartén con AOVE 7 minutos.', timer: 420 },
      { text: 'Bate los huevos con sal en un bol y mezcla dentro la verdura pochada escurrida.' },
      { text: 'Cuaja en la sartén 2 minutos por cada lado a fuego medio para que quede jugosa.' }
    ]
  },

  // --- 8 MERIENDAS ---
  {
    id: 'mer_manzana_cacahuete', name: 'Manzana con crema de cacahuete', mealType: 'merienda', emoji: '🍎',
    time: 2, appliance: 'sin_fuego', kcal: 215, protein: 6, veggieStyle: 'none',
    ingredients: [{ id: 'manzana', qty: 1 }, { id: 'crema_cacahuete', qty: 18 }],
    steps: [
      { text: 'Lava la manzana, descorazónala y córtala en gajos finos.' },
      { text: 'Sirve con la crema de cacahuete para untar o mojar cada gajo.' }
    ]
  },
  {
    id: 'mer_yogur_platano', name: 'Yogur griego con plátano', mealType: 'merienda', emoji: '🍌',
    time: 2, appliance: 'sin_fuego', kcal: 240, protein: 7, veggieStyle: 'none',
    ingredients: [{ id: 'yogur_griego', qty: 125 }, { id: 'platano', qty: 1 }],
    steps: [
      { text: 'Pela y corta el plátano en rodajas.' },
      { text: 'Mezcla con el yogur griego en un bol y sirve al instante.' }
    ]
  },
  {
    id: 'mer_hummus_tostas', name: 'Hummus cremoso con tostas integrales', mealType: 'merienda', emoji: '🫓',
    time: 2, appliance: 'sin_fuego', kcal: 220, protein: 7, veggieStyle: 'puree',
    ingredients: [{ id: 'hummus', qty: 60 }, { id: 'pan_tostado', qty: 35 }],
    steps: [
      { text: 'Remueve ligeramente el hummus (puedes añadir unas gotas de AOVE si quieres).' },
      { text: 'Úntalo sobre las tostas integrales o úsalas para dipear.' }
    ]
  },
  {
    id: 'mer_tostada_pavo', name: 'Tostas de queso fresco y pavo', mealType: 'merienda', emoji: '🥪',
    time: 3, appliance: 'sin_fuego', kcal: 220, protein: 18, veggieStyle: 'none',
    ingredients: [{ id: 'pan_tostado', qty: 35 }, { id: 'queso_fresco', qty: 50 }, { id: 'pavo_lonchas', qty: 40 }],
    steps: [
      { text: 'Corta el queso fresco en lonchas finas.' },
      { text: 'Colócalo sobre las tostas integrales y remata con las lonchas de pavo.' }
    ]
  },
  {
    id: 'mer_frutos_mandarina', name: 'Almendras y mandarinas', mealType: 'merienda', emoji: '🍊',
    time: 1, appliance: 'sin_fuego', kcal: 225, protein: 6, veggieStyle: 'none',
    ingredients: [{ id: 'almendras', qty: 25 }, { id: 'mandarina', qty: 2 }],
    steps: [
      { text: 'Pela las mandarinas y sepáralas en gajos.' },
      { text: 'Acompaña con el puñado de almendras naturales.' }
    ]
  },
  {
    id: 'mer_queso_manzana', name: 'Queso fresco batido con manzana y canela', mealType: 'merienda', emoji: '🍏',
    time: 3, appliance: 'sin_fuego', kcal: 195, protein: 16, veggieStyle: 'none',
    ingredients: [{ id: 'queso_batido', qty: 180 }, { id: 'manzana', qty: 1 }, { id: 'canela', qty: 2 }],
    steps: [
      { text: 'Lava y trocea la manzana en daditos.' },
      { text: 'Mezcla con el queso fresco batido y espolvorea canela por encima.' }
    ]
  },
  {
    id: 'mer_sandwich_mixto', name: 'Sándwich mixto a la plancha', mealType: 'merienda', emoji: '🥪',
    time: 5, appliance: 'plancha', kcal: 295, protein: 18, veggieStyle: 'none',
    ingredients: [{ id: 'pan_integral', qty: 60 }, { id: 'jamon_york', qty: 50 }, { id: 'queso_lonchas', qty: 30 }],
    steps: [
      { text: 'Monta el sándwich con el jamón cocido y el queso entre las rebanadas de pan integral.' },
      { text: 'Dora en la plancha o sandwichera 2 minutos por lado hasta que el queso se funda.', timer: 240 }
    ]
  },
  {
    id: 'mer_batido_cacao', name: 'Batido de cacao puro con avena', mealType: 'merienda', emoji: '🍫',
    time: 3, appliance: 'batidora', kcal: 250, protein: 12, veggieStyle: 'none',
    ingredients: [{ id: 'leche', qty: 220 }, { id: 'cacao_puro', qty: 10 }, { id: 'copos_avena', qty: 30 }],
    steps: [
      { appliance: 'sin_fuego', text: 'Pon la leche fría, el cacao puro y los copos de avena en el vaso de la batidora.' },
      { appliance: 'batidora', text: 'Tritura 30 segundos a máxima potencia hasta que quede cremoso y sin grumos.', timer: 30 }
    ]
  },
  ...EXTRA_RECIPES,
  ...EXTENDED_CATALOG_RECIPES,
];

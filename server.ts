import 'dotenv/config';
import dns from 'dns/promises';
import express from 'express';
import fs from 'fs';
import http from 'http';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_SUPERMARKETS: Record<
  string,
  { id: string; name: string; brand: string; domain: string; directApi: boolean }
> = {
  mercadona: { id: 'mercadona', name: 'Mercadona', brand: 'Hacendado', domain: 'tienda.mercadona.es', directApi: true },
  dia: { id: 'dia', name: 'Dia', brand: 'Dia', domain: 'dia.es', directApi: true },
  consum: { id: 'consum', name: 'Consum', brand: 'Consum', domain: 'tienda.consum.es', directApi: true },
  bm: { id: 'bm', name: 'BM Supermercados', brand: 'BM', domain: 'online.bmsupermercados.es', directApi: true },
  carrefour: { id: 'carrefour', name: 'Carrefour', brand: 'Carrefour', domain: 'carrefour.es', directApi: true },
  lidl: { id: 'lidl', name: 'Lidl', brand: 'Milbona / Chef Select', domain: 'lidl.es', directApi: true },
  alcampo: { id: 'alcampo', name: 'Alcampo', brand: 'Auchan', domain: 'compraonline.alcampo.es', directApi: false },
  aldi: { id: 'aldi', name: 'Aldi', brand: 'El Mercado / Milsani', domain: 'aldi.es', directApi: false },
  eroski: { id: 'eroski', name: 'Eroski', brand: 'Eroski', domain: 'supermercado.eroski.es', directApi: false },
};

const AISLES = [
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

const MERCADONA_FRESH_MEAT_CATS = [38, 37, 40, 44];
const MERCADONA_DELI_CATS = [48, 50, 52];

const MERCADONA_AISLE_CATEGORIES: Record<string, number[]> = {
  'Frutas y Verduras': [27, 28, 29],
  Carnicería: [38, 37, 40, 44, 48, 50, 52],
  Pescadería: [31, 36, 34],
  'Lácteos y Huevos': [77, 72, 75, 109, 105, 104, 53, 56, 54],
  'Despensa y Pasta': [118, 120, 78, 133, 90, 86],
  'Legumbres y Conservas': [121, 122, 126, 127, 129, 135, 142],
  Panadería: [59, 60, 62, 64, 79],
  Congelados: [145, 149, 150],
  'Aceites y Especias': [112, 115, 117],
};

const MODEL_NAME = 'gemini-4-hydrogen';
const PRICE_CACHE_TTL_MS = 45 * 60 * 1000;
const CATEGORY_CACHE_TTL_MS = 60 * 60 * 1000;

interface CachedPrice {
  superId: string;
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
  expiresAt: number;
}

interface GroundingSource {
  uri: string;
  title: string;
}

interface SyncIngredientInput {
  id: string;
  name: string;
  aisle: string;
  packLabel: string;
  packSize: number;
  unit: string;
  basePrice: number;
  branded: boolean;
}

interface MercadonaProduct {
  display_name: string;
  share_url?: string;
  thumbnail?: string;
  packaging?: string;
  price_instructions?: {
    unit_price?: string;
    unit_size?: number | null;
    size_format?: string | null;
    pack_size?: number | null;
    total_units?: number | null;
  };
}

const priceCache = new Map<string, CachedPrice>();
const mercadonaCatCache = new Map<number, { products: MercadonaProduct[]; expiresAt: number }>();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'No se encontró la clave GEMINI_API_KEY en el servidor. Configúrala en Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Error desconocido');
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429') || raw.includes('quota')) {
    return 'Se ha alcanzado el límite de cuota de Gemini API. Puedes revisar tu plan o seleccionar una clave con facturación en Settings > Secrets.';
  }
  if (
    raw.includes('API_KEY_INVALID') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('403')
  ) {
    return 'La clave de Gemini API no es válida o no tiene permisos. Revísala en Settings > Secrets.';
  }
  return raw.length > 220 ? raw.slice(0, 220) + '…' : raw;
}

function isSafeHttpUrl(url: unknown): url is string {
  if (typeof url !== 'string' || !url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function normalizeSpanish(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOPWORDS = new Set([
  'de',
  'la',
  'el',
  'los',
  'las',
  'en',
  'con',
  'sin',
  'para',
  'al',
  'del',
  'extra',
  'fresco',
  'fresca',
  'frescos',
  'frescas',
  'natural',
  'estilo',
  'casero',
  'cocinar',
  'talla',
]);

function getSearchTokens(name: string): string[] {
  const tokens = normalizeSpanish(name)
    .split(' ')
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  return tokens.length > 0 ? tokens : normalizeSpanish(name).split(' ').filter(Boolean);
}

function parsePackSizeFromText(
  text: string,
  targetUnit: string,
  fallbackSize: number
): { packSize: number; packLabel: string | null } {
  const norm = text.toLowerCase().replace(',', '.');

  if (targetUnit === 'g') {
    const mult = norm.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(kg|g)\b/);
    if (mult) {
      const count = Number(mult[1]);
      const val = Number(mult[2]);
      const grams = mult[3] === 'kg' ? val * 1000 : val;
      const total = Math.round(count * grams);
      if (total > 0) return { packSize: total, packLabel: `${count}×${mult[2]} ${mult[3]}` };
    }
    const kg = norm.match(/(\d+(?:\.\d+)?)\s*kg\b/);
    if (kg) {
      const total = Math.round(Number(kg[1]) * 1000);
      if (total > 0) return { packSize: total, packLabel: `${kg[1]} kg` };
    }
    const g = norm.match(/(\d+(?:\.\d+)?)\s*g(?:r)?\b/);
    if (g) {
      const total = Math.round(Number(g[1]));
      if (total > 0) return { packSize: total, packLabel: `${total} g` };
    }
  } else if (targetUnit === 'ml') {
    const mult = norm.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(l|ml|cl)\b/);
    if (mult) {
      const count = Number(mult[1]);
      const val = Number(mult[2]);
      const ml = mult[3] === 'l' ? val * 1000 : mult[3] === 'cl' ? val * 10 : val;
      const total = Math.round(count * ml);
      if (total > 0) return { packSize: total, packLabel: `${count}×${mult[2]} ${mult[3]}` };
    }
    const l = norm.match(/(\d+(?:\.\d+)?)\s*l(?:itros?)?\b/);
    if (l) {
      const total = Math.round(Number(l[1]) * 1000);
      if (total > 0) return { packSize: total, packLabel: `${l[1]} L` };
    }
    const ml = norm.match(/(\d+(?:\.\d+)?)\s*ml\b/);
    if (ml) {
      const total = Math.round(Number(ml[1]));
      if (total > 0) return { packSize: total, packLabel: `${total} ml` };
    }
  } else if (targetUnit === 'ud') {
    if (norm.includes('1/2 docena') || norm.includes('media docena')) {
      return { packSize: 6, packLabel: '6 uds' };
    }
    if (norm.includes('docena')) {
      return { packSize: 12, packLabel: '12 uds' };
    }
    const ud = norm.match(/(\d+)\s*(?:ud|uds|unidades|u\b|latas|barras|tortillas)/);
    if (ud) {
      const total = Number(ud[1]);
      if (total > 0) return { packSize: total, packLabel: `${total} uds` };
    }
  }

  return { packSize: fallbackSize, packLabel: null };
}

const PROCESSED_PENALTY_WORDS = [
  'lonchas',
  'loncha',
  'brasead',
  'empanad',
  'rebozad',
  'ahumad',
  'croqueta',
  'caldo',
  'sopa',
  'perro',
  'gato',
  'mascota',
  'chips',
  'fritas',
  'snack',
  'galleta',
  'helado',
  'chocolate',
  'batido',
  'salsa',
  'embutido',
  'fiambre',
  'mortadela',
  'salchicha',
  'jamon',
  'pizza',
  'lasana',
  'canelones',
  'plato preparado',
  'codorniz',
  'pringles',
  'sour cream',
  'churreria',
  'crujientes',
  'prefritas',
  'microondas',
  'sin lactosa',
  'cocida',
  'cocidas',
];

function scoreNameMatch(
  candidateName: string,
  queryTokens: string[],
  isStoreBrand: boolean,
  preferStoreBrand: boolean
): number {
  const normCand = normalizeSpanish(candidateName);
  const candWords = normCand.split(' ');
  const queryNorm = queryTokens.join(' ');
  let matched = 0;

  for (let i = 0; i < queryTokens.length; i++) {
    const tok = queryTokens[i];
    const stem = tok.length > 4 ? tok.slice(0, -1) : tok;
    const exact = candWords.includes(tok);
    const partial = !exact && candWords.some((w) => w.startsWith(stem) || w.includes(tok));
    if (exact) matched += i === 0 ? 4.2 : 2.5;
    else if (partial) matched += i === 0 ? 2.6 : 1.5;
  }

  if (matched === 0) return -1;
  let score = matched / Math.max(1, queryTokens.length);
  if (isStoreBrand && preferStoreBrand) score += 0.4;

  // Penalize processed / deli / snack / unrelated derivatives unless explicitly requested
  for (const bad of PROCESSED_PENALTY_WORDS) {
    if (normCand.includes(bad) && !queryNorm.includes(bad)) {
      score -= 1.4;
    }
  }

  // Slightly penalize very long specialty/flavored variants
  score -= Math.max(0, candWords.length - 5) * 0.08;
  return score;
}

function scorePackProximity(candidateSize: number, targetSize: number): number {
  if (!Number.isFinite(candidateSize) || candidateSize <= 0 || !Number.isFinite(targetSize) || targetSize <= 0) {
    return 0;
  }
  const ratio = Math.max(candidateSize, targetSize) / Math.min(candidateSize, targetSize);
  if (ratio <= 1.15) return 0.9;
  if (ratio <= 1.6) return 0.45;
  if (ratio <= 2.2) return 0.1;
  if (ratio > 3.5) return -0.8;
  return -0.35;
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CestaLibreBot/1.0)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// =========================================================================
// DIRECT LIVE SUPERMARKET ADAPTER 1: MERCADONA (tienda.mercadona.es)
// =========================================================================

async function fetchMercadonaCategory(catId: number): Promise<MercadonaProduct[]> {
  const now = Date.now();
  const cached = mercadonaCatCache.get(catId);
  if (cached && cached.expiresAt > now) return cached.products;

  const data = await fetchJsonWithTimeout<{
    categories?: Array<{ products?: MercadonaProduct[] }>;
  }>(`https://tienda.mercadona.es/api/categories/${catId}/`);

  const products: MercadonaProduct[] = [];
  for (const sub of data?.categories || []) {
    for (const p of sub.products || []) {
      if (p?.display_name && p?.price_instructions?.unit_price) {
        products.push(p);
      }
    }
  }

  if (products.length > 0) {
    mercadonaCatCache.set(catId, { products, expiresAt: now + CATEGORY_CACHE_TTL_MS });
  }
  return products;
}

function getMercadonaCategoriesForIngredient(ing: SyncIngredientInput): number[] {
  if (ing.aisle === 'Carnicería') {
    return ing.branded ? MERCADONA_DELI_CATS : MERCADONA_FRESH_MEAT_CATS;
  }
  return MERCADONA_AISLE_CATEGORIES[ing.aisle] || [118, 120, 121, 126, 29];
}

async function syncMercadonaDirect(
  ingredients: SyncIngredientInput[]
): Promise<{ prices: Record<string, CachedPrice>; sources: GroundingSource[] }> {
  const neededCatIds = new Set<number>();
  for (const ing of ingredients) {
    const ids = getMercadonaCategoriesForIngredient(ing);
    ids.forEach((id) => neededCatIds.add(id));
  }

  // Fetch needed Mercadona categories in parallel batches of 6
  const catList = Array.from(neededCatIds);
  const allProductsByCat = new Map<number, MercadonaProduct[]>();
  for (let i = 0; i < catList.length; i += 6) {
    const slice = catList.slice(i, i + 6);
    const results = await Promise.all(slice.map((id) => fetchMercadonaCategory(id)));
    slice.forEach((id, idx) => allProductsByCat.set(id, results[idx]));
  }

  const prices: Record<string, CachedPrice> = {};
  const sources: GroundingSource[] = [];
  const syncedAt = new Date().toISOString();
  const expiresAt = Date.now() + PRICE_CACHE_TTL_MS;

  for (const ing of ingredients) {
    const catIds = getMercadonaCategoriesForIngredient(ing);
    const pool: MercadonaProduct[] = [];
    for (const id of catIds) {
      const list = allProductsByCat.get(id);
      if (list) pool.push(...list);
    }

    const tokens = getSearchTokens(ing.name);
    let bestProd: MercadonaProduct | null = null;
    let bestScore = 0.7;

    for (const prod of pool) {
      const priceNum = Number(prod.price_instructions?.unit_price);
      if (!Number.isFinite(priceNum) || priceNum <= 0) continue;
      const isHacendado = prod.display_name.toLowerCase().includes('hacendado');
      let score = scoreNameMatch(prod.display_name, tokens, isHacendado, ing.branded);
      if (score <= 0) continue;

      // Prefer packs close to reference size
      const pi = prod.price_instructions;
      let candidateSize = ing.packSize;
      if (pi?.unit_size && pi?.size_format) {
        const sf = pi.size_format.toLowerCase();
        if (sf === 'kg' && ing.unit === 'g') candidateSize = pi.unit_size * 1000;
        else if (sf === 'g' && ing.unit === 'g') candidateSize = pi.unit_size;
        else if (sf === 'l' && ing.unit === 'ml') candidateSize = pi.unit_size * 1000;
        else if (sf === 'ml' && ing.unit === 'ml') candidateSize = pi.unit_size;
        else if (sf === 'ud' && ing.unit === 'ud') candidateSize = pi.unit_size;
      } else if (pi?.total_units && ing.unit === 'ud') {
        candidateSize = pi.total_units;
      }
      score += scorePackProximity(candidateSize, ing.packSize);

      if (score > bestScore) {
        bestScore = score;
        bestProd = prod;
      }
    }

    if (bestProd && bestProd.price_instructions?.unit_price) {
      const priceNum = Math.round(Number(bestProd.price_instructions.unit_price) * 100) / 100;
      const pi = bestProd.price_instructions;
      let packSize = ing.packSize;
      let packLabel = ing.packLabel;

      if (pi.unit_size && pi.size_format) {
        const sf = pi.size_format.toLowerCase();
        if (sf === 'kg' && ing.unit === 'g') {
          packSize = Math.round(pi.unit_size * 1000);
          packLabel = `${bestProd.packaging || 'Envase'} ${pi.unit_size} kg`;
        } else if (sf === 'g' && ing.unit === 'g') {
          packSize = Math.round(pi.unit_size);
          packLabel = `${bestProd.packaging || 'Envase'} ${packSize} g`;
        } else if (sf === 'l' && ing.unit === 'ml') {
          packSize = Math.round(pi.unit_size * 1000);
          packLabel = `${bestProd.packaging || 'Envase'} ${pi.unit_size} L`;
        } else if (sf === 'ml' && ing.unit === 'ml') {
          packSize = Math.round(pi.unit_size);
          packLabel = `${bestProd.packaging || 'Envase'} ${packSize} ml`;
        } else if (sf === 'ud' && ing.unit === 'ud') {
          packSize = Math.round(pi.unit_size);
          packLabel = `${bestProd.packaging || 'Pack'} ${packSize} ud`;
        }
      } else if (pi.total_units && ing.unit === 'ud') {
        packSize = Math.round(pi.total_units);
        packLabel = `${bestProd.packaging || 'Pack'} ${packSize} ud`;
      }

      const shareUrl = isSafeHttpUrl(bestProd.share_url)
        ? bestProd.share_url
        : 'https://tienda.mercadona.es/';
      const imageUrl = isSafeHttpUrl(bestProd.thumbnail) ? bestProd.thumbnail : null;
      const brand = bestProd.display_name.toLowerCase().includes('hacendado')
        ? 'Hacendado'
        : 'Mercadona';

      const entry: CachedPrice = {
        superId: 'mercadona',
        ingId: ing.id,
        price: priceNum,
        productName: bestProd.display_name,
        brand,
        imageUrl,
        packLabel,
        packSize,
        sourceUrl: shareUrl,
        sourceTitle: `Mercadona · ${bestProd.display_name}`,
        syncedAt,
        expiresAt,
      };
      const key = `mercadona_${ing.id}`;
      priceCache.set(key, entry);
      prices[key] = entry;
    }
  }

  if (Object.keys(prices).length > 0) {
    sources.push({
      uri: 'https://tienda.mercadona.es/',
      title: 'Mercadona Tienda Online (API oficial en vivo)',
    });
  }

  return { prices, sources };
}

// =========================================================================
// DIRECT LIVE SUPERMARKET ADAPTER 2: DIA (www.dia.es)
// =========================================================================

interface DiaSearchItem {
  display_name?: string;
  brand?: string;
  dia_brand?: boolean;
  image?: string;
  url?: string;
  prices?: {
    price?: number;
  };
}

async function fetchDiaIngredient(ing: SyncIngredientInput): Promise<CachedPrice | null> {
  const tokens = getSearchTokens(ing.name);
  const query = tokens.slice(0, 3).join(' ');
  const url = `https://www.dia.es/api/v1/search-back/search/reduced?q=${encodeURIComponent(
    query
  )}&page=1`;

  const data = await fetchJsonWithTimeout<{ search_items?: DiaSearchItem[] }>(url);
  const items = data?.search_items || [];
  if (items.length === 0) return null;

  let bestItem: DiaSearchItem | null = null;
  let bestScore = 0.65;

  for (const item of items.slice(0, 14)) {
    const priceNum = Number(item.prices?.price);
    if (!item.display_name || !Number.isFinite(priceNum) || priceNum <= 0) continue;
    let score = scoreNameMatch(item.display_name, tokens, Boolean(item.dia_brand), ing.branded);
    if (score <= 0) continue;
    const parsedPack = parsePackSizeFromText(item.display_name, ing.unit, ing.packSize);
    score += scorePackProximity(parsedPack.packSize, ing.packSize);
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (!bestItem || !bestItem.display_name || !bestItem.prices?.price) return null;

  const parsedPack = parsePackSizeFromText(bestItem.display_name, ing.unit, ing.packSize);
  const prodUrl =
    bestItem.url && bestItem.url.startsWith('/')
      ? `https://www.dia.es${bestItem.url}`
      : 'https://www.dia.es/';
  const rawImg =
    bestItem.image && bestItem.image.startsWith('/')
      ? `https://www.dia.es${bestItem.image}`
      : bestItem.image;
  const imageUrl = isSafeHttpUrl(rawImg) ? rawImg : null;

  const entry: CachedPrice = {
    superId: 'dia',
    ingId: ing.id,
    price: Math.round(Number(bestItem.prices.price) * 100) / 100,
    productName: bestItem.display_name,
    brand: sanitizeString(bestItem.brand, 40) || (bestItem.dia_brand ? 'Dia' : undefined),
    imageUrl,
    packLabel: parsedPack.packLabel || ing.packLabel,
    packSize: parsedPack.packSize,
    sourceUrl: isSafeHttpUrl(prodUrl) ? prodUrl : 'https://www.dia.es/',
    sourceTitle: `Dia · ${bestItem.display_name}`,
    syncedAt: new Date().toISOString(),
    expiresAt: Date.now() + PRICE_CACHE_TTL_MS,
  };
  priceCache.set(`dia_${ing.id}`, entry);
  return entry;
}

async function syncDiaDirect(
  ingredients: SyncIngredientInput[]
): Promise<{ prices: Record<string, CachedPrice>; sources: GroundingSource[] }> {
  const prices: Record<string, CachedPrice> = {};
  for (let i = 0; i < ingredients.length; i += 5) {
    const slice = ingredients.slice(i, i + 5);
    const results = await Promise.all(slice.map((ing) => fetchDiaIngredient(ing)));
    for (const res of results) {
      if (res) prices[`dia_${res.ingId}`] = res;
    }
  }
  const sources: GroundingSource[] =
    Object.keys(prices).length > 0
      ? [{ uri: 'https://www.dia.es/', title: 'Dia España Online (API oficial en vivo)' }]
      : [];
  return { prices, sources };
}

// =========================================================================
// DIRECT LIVE SUPERMARKET ADAPTERS 3 & 4: CONSUM & BM SUPERMERCADOS
// (Both expose the same REST catalog searcher API)
// =========================================================================

interface CatalogRestProduct {
  productData?: {
    name?: string;
    description?: string;
    url?: string;
    imageURL?: string;
    brand?: { name?: string };
  };
  categories?: Array<{ name?: string }>;
  priceData?: {
    unitPriceUnitType?: string;
    prices?: Array<{ value?: { centAmount?: number; centUnitAmount?: number } }>;
  };
}

interface CatalogStoreConfig {
  superId: 'consum' | 'bm';
  storeName: string;
  brandMatch: string;
  baseOrigin: string;
  sourceTitle: string;
}

const CONSUM_STORE_CFG: CatalogStoreConfig = {
  superId: 'consum',
  storeName: 'Consum',
  brandMatch: 'CONSUM',
  baseOrigin: 'https://tienda.consum.es',
  sourceTitle: 'Consum Tienda Online (API oficial en vivo)',
};

const BM_STORE_CFG: CatalogStoreConfig = {
  superId: 'bm',
  storeName: 'BM Supermercados',
  brandMatch: 'BM',
  baseOrigin: 'https://www.online.bmsupermercados.es',
  sourceTitle: 'BM Supermercados Online (API oficial en vivo)',
};

function scoreCatalogCategories(
  categories: Array<{ name?: string }> | undefined,
  ing: SyncIngredientInput
): number {
  const catText = normalizeSpanish((categories || []).map((c) => c.name || '').join(' '));
  if (!catText) return 0;
  let bonus = 0;

  if (ing.aisle === 'Carnicería' && !ing.branded) {
    if (/cocido|charcuteria|fiambre|embutido|loncha/.test(catText)) bonus -= 3.2;
    if (/aves|pollo|pavo|cerdo|vacuno|carniceria|carne fresca/.test(catText)) bonus += 1.6;
  } else if (ing.aisle === 'Frutas y Verduras') {
    if (/fritas|snack|aperitivo|despensa|conserva|congelad|prefrit/.test(catText)) bonus -= 3.5;
    if (/verdura|fruta|hortaliza|patatas y cebollas|fresco/.test(catText)) bonus += 1.8;
  } else if (ing.aisle === 'Lácteos y Huevos') {
    if (/lactosa/.test(catText) && !normalizeSpanish(ing.name).includes('lactosa')) bonus -= 0.7;
    if (/huevos|leche|yogur|queso/.test(catText)) bonus += 0.8;
  }
  return bonus;
}

function inferCatalogRestPack(
  item: CatalogRestProduct,
  ing: SyncIngredientInput
): { packSize: number; packLabel: string | null } {
  const name = item.productData?.name || '';
  const desc = item.productData?.description || '';
  const parsed = parsePackSizeFromText(`${name} ${desc}`, ing.unit, -1);
  if (parsed.packSize > 0) return parsed;

  // Infer exact weight/volume from unit price ratio when API gives centAmount & centUnitAmount
  const val = item.priceData?.prices?.[0]?.value;
  const unitType = normalizeSpanish(item.priceData?.unitPriceUnitType || '');
  const centAmount = Number(val?.centAmount);
  const centUnitAmount = Number(val?.centUnitAmount);
  if (
    Number.isFinite(centAmount) &&
    centAmount > 0 &&
    Number.isFinite(centUnitAmount) &&
    centUnitAmount > 0
  ) {
    const ratio = centAmount / centUnitAmount;
    if (ing.unit === 'g' && unitType.includes('kg') && ratio >= 0.05 && ratio <= 10) {
      const grams = Math.round(ratio * 1000);
      const label = grams >= 1000 ? `${(grams / 1000).toFixed(grams % 1000 === 0 ? 0 : 2)} kg` : `${grams} g`;
      return { packSize: grams, packLabel: label };
    }
    if (ing.unit === 'ml' && (unitType === '1 l' || unitType.includes('litro')) && ratio >= 0.1 && ratio <= 12) {
      const ml = Math.round(ratio * 1000);
      const label = ml >= 1000 ? `${(ml / 1000).toFixed(ml % 1000 === 0 ? 0 : 2)} L` : `${ml} ml`;
      return { packSize: ml, packLabel: label };
    }
  }

  return { packSize: ing.packSize, packLabel: null };
}

async function fetchCatalogRestIngredient(
  cfg: CatalogStoreConfig,
  ing: SyncIngredientInput
): Promise<CachedPrice | null> {
  const tokens = getSearchTokens(ing.name);
  const baseQuery = tokens.slice(0, 3).join(' ');
  const query =
    ing.aisle === 'Frutas y Verduras' && tokens.length === 1 && tokens[0].startsWith('patata')
      ? 'patata malla'
      : baseQuery;
  const url = `${cfg.baseOrigin}/api/rest/V1.0/catalog/searcher/products?q=${encodeURIComponent(
    query
  )}&limit=18`;

  const data = await fetchJsonWithTimeout<{ catalog?: { products?: CatalogRestProduct[] } }>(url);
  const items = data?.catalog?.products || [];
  if (items.length === 0) return null;

  let bestItem: CatalogRestProduct | null = null;
  let bestScore = 0.65;

  for (const item of items) {
    const name = item.productData?.name || '';
    const priceNum = Number(item.priceData?.prices?.[0]?.value?.centAmount);
    if (!name || !Number.isFinite(priceNum) || priceNum <= 0) continue;
    const brandName = (item.productData?.brand?.name || '').toUpperCase();
    const isStoreBrand = brandName === cfg.brandMatch || brandName.includes(cfg.brandMatch);
    let score = scoreNameMatch(name, tokens, isStoreBrand, ing.branded);
    if (score <= 0) continue;
    score += scoreCatalogCategories(item.categories, ing);
    const inferredPack = inferCatalogRestPack(item, ing);
    score += scorePackProximity(inferredPack.packSize, ing.packSize);
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  const priceVal = Number(bestItem?.priceData?.prices?.[0]?.value?.centAmount);
  if (!bestItem?.productData?.name || !Number.isFinite(priceVal) || priceVal <= 0) return null;

  const inferredPack = inferCatalogRestPack(bestItem, ing);
  const prodUrl = isSafeHttpUrl(bestItem.productData.url)
    ? bestItem.productData.url
    : `${cfg.baseOrigin}/`;
  const imageUrl = isSafeHttpUrl(bestItem.productData.imageURL)
    ? bestItem.productData.imageURL
    : null;

  const entry: CachedPrice = {
    superId: cfg.superId,
    ingId: ing.id,
    price: Math.round(priceVal * 100) / 100,
    productName: bestItem.productData.name,
    brand: sanitizeString(bestItem.productData.brand?.name, 40) || undefined,
    imageUrl,
    packLabel: inferredPack.packLabel || ing.packLabel,
    packSize: inferredPack.packSize,
    sourceUrl: prodUrl,
    sourceTitle: `${cfg.storeName} · ${bestItem.productData.name}`,
    syncedAt: new Date().toISOString(),
    expiresAt: Date.now() + PRICE_CACHE_TTL_MS,
  };
  priceCache.set(`${cfg.superId}_${ing.id}`, entry);
  return entry;
}

async function syncCatalogRestDirect(
  cfg: CatalogStoreConfig,
  ingredients: SyncIngredientInput[]
): Promise<{ prices: Record<string, CachedPrice>; sources: GroundingSource[] }> {
  const prices: Record<string, CachedPrice> = {};
  for (let i = 0; i < ingredients.length; i += 5) {
    const slice = ingredients.slice(i, i + 5);
    const results = await Promise.all(
      slice.map((ing) => fetchCatalogRestIngredient(cfg, ing))
    );
    for (const res of results) {
      if (res) prices[`${cfg.superId}_${res.ingId}`] = res;
    }
  }
  const sources: GroundingSource[] =
    Object.keys(prices).length > 0
      ? [{ uri: `${cfg.baseOrigin}/`, title: cfg.sourceTitle }]
      : [];
  return { prices, sources };
}

// =========================================================================
// DIRECT LIVE SUPERMARKET ADAPTER 5: CARREFOUR ESPAÑA (carrefour.es)
// Uses Carrefour España's official Empathy Food Catalog Search API
// =========================================================================

interface CarrefourSearchItem {
  display_name?: string;
  brand?: string;
  active_price?: number;
  average_weight?: number;
  measure_unit?: string;
  unit_short_name?: string;
  urls?: { food?: string };
  url_for_play_service?: string;
  image_path?: { food?: string };
  image_for_play_service?: string;
}

function inferCarrefourPack(
  item: CarrefourSearchItem,
  ing: SyncIngredientInput
): { packSize: number; packLabel: string | null } {
  const name = item.display_name || '';
  const parsed = parsePackSizeFromText(name, ing.unit, -1);
  if (parsed.packSize > 0) return parsed;

  const avg = Number(item.average_weight);
  const mUnit = (item.measure_unit || item.unit_short_name || '').toLowerCase();
  if (Number.isFinite(avg) && avg > 0) {
    if (ing.unit === 'g' && (mUnit === 'kg' || mUnit === 'g') && avg >= 20 && avg <= 20000) {
      const grams = Math.round(avg);
      const label =
        grams >= 1000
          ? `${(grams / 1000).toFixed(grams % 1000 === 0 ? 0 : 2)} kg`
          : `${grams} g`;
      return { packSize: grams, packLabel: label };
    }
    if (ing.unit === 'ml' && (mUnit === 'l' || mUnit === 'ml') && avg >= 50 && avg <= 20000) {
      const ml = Math.round(avg);
      const label =
        ml >= 1000 ? `${(ml / 1000).toFixed(ml % 1000 === 0 ? 0 : 2)} L` : `${ml} ml`;
      return { packSize: ml, packLabel: label };
    }
  }

  return { packSize: ing.packSize, packLabel: null };
}

async function fetchCarrefourIngredient(ing: SyncIngredientInput): Promise<CachedPrice | null> {
  const tokens = getSearchTokens(ing.name);
  const query = tokens.slice(0, 3).join(' ');
  const url = `https://api.empathy.co/search/v1/query/carrefour/search?query=${encodeURIComponent(
    query
  )}&lang=es&scope=desktop&rows=18&catalog=food`;

  const data = await fetchJsonWithTimeout<{ catalog?: { content?: CarrefourSearchItem[] } }>(url);
  const items = data?.catalog?.content || [];
  if (items.length === 0) return null;

  let bestItem: CarrefourSearchItem | null = null;
  let bestScore = 0.65;

  for (const item of items) {
    const name = item.display_name || '';
    const priceNum = Number(item.active_price);
    if (!name || !Number.isFinite(priceNum) || priceNum <= 0) continue;

    const brandUpper = (item.brand || '').toUpperCase();
    const isStoreBrand =
      brandUpper.includes('CARREFOUR') ||
      brandUpper.includes('EL MERCADO') ||
      name.toLowerCase().includes('carrefour');

    let score = scoreNameMatch(name, tokens, isStoreBrand, ing.branded);
    if (score <= 0) continue;

    // Fresh meat vs deli safeguard for Carrefour
    if (ing.aisle === 'Carnicería' && !ing.branded) {
      const normName = normalizeSpanish(name);
      if (/elpozo|campofrio|argal|navidul|lonchas|cocid|brasead|fiambre/.test(normName)) {
        score -= 2.8;
      }
      if (/el mercado|filetead|entera|fresc|aprox/.test(normName)) {
        score += 0.6;
      }
    }

    const pack = inferCarrefourPack(item, ing);
    score += scorePackProximity(pack.packSize, ing.packSize);

    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  const priceVal = Number(bestItem?.active_price);
  if (!bestItem?.display_name || !Number.isFinite(priceVal) || priceVal <= 0) return null;

  const pack = inferCarrefourPack(bestItem, ing);
  const rawPath = bestItem.urls?.food || bestItem.url_for_play_service || '';
  const prodUrl = rawPath.startsWith('/')
    ? `https://www.carrefour.es${rawPath}`
    : isSafeHttpUrl(rawPath)
      ? rawPath
      : 'https://www.carrefour.es/supermercado';

  const rawImg = bestItem.image_path?.food || bestItem.image_for_play_service || '';
  const imageUrl = isSafeHttpUrl(rawImg) ? rawImg : null;
  const rawBrand = sanitizeString(bestItem.brand, 40);
  const cleanBrand =
    rawBrand.toUpperCase() === 'CARREFOUR'
      ? 'Carrefour'
      : rawBrand.toUpperCase() === 'EL MERCADO'
        ? 'Carrefour El Mercado'
        : rawBrand || undefined;

  const entry: CachedPrice = {
    superId: 'carrefour',
    ingId: ing.id,
    price: Math.round(priceVal * 100) / 100,
    productName: bestItem.display_name,
    brand: cleanBrand,
    imageUrl,
    packLabel: pack.packLabel || ing.packLabel,
    packSize: pack.packSize,
    sourceUrl: isSafeHttpUrl(prodUrl) ? prodUrl : 'https://www.carrefour.es/supermercado',
    sourceTitle: `Carrefour · ${bestItem.display_name}`,
    syncedAt: new Date().toISOString(),
    expiresAt: Date.now() + PRICE_CACHE_TTL_MS,
  };
  priceCache.set(`carrefour_${ing.id}`, entry);
  return entry;
}

async function syncCarrefourDirect(
  ingredients: SyncIngredientInput[]
): Promise<{ prices: Record<string, CachedPrice>; sources: GroundingSource[] }> {
  const prices: Record<string, CachedPrice> = {};
  for (let i = 0; i < ingredients.length; i += 5) {
    const slice = ingredients.slice(i, i + 5);
    const results = await Promise.all(slice.map((ing) => fetchCarrefourIngredient(ing)));
    for (const res of results) {
      if (res) prices[`carrefour_${res.ingId}`] = res;
    }
  }
  const sources: GroundingSource[] =
    Object.keys(prices).length > 0
      ? [
          {
            uri: 'https://www.carrefour.es/supermercado',
            title: 'Carrefour España Supermercado (API oficial en vivo)',
          },
        ]
      : [];
  return { prices, sources };
}

// =========================================================================
// DIRECT LIVE SUPERMARKET ADAPTER 6: LIDL ESPAÑA (www.lidl.es)
// Extracts live structured Food & F+V grid-data products directly from lidl.es
// =========================================================================

interface LidlGridProduct {
  fullTitle?: string;
  title?: string;
  category?: string;
  brand?: { name?: string };
  price?: {
    price?: number;
    packaging?: { text?: string };
  };
  canonicalUrl?: string;
  canonicalPath?: string;
  image?: string;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

async function fetchTextWithTimeout(url: string, timeoutMs = 6000): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'es-ES,es;q=0.9',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLidlIngredient(ing: SyncIngredientInput): Promise<CachedPrice | null> {
  const tokens = getSearchTokens(ing.name);
  const queryCandidates: string[] = [];
  const primaryQuery = tokens.slice(0, 2).join(' ');
  if (primaryQuery) queryCandidates.push(primaryQuery);
  if (tokens.length > 1 && tokens[0] && tokens[0] !== primaryQuery) {
    queryCandidates.push(tokens[0]);
  }
  if (tokens[0] === 'ternera') {
    queryCandidates.push('vacuno');
  }

  let bestItem: LidlGridProduct | null = null;
  let bestScore = 1.25;
  let bestTitle = '';

  for (const query of queryCandidates) {
    const html = await fetchTextWithTimeout(
      `https://www.lidl.es/q/search?q=${encodeURIComponent(query)}`
    );
    if (!html) continue;

    const matches = [...html.matchAll(/data-grid-data="([^"]+)"/g)];
    if (matches.length === 0) continue;

    const matchTokens = query === 'vacuno' ? ['vacuno', 'ternera'] : tokens;

    for (const m of matches.slice(0, 48)) {
      let parsed: LidlGridProduct;
      try {
        parsed = JSON.parse(decodeHtmlEntities(m[1])) as LidlGridProduct;
      } catch {
        continue;
      }

      // Strictly restrict to real Food & Fruit/Veg products (never bazar/appliances/toys)
      if (parsed.category !== 'Food' && parsed.category !== 'F+V') continue;
      const priceNum = Number(parsed.price?.price);
      if (!Number.isFinite(priceNum) || priceNum <= 0 || priceNum > 60) continue;

      const rawTitle = decodeHtmlEntities(parsed.fullTitle || parsed.title || '')
        .replace(/^-\s*/, '')
        .trim();
      if (!rawTitle) continue;

      const normTitle = normalizeSpanish(rawTitle);
      if (
        /perro|gato|mascota|navidad|turron|galleta|piruleta|tarta/.test(normTitle) &&
        !normalizeSpanish(ing.name).includes('galleta')
      ) {
        continue;
      }

      const brandRaw = decodeHtmlEntities(parsed.brand?.name || '').replace(/^-$/, '').trim();
      const isStoreBrand =
        /milbona|chef select|realvalle|campo largo|ocean sea|freshona|baresa|nixe|roncero|ryneczek|matriket|kania/i.test(
          brandRaw
        );

      let score = scoreNameMatch(rawTitle, matchTokens, isStoreBrand, ing.branded);
      if (score <= 0) continue;

      const pkgText = parsed.price?.packaging?.text || '';
      const packParsed = parsePackSizeFromText(`${rawTitle} ${pkgText}`, ing.unit, ing.packSize);
      score += scorePackProximity(packParsed.packSize, ing.packSize);

      if (score > bestScore) {
        bestScore = score;
        bestItem = parsed;
        bestTitle = rawTitle;
      }
    }

    if (bestItem) break;
  }

  const priceVal = Number(bestItem?.price?.price);
  if (!bestItem || !bestTitle || !Number.isFinite(priceVal) || priceVal <= 0) return null;

  const pkgText = bestItem.price?.packaging?.text || '';
  const packParsed = parsePackSizeFromText(`${bestTitle} ${pkgText}`, ing.unit, ing.packSize);
  const rawPath = bestItem.canonicalUrl || bestItem.canonicalPath || '';
  const prodUrl = rawPath.startsWith('/')
    ? `https://www.lidl.es${rawPath}`
    : isSafeHttpUrl(rawPath)
      ? rawPath
      : 'https://www.lidl.es/';
  const imageUrl = isSafeHttpUrl(bestItem.image) ? bestItem.image : null;
  const rawBrand = decodeHtmlEntities(bestItem.brand?.name || '').replace(/^-$/, '').trim();

  const entry: CachedPrice = {
    superId: 'lidl',
    ingId: ing.id,
    price: Math.round(priceVal * 100) / 100,
    productName: bestTitle,
    brand: sanitizeString(rawBrand, 40) || 'Lidl',
    imageUrl,
    packLabel: packParsed.packLabel || sanitizeString(pkgText, 30) || ing.packLabel,
    packSize: packParsed.packSize,
    sourceUrl: isSafeHttpUrl(prodUrl) ? prodUrl : 'https://www.lidl.es/',
    sourceTitle: `Lidl · ${bestTitle}`,
    syncedAt: new Date().toISOString(),
    expiresAt: Date.now() + PRICE_CACHE_TTL_MS,
  };
  priceCache.set(`lidl_${ing.id}`, entry);
  return entry;
}

async function syncLidlDirect(
  ingredients: SyncIngredientInput[]
): Promise<{ prices: Record<string, CachedPrice>; sources: GroundingSource[] }> {
  const prices: Record<string, CachedPrice> = {};
  for (let i = 0; i < ingredients.length; i += 4) {
    const slice = ingredients.slice(i, i + 4);
    const results = await Promise.all(slice.map((ing) => fetchLidlIngredient(ing)));
    for (const res of results) {
      if (res) prices[`lidl_${res.ingId}`] = res;
    }
  }
  const sources: GroundingSource[] =
    Object.keys(prices).length > 0
      ? [
          {
            uri: 'https://www.lidl.es/',
            title: 'Lidl España Alimentación (API en vivo)',
          },
        ]
      : [];
  return { prices, sources };
}

// =========================================================================
// GEMINI + GOOGLE SEARCH GROUNDING (RECIPES + OTHER SUPERMARKETS)
// =========================================================================

function extractJSON<T>(text: string): T {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fence ? fence[1].trim() : text.trim();
  const startObj = raw.indexOf('{');
  const startArr = raw.indexOf('[');
  let start = -1;
  let end = -1;

  if (startArr !== -1 && (startObj === -1 || startArr < startObj)) {
    start = startArr;
    end = raw.lastIndexOf(']');
  } else if (startObj !== -1) {
    start = startObj;
    end = raw.lastIndexOf('}');
  }

  if (start === -1 || end === -1 || end < start) {
    throw new Error('No se pudo interpretar la respuesta estructurada del servicio.');
  }
  return JSON.parse(raw.slice(start, end + 1)) as T;
}

async function callGeminiGrounded(
  systemInstruction: string,
  userPrompt: string
): Promise<{ text: string; sources: GroundingSource[] }> {
  const ai = getGeminiClient();
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text || '';
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: GroundingSource[] = [];
      const seenUris = new Set<string>();

      for (const chunk of rawChunks) {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title;
        if (isSafeHttpUrl(uri) && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({ uri, title: typeof title === 'string' && title ? title : uri });
        }
      }

      if (!text.trim()) {
        throw new Error('Respuesta vacía del modelo');
      }
      return { text, sources };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : '';
      // Don't retry quota/auth errors
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') || msg.includes('403')) {
        break;
      }
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 800));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Error consultando Gemini');
}

async function callGeminiRecipesJSON(
  systemInstruction: string,
  userPrompt: string
): Promise<{ text: string; sources: GroundingSource[] }> {
  const ai = getGeminiClient();
  const attempts: Array<{ model: string; useThinking: boolean }> = [
    { model: MODEL_NAME, useThinking: true },
    { model: 'gemini-3.1-flash-lite', useThinking: false },
  ];

  let lastError: unknown = null;
  for (const cfg of attempts) {
    try {
      const response = await ai.models.generateContent({
        model: cfg.model,
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          ...(cfg.useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });

      const text = (response.text || '').trim();
      if (!text) {
        throw new Error('Respuesta vacía del modelo');
      }
      return { text, sources: [] };
    } catch (err) {
      lastError = err;
      console.error(`[Gemini Recipes][${cfg.model}]`, err instanceof Error ? err.message : err);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Error consultando Gemini');
}

function isPrivateOrReservedIp(ip: string): boolean {
  const clean = ip.replace(/^\[|\]$/g, '').toLowerCase();
  if (clean.includes('::ffff:') || clean.startsWith('0:0:0:0:0:ffff:')) {
    return true;
  }
  if (net.isIPv4(clean)) {
    const parts = clean.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a === 192 && b === 0) return true;
    if (a === 198 && (b === 18 || b === 19)) return true; // Benchmark
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }
  if (net.isIPv6(clean)) {
    if (clean === '::' || clean === '::1') return true;
    if (clean.startsWith('fc') || clean.startsWith('fd')) return true; // ULA
    if (/^fe[89ab]/.test(clean)) return true; // Link-local
    if (clean.startsWith('ff')) return true; // Multicast
    return false;
  }
  return true;
}

async function assertPublicDestination(raw: unknown): Promise<URL | null> {
  if (!isSafeHttpUrl(raw)) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.username || parsed.password) return null;
    if (parsed.port && parsed.port !== '80' && parsed.port !== '443') return null;

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      !host ||
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.localhost')
    ) {
      return null;
    }

    if (net.isIP(host)) {
      return isPrivateOrReservedIp(host) ? null : parsed;
    }

    const records = await dns.lookup(host, { all: true, verbatim: true });
    if (!records || records.length === 0) return null;
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

async function fetchSafePublicHtml(
  rawUrl: string,
  timeoutMs = 7500,
  maxBytes = 1_500_000
): Promise<string | null> {
  let currentUrl = rawUrl;
  const maxRedirects = 3;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const safeUrl = await assertPublicDestination(currentUrl);
    if (!safeUrl) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(safeUrl.toString(), {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'es-ES,es;q=0.9',
          Accept: 'text/html,application/xhtml+xml,text/plain;q=0.8',
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) return null;
        currentUrl = new URL(loc, safeUrl).toString();
        continue;
      }

      if (!res.ok) return null;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (
        contentType &&
        !contentType.includes('text/html') &&
        !contentType.includes('application/xhtml') &&
        !contentType.includes('text/plain') &&
        !contentType.includes('application/ld+json')
      ) {
        return null;
      }

      if (!res.body) return null;
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          totalBytes += value.byteLength;
          if (totalBytes > maxBytes) {
            await reader.cancel();
            break;
          }
          chunks.push(value);
        }
      }
      return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now();
    const ip = (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 64);
    const list = (hits.get(ip) || []).filter((ts) => now - ts < windowMs);
    if (list.length >= maxRequests) {
      return res.status(429).json({
        error: 'Demasiadas peticiones en poco tiempo. Espera unos segundos e inténtalo de nuevo.',
      });
    }
    list.push(now);
    hits.set(ip, list);

    // Keep rate-limiter map memory strictly bounded
    if (hits.size > 2000) {
      for (const [key, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => now - ts >= windowMs)) {
          hits.delete(key);
        }
      }
    }
    return next();
  };
}

function extractWebRecipeContent(html: string): { title: string; content: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch
    ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ').trim()).slice(0, 120)
    : '';

  // Try extracting structured Schema.org Recipe JSON-LD first (used by most recipe sites)
  const ldBlocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const findRecipeNode = (node: unknown): Record<string, unknown> | null => {
    if (!node || typeof node !== 'object') return null;
    if (Array.isArray(node)) {
      for (const item of node) {
        const found = findRecipeNode(item);
        if (found) return found;
      }
      return null;
    }
    const obj = node as Record<string, unknown>;
    const rawType = obj['@type'];
    const types = Array.isArray(rawType) ? rawType : [rawType];
    if (types.some((t) => typeof t === 'string' && t.toLowerCase() === 'recipe')) {
      return obj;
    }
    if (obj['@graph']) {
      return findRecipeNode(obj['@graph']);
    }
    return null;
  };

  let jsonLdSummary = '';
  for (const m of ldBlocks) {
    try {
      const parsed = JSON.parse(m[1].trim());
      const recipeNode = findRecipeNode(parsed);
      if (recipeNode) {
        const compact = {
          name: recipeNode.name,
          description: recipeNode.description,
          recipeYield: recipeNode.recipeYield,
          totalTime: recipeNode.totalTime || recipeNode.cookTime || recipeNode.prepTime,
          recipeIngredient: recipeNode.recipeIngredient,
          recipeInstructions: recipeNode.recipeInstructions,
          nutrition: recipeNode.nutrition,
        };
        jsonLdSummary = JSON.stringify(compact).slice(0, 7500);
        break;
      }
    } catch {
      // ignore malformed ld+json
    }
  }

  const strippedText = decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
      .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  ).slice(0, jsonLdSummary ? 2500 : 9000);

  const combined = [
    pageTitle ? `TÍTULO DE LA PÁGINA: ${pageTitle}` : '',
    jsonLdSummary ? `DATOS ESTRUCTURADOS JSON-LD:\n${jsonLdSummary}` : '',
    strippedText ? `TEXTO VISIBLE:\n${strippedText}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return { title: pageTitle, content: combined };
}

async function callGeminiRecipeImport(
  systemInstruction: string,
  userPrompt: string,
  imagePart?: { inlineData: { mimeType: string; data: string } }
): Promise<string> {
  const ai = getGeminiClient();
  const attempts: Array<{ model: string; useThinking: boolean }> = [
    { model: MODEL_NAME, useThinking: true },
    { model: 'gemini-3.1-flash-lite', useThinking: false },
  ];

  const contents = imagePart
    ? { parts: [imagePart, { text: userPrompt }] }
    : userPrompt;

  let lastError: unknown = null;
  for (const cfg of attempts) {
    try {
      const response = await ai.models.generateContent({
        model: cfg.model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          ...(cfg.useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });
      const text = (response.text || '').trim();
      if (!text) throw new Error('Respuesta vacía del modelo');
      return text;
    } catch (err) {
      lastError = err;
      console.error(`[Gemini Import][${cfg.model}]`, err instanceof Error ? err.message : err);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('No se pudo importar la receta.');
}

async function syncBatchPricesGemini(
  supermarkets: Array<{ id: string; name: string; brand: string; domain: string }>,
  ingredients: SyncIngredientInput[]
): Promise<{ prices: Record<string, CachedPrice>; sources: GroundingSource[] }> {
  const superListText = supermarkets
    .map((s) => `${s.id} (${s.name}, marca blanca ${s.brand}, web ${s.domain})`)
    .join('; ');

  const ingListText = ingredients
    .map(
      (i) =>
        `- id="${i.id}" | producto="${i.name}" | formato_referencia="${i.packLabel}" (${i.packSize} ${i.unit})`
    )
    .join('\n');

  const systemInstruction = `Eres un comparador de precios de supermercados de España en tiempo real.
Busca en Google los precios ACTUALES y REALES (PVP en euros con IVA en España) de los productos solicitados en los supermercados indicados.
Devuelve EXCLUSIVAMENTE un objeto JSON válido sin texto adicional.`;

  const userPrompt = `Busca los precios REALES actuales en España para estos supermercados:
${superListText}

Para estos ingredientes:
${ingListText}

Devuelve SOLO este JSON exacto:
{
  "items": [
    {
      "ingId": "id_exacto_del_ingrediente",
      "superId": "id_exacto_del_supermercado",
      "price": 1.45,
      "productName": "Nombre producto marca blanca",
      "packLabel": "Envase 500 g",
      "packSize": 500
    }
  ]
}`;

  const { text, sources } = await callGeminiGrounded(systemInstruction, userPrompt);
  const parsed = extractJSON<{
    items?: Array<{
      ingId?: string;
      superId?: string;
      price?: number;
      productName?: string;
      packLabel?: string;
      packSize?: number;
    }>;
  }>(text);

  const syncedAt = new Date().toISOString();
  const expiresAt = Date.now() + PRICE_CACHE_TTL_MS;
  const prices: Record<string, CachedPrice> = {};
  const validSuperIds = new Set(supermarkets.map((s) => s.id));
  const ingMap = new Map(ingredients.map((i) => [i.id, i]));

  for (const row of parsed.items || []) {
    const ingId = sanitizeString(row.ingId, 60);
    const superId = sanitizeString(row.superId, 30);
    const priceNum = Number(row.price);

    if (!validSuperIds.has(superId) || !ingMap.has(ingId)) continue;
    if (!Number.isFinite(priceNum) || priceNum < 0.1 || priceNum > 150) continue;

    const refIng = ingMap.get(ingId)!;
    const superMeta = ALLOWED_SUPERMARKETS[superId];
    const matchedSource =
      sources.find((s) => s.uri.toLowerCase().includes(superMeta.domain.split('.')[0])) ||
      sources.find((s) => s.title.toLowerCase().includes(superMeta.name.toLowerCase())) ||
      sources[0] ||
      null;

    const rawPackSize = Number(row.packSize);
    const packSize =
      Number.isFinite(rawPackSize) && rawPackSize > 0 ? rawPackSize : refIng.packSize;

    const entry: CachedPrice = {
      superId,
      ingId,
      price: Math.round(priceNum * 100) / 100,
      productName: sanitizeString(row.productName, 90) || refIng.name,
      packLabel: sanitizeString(row.packLabel, 50) || refIng.packLabel,
      packSize,
      sourceUrl: matchedSource?.uri || null,
      sourceTitle: matchedSource?.title || superMeta.name,
      syncedAt,
      expiresAt,
    };

    const key = `${superId}_${ingId}`;
    priceCache.set(key, entry);
    prices[key] = entry;
  }

  return { prices, sources };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers compatible with Google Auth popup and AI Studio preview iframe
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), payment=(), usb=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  const aiRateLimit = createRateLimiter(25, 10 * 60 * 1000);
  const priceRateLimit = createRateLimiter(40, 10 * 60 * 1000);

  // Keep global JSON limit tight (1 MB); only /api/recipes/import accepts larger photo uploads
  app.use('/api/recipes/import', express.json({ limit: '8mb' }));
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/recipes', aiRateLimit);
  app.use('/api/prices', priceRateLimit);

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      model: MODEL_NAME,
      directStores: ['carrefour', 'mercadona', 'lidl', 'dia', 'consum', 'bm'],
    });
  });

  // 1. Live Supermarket Prices Sync (Direct official APIs for Carrefour/Mercadona/Lidl/Dia/Consum/BM + Gemini Search Grounding for others)
  app.post('/api/prices/sync', async (req, res) => {
    try {
      const rawSupers = Array.isArray(req.body?.supermarkets) ? req.body.supermarkets : [];
      const rawIngs = Array.isArray(req.body?.ingredients) ? req.body.ingredients : [];
      const forceRefresh = Boolean(req.body?.forceRefresh);

      type SupermarketMeta = (typeof ALLOWED_SUPERMARKETS)[string];
      const supermarkets: SupermarketMeta[] = rawSupers
        .map((id: unknown) => ALLOWED_SUPERMARKETS[sanitizeString(id, 30)])
        .filter((s: SupermarketMeta | undefined): s is SupermarketMeta => Boolean(s))
        .slice(0, 9);

      if (supermarkets.length === 0) {
        return res.status(400).json({ error: 'Selecciona al menos un supermercado válido.' });
      }

      const ingredients: SyncIngredientInput[] = rawIngs
        .slice(0, 48)
        .map((item: Record<string, unknown>) => ({
          id: sanitizeString(item?.id, 60),
          name: sanitizeString(item?.name, 90),
          aisle: sanitizeString(item?.aisle, 50) || 'Despensa y Pasta',
          packLabel: sanitizeString(item?.packLabel, 50) || 'Envase estándar',
          packSize: Number(item?.packSize) > 0 ? Number(item.packSize) : 500,
          unit: sanitizeString(item?.unit, 10) || 'g',
          basePrice: Number(item?.basePrice) > 0 ? Number(item.basePrice) : 1.5,
          branded: item?.branded !== false,
        }))
        .filter((i: SyncIngredientInput) => i.id && i.name);

      if (ingredients.length === 0) {
        return res.status(400).json({ error: 'No hay ingredientes para sincronizar.' });
      }

      const now = Date.now();
      const resultPrices: Record<string, Omit<CachedPrice, 'expiresAt'>> = {};
      const allSources: GroundingSource[] = [];
      const seenUris = new Set<string>();
      const warnings: string[] = [];

      const addSources = (list: GroundingSource[]) => {
        for (const s of list) {
          if (isSafeHttpUrl(s.uri) && !seenUris.has(s.uri)) {
            seenUris.add(s.uri);
            allSources.push(s);
          }
        }
      };

      const addPrices = (map: Record<string, CachedPrice>) => {
        for (const [k, v] of Object.entries(map)) {
          const { expiresAt: _exp, ...pub } = v;
          resultPrices[k] = pub;
        }
      };

      // Check cache per (supermarket, ingredient)
      const missingBySuper = new Map<string, SyncIngredientInput[]>();
      for (const sup of supermarkets) {
        const missing: SyncIngredientInput[] = [];
        for (const ing of ingredients) {
          const key = `${sup.id}_${ing.id}`;
          const cached = priceCache.get(key);
          if (!forceRefresh && cached && cached.expiresAt > now) {
            const { expiresAt: _exp, ...pub } = cached;
            resultPrices[key] = pub;
          } else {
            missing.push(ing);
          }
        }
        if (missing.length > 0) missingBySuper.set(sup.id, missing);
      }

      // Run direct live store APIs concurrently (Carrefour, Mercadona, Lidl, Dia, Consum, BM)
      const directTasks: Array<Promise<{ prices: Record<string, CachedPrice>; sources: GroundingSource[] }>> = [];
      if (missingBySuper.has('carrefour')) {
        directTasks.push(syncCarrefourDirect(missingBySuper.get('carrefour')!));
      }
      if (missingBySuper.has('mercadona')) {
        directTasks.push(syncMercadonaDirect(missingBySuper.get('mercadona')!));
      }
      if (missingBySuper.has('lidl')) {
        directTasks.push(syncLidlDirect(missingBySuper.get('lidl')!));
      }
      if (missingBySuper.has('dia')) {
        directTasks.push(syncDiaDirect(missingBySuper.get('dia')!));
      }
      if (missingBySuper.has('consum')) {
        directTasks.push(syncCatalogRestDirect(CONSUM_STORE_CFG, missingBySuper.get('consum')!));
      }
      if (missingBySuper.has('bm')) {
        directTasks.push(syncCatalogRestDirect(BM_STORE_CFG, missingBySuper.get('bm')!));
      }

      if (directTasks.length > 0) {
        const directResults = await Promise.all(directTasks);
        for (const dr of directResults) {
          addPrices(dr.prices);
          addSources(dr.sources);
        }
      }

      // Run Gemini Search Grounding for remaining supermarkets (Alcampo, Aldi, Eroski)
      const geminiSupers = supermarkets.filter((s) => !s.directApi && missingBySuper.has(s.id));
      if (geminiSupers.length > 0) {
        const unionMap = new Map<string, SyncIngredientInput>();
        for (const s of geminiSupers) {
          for (const ing of missingBySuper.get(s.id) || []) {
            unionMap.set(ing.id, ing);
          }
        }
        const geminiIngs = Array.from(unionMap.values());
        const batchSize = geminiSupers.length > 2 ? 6 : 10;
        const batches: SyncIngredientInput[][] = [];
        for (let i = 0; i < geminiIngs.length; i += batchSize) {
          batches.push(geminiIngs.slice(i, i + batchSize));
        }

        try {
          for (let i = 0; i < batches.length; i += 2) {
            const slice = batches.slice(i, i + 2);
            const batchResults = await Promise.all(
              slice.map((batch) => syncBatchPricesGemini(geminiSupers, batch))
            );
            for (const br of batchResults) {
              addPrices(br.prices);
              addSources(br.sources);
            }
          }
        } catch (err) {
          const names = geminiSupers.map((s) => s.name).join(', ');
          warnings.push(`${names}: ${formatGeminiError(err)}`);
        }
      }

      const syncedCount = Object.keys(resultPrices).length;
      if (syncedCount === 0 && warnings.length > 0) {
        return res.status(502).json({ error: warnings.join(' ') });
      }

      return res.json({
        prices: resultPrices,
        sources: allSources.slice(0, 12),
        syncedAt: new Date().toISOString(),
        syncedCount,
        warning: warnings.length > 0 ? warnings.join(' ') : null,
      });
    } catch (err) {
      return res.status(502).json({ error: formatGeminiError(err) });
    }
  });

  // 2. Replace single dish with AI recipe (strictly respecting selected appliances)
  app.post('/api/recipes/replace', async (req, res) => {
    try {
      const mealLabel = sanitizeString(req.body?.mealLabel, 40) || 'Comida';
      const constraints = sanitizeString(req.body?.constraints, 2500);

      const sys =
        'Eres un chef español experto en cocina casera económica y variada. Crea 1 receta REAL, original y completa en español con 4 o 5 pasos detallados indicando el electrodoméstico usado en cada paso. Respeta de forma ABSOLUTA la lista de electrodomésticos disponibles del usuario (no menciones ni uses ningún otro electrodoméstico en ningún paso). Responde EXCLUSIVAMENTE con un único objeto JSON válido.';
      const prompt = `Crea 1 receta española original para la toma "${mealLabel}" (evita repetir recetas típicas).
Restricciones obligatorias:
${constraints}

Devuelve SOLO este JSON exacto (4-5 pasos completos y el electrodoméstico exacto de cada paso):
{
  "name": "Nombre atractivo del plato",
  "emoji": "🍝",
  "timeMinutes": 20,
  "appliance": "uno de los electrodomésticos disponibles del usuario",
  "kcal": 520,
  "protein": 28,
  "veggieStyle": "puree | sauce | hidden | none | whole",
  "sourceTitle": "Receta CestaLibre IA",
  "ingredients": [
    { "name": "Nombre ingrediente", "qtyPerPerson": 100, "unit": "g|ml|ud", "packSize": 500, "packLabel": "Envase 500 g", "packPriceEur": 1.60, "aisle": "uno de: ${AISLES.join(', ')}" }
  ],
  "steps": [
    { "text": "Paso detallado y claro con temperaturas y consejos", "timerSeconds": 300, "appliance": "sin_fuego o uno de los electrodomésticos disponibles" }
  ]
}`;

      const { text, sources } = await callGeminiRecipesJSON(sys, prompt);
      const recipe = extractJSON<Record<string, unknown>>(text);
      return res.json({ recipe, sources });
    } catch (err) {
      return res.status(502).json({ error: formatGeminiError(err) });
    }
  });

  // 3. Generate weekly menu with AI recipes (strictly respecting selected appliances)
  app.post('/api/recipes/weekly', async (req, res) => {
    try {
      const countNeeded = Math.max(2, Math.min(10, Number(req.body?.countNeeded) || 6));
      const constraints = sanitizeString(req.body?.constraints, 2500);

      const sys = `Eres un planificador nutricional español muy creativo. Diseña ${countNeeded} recetas REALES totalmente distintas entre sí (sin repetir ingredientes principales ni platos), económicas y con 4 pasos completos indicando el electrodoméstico de cada paso. Respeta de forma ABSOLUTA la lista de electrodomésticos disponibles del usuario. Devuelve EXCLUSIVAMENTE un array JSON válido de ${countNeeded} objetos.`;
      const prompt = `Genera ${countNeeded} recetas españolas MUY VARIADAS y 100% únicas entre sí para comidas y cenas.
Restricciones obligatorias:
${constraints}

Devuelve SOLO un array JSON con esta estructura por elemento (4 pasos detallados con electrodoméstico por paso):
[
  {
    "name": "Nombre plato",
    "mealType": "comida o cena",
    "emoji": "🍲",
    "timeMinutes": 20,
    "appliance": "uno de los electrodomésticos disponibles del usuario",
    "kcal": 500,
    "protein": 28,
    "veggieStyle": "puree|sauce|hidden|none|whole",
    "sourceTitle": "Receta CestaLibre IA",
    "ingredients": [
      { "name": "Ingrediente", "qtyPerPerson": 100, "unit": "g|ml|ud", "packSize": 500, "packLabel": "Envase 500 g", "packPriceEur": 1.65, "aisle": "uno de: ${AISLES.join(', ')}" }
    ],
    "steps": [{ "text": "Paso 1 completo", "timerSeconds": 300, "appliance": "sin_fuego o electrodoméstico permitido" }]
  }
]`;

      const { text, sources } = await callGeminiRecipesJSON(sys, prompt);
      const recipes = extractJSON<unknown[]>(text);
      if (!Array.isArray(recipes) || recipes.length === 0) {
        return res.status(502).json({ error: 'Formato de recetas semanal inválido.' });
      }
      return res.json({ recipes, sources });
    } catch (err) {
      return res.status(502).json({ error: formatGeminiError(err) });
    }
  });

  // 4. Discover 3 real recipes from query (strictly respecting selected appliances)
  app.post('/api/recipes/discover', async (req, res) => {
    try {
      const query = sanitizeString(req.body?.query, 240);
      const constraints = sanitizeString(req.body?.constraints, 2500);
      if (!query) {
        return res.status(400).json({ error: 'Escribe qué te apetece cocinar.' });
      }

      const sys =
        'Eres un chef y buscador inteligente de recetas reales en español. Genera 3 recetas reales, distintas, completas (4-5 pasos detallados indicando el electrodoméstico de cada paso) y deliciosas que encajen con la petición del usuario y respeten EXCLUSIVAMENTE sus electrodomésticos disponibles. Devuelve EXCLUSIVAMENTE un array JSON de 3 objetos.';
      const prompt = `El usuario busca: "${query}".
Respeta OBLIGATORIAMENTE sus filtros activos:
${constraints}

Devuelve SOLO un array JSON de 3 recetas (4-5 pasos detallados con electrodoméstico por paso):
[
  {
    "name": "Nombre de la receta",
    "mealType": "comida",
    "emoji": "🍝",
    "timeMinutes": 20,
    "appliance": "uno de los electrodomésticos disponibles del usuario",
    "kcal": 490,
    "protein": 26,
    "veggieStyle": "puree|sauce|hidden|none|whole",
    "sourceTitle": "Receta CestaLibre IA",
    "ingredients": [
      { "name": "Ingrediente", "qtyPerPerson": 100, "unit": "g|ml|ud", "packSize": 500, "packLabel": "Envase 500 g", "packPriceEur": 1.60, "aisle": "uno de: ${AISLES.join(', ')}" }
    ],
    "steps": [{ "text": "Paso 1 completo", "timerSeconds": 300, "appliance": "sin_fuego o electrodoméstico permitido" }]
  }
]`;

      const { text, sources } = await callGeminiRecipesJSON(sys, prompt);
      const recipes = extractJSON<unknown[]>(text);
      if (!Array.isArray(recipes) || recipes.length === 0) {
        return res.status(502).json({ error: 'No se encontraron recetas estructuradas.' });
      }
      return res.json({ recipes: recipes.slice(0, 3), sources });
    } catch (err) {
      return res.status(502).json({ error: formatGeminiError(err) });
    }
  });

  // 5. Smart Recipe Importer (from Web URL, pasted Text, or Photo/Screenshot)
  app.post('/api/recipes/import', async (req, res) => {
    try {
      const mode = sanitizeString(req.body?.mode, 20);
      const rawUrl = sanitizeString(req.body?.url, 600);
      const rawText = sanitizeString(req.body?.text, 10000);
      const rawImageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
      const rawImageMime = sanitizeString(req.body?.imageMimeType, 40) || 'image/jpeg';
      const catalogHints = sanitizeString(req.body?.catalogHints, 3500);

      if (!['url', 'text', 'image'].includes(mode)) {
        return res.status(400).json({ error: 'Modo de importación no válido.' });
      }

      const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
      let sourceUrl: string | null = null;
      let sourceTitle = 'Receta importada';
      let extractedContent = '';
      let imagePart: { inlineData: { mimeType: string; data: string } } | undefined;
      let useGroundedUrlFallback = false;

      if (mode === 'url') {
        const verifiedUrl = await assertPublicDestination(rawUrl);
        if (!verifiedUrl) {
          return res
            .status(400)
            .json({ error: 'Introduce un enlace web público válido que empiece por https:// o http://.' });
        }
        sourceUrl = verifiedUrl.toString();
        const hostLabel = verifiedUrl.hostname.replace(/^www\./, '');
        sourceTitle = hostLabel;

        const html = await fetchSafePublicHtml(sourceUrl, 7500, 1_500_000);
        if (html) {
          const parsed = extractWebRecipeContent(html);
          if (parsed.title) sourceTitle = parsed.title;
          if (parsed.content.length >= 160) {
            extractedContent = parsed.content;
          } else {
            useGroundedUrlFallback = true;
          }
        } else {
          useGroundedUrlFallback = true;
        }
      } else if (mode === 'text') {
        if (rawText.length < 15) {
          return res
            .status(400)
            .json({ error: 'Pega al menos el título y algunos ingredientes o pasos de la receta.' });
        }
        extractedContent = rawText;
        sourceTitle = 'Receta pegada';
      } else if (mode === 'image') {
        if (!rawImageBase64 || rawImageBase64.length > 7_500_000) {
          return res
            .status(400)
            .json({ error: 'Sube una imagen válida (máximo 5 MB).' });
        }
        if (!allowedMimes.has(rawImageMime)) {
          return res
            .status(400)
            .json({ error: 'Formato de imagen no compatible. Usa JPG, PNG o WEBP.' });
        }
        const cleanedBase64 = rawImageBase64.includes(',')
          ? rawImageBase64.split(',').pop() || ''
          : rawImageBase64;
        imagePart = {
          inlineData: {
            mimeType: rawImageMime,
            data: cleanedBase64,
          },
        };
        sourceTitle = 'Receta desde foto';
      }

      const sys = `Eres un asistente culinario experto en digitalizar recetas al formato estructurado de CestaLibre (supermercados de España).
Extrae FIELMENTE la receta proporcionada (sin cambiar el plato por otro).
Reglas obligatorias:
- Convierte TODAS las cantidades de ingredientes a POR 1 PERSONA ("qtyPerPerson") en "g", "ml" o "ud". Si la receta original es para 4 personas, divide las cantidades entre 4.
- Cuando un ingrediente exista en la lista de ingredientes del catálogo de CestaLibre proporcionada, usa ese MISMO nombre exacto para enlazar precios reales de supermercado.
- Calcula kcal y gramos de proteína estimados por 1 ración.
- Identifica el electrodoméstico principal entre: airfryer, induccion, microondas, horno, batidora, olla, plancha, sin_fuego.
- Redacta pasos claros en español con "timerSeconds" (cuando aplique) y "appliance".
- Responde EXCLUSIVAMENTE con un objeto JSON válido.`;

      const schemaPrompt = `Devuelve SOLO este objeto JSON exacto:
{
  "name": "Nombre limpio y apetecible de la receta en español",
  "mealType": "desayuno | comida | merienda | cena",
  "emoji": "🍲",
  "timeMinutes": 25,
  "servingsOriginal": 4,
  "appliance": "airfryer | induccion | microondas | horno | batidora | olla | plancha | sin_fuego",
  "kcal": 480,
  "protein": 26,
  "veggieStyle": "puree | sauce | hidden | none | whole",
  "sourceTitle": "${sourceTitle.replace(/"/g, "'")}",
  "ingredients": [
    {
      "name": "Nombre exacto (prioriza el catálogo si coincide)",
      "qtyPerPerson": 120,
      "unit": "g | ml | ud",
      "packSize": 500,
      "packLabel": "Envase 500 g",
      "packPriceEur": 1.80,
      "aisle": "uno de: ${AISLES.join(', ')}"
    }
  ],
  "steps": [
    {
      "text": "Paso detallado y claro",
      "timerSeconds": 300,
      "appliance": "sin_fuego | airfryer | induccion | microondas | horno | batidora | olla | plancha"
    }
  ]
}

Catálogo de ingredientes existentes en CestaLibre (usa estos nombres exactos cuando correspondan):
${catalogHints || 'Pechuga de pollo, Arroz redondo, Pasta seca, Huevos, Tomate frito, Cebolla, Ajo, Patatas, Aceite de oliva virgen extra, Leche, Queso rallado'}`;

      let rawJsonText = '';
      if (mode === 'url' && useGroundedUrlFallback) {
        const groundedPrompt = `Busca la receta publicada en este enlace: ${rawUrl}
Si puedes acceder a su contenido mediante búsqueda web, extrae la receta completa y estructúrala. Si la web no tiene información accesible de la receta, devuelve {"error":"no_access"}.

${schemaPrompt}`;
        const grounded = await callGeminiGrounded(sys, groundedPrompt);
        rawJsonText = grounded.text;
        if (grounded.sources[0]?.title) {
          sourceTitle = grounded.sources[0].title;
        }
      } else if (mode === 'image') {
        const imgPrompt = `Lee y extrae la receta completa que aparece en esta imagen (puede ser una foto de un libro, una receta escrita a mano o una captura de pantalla de Instagram/TikTok/web).
${rawText ? `Nota adicional del usuario: ${rawText}\n` : ''}
${schemaPrompt}`;
        rawJsonText = await callGeminiRecipeImport(sys, imgPrompt, imagePart);
      } else {
        const textPrompt = `Extrae y estructura la siguiente receta:
---
${extractedContent}
---

${schemaPrompt}`;
        rawJsonText = await callGeminiRecipeImport(sys, textPrompt);
      }

      const parsed = extractJSON<Record<string, unknown>>(rawJsonText);
      if (parsed?.error === 'no_access' || !parsed?.name || !Array.isArray(parsed?.ingredients) || parsed.ingredients.length === 0) {
        return res.status(422).json({
          error:
            mode === 'url'
              ? 'Esta web bloquea la lectura automática (muy habitual en Instagram/TikTok). Prueba copiando el texto o subiendo una captura en las otras pestañas.'
              : 'No se pudo identificar una receta completa. Prueba añadiendo los ingredientes y pasos más claros.',
        });
      }

      const servingsOriginal = Math.max(1, Math.min(20, Number(parsed.servingsOriginal) || 1));
      const cleanRecipe = {
        ...parsed,
        sourceUrl: sourceUrl || undefined,
        sourceTitle: sanitizeString(parsed.sourceTitle, 100) || sourceTitle,
      };

      return res.json({
        recipe: cleanRecipe,
        servingsOriginal,
        sourceUrl,
        sourceTitle: cleanRecipe.sourceTitle,
      });
    } catch (err) {
      return res.status(502).json({ error: formatGeminiError(err) });
    }
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const portFlagIdx = process.argv.indexOf('--port');
  const cliPort = portFlagIdx !== -1 ? Number(process.argv[portFlagIdx + 1]) : NaN;
  const PORT = Number.isFinite(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT) || 3000;
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`CestaLibre Pro AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

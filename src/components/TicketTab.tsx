import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AISLES, SUPERMARKETS } from '../data/catalog';
import type { AppState, ManualItem, SupermarketId, TicketItem, WeeklyData } from '../types';
import { formatEur, formatQty, formatSyncTime, isSafeHttpUrl } from '../utils/pricing';

interface TicketTabProps {
  state: AppState;
  data: WeeklyData;
  priceSyncing: boolean;
  priceSyncError: string | null;
  onSyncLivePrices: (force: boolean) => void;
  onEnforceBudget: () => void;
  onSetGroupBy: (mode: 'supermarket' | 'aisle') => void;
  onToggleMoveCheckedDown: () => void;
  onUncheckAll: () => void;
  onToggleTicketItem: (ingId: string) => void;
  onToggleManualItem: (id: string) => void;
  onRemoveManualItem: (id: string) => void;
  onTogglePantryItem: (ingId: string) => void;
  onOpenSwitchSuper: (ingId: string) => void;
  onOpenEditPrice: (ingId: string, superId: SupermarketId) => void;
  onOpenAddManual: () => void;
  onCopyWhatsApp: () => void;
}

export const TicketTab: React.FC<TicketTabProps> = ({
  state,
  data,
  priceSyncing,
  priceSyncError,
  onSyncLivePrices,
  onEnforceBudget,
  onSetGroupBy,
  onToggleMoveCheckedDown,
  onUncheckAll,
  onToggleTicketItem,
  onToggleManualItem,
  onRemoveManualItem,
  onTogglePantryItem,
  onOpenSwitchSuper,
  onOpenEditPrice,
  onOpenAddManual,
  onCopyWhatsApp,
}) => {
  const [search, setSearch] = useState('');
  const [expandedUsedIn, setExpandedUsedIn] = useState<Record<string, boolean>>({});
  const [showSources, setShowSources] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const cfg = state.config;
  const selected = cfg.selectedSupermarkets;
  const overBudget = data.ticketTotal > cfg.budget + 0.005;
  const progressPct =
    data.buyableCount > 0 ? Math.round((data.checkedCount / data.buyableCount) * 100) : 0;

  const q = search.trim().toLowerCase();
  const visibleItems = data.items.filter(
    (it) =>
      !q ||
      it.ing.name.toLowerCase().includes(q) ||
      (it.productName && it.productName.toLowerCase().includes(q)) ||
      it.ing.aisle.toLowerCase().includes(q)
  );

  const sortRows = <T extends { checked: boolean }>(arr: T[]): T[] =>
    state.moveCheckedDown
      ? [...arr].sort((a, b) => Number(a.checked) - Number(b.checked))
      : arr;

  const buyableItems = visibleItems.filter((i) => !i.inPantry);
  const pantryItems = visibleItems.filter((i) => i.inPantry);

  const compEntries = selected
    .map((sId) => ({
      sup: SUPERMARKETS[sId],
      total: data.superFullTotals[sId] || 0,
    }))
    .sort((a, b) => a.total - b.total);

  const toggleUsedIn = (id: string) =>
    setExpandedUsedIn((prev) => ({ ...prev, [id]: !prev[id] }));

  const renderTicketRow = (it: TicketItem) => {
    const sup = SUPERMARKETS[it.superId];
    const usedOpen = !!expandedUsedIn[it.ingId];
    const originText =
      it.priceOrigin === 'live'
        ? 'Precio en vivo'
        : it.priceOrigin === 'manual'
          ? 'Precio manual'
          : 'Referencia base';

    const showThumb = Boolean(it.imageUrl && isSafeHttpUrl(it.imageUrl) && !failedImages[it.ingId]);

    return (
      <div
        key={it.ingId}
        className={`rounded-xl p-3 border transition-colors ${
          it.checked
            ? 'bg-stone-50 border-stone-100 opacity-60'
            : 'bg-[#F9FBFA] border-stone-200/70'
        }`}
      >
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => onToggleTicketItem(it.ingId)}
            aria-label={`Marcar ${it.ing.name}`}
            className={`w-6 h-6 mt-1 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
              it.checked
                ? 'bg-[#0F7650] border-[#0F7650] text-white'
                : 'bg-white border-stone-300'
            }`}
          >
            {it.checked && <Check className="w-3.5 h-3.5" />}
          </button>

          {showThumb && (
            <img
              src={it.imageUrl!}
              alt={it.productName || it.ing.name}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setFailedImages((prev) => ({ ...prev, [it.ingId]: true }))}
              className="w-11 h-11 rounded-lg object-contain bg-white border border-stone-200/70 p-0.5 shrink-0"
            />
          )}

          <div
            onClick={() => onToggleTicketItem(it.ingId)}
            className="flex-1 min-w-0 cursor-pointer"
          >
            <div
              className={`text-sm font-bold leading-snug ${
                it.checked ? 'line-through text-stone-400' : 'text-stone-900'
              }`}
            >
              {it.productName || it.ing.name}
            </div>
            {it.productName && it.productName.toLowerCase() !== it.ing.name.toLowerCase() && (
              <div className="text-[11px] text-stone-400 truncate">
                Ingrediente: {it.ing.name}
                {it.brand ? ` · ${it.brand}` : ''}
              </div>
            )}
            <div className="text-xs text-stone-500 mt-0.5">
              Necesitas{' '}
              <span className="font-mono tabular-nums font-semibold text-stone-700">
                {formatQty(it.qtyNeeded, it.ing.unit)}
              </span>{' '}
              →{' '}
              <span className="font-mono tabular-nums font-bold text-[#0F7650]">
                {it.packs}× {it.packLabel}
              </span>
            </div>
            <div className="text-[11px] text-stone-500 mt-1 flex flex-wrap items-center gap-x-2">
              <span
                className={
                  it.priceOrigin === 'live'
                    ? 'text-[#0F7650] font-semibold'
                    : it.priceOrigin === 'manual'
                      ? 'text-amber-700 font-semibold'
                      : 'text-stone-400'
                }
              >
                {originText}
              </span>
              {it.syncedAt && it.priceOrigin === 'live' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{formatSyncTime(it.syncedAt)}</span>
                </>
              )}
              {isSafeHttpUrl(it.sourceUrl) && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href={it.sourceUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-0.5 text-sky-700 hover:underline"
                  >
                    <span>Ver en tienda</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenEditPrice(it.ingId, it.superId)}
            className="shrink-0 text-right bg-white hover:bg-stone-50 px-2.5 py-1.5 rounded-xl border border-stone-200 transition-colors"
            title="Editar o ver detalle del precio"
          >
            <div className="font-mono tabular-nums text-sm font-extrabold text-[#0F7650]">
              {formatEur(it.lineTotal)}
            </div>
            <div className="font-mono tabular-nums text-[10px] text-stone-400">
              {formatEur(it.packPrice)}/ud
            </div>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-2.5 pl-9">
          <button
            type="button"
            onClick={() => onOpenSwitchSuper(it.ingId)}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#E8F5EF] hover:bg-[#d8eee4] text-[#0F7650] transition-colors"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: sup.color }}
              aria-hidden="true"
            />
            <span>
              {sup.name} {selected.length > 1 ? '▾' : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleUsedIn(it.ingId)}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-600 hover:text-stone-900 transition-colors"
          >
            <span>Usado en {it.usedIn.length}</span>
            {usedOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          <button
            type="button"
            onClick={() => onTogglePantryItem(it.ingId)}
            className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 ml-auto transition-colors"
          >
            Tengo en casa
          </button>
        </div>

        {usedOpen && (
          <div className="mt-2.5 ml-9 bg-white rounded-xl p-2.5 border border-stone-200/70 space-y-1.5">
            {it.usedIn.map((u, idx) => (
              <div
                key={`${it.ingId}_${idx}`}
                className="flex justify-between gap-2 text-xs text-stone-600"
              >
                <span className="truncate">
                  <strong className="text-[#0F7650]">{u.dayShort}:</strong> {u.recipeName}
                </span>
                <span className="font-mono tabular-nums font-semibold text-stone-800 shrink-0">
                  {formatQty(u.qty, u.unit)} ({formatEur(u.propCost)})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderManualRow = (m: ManualItem) => (
    <div
      key={m.id}
      className={`rounded-xl p-3 border flex items-center justify-between gap-3 ${
        m.checked
          ? 'bg-stone-50 border-stone-100 opacity-60'
          : 'bg-amber-50/40 border-amber-200/70'
      }`}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => onToggleManualItem(m.id)}
          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
            m.checked
              ? 'bg-[#0F7650] border-[#0F7650] text-white'
              : 'bg-white border-amber-400'
          }`}
        >
          {m.checked && <Check className="w-3.5 h-3.5" />}
        </button>
        <div onClick={() => onToggleManualItem(m.id)} className="min-w-0 cursor-pointer">
          <div
            className={`text-sm font-bold truncate ${
              m.checked ? 'line-through text-stone-400' : 'text-stone-900'
            }`}
          >
            {m.name}
          </div>
          <div className="text-xs text-amber-800">Extra · {m.aisle}</div>
        </div>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        <span className="font-mono tabular-nums text-sm font-bold text-stone-900">
          {formatEur(m.price)}
        </span>
        <button
          type="button"
          onClick={() => onRemoveManualItem(m.id)}
          aria-label={`Eliminar ${m.name}`}
          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar on Desktop: Totals + Live Sync + Multi-Supermarket Comparison */}
      <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
        {/* Ticket Summary Header */}
        <section className="hero-botanical text-white rounded-2xl p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-100">
            <span>
              {data.checkedCount} de {data.buyableCount} productos tachados
            </span>
            <span className="font-mono tabular-nums">{progressPct}%</span>
          </div>

          <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-300 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-white/10 rounded-xl p-3">
              <div className="text-xs text-emerald-100">Total Ticket</div>
              <div className="font-display font-mono tabular-nums text-2xl font-bold mt-0.5">
                {formatEur(data.ticketTotal)}
              </div>
              <div className="text-[11px] text-emerald-200/80 font-mono tabular-nums mt-0.5">
                Límite: {cfg.budget} €
              </div>
            </div>
            <div className="bg-white/15 rounded-xl p-3 border border-white/15">
              <div className="text-xs text-amber-200">Pendiente por pagar</div>
              <div className="font-display font-mono tabular-nums text-2xl font-bold text-amber-300 mt-0.5">
                {formatEur(data.pendingToPay)}
              </div>
            </div>
          </div>

          {overBudget ? (
            <div className="bg-black/25 border border-amber-300/40 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-amber-200 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                Supera el presupuesto en {formatEur(data.ticketTotal - cfg.budget)}
              </span>
              <button
                type="button"
                onClick={onEnforceBudget}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold whitespace-nowrap transition-colors"
              >
                Ajustar menú a {cfg.budget} €
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>Ticket dentro de tu presupuesto semanal ({cfg.budget} €)</span>
            </div>
          )}
        </section>

        {/* Live Supermarket Price Sync Panel */}
        <section className="bg-white rounded-2xl p-5 border border-stone-200/80 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Sincronización de precios en vivo
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {data.liveSyncedCount} de {data.items.length} ingredientes verificados ·{' '}
                {formatSyncTime(state.lastPriceSyncAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSyncLivePrices(true)}
              disabled={priceSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${priceSyncing ? 'animate-spin' : ''}`} />
              <span>{priceSyncing ? 'Sincronizando...' : 'Sincronizar'}</span>
            </button>
          </div>

          {priceSyncError && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
              {priceSyncError}
            </div>
          )}

          {state.liveSources.length > 0 && (
            <div className="pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowSources((s) => !s)}
                className="flex items-center justify-between w-full text-xs font-semibold text-stone-600 hover:text-[#0F7650]"
              >
                <span>Ver fuentes consultadas ({state.liveSources.length})</span>
                {showSources ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              {showSources && (
                <ul className="mt-2 space-y-1.5 max-h-36 overflow-y-auto">
                  {state.liveSources
                    .filter((src) => isSafeHttpUrl(src.uri))
                    .map((src) => (
                      <li key={src.uri}>
                        <a
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-sky-700 hover:underline truncate max-w-full"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{src.title}</span>
                        </a>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          )}
        </section>

        {/* Multi-Supermarket Comparison */}
        {selected.length > 1 && (
          <section className="bg-white rounded-2xl p-5 border border-stone-200/80 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold text-stone-900">Comparativa entre súper</h2>
              {cfg.combinedCart && data.savingsVsWorst > 0.05 && (
                <span className="text-xs font-bold text-[#0F7650] font-mono tabular-nums">
                  Ahorras {formatEur(data.savingsVsWorst)}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <div
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border ${
                  cfg.combinedCart
                    ? 'border-[#0F7650] bg-[#E8F5EF]/70'
                    : 'border-stone-200 bg-stone-50'
                }`}
              >
                <span className="text-xs font-bold text-[#0F7650]">
                  Cesta combinada óptima
                </span>
                <span className="font-mono tabular-nums text-sm font-extrabold text-[#0F7650]">
                  {formatEur(data.ticketTotal)}
                </span>
              </div>

              {compEntries.map((c) => (
                <div
                  key={c.sup.id}
                  className="flex items-center justify-between px-3.5 py-2 rounded-xl border border-stone-100 bg-stone-50/70"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: c.sup.color }}
                      aria-hidden="true"
                    />
                    <span>Todo en {c.sup.name}</span>
                  </span>
                  <span className="font-mono tabular-nums text-sm font-bold text-stone-900">
                    {formatEur(c.total)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Right Column on Desktop: Controls + Receipt List + Pantry */}
      <div className="lg:col-span-7 space-y-5">
        {/* Controls Toolbar */}
        <section className="bg-white rounded-2xl p-4 border border-stone-200/80 space-y-3">
          <div className="grid grid-cols-2 gap-1 bg-stone-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onSetGroupBy('supermarket')}
              className={`py-2 min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                state.ticketGroupBy === 'supermarket'
                  ? 'bg-white text-[#0F7650] shadow-xs'
                  : 'text-stone-600'
              }`}
            >
              Por supermercado
            </button>
            <button
              type="button"
              onClick={() => onSetGroupBy('aisle')}
              className={`py-2 min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                state.ticketGroupBy === 'aisle'
                  ? 'bg-white text-[#0F7650] shadow-xs'
                  : 'text-stone-600'
              }`}
            >
              Por pasillo
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="flex items-center gap-2 font-semibold text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={state.moveCheckedDown}
                onChange={onToggleMoveCheckedDown}
                className="accent-[#0F7650] w-4 h-4"
              />
              <span>Mover tachados abajo</span>
            </label>
            <button
              type="button"
              onClick={onUncheckAll}
              className="font-bold text-red-600 hover:underline"
            >
              Desmarcar todo
            </button>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar producto o pasillo..."
                className="w-full bg-stone-100 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0F7650]/30"
              />
            </div>

            <button
              type="button"
              onClick={onOpenAddManual}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Extra</span>
            </button>

            <button
              type="button"
              onClick={onCopyWhatsApp}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#0F7650] hover:bg-[#0A553A] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>
        </section>

        {/* Receipts */}
        {state.ticketGroupBy === 'supermarket' ? (
          <div className="space-y-5">
            {selected.map((sId) => {
              const sObj = SUPERMARKETS[sId];
              const sItems = sortRows(buyableItems.filter((i) => i.superId === sId));
              const sManual = sortRows(
                state.manualItems.filter(
                  (m) => (selected.includes(m.supermarket) ? m.supermarket : selected[0]) === sId
                )
              );
              if (!sItems.length && !sManual.length) return null;
              const subTotal =
                sItems.reduce((a, b) => a + b.lineTotal, 0) +
                sManual.reduce((a, b) => a + (b.price || 0), 0);

              return (
                <div key={sId} className="drop-shadow-xs">
                  <div className="receipt-edge-top" />
                  <div className="bg-white px-5 py-4">
                    <div className="flex items-center justify-between border-b-2 border-dashed border-stone-200 pb-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3 h-8 rounded-full shrink-0"
                          style={{ backgroundColor: sObj.color }}
                          aria-hidden="true"
                        />
                        <div>
                          <div className="font-mono font-bold text-base uppercase text-stone-900">
                            {sObj.name}
                          </div>
                          <div className="text-xs text-stone-500">
                            {sItems.length + sManual.length} productos · {sObj.brand}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono tabular-nums font-extrabold text-lg text-stone-900">
                        {formatEur(subTotal)}
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      {sItems.map(renderTicketRow)}
                      {sManual.map(renderManualRow)}
                    </div>
                  </div>
                  <div className="receipt-edge-bottom" />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="drop-shadow-xs">
            <div className="receipt-edge-top" />
            <div className="bg-white px-5 py-5 space-y-5">
              {AISLES.map((aisle) => {
                const aItems = sortRows(buyableItems.filter((i) => i.ing.aisle === aisle));
                const aManual = sortRows(state.manualItems.filter((m) => m.aisle === aisle));
                if (!aItems.length && !aManual.length) return null;
                return (
                  <div key={aisle}>
                    <div className="border-b border-dashed border-stone-300 pb-1.5 mb-3 text-xs font-extrabold text-[#0F7650]">
                      {aisle} ({aItems.length + aManual.length})
                    </div>
                    <div className="space-y-2.5">
                      {aItems.map(renderTicketRow)}
                      {aManual.map(renderManualRow)}
                    </div>
                  </div>
                );
              })}
              {buyableItems.length === 0 && state.manualItems.length === 0 && (
                <p className="text-sm text-stone-500 text-center py-6">
                  No hay productos pendientes de compra con este filtro.
                </p>
              )}
            </div>
            <div className="receipt-edge-bottom" />
          </div>
        )}

        {/* Pantry Items Already at Home */}
        {pantryItems.length > 0 && (
          <section className="bg-white rounded-2xl p-5 border border-dashed border-stone-300 space-y-2.5">
            <div className="text-xs font-bold text-stone-600">
              En tu despensa ({pantryItems.length}) · 0,00 €
            </div>
            <div className="divide-y divide-stone-100">
              {pantryItems.map((it) => (
                <div key={it.ingId} className="flex items-center justify-between py-2 text-xs">
                  <span className="text-stone-500 line-through">{it.ing.name}</span>
                  <button
                    type="button"
                    onClick={() => onTogglePantryItem(it.ingId)}
                    className="font-bold text-[#0F7650] bg-[#E8F5EF] hover:bg-[#d7eee3] px-2.5 py-1 rounded-lg transition-colors"
                  >
                    + Comprar
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

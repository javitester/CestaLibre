import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<'ios' | 'android'>(isIOS ? 'ios' : 'android');
  const [installing, setInstalling] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        await install();
      } finally {
        setInstalling(false);
      }
      return;
    }
    setGuideTab(isIOS ? 'ios' : 'android');
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={installing}
        aria-label="Instalar aplicación en Android o iOS"
        title="Descargar CestaLibre en tu móvil (Android / iOS)"
        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-[#E6F4EE] hover:bg-[#d5ece1] border border-[#0B6B49]/25 text-[#074C34] text-xs font-bold whitespace-nowrap shrink-0 transition-all active:scale-[0.98]"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{isInstallable ? 'Instalar app' : 'App móvil'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Instalar CestaLibre en tu dispositivo"
        >
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Icono CestaLibre"
                  className="w-12 h-12 rounded-2xl shadow-sm shrink-0"
                />
                <div>
                  <h2 className="font-display text-lg font-bold text-stone-900 leading-tight">
                    Instalar CestaLibre
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Funciona como app nativa en iOS, Android y PC
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar guía de instalación"
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInstallable && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await install();
                  if (ok) setShowGuide(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0B6B49] hover:bg-[#074C34] text-white text-sm font-bold shadow-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Instalar ahora en este dispositivo</span>
              </button>
            )}

            {/* Platform selector */}
            <div className="grid grid-cols-2 gap-1.5 bg-stone-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setGuideTab('ios')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                  guideTab === 'ios'
                    ? 'bg-white text-[#074C34] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                iPhone / iPad (iOS)
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('android')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                  guideTab === 'android'
                    ? 'bg-white text-[#074C34] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Android / Chrome
              </button>
            </div>

            {guideTab === 'ios' ? (
              <ol className="space-y-3 text-xs text-stone-700">
                <li className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#0B6B49] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-bold text-stone-900">Abre CestaLibre en Safari o Chrome</p>
                    <p className="text-stone-500">
                      Funciona tanto en Safari como en Google Chrome (iOS 16.4 o superior).
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#0B6B49] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-bold text-stone-900 flex items-center gap-1.5">
                      <span>Pulsa el botón Compartir</span>
                      <Share className="w-3.5 h-3.5 text-sky-600 inline" />
                    </p>
                    <p className="text-stone-500">
                      Está en la barra inferior de Safari (el cuadrado con la flecha hacia arriba).
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#0B6B49] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-bold text-stone-900 flex items-center gap-1.5">
                      <span>Toca &ldquo;Añadir a pantalla de inicio&rdquo;</span>
                      <PlusSquare className="w-3.5 h-3.5 text-[#0B6B49] inline" />
                    </p>
                    <p className="text-stone-500">
                      Confirma en &ldquo;Añadir&rdquo; y tendrás el icono de CestaLibre junto a tus demás apps.
                    </p>
                  </div>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-xs text-stone-700">
                <li className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#0B6B49] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-bold text-stone-900">
                      Abre CestaLibre en Google Chrome o Edge
                    </p>
                    <p className="text-stone-500">
                      {isAndroid
                        ? 'En Android puedes instalarla directamente sin pasar por Play Store.'
                        : 'Funciona tanto en móviles Android como en ordenadores con Chrome o Edge.'}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#0B6B49] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-bold text-stone-900 flex items-center gap-1.5">
                      <span>Pulsa el menú del navegador</span>
                      <MoreVertical className="w-3.5 h-3.5 text-stone-600 inline" />
                    </p>
                    <p className="text-stone-500">
                      Son los tres puntos arriba a la derecha (o el icono de pantalla con flecha en la barra de direcciones en PC).
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="w-6 h-6 rounded-full bg-[#0B6B49] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-bold text-stone-900 flex items-center gap-1.5">
                      <span>Elige &ldquo;Instalar aplicación&rdquo;</span>
                      <Smartphone className="w-3.5 h-3.5 text-[#0B6B49] inline" />
                    </p>
                    <p className="text-stone-500">
                      Aparecerá en tu pantalla de inicio a pantalla completa y lista para usar sin conexión.
                    </p>
                  </div>
                </li>
              </ol>
            )}

            <div className="flex items-start gap-2.5 rounded-xl bg-[#E8F5EF] border border-[#0B6B49]/20 p-3 text-xs text-[#074C34]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Modo sin conexión incluido:</strong> podrás consultar tus recetas y tachar el ticket en supermercados sin cobertura.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-800 text-xs font-bold transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Sin conexión — Tus menús y ticket siguen disponibles</span>
    </div>
  );
};

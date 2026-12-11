import React, { useState } from 'react';
import { Power } from 'lucide-react';
import { APPLIANCES } from '../data/catalog';
import type { ApplianceId } from '../types';

interface KitchenSceneProps {
  selected: ApplianceId[];
  onToggle: (id: ApplianceId) => void;
}

const KITCHEN_APPLIANCES: ApplianceId[] = [
  'microondas',
  'batidora',
  'airfryer',
  'induccion',
  'olla',
  'horno',
  'plancha',
];

export const KitchenScene: React.FC<KitchenSceneProps> = ({ selected, onToggle }) => {
  const [hovered, setHovered] = useState<ApplianceId | null>(null);

  const isOn = (id: ApplianceId) => selected.includes(id);
  const activeCount = KITCHEN_APPLIANCES.filter((id) => isOn(id)).length;

  return (
    <div className="space-y-4">
      {/* Interactive Illustrated Kitchen Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-stone-200/90 bg-[#1B2623] shadow-sm">
        {/* Scene caption bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#131D1A]/90 border-b border-white/10 text-xs">
          <span className="font-semibold text-emerald-100">
            Toca cada electrodoméstico en tu cocina para encenderlo o apagarlo
          </span>
          <span className="font-mono tabular-nums font-bold text-amber-300 shrink-0 ml-2">
            {activeCount}/7 encendidos
          </span>
        </div>

        <svg
          viewBox="0 0 920 460"
          className="w-full h-auto block select-none"
          role="group"
          aria-label="Cocina interactiva para elegir electrodomésticos"
        >
          <defs>
            {/* Warm kitchen lighting gradients */}
            <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#263732" />
              <stop offset="100%" stopColor="#1D2B27" />
            </linearGradient>
            <linearGradient id="tileBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2B3E38" />
              <stop offset="100%" stopColor="#21312C" />
            </linearGradient>
            <linearGradient id="counterTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EAE3D6" />
              <stop offset="100%" stopColor="#D7CCBA" />
            </linearGradient>
            <linearGradient id="cabinetWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2F4A41" />
              <stop offset="100%" stopColor="#223830" />
            </linearGradient>
            <linearGradient id="upperCab" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#355248" />
              <stop offset="100%" stopColor="#273F37" />
            </linearGradient>
            <radialGradient id="warmGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.62" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="burnerGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF6B2C" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#EF4444" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ovenInterior" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="microInterior" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="steelBody" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="35%" stopColor="#F8FAFC" />
              <stop offset="70%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <pattern id="subwayTile" width="44" height="22" patternUnits="userSpaceOnUse">
              <rect width="44" height="22" fill="none" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1" />
              <line x1="22" y1="0" x2="22" y2="11" stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1" />
            </pattern>
            <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background Wall & Backsplash */}
          <rect x="0" y="0" width="920" height="460" fill="url(#wallGrad)" />
          <rect x="0" y="138" width="920" height="150" fill="url(#tileBg)" />
          <rect x="0" y="138" width="920" height="150" fill="url(#subwayTile)" />

          {/* Upper Left & Right Cabinets */}
          <rect x="24" y="14" width="248" height="122" rx="8" fill="url(#upperCab)" stroke="#486B5E" strokeWidth="1.5" />
          <line x1="148" y1="14" x2="148" y2="136" stroke="#1E312B" strokeWidth="2" />
          <rect x="132" y="102" width="6" height="22" rx="3" fill="#D4AF6A" />
          <rect x="158" y="102" width="6" height="22" rx="3" fill="#D4AF6A" />

          {/* Range Hood (center) */}
          <path d="M400 0 H520 V58 L565 112 H355 L400 58 Z" fill="#1F2937" stroke="#475569" strokeWidth="1.5" />
          <rect x="355" y="112" width="210" height="14" rx="3" fill="#334155" />
          {/* Hood light glows when cooktop or pot is active */}
          {(isOn('induccion') || isOn('olla')) && (
            <polygon points="365,126 555,126 600,284 320,284" fill="#FDE68A" opacity="0.11" />
          )}

          {/* Upper Right Cabinet Housing Microwave */}
          <rect x="612" y="14" width="284" height="124" rx="8" fill="url(#upperCab)" stroke="#486B5E" strokeWidth="1.5" />

          {/* Under-cabinet warm LED strip */}
          <rect x="34" y="136" width="228" height="3" rx="1.5" fill="#FDE68A" opacity={activeCount > 0 ? 0.65 : 0.15} />
          <rect x="622" y="138" width="264" height="3" rx="1.5" fill="#FDE68A" opacity={activeCount > 0 ? 0.65 : 0.15} />

          {/* Decorative shelf herb pot (non-interactive ambience) */}
          <g opacity="0.85">
            <rect x="292" y="102" width="44" height="34" rx="4" fill="#C26D4A" />
            <circle cx="305" cy="95" r="10" fill="#22C55E" />
            <circle cx="318" cy="90" r="12" fill="#16A34A" />
            <circle cx="326" cy="97" r="9" fill="#4ADE80" />
          </g>

          {/* Lower Base Cabinets */}
          <rect x="0" y="294" width="920" height="166" fill="url(#cabinetWood)" />
          {/* Left drawer unit */}
          <rect x="26" y="310" width="286" height="62" rx="6" fill="#284239" stroke="#3F6054" strokeWidth="1.5" />
          <rect x="136" y="338" width="66" height="6" rx="3" fill="#D4AF6A" />
          <rect x="26" y="382" width="286" height="62" rx="6" fill="#284239" stroke="#3F6054" strokeWidth="1.5" />
          <rect x="136" y="410" width="66" height="6" rx="3" fill="#D4AF6A" />
          {/* Right drawer unit */}
          <rect x="608" y="310" width="286" height="62" rx="6" fill="#284239" stroke="#3F6054" strokeWidth="1.5" />
          <rect x="718" y="338" width="66" height="6" rx="3" fill="#D4AF6A" />
          <rect x="608" y="382" width="286" height="62" rx="6" fill="#284239" stroke="#3F6054" strokeWidth="1.5" />
          <rect x="718" y="410" width="66" height="6" rx="3" fill="#D4AF6A" />

          {/* Countertop slab */}
          <rect x="0" y="280" width="920" height="16" fill="url(#counterTop)" />
          <rect x="0" y="295" width="920" height="3" fill="#B6A891" />

          {/* ============================================================== */}
          {/* 1. MICROONDAS (Upper Right Alcove)                             */}
          {/* ============================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={isOn('microondas')}
            aria-label="Microondas"
            onClick={() => onToggle('microondas')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('microondas')}
            onMouseEnter={() => setHovered('microondas')}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer transition-all duration-200 focus:outline-none"
            style={{
              opacity: isOn('microondas') ? 1 : 0.48,
              filter: isOn('microondas') ? 'none' : 'saturate(0.35) brightness(0.75)',
            }}
          >
            {isOn('microondas') && (
              <ellipse cx="754" cy="78" rx="124" ry="62" fill="url(#warmGlow)" />
            )}
            <rect
              x="646"
              y="28"
              width="216"
              height="96"
              rx="10"
              fill="#1E293B"
              stroke={hovered === 'microondas' ? '#FBBF24' : isOn('microondas') ? '#34D399' : '#475569'}
              strokeWidth={hovered === 'microondas' || isOn('microondas') ? '2.5' : '1.5'}
            />
            {/* Window */}
            <rect
              x="660"
              y="40"
              width="136"
              height="72"
              rx="6"
              fill={isOn('microondas') ? 'url(#microInterior)' : '#0F172A'}
              stroke="#334155"
              strokeWidth="2"
            />
            {isOn('microondas') && (
              <>
                <ellipse cx="728" cy="100" rx="34" ry="5" fill="#78350F" opacity="0.45" />
                <path d="M708 98 Q728 74 748 98 Z" fill="#FFFFFF" opacity="0.85" />
                <path d="M718 72 Q721 62 718 54 M734 72 Q737 62 734 54" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              </>
            )}
            {/* Control panel */}
            <rect x="806" y="42" width="44" height="22" rx="4" fill="#0F172A" />
            <text
              x="828"
              y="57"
              textAnchor="middle"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fill={isOn('microondas') ? '#4ADE80' : '#475569'}
            >
              {isOn('microondas') ? '02:00' : '--:--'}
            </text>
            <circle cx="828" cy="84" r="10" fill="#334155" stroke={isOn('microondas') ? '#34D399' : '#475569'} strokeWidth="1.5" />
            <circle cx="828" cy="104" r="4" fill={isOn('microondas') ? '#F59E0B' : '#475569'} />
            {/* Label tag */}
            <g transform="translate(754, 134)">
              <rect x="-46" y="-10" width="92" height="20" rx="10" fill={isOn('microondas') ? '#0F7650' : '#334155'} />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Microondas
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* 2. BATIDORA / ROBOT (Left Counter)                             */}
          {/* ============================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={isOn('batidora')}
            aria-label="Batidora o Robot"
            onClick={() => onToggle('batidora')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('batidora')}
            onMouseEnter={() => setHovered('batidora')}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer transition-all duration-200 focus:outline-none"
            style={{
              opacity: isOn('batidora') ? 1 : 0.45,
              filter: isOn('batidora') ? 'none' : 'saturate(0.3) brightness(0.75)',
            }}
          >
            {isOn('batidora') && <circle cx="96" cy="212" r="70" fill="url(#warmGlow)" />}
            {/* Pitcher */}
            <path
              d="M66 164 L126 164 L118 232 L74 232 Z"
              fill={isOn('batidora') ? '#ECFDF5' : '#475569'}
              fillOpacity={isOn('batidora') ? '0.88' : '0.45'}
              stroke={hovered === 'batidora' ? '#FBBF24' : '#94A3B8'}
              strokeWidth="2.2"
            />
            {/* Smooth green/gold smoothie swirl inside when ON */}
            {isOn('batidora') && (
              <path
                d="M72 200 Q96 188 120 200 L117 230 L75 230 Z"
                fill="#10B981"
                opacity="0.78"
              />
            )}
            {/* Lid */}
            <rect x="62" y="155" width="68" height="10" rx="5" fill="#1E293B" />
            <rect x="85" y="148" width="22" height="8" rx="4" fill="#334155" />
            {/* Handle */}
            <path d="M124 174 C142 174 142 216 120 218" fill="none" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            {/* Motor Base */}
            <path
              d="M64 232 H128 L134 280 H58 Z"
              fill={isOn('batidora') ? '#0F7650' : '#334155'}
              stroke={hovered === 'batidora' ? '#FBBF24' : '#1E293B'}
              strokeWidth="2"
            />
            <circle
              cx="96"
              cy="257"
              r="11"
              fill="#0F172A"
              stroke={isOn('batidora') ? '#FBBF24' : '#64748B'}
              strokeWidth="2.2"
            />
            <circle cx="96" cy="257" r="4" fill={isOn('batidora') ? '#4ADE80' : '#475569'} />
            <g transform="translate(96, 298)">
              <rect x="-42" y="-10" width="84" height="20" rx="10" fill={isOn('batidora') ? '#0F7650' : '#334155'} />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Batidora
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* 3. FREIDORA DE AIRE / AIRFRYER (Left-Center Counter)           */}
          {/* ============================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={isOn('airfryer')}
            aria-label="Freidora de aire"
            onClick={() => onToggle('airfryer')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('airfryer')}
            onMouseEnter={() => setHovered('airfryer')}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer transition-all duration-200 focus:outline-none"
            style={{
              opacity: isOn('airfryer') ? 1 : 0.45,
              filter: isOn('airfryer') ? 'none' : 'saturate(0.3) brightness(0.75)',
            }}
          >
            {isOn('airfryer') && <circle cx="236" cy="222" r="76" fill="url(#warmGlow)" />}
            {/* Body */}
            <rect
              x="184"
              y="168"
              width="104"
              height="112"
              rx="24"
              fill="#1E293B"
              stroke={hovered === 'airfryer' ? '#FBBF24' : isOn('airfryer') ? '#34D399' : '#475569'}
              strokeWidth={hovered === 'airfryer' || isOn('airfryer') ? '2.5' : '1.5'}
            />
            {/* Top digital display */}
            <rect x="204" y="180" width="64" height="26" rx="8" fill="#090F17" />
            <text
              x="236"
              y="198"
              textAnchor="middle"
              fontSize="12"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fill={isOn('airfryer') ? '#FBBF24' : '#475569'}
            >
              {isOn('airfryer') ? '200°C' : 'OFF'}
            </text>
            {/* Basket seam */}
            <line x1="186" y1="226" x2="286" y2="226" stroke="#334155" strokeWidth="2" />
            {/* Basket handle */}
            <rect x="228" y="236" width="16" height="34" rx="8" fill={isOn('airfryer') ? '#F59E0B' : '#475569'} />
            <circle cx="236" cy="215" r="3.5" fill={isOn('airfryer') ? '#4ADE80' : '#475569'} />
            <g transform="translate(236, 298)">
              <rect x="-42" y="-10" width="84" height="20" rx="10" fill={isOn('airfryer') ? '#0F7650' : '#334155'} />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Airfryer
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* 4. VITROCERÁMICA / INDUCCIÓN (Center Left Burner + Skillet)    */}
          {/* ============================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={isOn('induccion')}
            aria-label="Vitrocerámica o Inducción"
            onClick={() => onToggle('induccion')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('induccion')}
            onMouseEnter={() => setHovered('induccion')}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer transition-all duration-200 focus:outline-none"
            style={{
              opacity: isOn('induccion') ? 1 : 0.48,
              filter: isOn('induccion') ? 'none' : 'saturate(0.3) brightness(0.78)',
            }}
          >
            {/* Cooktop base glass */}
            <rect
              x="336"
              y="273"
              width="248"
              height="10"
              rx="4"
              fill="#0F172A"
              stroke={hovered === 'induccion' ? '#FBBF24' : '#334155'}
              strokeWidth="1.5"
            />
            {/* Glowing induction burner ring */}
            {isOn('induccion') && (
              <>
                <ellipse cx="408" cy="274" rx="50" ry="12" fill="url(#burnerGlow)" />
                <ellipse cx="408" cy="274" rx="34" ry="5" fill="#F97316" opacity="0.9" />
              </>
            )}
            {/* Skillet / Sartén */}
            <path
              d="M362 252 H454 L446 272 H370 Z"
              fill="#1E293B"
              stroke={hovered === 'induccion' ? '#FBBF24' : '#64748B'}
              strokeWidth="2"
            />
            {/* Handle */}
            <line x1="364" y1="258" x2="322" y2="248" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
            {/* Steam when ON */}
            {isOn('induccion') && (
              <g stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.85">
                <path d="M392 242 Q386 226 394 212" />
                <path d="M410 240 Q416 222 408 206" />
                <path d="M428 242 Q422 226 430 214" />
              </g>
            )}
            <g transform="translate(394, 298)">
              <rect x="-50" y="-10" width="100" height="20" rx="10" fill={isOn('induccion') ? '#0F7650' : '#334155'} />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Inducción
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* 5. OLLA / OLLA EXPRESS (Center Right Burner)                   */}
          {/* ============================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={isOn('olla')}
            aria-label="Olla u Olla express"
            onClick={() => onToggle('olla')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('olla')}
            onMouseEnter={() => setHovered('olla')}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer transition-all duration-200 focus:outline-none"
            style={{
              opacity: isOn('olla') ? 1 : 0.45,
              filter: isOn('olla') ? 'none' : 'saturate(0.3) brightness(0.75)',
            }}
          >
            {isOn('olla') && (
              <>
                <circle cx="524" cy="232" r="68" fill="url(#warmGlow)" />
                <ellipse cx="524" cy="274" rx="44" ry="10" fill="url(#burnerGlow)" />
              </>
            )}
            {/* Pot handles */}
            <rect x="468" y="220" width="18" height="10" rx="5" fill="#1E293B" />
            <rect x="562" y="220" width="18" height="10" rx="5" fill="#1E293B" />
            {/* Stainless pot body */}
            <rect
              x="480"
              y="210"
              width="88"
              height="63"
              rx="10"
              fill="url(#steelBody)"
              stroke={hovered === 'olla' ? '#FBBF24' : '#475569'}
              strokeWidth="2"
            />
            {/* Lid + Pressure valve */}
            <path d="M476 212 Q524 196 572 212 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
            <rect x="515" y="192" width="18" height="10" rx="4" fill={isOn('olla') ? '#D97706' : '#475569'} />
            {/* Warm steam wisps when ON */}
            {isOn('olla') && (
              <g stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9">
                <path d="M518 186 Q510 170 520 156" />
                <path d="M530 184 Q538 166 528 152" />
              </g>
            )}
            <g transform="translate(528, 298)">
              <rect x="-36" y="-10" width="72" height="20" rx="10" fill={isOn('olla') ? '#0F7650' : '#334155'} />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Olla
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* 6. HORNO (Built-in Center Below Cooktop)                       */}
          {/* ============================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={isOn('horno')}
            aria-label="Horno"
            onClick={() => onToggle('horno')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('horno')}
            onMouseEnter={() => setHovered('horno')}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer transition-all duration-200 focus:outline-none"
            style={{
              opacity: isOn('horno') ? 1 : 0.48,
              filter: isOn('horno') ? 'none' : 'saturate(0.35) brightness(0.75)',
            }}
          >
            <rect
              x="338"
              y="310"
              width="244"
              height="138"
              rx="10"
              fill="#1E293B"
              stroke={hovered === 'horno' ? '#FBBF24' : isOn('horno') ? '#34D399' : '#475569'}
              strokeWidth={hovered === 'horno' || isOn('horno') ? '2.5' : '1.5'}
            />
            {/* Top knobs bar */}
            <circle cx="372" cy="326" r="6" fill="#475569" stroke={isOn('horno') ? '#FBBF24' : '#64748B'} strokeWidth="1.5" />
            <circle cx="396" cy="326" r="6" fill="#475569" stroke={isOn('horno') ? '#FBBF24' : '#64748B'} strokeWidth="1.5" />
            <rect x="430" y="318" width="60" height="16" rx="4" fill="#090F17" />
            <text
              x="460"
              y="330"
              textAnchor="middle"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fill={isOn('horno') ? '#FBBF24' : '#475569'}
            >
              {isOn('horno') ? '190°C' : 'OFF'}
            </text>
            <circle cx="524" cy="326" r="6" fill="#475569" />
            <circle cx="548" cy="326" r="6" fill="#475569" />
            {/* Handle */}
            <rect x="364" y="343" width="192" height="7" rx="3.5" fill="#CBD5E1" />
            {/* Oven glass window */}
            <rect
              x="364"
              y="358"
              width="192"
              height="74"
              rx="8"
              fill={isOn('horno') ? 'url(#ovenInterior)' : '#0F172A'}
              stroke="#334155"
              strokeWidth="2"
              filter={isOn('horno') ? 'url(#softGlow)' : undefined}
            />
            {/* Baking rack & roast silhouette inside */}
            <line x1="376" y1="406" x2="544" y2="406" stroke="#1E293B" strokeWidth="3" opacity="0.65" />
            {isOn('horno') && (
              <path d="M424 405 Q460 374 496 405 Z" fill="#92400E" opacity="0.7" />
            )}
            <g transform="translate(460, 444)">
              <rect x="-36" y="-10" width="72" height="20" rx="10" fill={isOn('horno') ? '#0F7650' : '#334155'} />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Horno
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* 7. PLANCHA / TOSTADORA (Right Counter)                         */}
          {/* ============================================================== */}
          <g
            role="button"
            tabIndex={0}
            aria-pressed={isOn('plancha')}
            aria-label="Plancha o Tostadora"
            onClick={() => onToggle('plancha')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onToggle('plancha')}
            onMouseEnter={() => setHovered('plancha')}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer transition-all duration-200 focus:outline-none"
            style={{
              opacity: isOn('plancha') ? 1 : 0.45,
              filter: isOn('plancha') ? 'none' : 'saturate(0.3) brightness(0.75)',
            }}
          >
            {isOn('plancha') && <circle cx="754" cy="236" r="76" fill="url(#warmGlow)" />}
            {/* Warm golden toast slices popping up when ON */}
            <path
              d="M694 226 C694 202 742 202 742 226 Z"
              fill={isOn('plancha') ? '#F59E0B' : '#64748B'}
              stroke={isOn('plancha') ? '#B45309' : '#475569'}
              strokeWidth="2"
            />
            <path
              d="M754 226 C754 202 802 202 802 226 Z"
              fill={isOn('plancha') ? '#FBBF24' : '#64748B'}
              stroke={isOn('plancha') ? '#B45309' : '#475569'}
              strokeWidth="2"
            />
            {/* Toaster / Griddle body */}
            <rect
              x="676"
              y="224"
              width="148"
              height="56"
              rx="14"
              fill="url(#steelBody)"
              stroke={hovered === 'plancha' ? '#FBBF24' : isOn('plancha') ? '#34D399' : '#475569'}
              strokeWidth={hovered === 'plancha' || isOn('plancha') ? '2.5' : '1.5'}
            />
            {/* Lever */}
            <rect x="824" y="242" width="12" height="10" rx="4" fill="#1E293B" />
            {/* Heat indicator */}
            <circle cx="702" cy="256" r="5" fill={isOn('plancha') ? '#EF4444' : '#64748B'} />
            <rect x="722" y="248" width="76" height="14" rx="7" fill="#1E293B" opacity="0.2" />
            <g transform="translate(754, 298)">
              <rect x="-56" y="-10" width="112" height="20" rx="10" fill={isOn('plancha') ? '#0F7650' : '#334155'} />
              <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                Plancha/Tost.
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Accessible Quick-Toggle Strip below the illustrated kitchen */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {KITCHEN_APPLIANCES.map((id) => {
          const info = APPLIANCES[id];
          const active = isOn(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => onToggle(id)}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              className={`flex flex-col items-center justify-center p-2.5 min-h-[60px] rounded-xl border text-center transition-all ${
                active
                  ? 'border-[#0F7650] bg-[#E8F5EF] text-[#0F7650] shadow-xs'
                  : 'border-stone-200 bg-stone-50 text-stone-400 hover:text-stone-600'
              }`}
            >
              <div className="flex items-center gap-1 text-xs font-bold whitespace-nowrap">
                <Power className={`w-3 h-3 shrink-0 ${active ? 'text-[#0F7650]' : 'text-stone-400'}`} />
                <span>{info.short}</span>
              </div>
              <span className="text-[11px] font-medium mt-0.5">
                {active ? 'Encendido' : 'Apagado'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

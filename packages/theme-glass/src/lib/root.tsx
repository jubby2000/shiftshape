'use client';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ThemeOptions } from '@shapeshift/core';
import { displacementMap, type DisplacementSpec } from './displacement';
import { GlassContext, specId } from './glass';

/** SVG backdrop-filter is honoured by Chromium only (Chrome, Edge, Electron...). */
function supportsRefraction(): boolean {
  const ua = navigator.userAgent;
  return /Chrome\//.test(ua) && !/Firefox|FxiOS/.test(ua);
}

function RefractionFilter({ spec }: { spec: DisplacementSpec }) {
  const m = useMemo(() => displacementMap(spec), [spec]);
  if (!m.href) return null;
  return (
    <filter
      id={specId(spec)}
      x={0}
      y={0}
      width={spec.w}
      height={spec.h}
      filterUnits="userSpaceOnUse"
      primitiveUnits="userSpaceOnUse"
      colorInterpolationFilters="sRGB"
    >
      <feImage href={m.href} x={0} y={0} width={spec.w} height={spec.h} preserveAspectRatio="none" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale={m.scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

/**
 * Theme Root. Hosts the shared Liquid Glass SVG filter defs (one per element
 * size, registered on demand by useGlass) and marks the subtree
 * `data-gl-refract` when the browser can refract.
 */
export function GlassRoot({ children, options }: { children: ReactNode; options: Required<ThemeOptions> }) {
  const [specs, setSpecs] = useState<Record<string, DisplacementSpec>>({});
  const [refract, setRefract] = useState(false);
  useEffect(() => setRefract(supportsRefraction()), []);

  const register = useCallback((spec: DisplacementSpec) => {
    const id = specId(spec);
    setSpecs((cur) => (cur[id] ? cur : { ...cur, [id]: spec }));
    return id;
  }, []);
  const ctx = useMemo(() => (refract ? { register } : null), [refract, register]);
  const filters = options.glass === 'liquid' && refract ? Object.values(specs) : [];

  return (
    <GlassContext.Provider value={ctx}>
      <div style={{ display: 'contents' }} data-gl-refract={refract && options.glass === 'liquid' ? '' : undefined}>
        {filters.length > 0 && (
          <svg aria-hidden width={0} height={0} style={{ position: 'absolute', pointerEvents: 'none' }} focusable="false">
            <defs>
              {filters.map((s) => (
                <RefractionFilter key={specId(s)} spec={s} />
              ))}
            </defs>
          </svg>
        )}
        {children}
      </div>
    </GlassContext.Provider>
  );
}

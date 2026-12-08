import type { ReactNode } from 'react';

/**
 * Material Symbols Rounded (weight 400, FILL 0, 960 grid) paths needed by the text-input and
 * pickers groups that icons.tsx does not export. Same source as icons.tsx (@material-symbols/svg-400).
 */
function icon(d: string, mirror = false) {
  return function Icon({ size = 24 }: { size?: number }): ReactNode {
    return (
      <svg className={mirror ? 'material-icon material-icon-mirror' : 'material-icon'} width={size} height={size} viewBox="0 -960 960 960" fill="currentColor" aria-hidden focusable="false">
        <path d={d} />
      </svg>
    );
  };
}

export const RemoveIcon = icon('M240-440q-17 0-28.5-11.5T200-480q0-17 11.5-28.5T240-520h480q17 0 28.5 11.5T760-480q0 17-11.5 28.5T720-440H240Z');
/** arrow_drop_down: filled triangle used by the M3 month / year selector. */
export const ArrowDropDownIcon = icon('M480-360 280-559h400L480-360Z');

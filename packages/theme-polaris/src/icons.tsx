'use client';
import type { ComponentType, ReactNode } from 'react';
import type { IconName, Theme } from '@shiftshape/core';

/*
 * Polaris icon set, drawn here. Polaris Icons (polaris.shopify.com/icons) are 20x20 glyphs that
 * read as ~1.5px lines with round ends and a slightly soft geometry; these follow that grid
 * (20px viewBox, 1.5px stroke, round caps and joins, 2px safe margin), not Polaris' paths.
 * Colour is currentColor. Directional ones carry .polaris-icon--dir so RTL mirrors them.
 */
function make(children: ReactNode, dir = false): ComponentType<{ size?: number }> {
  return function PolarisIcon({ size = 20 }) {
    return (
      <svg
        viewBox="0 0 20 20"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        focusable="false"
        className={dir ? 'polaris-icon polaris-icon--dir' : 'polaris-icon'}
        style={{ flex: 'none', display: 'block' }}
      >
        {children}
      </svg>
    );
  };
}

const dot = (cx: number, cy: number) => <circle cx={cx} cy={cy} r="0.75" fill="currentColor" stroke="none" />;

export const icons: Theme['icons'] = {
  add: make(<path d="M10 4.5v11M4.5 10h11" />),
  close: make(<path d="M5 5l10 10M15 5L5 15" />),
  check: make(<path d="M4.5 10.5l3.5 3.5 7.5-8" />),
  chevronDown: make(<path d="M5.5 8l4.5 4.5L14.5 8" />),
  chevronUp: make(<path d="M5.5 12L10 7.5 14.5 12" />),
  chevronStart: make(<path d="M12 5.5L7.5 10l4.5 4.5" />, true),
  chevronEnd: make(<path d="M8 5.5l4.5 4.5L8 14.5" />, true),
  search: make(
    <>
      <circle cx="9" cy="9" r="5" />
      <path d="M12.8 12.8L16.5 16.5" />
    </>,
  ),
  calendar: make(
    <>
      <rect x="3.5" y="4.5" width="13" height="12" rx="2" />
      <path d="M3.5 8.5h13M7 3v3M13 3v3" />
    </>,
  ),
  clock: make(
    <>
      <circle cx="10" cy="10" r="6.5" />
      <path d="M10 6.5V10l2.5 1.5" />
    </>,
  ),
  menu: make(<path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13" />),
  more: make(
    <>
      <circle cx="4.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="10" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
    </>,
  ),
  settings: make(
    <>
      <circle cx="10" cy="10" r="2.5" />
      <path d="M8.6 3.2h2.8l.5 1.9 1.4.8 1.9-.6 1.4 2.4-1.4 1.4v1.7l1.4 1.4-1.4 2.4-1.9-.6-1.4.8-.5 1.9H8.6l-.5-1.9-1.4-.8-1.9.6-1.4-2.4 1.4-1.4V8.8L3.4 7.4l1.4-2.4 1.9.6 1.4-.8z" />
    </>,
  ),
  home: make(<path d="M3.5 9.5L10 3.5l6.5 6M5 8.5v7.5h3.5v-4h3v4H15V8.5" />),
  person: make(
    <>
      <circle cx="10" cy="7" r="3" />
      <path d="M4 16.5c.5-3 3-4.5 6-4.5s5.5 1.5 6 4.5" />
    </>,
  ),
  heart: make(<path d="M10 16.5S3.5 12.7 3.5 8.3A3.3 3.3 0 0 1 10 7a3.3 3.3 0 0 1 6.5 1.3c0 4.400-6.500 8.200-6.500 8.200z" />),
  star: make(<path d="M10 3.2l2.1 4.3 4.7.7-3.4 3.3.8 4.700L10 13.900l-4.200 2.300.8-4.700-3.400-3.300 4.700-.7z" />),
  share: make(
    <>
      <path d="M10 12V3.500M6.500 6.800L10 3.500l3.500 3.300" />
      <path d="M5 10.500v4a1.500 1.500 0 0 0 1.500 1.500h7a1.500 1.500 0 0 0 1.500-1.500v-4" />
    </>,
  ),
  trash: make(
    <>
      <path d="M4 5.500h12M8 5.500V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.500" />
      <path d="M5.500 5.500l.7 10a1.500 1.500 0 0 0 1.500 1.400h4.600a1.500 1.500 0 0 0 1.500-1.400l.7-10M8.500 9v4.500M11.500 9v4.500" />
    </>,
  ),
  edit: make(<path d="M3.500 16.500l.8-3.600L13.500 3.700a1.600 1.600 0 0 1 2.300 0l.5.5a1.600 1.600 0 0 1 0 2.300L7.100 15.700zM12 5.200l2.800 2.800" />),
  info: make(
    <>
      <circle cx="10" cy="10" r="6.500" />
      <path d="M10 9.200v4" />
      {dot(10, 6.600)}
    </>,
  ),
  warning: make(
    <>
      <path d="M10 3.500l7 12.200H3z" />
      <path d="M10 8v3.500" />
      {dot(10, 13.600)}
    </>,
  ),
  error: make(
    <>
      <circle cx="10" cy="10" r="6.500" />
      <path d="M10 6.500v4" />
      {dot(10, 13.100)}
    </>,
  ),
  success: make(
    <>
      <circle cx="10" cy="10" r="6.500" />
      <path d="M7 10.200l2.200 2.200L13.200 7.800" />
    </>,
  ),
  mail: make(
    <>
      <rect x="3" y="4.500" width="14" height="11" rx="2" />
      <path d="M3.500 6.500L10 11l6.500-4.500" />
    </>,
  ),
  folder: make(<path d="M3 6a1.500 1.500 0 0 1 1.500-1.500h3.200l1.600 1.800h5.700A1.500 1.500 0 0 1 17 7.800V14a1.500 1.500 0 0 1-1.500 1.500h-11A1.500 1.500 0 0 1 3 14z" />),
  file: make(<path d="M5.500 3h5.500l3.500 3.500V15.500A1.500 1.500 0 0 1 13 17H5.500A1.500 1.500 0 0 1 4 15.500v-11A1.500 1.500 0 0 1 5.500 3zM11 3v3.500h3.500M7 10.500h5M7 13.500h5" />),
  bell: make(<path d="M5 14.500V9a5 5 0 0 1 10 0v5.500l1 1H4zM8.500 17.500h3" />),
  bold: make(<path d="M6 4h4.200a2.800 2.800 0 0 1 0 5.600H6zM6 9.600h4.800a2.800 2.800 0 0 1 0 5.600H6z" />),
  italic: make(<path d="M8 4h6M6 16h6M11.500 4L8.500 16" />),
  underline: make(<path d="M6 4v5.500a4 4 0 0 0 8 0V4M4.500 16.500h11" />),
  copy: make(
    <>
      <rect x="7" y="7" width="9" height="9" rx="1.800" />
      <path d="M13 7V5.300A1.800 1.800 0 0 0 11.200 3.500H5.300A1.800 1.800 0 0 0 3.500 5.300v5.900A1.800 1.800 0 0 0 5.300 13H7" />
    </>,
  ),
  download: make(<path d="M10 3.500v9M6.500 9.500L10 13l3.500-3.500M4 15.500h12" />),
  upload: make(<path d="M10 12.5v-9M6.5 7L10 3.5 13.5 7M4 15.5h12" />),
  sun: make(
    <>
      <circle cx={10} cy={10} r={3.25} />
      <path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1.06 1.06M14.24 14.24l1.06 1.06M4.7 15.3l1.06-1.06M14.24 5.76l1.06-1.06" />
    </>,
  ),
  moon: make(<path d="M16.5 11.8A6.75 6.75 0 1 1 8.2 3.5a5.4 5.4 0 0 0 8.3 8.3z" />),
  arrowUp: make(<path d="M10 16.5v-13M5 8.5l5-5 5 5" />),
  arrowDown: make(<path d="M10 3.5v13M5 11.5l5 5 5-5" />),
  filter: make(<path d="M3.500 5h13L11.500 11v4.500l-3 1.500V11z" />),
};

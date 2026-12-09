'use client';
import { TypeGlossary } from '../DocsParts';

/** Shared types referenced by the props tables. Generated from source. */
export default function TypesDoc() {
  return (
    <div className="max-w-3xl">
      <p className="mb-6 max-w-prose text-[14px] opacity-80">
        Types used across component props. Generated from packages/core/src/contract.ts and layout.tsx.
      </p>
      <TypeGlossary />
    </div>
  );
}

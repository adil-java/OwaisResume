// True on devices with a real mouse/trackpad. Cursor-driven effects
// (custom cursor, magnetic buttons, tilt) are skipped on touch screens.
export const finePointer =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

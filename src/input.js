// SPDX-License-Identifier: MIT
// Keyboard binding helper. Maps physical key codes to the controller's input
// object; the browser game loop just calls `controller.update(dt, keyboard.input)`.

import { EMPTY_INPUT } from './controller.js';

export const DEFAULT_KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  KeyZ: 'jump',
  KeyJ: 'jump',
  ShiftLeft: 'run',
  ShiftRight: 'run',
  KeyX: 'sprint',
};

const PREVENT = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);

/**
 * @param {EventTarget} target usually `window`
 * @param {Record<string,string>} keymap
 * @returns {{ input: object, isDown: (action: string) => boolean, reset: () => void, destroy: () => void }}
 */
export function createKeyboardInput(target = globalThis, keymap = DEFAULT_KEYMAP) {
  const input = { ...EMPTY_INPUT };
  const held = new Set();

  const onKeyDown = (event) => {
    const action = keymap[event.code];
    if (!action) return;
    if (PREVENT.has(event.code)) event.preventDefault?.();
    held.add(action);
    input[action] = true;
  };
  const onKeyUp = (event) => {
    const action = keymap[event.code];
    if (!action) return;
    held.delete(action);
    input[action] = false;
  };
  const onBlur = () => {
    held.clear();
    for (const key of Object.keys(input)) input[key] = false;
  };

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);

  return {
    input,
    isDown: (action) => held.has(action),
    reset: onBlur,
    destroy() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('blur', onBlur);
    },
  };
}

/** Map pointer/touch buttons onto the same input object (for mobile demos). */
export function bindButton(element, input, action) {
  const onDown = (event) => {
    event.preventDefault();
    input[action] = true;
  };
  const onUp = (event) => {
    event.preventDefault();
    input[action] = false;
  };
  element.addEventListener('pointerdown', onDown);
  element.addEventListener('pointerup', onUp);
  element.addEventListener('pointerleave', onUp);
  return () => {
    element.removeEventListener('pointerdown', onDown);
    element.removeEventListener('pointerup', onUp);
    element.removeEventListener('pointerleave', onUp);
  };
}

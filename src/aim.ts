import type { AngleLimit } from './math.ts';

export function stepAngle(angle: number, delta: number, limit: AngleLimit) {
  const value = Math.min(limit, Math.max(0, angle + delta));
  // Drop floating-point addition noise in the editable decimal display.
  return Number(value.toPrecision(15));
}

export function bindStepper(button: HTMLButtonElement, adjust: (step: number) => boolean) {
  let activePointer: number | undefined;
  let timer: number | undefined;
  let repeated = false;

  function stop() {
    window.clearTimeout(timer);
    activePointer = undefined;
    button.removeAttribute('data-held');
  }

  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || button.disabled) return;
    stop();
    repeated = false;
    activePointer = event.pointerId;
    button.setPointerCapture(event.pointerId);
    button.setAttribute('data-held', '');

    let ticks = 0;
    const repeat = () => {
      repeated = true;
      const step = ticks < 4 ? 1 : ticks < 9 ? 2 : 5;
      if (!adjust(step)) {
        stop();
        return;
      }
      ticks++;
      timer = window.setTimeout(repeat, ticks < 4 ? 105 : ticks < 9 ? 80 : 55);
    };
    timer = window.setTimeout(repeat, 290);
  });

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    button.addEventListener(type, event => {
      if (activePointer === event.pointerId) stop();
    });
  }
  button.addEventListener('click', event => {
    if (event.detail === 0 || !repeated) adjust(event.shiftKey ? 5 : 1);
  });
  window.addEventListener('blur', stop);
  return stop;
}

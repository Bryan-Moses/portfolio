import { progressAt, textAt } from './progress';

/** Follows the scroll through the steps, for whatever is drawing the stack. */
export function followSteps(root, steps, reducedMotion) {
  let top = 0;
  let bottom = 0;
  let holds = [];

  return {
    measure() {
      const box = root.getBoundingClientRect();
      top = box.top + window.scrollY;
      bottom = top + box.height;
      // The text is sticky inside its step: it stands still from when it reaches its resting
      // place until the end of the step catches up with it.
      holds = steps.map((step) => {
        const text = step.firstElementChild;
        const css = getComputedStyle(step);
        const start = step.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(text).top);
        const from = start + parseFloat(css.paddingTop);
        return [from, Math.max(from, start + step.offsetHeight - parseFloat(css.paddingBottom) - text.offsetHeight)];
      });
    },
    isVisible: () => window.scrollY < bottom && window.scrollY + window.innerHeight > top,
    progress: () => progressAt(window.scrollY, top - window.innerHeight, holds),
    showText() {
      if (reducedMotion) return;
      steps.forEach((step, i) => step.firstElementChild.style.setProperty('--show', textAt(window.scrollY, i, holds).toFixed(3)));
    },
    dispose() {
      for (const step of steps) step.firstElementChild.style.removeProperty('--show');
    },
  };
}

import { useEffect, useRef } from 'react';

// Returns a ref for a button or link that leans a few pixels towards the pointer while it hovers ("magnetic" button).
// Only for a fine pointer (mouse / trackpad) and when the visitor has not asked for reduced motion.
export function useMagnetic(strength = 0.22, maxShift = 8) {
  const ref = useRef(null);

  useEffect(function () {
    const node = ref.current;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (node && canHover && !reduced) {
      function onMove(event) {
        const rect = node.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * strength;
        const y = (event.clientY - rect.top - rect.height / 2) * strength;
        node.style.translate = `${Math.max(-maxShift, Math.min(maxShift, x)).toFixed(1)}px ${Math.max(-maxShift, Math.min(maxShift, y)).toFixed(1)}px`;
      }
      function onLeave() {
        node.style.translate = '';
      }
      node.classList.add('is-magnetic');
      node.addEventListener('pointermove', onMove);
      node.addEventListener('pointerleave', onLeave);
      return function () {
        node.removeEventListener('pointermove', onMove);
        node.removeEventListener('pointerleave', onLeave);
        node.classList.remove('is-magnetic');
        node.style.translate = '';
      };
    } else {
      // touch screen, reduced motion or not mounted: the button stays still
      return undefined;
    }
  }, [strength, maxShift]);

  return ref;
}

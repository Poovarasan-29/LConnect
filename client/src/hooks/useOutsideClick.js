import { useEffect, useRef } from 'react';

/**
 * Closes a floating element when the learner clicks anywhere else or presses Escape.
 */
export default function useOutsideClick(onClose, active = true) {
  const ref = useRef(null);

  useEffect(() => {
    if (!active) return undefined;

    const handlePointer = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose?.();
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('touchstart', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('touchstart', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose, active]);

  return ref;
}

import { useCallback, useEffect, useRef, useState } from 'react';

export type OverlayScreenId =
  | 'profile'
  | 'settings'
  | 'constellation'
  | 'reveal';

/**
 * game-ui-ux Screen Stack (Rule #6: Model screens as a stack, never tangled booleans).
 * - Push for overlays, pop for Back / Escape.
 * - Saves & restores the previously focused element so keyboard/gamepad focus is never lost.
 */
export function useScreenStack() {
  const [stack, setStack] = useState<OverlayScreenId[]>([]);
  const focusReturnStackRef = useRef<Array<HTMLElement | null>>([]);

  const topScreen: OverlayScreenId | null =
    stack.length > 0 ? stack[stack.length - 1] : null;

  const isOpen = useCallback(
    (id: OverlayScreenId) => stack.includes(id),
    [stack]
  );

  const isTop = useCallback(
    (id: OverlayScreenId) => topScreen === id,
    [topScreen]
  );

  const pushScreen = useCallback((id: OverlayScreenId) => {
    setStack((prev) => {
      if (prev[prev.length - 1] === id) return prev;
      const activeEl =
        typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      focusReturnStackRef.current.push(activeEl);
      const filtered = prev.filter((item) => item !== id);
      return [...filtered, id];
    });
  }, []);

  const popScreen = useCallback(() => {
    setStack((prev) => {
      if (prev.length === 0) return prev;
      const returnEl = focusReturnStackRef.current.pop() ?? null;
      if (returnEl && returnEl.isConnected) {
        window.requestAnimationFrame(() => returnEl.focus());
      }
      return prev.slice(0, -1);
    });
  }, []);

  const closeScreen = useCallback((id: OverlayScreenId) => {
    setStack((prev) => {
      const idx = prev.lastIndexOf(id);
      if (idx === -1) return prev;
      const next = prev.filter((item) => item !== id);
      if (idx === prev.length - 1) {
        const returnEl = focusReturnStackRef.current.pop() ?? null;
        if (returnEl && returnEl.isConnected) {
          window.requestAnimationFrame(() => returnEl.focus());
        }
      }
      return next;
    });
  }, []);

  const toggleScreen = useCallback(
    (id: OverlayScreenId) => {
      if (stack.includes(id)) {
        closeScreen(id);
      } else {
        pushScreen(id);
      }
    },
    [closeScreen, pushScreen, stack]
  );

  const clearOverlays = useCallback(() => {
    setStack([]);
    const first = focusReturnStackRef.current[0] ?? null;
    focusReturnStackRef.current = [];
    if (first && first.isConnected) {
      window.requestAnimationFrame(() => first.focus());
    }
  }, []);

  return {
    stack,
    topScreen,
    hasOverlay: stack.length > 0,
    isOpen,
    isTop,
    pushScreen,
    popScreen,
    closeScreen,
    toggleScreen,
    clearOverlays,
  };
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * game-ui-ux Focus-on-Open + Focus-Trap Hook (Rules #5 & Gotchas #1–#2).
 * Guarantees a control is always focused when a modal opens and Tab cannot escape behind it.
 */
export function useModalFocusTrap(
  active: boolean,
  containerRef: React.RefObject<HTMLElement | null>,
  onEscape?: () => void
) {
  useEffect(() => {
    if (!active) return;
    const node = containerRef.current;
    if (!node) return;

    const getFocusable = () =>
      Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null
      );

    // Focus first available control on open
    const raf = window.requestAnimationFrame(() => {
      const list = getFocusable();
      if (list.length > 0 && !node.contains(document.activeElement)) {
        list[0].focus();
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onEscape) {
        e.preventDefault();
        e.stopPropagation();
        onEscape();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = getFocusable();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !node.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !node.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [active, containerRef, onEscape]);
}

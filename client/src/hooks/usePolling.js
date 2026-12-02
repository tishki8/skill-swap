import { useEffect } from 'react';

// Runs `task` now, then again `delay` ms after each run finishes. This is how
// messages refresh without WebSockets.
// WHY setTimeout instead of setInterval: on a slow network, setInterval would
// pile up overlapping requests.
// `task` must be wrapped in useCallback, otherwise polling restarts on every
// render. It receives isActive() so it can ignore a late response.
export default function usePolling(task, delay) {
  useEffect(() => {
    let active = true;
    let timer;
    const isActive = () => active;

    async function tick() {
      await task(isActive);
      if (active) timer = setTimeout(tick, delay);
    }
    tick();

    // Cleanup stops polling when leaving the page or switching conversation.
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [task, delay]);
}

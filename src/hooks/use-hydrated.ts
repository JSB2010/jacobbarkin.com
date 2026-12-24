import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Keep native fallbacks usable when the browser supports scripts but the
// JavaScript bundle is still loading or was blocked by the network.
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

"use client";

import { useSyncExternalStore } from "react";
import type { Stop } from "./stops";
import type { Trip } from "./trip";

// What we're doing, for everything on the page that shows it.
interface Ride {
  playing: boolean;
  bound: Stop | null; // The page we're going to, from the moment a link is clicked.
  look: Stop | null; // Another stop we're visiting while the page stays put.
  told: Stop | null; // The stop the homepage's caption is about.
  dragging: boolean;
  roomy: boolean; // Someone has dragged the scenery on this page, so it stays larger.
}
const parked: Ride = { playing: false, bound: null, look: null, told: null, dragging: false, roomy: false };
let ride = parked;
const listeners = new Set<() => void>();
export function setRide(change: Partial<Ride>) {
  if (Object.entries(change).every(([key, value]) => ride[key as keyof Ride] === value)) return;
  ride = { ...ride, ...change };
  listeners.forEach(listen => listen());
}
const subscribe = (listen: () => void) => {
  listeners.add(listen);
  return () => { listeners.delete(listen); };
};
export const useRide = () => useSyncExternalStore(subscribe, () => ride, () => parked);

/** The menu's own small drawing of the trip. It changes on every frame, so it skips React. */
export const menu: {
  draw?: () => void;
  last?: { trip: Trip; at: number; riding: boolean }; // `at` counts sections from the left.
} = {};

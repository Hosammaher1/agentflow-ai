import { useStore } from "zustand";
import { session } from "./session";
import { engine } from "../simulation/engine";
export const demo = engine(
  session(
    {
      getItem: (k) => localStorage.getItem(k),
      setItem: (k, v) => localStorage.setItem(k, v),
    },
    Date.now,
  ),
);
if (import.meta.hot) import.meta.hot.dispose(demo.dispose);
export function useDemo() {
  return useStore(demo.store);
}

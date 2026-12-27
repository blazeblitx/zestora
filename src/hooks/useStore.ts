import { create } from "zustand";

import { slots, Slot } from "@/catalogue";
interface State {
  selected: Slot;
  choose: (slot: Slot) => void;
  ready: boolean;
  isReady: () => void;
}

export const useStore = create<State>((set) => ({
  selected: slots[0],
  choose: (selected) => set({ selected }),
  ready: false,
  isReady: () => set({ ready: true }),
}));

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { RubyConvertStore } from '../types';
import { STORAGE_KEY_RUBY, loadRubyMode, mergeRubyState } from './ruby-storage';

/** 루비 변환 정책 스토어 — 도메인 분리 create() + persist(partialize mode만) */
const useRubyStore = create<RubyConvertStore>()(
  persist(
    (set) => ({
      mode: loadRubyMode(),

      setMode: (mode) => {
        set({ mode });
      },
    }),
    {
      name: STORAGE_KEY_RUBY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ mode: state.mode }),
      merge: (persisted, current) => ({
        ...current,
        ...mergeRubyState(persisted, { mode: current.mode }),
      }),
    },
  ),
);

export { useRubyStore };

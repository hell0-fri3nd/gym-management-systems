import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UiState = {
  isSidebarOpen: boolean;
  hasToggledSidebar: boolean;
  setSidebarOpen: (isSidebarOpen: boolean) => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      isSidebarOpen: true,
      hasToggledSidebar: false,
      setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen, hasToggledSidebar: true }),
    }),
    { name: 'gym-ui', partialize: ({ isSidebarOpen }) => ({ isSidebarOpen }) },
  ),
);

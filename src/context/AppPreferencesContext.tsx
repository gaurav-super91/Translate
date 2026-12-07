import { createContext, useContext, useState, type ReactNode } from "react";

type AppPreferencesState = {
  hasCompletedOnboarding: boolean;
  selectedPersonaId: string;
};

type AppPreferencesContextValue = AppPreferencesState & {
  completeOnboarding: () => void;
  setPersonaId: (id: string) => void;
};

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(
  null
);

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppPreferencesState>({
    hasCompletedOnboarding: false,
    selectedPersonaId: "natural",
  });

  const completeOnboarding = () => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  };

  const setPersonaId = (id: string) => {
    setState((prev) => ({ ...prev, selectedPersonaId: id }));
  };

  return (
    <AppPreferencesContext.Provider
      value={{
        ...state,
        completeOnboarding,
        setPersonaId,
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error(
      "useAppPreferences must be used within AppPreferencesProvider"
    );
  }
  return ctx;
}

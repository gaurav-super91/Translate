import { createContext, useContext, useState, type ReactNode } from "react";

export type AuthUser = {
  name: string;
  email: string;
  isGuest?: boolean;
};

type AppPreferencesState = {
  hasCompletedOnboarding: boolean;
  user: AuthUser | null;
};

type AppPreferencesContextValue = AppPreferencesState & {
  completeOnboarding: () => void;
  login: (user: AuthUser) => void;
  logout: () => void;
};

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(
  null
);

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppPreferencesState>({
    hasCompletedOnboarding: false,
    user: null,
  });

  const completeOnboarding = () => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: true }));
  };

  const login = (user: AuthUser) => {
    setState((prev) => ({ ...prev, user }));
  };

  const logout = () => {
    setState((prev) => ({ ...prev, user: null }));
  };

  return (
    <AppPreferencesContext.Provider
      value={{
        ...state,
        completeOnboarding,
        login,
        logout,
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

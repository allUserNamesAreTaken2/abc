import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isAuthenticated: boolean;
  user: any | null;
  creator: any | null;
  token: string | null;
  login: (token: string, user: any, creator?: any) => void;
  logout: () => void;
  updateCreator: (creator: any) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      creator: null,
      token: null,
      login: (token, user, creator = null) => {
        localStorage.setItem('auth_token', token);
        set({ isAuthenticated: true, user, creator, token });
      },
      logout: () => {
        localStorage.removeItem('auth_token');
        set({ isAuthenticated: false, user: null, creator: null, token: null });
      },
      updateCreator: (creator) => set({ creator }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

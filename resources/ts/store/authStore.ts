import { create } from 'zustand';
import { ApolloClient, gql } from '@apollo/client';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  fetchCurrentUser: (client: ApolloClient<any>) => Promise<void>;
  loading: boolean;
}

const ME_QUERY = gql`
  query Me {
    me {
      id
      name
      email
    }
  }
`;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  logout: () => set({ user: null, token: null }),
  isAuthenticated: () => !!get().token && !!get().user,
  loading: false,
  fetchCurrentUser: async (client: ApolloClient<any>) => {
    const token = get().token || localStorage.getItem('token');
    if (!token) return;
    set({ loading: true });
    try {
      const { data } = await client.query({ query: ME_QUERY });
      if (data?.me) {
        set({ user: data.me });
      }
    } catch (e) {
      set({ user: null, token: null });
    } finally {
      set({ loading: false });
    }
  },
})); 
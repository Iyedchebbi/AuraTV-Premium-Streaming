import { insforge } from './insforge';

export interface User {
  id: string;
  email: string;
}

const auth = insforge.auth as any;

export const authService = {
  async signUp(email: string, password: string): Promise<User> {
    const { data, error } = await auth.signUp({
      email,
      password,
    });
    
    if (error) throw error;
    if (!data?.user) throw new Error('No user returned');
    return data.user as User;
  },

  async signIn(email: string, password: string): Promise<User> {
    const { data, error } = await auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) throw error;
    if (!data?.user) throw new Error('No user returned');
    return data.user as User;
  },

  async signOut(): Promise<void> {
    const { error } = await auth.signOut();
    if (error) throw error;
  },

  async getSession(): Promise<User | null> {
    try {
      const { data } = await auth.getCurrentSession();
      if (!data?.session) return null;
      return data.session.user as User;
    } catch {
      return null;
    }
  },

  async isAuthenticated(): Promise<boolean> {
    try {
      const { data } = await auth.getCurrentSession();
      return !!data?.session;
    } catch {
      return false;
    }
  },
};

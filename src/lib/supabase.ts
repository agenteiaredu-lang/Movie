import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabaseInstance: SupabaseClient | null = null;

export const getSupabase = (): SupabaseClient => {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase credentials missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.');
  }
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseInstance;
};

// Proxied supabase instance to avoid crashing components on load, but still provide functionality
export const supabase = new Proxy({} as SupabaseClient, {
  get: (target, prop: string) => {
    // If the credentials are missing, we return a "safe" mock for common operations to prevent early crashes
    if (!supabaseUrl || !supabaseAnonKey) {
      console.warn(`[Supabase] Accessing "${prop}" but credentials are missing.`);
      const mockResult: any = {
        from: () => mockResult,
        select: () => mockResult,
        eq: () => mockResult,
        single: () => mockResult,
        order: () => mockResult,
        then: (cb: any) => cb({ data: null, error: new Error('Supabase not configured') }),
        catch: (cb: any) => cb(new Error('Supabase not configured')),
        auth: {
          getSession: () => Promise.resolve({ data: { session: null }, error: null }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
          signInWithPassword: () => Promise.resolve({ error: new Error('Supabase not configured') }),
          signUp: () => Promise.resolve({ error: new Error('Supabase not configured') }),
          signInWithOAuth: () => Promise.resolve({ error: new Error('Supabase not configured') }),
          signOut: () => Promise.resolve({ error: null }),
        }
      };
      
      if (prop === 'auth') return mockResult.auth;
      if (typeof mockResult[prop] === 'function') return mockResult[prop];
      return mockResult;
    }
    
    const client = getSupabase();
    return (client as any)[prop];
  }
});

export type Movie = {
  id: string;
  title: string;
  description: string;
  release_date: string;
  duration: number;
  poster_url: string;
  backdrop_url: string;
  rating: number;
  status: 'draft' | 'published' | 'archived';
  category_names?: string[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
};

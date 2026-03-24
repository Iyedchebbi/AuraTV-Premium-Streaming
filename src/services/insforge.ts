import { createClient } from '@insforge/sdk';

const BASE_URL = 'https://qm76y7k6.eu-central.insforge.app';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTU2NzgtOTBhYi1jZGVmMTIzNDU2NzgiLCJlbWFpbCI6ImFub25AaW5zZm9yZ2UuY29tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNTczNzd9.J5WdTY0h57k2nuOGqD0iMCJ1jd1WNSEFIPcpDoqavKk';

export const insforge = createClient({
  baseUrl: BASE_URL,
  anonKey: ANON_KEY,
});

export interface Category {
  id: number;
  name: string;
  description: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Channel {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  logo_url: string | null;
  stream_url: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  category?: Category;
}

export const categoriesService = {
  async getAll(): Promise<Category[]> {
    const { data, error } = await insforge.database
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    
    if (error) throw error;
    return (data as Category[]) || [];
  },

  async create(category: Partial<Category>): Promise<Category> {
    const { data, error } = await insforge.database
      .from('categories')
      .insert([category])
      .select()
      .single();
    
    if (error) throw error;
    return data as Category;
  },

  async update(id: number, category: Partial<Category>): Promise<Category> {
    const { data, error } = await insforge.database
      .from('categories')
      .update(category)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data as Category;
  },

  async delete(id: number): Promise<void> {
    const { error } = await insforge.database
      .from('categories')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },
};

export const channelsService = {
  async getAll(): Promise<Channel[]> {
    const { data, error } = await insforge.database
      .from('channels')
      .select('*, category:categories(*)')
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    
    if (error) throw error;
    return (data as Channel[]) || [];
  },

  async getByCategory(categoryId: number): Promise<Channel[]> {
    const { data, error } = await insforge.database
      .from('channels')
      .select('*, category:categories(*)')
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    
    if (error) throw error;
    return (data as Channel[]) || [];
  },

  async getById(id: number): Promise<Channel | null> {
    const { data, error } = await insforge.database
      .from('channels')
      .select('*, category:categories(*)')
      .eq('id', id)
      .maybeSingle();
    
    if (error) throw error;
    return data as Channel | null;
  },

  async create(channel: Partial<Channel>): Promise<Channel> {
    const { data, error } = await insforge.database
      .from('channels')
      .insert([channel])
      .select()
      .single();
    
    if (error) throw error;
    return data as Channel;
  },

  async update(id: number, channel: Partial<Channel>): Promise<Channel> {
    const { data, error } = await insforge.database
      .from('channels')
      .update(channel)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data as Channel;
  },

  async delete(id: number): Promise<void> {
    const { error } = await insforge.database
      .from('channels')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  async search(query: string): Promise<Channel[]> {
    const { data, error } = await insforge.database
      .from('channels')
      .select('*, category:categories(*)')
      .eq('is_active', true)
      .ilike('name', `%${query}%`);
    
    if (error) throw error;
    return (data as Channel[]) || [];
  },
};

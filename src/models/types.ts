export type Role = 'owner' | 'admin' | 'staff';

export interface User {
  id: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface Outlet {
  id: string;
  owner_id: string;
  name: string;
  address?: string;
  created_at: string;
}

export interface Member {
  id: string;
  outlet_id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'expired';
  join_date: string;
  created_at: string;
}

export interface Staff {
  id: string;
  user_id?: string;
  outlet_id: string;
  name: string;
  email?: string;
  position: string;
  role: string;
  salary: number;
  permissions: string[];
  created_at: string;
  outlet_name?: string; // Joined field
}

export interface SubscriptionPlan {
  id: string
  outlet_id: string
  name: string
  description?: string
  price: number
  duration_days: number
  type: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'
  created_at: string
}

export interface Subscription {
  id: string
  member_id: string
  plan_id?: string
  plan_name: string
  price: number
  start_date: string
  end_date: string
  status: 'active' | 'expired' | 'cancelled'
  created_at: string
}

export interface Product {
  id: string
  outlet_id: string
  name: string
  category: string
  price: number
  stock: number
  sku?: string
  created_at: string
}

export interface Transaction {
  id: string
  outlet_id: string
  type: 'income' | 'expense'
  category: string
  amount: number
  description: string
  date: string
  created_at: string
}

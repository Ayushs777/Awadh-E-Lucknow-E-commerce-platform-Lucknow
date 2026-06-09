import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import initialProducts from '@/data/products.json';

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  formattedPrice: string;
  originalPrice?: string;
  image: string;
  category: string;
  description: string;
}

export interface Order {
  id: string;
  customerName: string;
  date: string;
  total: number;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Customer';
  joinDate: string;
  avatarInitials: string;
}

// Initial Mock Data for Orders and Users
const initialOrders: Order[] = [
  { id: 'ORD-001', customerName: 'Alice Smith', date: '2023-10-25', total: 3299, status: 'Delivered' },
  { id: 'ORD-002', customerName: 'Bob Johnson', date: '2023-10-26', total: 1899, status: 'Shipped' },
  { id: 'ORD-003', customerName: 'Charlie Brown', date: '2023-10-27', total: 5499, status: 'Pending' },
  { id: 'ORD-004', customerName: 'Diana Prince', date: '2023-10-28', total: 2199, status: 'Pending' },
];

const initialUsers: User[] = [
  { id: 'USR-001', name: 'Alice Smith', email: 'alice@example.com', role: 'Customer', joinDate: '2023-01-15', avatarInitials: 'AS' },
  { id: 'USR-002', name: 'Bob Johnson', email: 'bob@example.com', role: 'Customer', joinDate: '2023-03-22', avatarInitials: 'BJ' },
  { id: 'USR-003', name: 'Admin User', email: 'admin@aura.com', role: 'Admin', joinDate: '2022-11-01', avatarInitials: 'AU' },
];

interface AdminState {
  products: Product[];
  orders: Order[];
  users: User[];
  
  // Product Actions
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updatedProduct: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Order Actions
  updateOrderStatus: (id: string, status: Order['status']) => void;
  deleteOrder: (id: string) => void;
  
  // User Actions
  updateUserRole: (id: string, role: User['role']) => void;
  deleteUser: (id: string) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      products: initialProducts as Product[],
      orders: initialOrders,
      users: initialUsers,
      
      // Product
      addProduct: (product) => set((state) => ({ products: [product, ...state.products] })),
      updateProduct: (id, updatedProduct) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, ...updatedProduct } : p)
      })),
      deleteProduct: (id) => set((state) => ({
        products: state.products.filter(p => p.id !== id)
      })),
      
      // Order
      updateOrderStatus: (id, status) => set((state) => ({
        orders: state.orders.map(o => o.id === id ? { ...o, status } : o)
      })),
      deleteOrder: (id) => set((state) => ({
        orders: state.orders.filter(o => o.id !== id)
      })),
      
      // User
      updateUserRole: (id, role) => set((state) => ({
        users: state.users.map(u => u.id === id ? { ...u, role } : u)
      })),
      deleteUser: (id) => set((state) => ({
        users: state.users.filter(u => u.id !== id)
      }))
    }),
    {
      name: 'aura-admin-storage', // name of the item in the storage (must be unique)
    }
  )
);

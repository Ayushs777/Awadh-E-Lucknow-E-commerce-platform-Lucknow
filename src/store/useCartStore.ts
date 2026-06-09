import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '@/lib/products';

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  variantSku?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (
    product: Product,
    selectedSize?: string,
    selectedColor?: string,
    variantSku?: string,
    priceOverride?: number
  ) => void;
  removeItem: (productId: string, selectedSize?: string, selectedColor?: string) => void;
  updateQuantity: (
    productId: string,
    quantity: number,
    selectedSize?: string,
    selectedColor?: string,
    maxStock?: number
  ) => void;
  replaceWithItem: (
    product: Product,
    selectedSize?: string,
    selectedColor?: string,
    variantSku?: string,
    priceOverride?: number
  ) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, selectedSize, selectedColor, variantSku, priceOverride) => {
        set((state) => {
          const finalPrice = priceOverride !== undefined && priceOverride !== null ? priceOverride : product.price;
          const existingItemIndex = state.items.findIndex(
            (item) =>
              item.id === product.id &&
              item.selectedSize === selectedSize &&
              item.selectedColor === selectedColor
          );
          if (existingItemIndex > -1) {
            const newItems = [...state.items];
            newItems[existingItemIndex] = {
              ...newItems[existingItemIndex],
              quantity: newItems[existingItemIndex].quantity + 1,
            };
            return { items: newItems };
          }
          return {
            items: [
              ...state.items,
              {
                ...product,
                price: finalPrice,
                selectedSize,
                selectedColor,
                variantSku,
                quantity: 1,
              },
            ],
          };
        });
      },
      removeItem: (productId, selectedSize, selectedColor) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.id === productId &&
                item.selectedSize === selectedSize &&
                item.selectedColor === selectedColor
              )
          ),
        }));
      },
      updateQuantity: (productId, quantity, selectedSize, selectedColor, maxStock) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId &&
            item.selectedSize === selectedSize &&
            item.selectedColor === selectedColor
              ? {
                  ...item,
                  quantity: Math.max(
                    1,
                    maxStock !== undefined ? Math.min(quantity, maxStock) : quantity
                  ),
                }
              : item
          ),
        }));
      },
      replaceWithItem: (product, selectedSize, selectedColor, variantSku, priceOverride) => {
        const finalPrice =
          priceOverride !== undefined && priceOverride !== null ? priceOverride : product.price;
        set({
          items: [
            {
              ...product,
              price: finalPrice,
              selectedSize,
              selectedColor,
              variantSku,
              quantity: 1,
            },
          ],
        });
      },
      clearCart: () => set({ items: [] }),
      getTotalItems: () => {
        const items = get().items;
        return items.reduce((total, item) => total + item.quantity, 0);
      },
      getTotalPrice: () => {
        const items = get().items;
        return items.reduce((total, item) => total + item.price * item.quantity, 0);
      },
    }),
    {
      name: 'hellohi-cart-storage',
    }
  )
);

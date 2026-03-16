import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, CartItem } from '@/types';

interface CartState {
    items: CartItem[];
    addItem: (product: Product, size: string, quantity?: number) => void;
    removeItem: (cartId: string) => void;
    updateQuantity: (cartId: string, quantity: number) => void;
    clearCart: () => void;
    totalItems: () => number;
    totalPrice: () => number;
    getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (product, size, quantity = 1) => {
                const cartId = `${product.id}-${size}`;
                const currentItems = get().items;
                const existingItem = currentItems.find((item) => item.cartId === cartId);
                const maxStock = product.stock ?? 999;

                if (existingItem) {
                    const newQty = Math.min(existingItem.quantity + quantity, maxStock);
                    set({
                        items: currentItems.map((item) =>
                            item.cartId === cartId
                                ? { ...item, quantity: newQty }
                                : item
                        ),
                    });
                } else {
                    const clampedQty = Math.min(quantity, maxStock);
                    set({
                        items: [...currentItems, { ...product, selectedSize: size, quantity: clampedQty, cartId }],
                    });
                }
            },
            removeItem: (cartId) => {
                set({
                    items: get().items.filter((item) => item.cartId !== cartId),
                });
            },
            updateQuantity: (cartId, quantity) => {
                if (quantity < 1) {
                    // Remove item if quantity reaches 0
                    set({ items: get().items.filter((item) => item.cartId !== cartId) });
                    return;
                }
                set({
                    items: get().items.map((item) => {
                        if (item.cartId !== cartId) return item;
                        const maxStock = item.stock ?? 999;
                        return { ...item, quantity: Math.min(quantity, maxStock) };
                    }),
                });
            },
            clearCart: () => set({ items: [] }),
            totalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
            totalPrice: () => get().items.reduce((total, item) => total + (item.price * item.quantity), 0),
            getTotalPrice: () => get().items.reduce((total, item) => total + (item.price * item.quantity), 0),
        }),
        {
            name: 'cart-storage',
        }
    )
);

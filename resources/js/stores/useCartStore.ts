import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, CartItem } from '@/types';

interface CartState {
    items: CartItem[];
    selectedCartIds: string[];
    selectionInitialized: boolean;
    addItem: (product: Product, size: string, quantity?: number) => void;
    removeItem: (cartId: string) => void;
    updateQuantity: (cartId: string, quantity: number) => void;
    initializeSelection: () => void;
    toggleSelectedItem: (cartId: string) => void;
    toggleSelectAll: () => void;
    clearCart: () => void;
    clearSelectedItems: () => void;
    selectedItems: () => CartItem[];
    selectedTotalItems: () => number;
    selectedTotalPrice: () => number;
    areAllItemsSelected: () => boolean;
    totalItems: () => number;
    totalPrice: () => number;
    getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            selectedCartIds: [],
            selectionInitialized: false,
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
                        selectedCartIds: Array.from(new Set([...get().selectedCartIds, cartId])),
                        selectionInitialized: true,
                    });
                } else {
                    const clampedQty = Math.min(quantity, maxStock);
                    set({
                        items: [...currentItems, { ...product, selectedSize: size, quantity: clampedQty, cartId }],
                        selectedCartIds: Array.from(new Set([...get().selectedCartIds, cartId])),
                        selectionInitialized: true,
                    });
                }
            },
            removeItem: (cartId) => {
                set({
                    items: get().items.filter((item) => item.cartId !== cartId),
                    selectedCartIds: get().selectedCartIds.filter((selectedCartId) => selectedCartId !== cartId),
                });
            },
            updateQuantity: (cartId, quantity) => {
                if (quantity < 1) {
                    // Remove item if quantity reaches 0
                    set({
                        items: get().items.filter((item) => item.cartId !== cartId),
                        selectedCartIds: get().selectedCartIds.filter((selectedCartId) => selectedCartId !== cartId),
                    });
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
            initializeSelection: () => {
                if (get().selectionInitialized || get().items.length === 0) {
                    return;
                }

                set({
                    selectedCartIds: get().items.map((item) => item.cartId),
                    selectionInitialized: true,
                });
            },
            toggleSelectedItem: (cartId) => {
                const selectedCartIds = get().selectedCartIds;
                const isSelected = selectedCartIds.includes(cartId);

                set({
                    selectedCartIds: isSelected
                        ? selectedCartIds.filter((selectedCartId) => selectedCartId !== cartId)
                        : [...selectedCartIds, cartId],
                    selectionInitialized: true,
                });
            },
            toggleSelectAll: () => {
                const allCartIds = get().items.map((item) => item.cartId);
                const areAllItemsSelected = allCartIds.length > 0
                    && allCartIds.every((cartId) => get().selectedCartIds.includes(cartId));

                set({
                    selectedCartIds: areAllItemsSelected ? [] : allCartIds,
                    selectionInitialized: true,
                });
            },
            clearCart: () => set({ items: [], selectedCartIds: [], selectionInitialized: false }),
            clearSelectedItems: () => {
                const selectedCartIds = get().selectedCartIds;

                set({
                    items: get().items.filter((item) => !selectedCartIds.includes(item.cartId)),
                    selectedCartIds: [],
                    selectionInitialized: true,
                });
            },
            selectedItems: () => get().items.filter((item) => get().selectedCartIds.includes(item.cartId)),
            selectedTotalItems: () => get().selectedItems().reduce((total, item) => total + item.quantity, 0),
            selectedTotalPrice: () => get().selectedItems().reduce((total, item) => total + (item.price * item.quantity), 0),
            areAllItemsSelected: () => get().items.length > 0
                && get().items.every((item) => get().selectedCartIds.includes(item.cartId)),
            totalItems: () => get().items.reduce((total, item) => total + item.quantity, 0),
            totalPrice: () => get().items.reduce((total, item) => total + (item.price * item.quantity), 0),
            getTotalPrice: () => get().items.reduce((total, item) => total + (item.price * item.quantity), 0),
        }),
        {
            name: 'cart-storage',
        }
    )
);

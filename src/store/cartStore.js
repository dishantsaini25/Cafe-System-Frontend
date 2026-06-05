import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * cartStore — global cart state for the customer-facing menu.
 *
 * Persisted to localStorage via zustand/persist so the cart
 * survives a page refresh (e.g. customer goes back and returns).
 *
 * Stores both:
 *  - tableNumber  (display, e.g. "7")
 *  - tableId      (UUID from backend, needed for order placement)
 *  - qrCodeId     (the QR identifier, used for order security validation)
 */
const useCartStore = create(
  persist(
    (set, get) => ({
      /* ── table context ── */
      tableNumber: null,  // display number e.g. 7
      tableId:     null,  // UUID from backend
      qrCodeId:    null,  // from URL ?qr=...

      /* ── cart items ── */
      items: [],

      /* ── drawer open/close ── */
      isOpen: false,

      /* ── last placed order (for confirmation screen) ── */
      lastOrder: null,

      /* ── setters ── */
      setTableContext: ({ tableNumber, tableId, qrCodeId }) =>
        set({ tableNumber, tableId, qrCodeId }),

      openCart:   () => set({ isOpen: true }),
      closeCart:  () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      /* ── item management ── */
      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          });
        } else {
          set({ items: [...get().items, { ...item, quantity: 1, note: "" }] });
        }
      },

      removeItem: (id) =>
        set({ items: get().items.filter((i) => i.id !== id) }),

      updateQuantity: (id, quantity) => {
        if (quantity < 1) {
          set({ items: get().items.filter((i) => i.id !== id) });
        } else {
          set({
            items: get().items.map((i) =>
              i.id === id ? { ...i, quantity } : i
            ),
          });
        }
      },

      updateNote: (id, note) =>
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, note } : i)),
        }),

      clearCart: () => set({ items: [], lastOrder: null }),

      setLastOrder: (order) => set({ lastOrder: order }),

      /* ── computed helpers ── */
      get totalItems() {
        return get().items.reduce((s, i) => s + i.quantity, 0);
      },
      get totalPrice() {
        return get().items.reduce((s, i) => s + Number(i.price) * i.quantity, 0);
      },
    }),
    {
      name: "beanstalk-cart",
      partialize: (state) => ({
        items:       state.items,
        tableNumber: state.tableNumber,
        tableId:     state.tableId,
        qrCodeId:    state.qrCodeId,
        lastOrder:   state.lastOrder,
      }),
    }
  )
);

export default useCartStore;

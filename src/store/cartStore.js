import { create } from "zustand";
import { persist } from "zustand/middleware";

const useCartStore = create(
  persist(
    (set, get) => ({
      /* table context */
      tableNumber: null,
      tableId:     null,
      qrCodeId:    null,

      /* guest info (collected before menu opens) */
      customerName:  null,
      customerPhone: null,
      memberCount:   1,
      guestInfoDone: false,   // true once form is submitted

      /* cart items */
      items:  [],
      isOpen: false,

      /* last placed order */
      lastOrder: null,

      /* setters */
      setTableContext: ({ tableNumber, tableId, qrCodeId }) =>
        set({ tableNumber, tableId, qrCodeId }),

      setGuestInfo: ({ customerName, customerPhone, memberCount }) =>
        set({ customerName, customerPhone, memberCount, guestInfoDone: true }),

      openCart:   () => set({ isOpen: true }),
      closeCart:  () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      addItem: (item) => {
        const existing = get().items.find((i) => i.id === item.id);
        if (existing) {
          set({ items: get().items.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i) });
        } else {
          set({ items: [...get().items, { ...item, quantity: 1, note: "" }] });
        }
      },

      removeItem: (id) => set({ items: get().items.filter((i) => i.id !== id) }),

      updateQuantity: (id, quantity) => {
        if (quantity < 1) set({ items: get().items.filter((i) => i.id !== id) });
        else set({ items: get().items.map((i) => i.id === id ? { ...i, quantity } : i) });
      },

      updateNote: (id, note) =>
        set({ items: get().items.map((i) => (i.id === id ? { ...i, note } : i)) }),

      clearCart: () => set({ items: [], lastOrder: null }),

      setLastOrder: (order) => set({ lastOrder: order }),
    }),
    {
      name: "beanstalk-cart",
      partialize: (state) => ({
        items:         state.items,
        tableNumber:   state.tableNumber,
        tableId:       state.tableId,
        qrCodeId:      state.qrCodeId,
        customerName:  state.customerName,
        customerPhone: state.customerPhone,
        memberCount:   state.memberCount,
        guestInfoDone: state.guestInfoDone,
        lastOrder:     state.lastOrder,
      }),
    }
  )
);

export default useCartStore;

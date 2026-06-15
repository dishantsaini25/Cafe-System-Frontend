import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * cartStore
 *
 * PERSISTED fields (survive page close/reopen):
 *   - items, tableNumber, tableId, qrCodeId
 *   - sessionId        → lets returning customer reconnect without re-filling form
 *   - customerName     → pre-fills form for returning customers
 *   - customerPhone    → pre-fills form for returning customers
 *   - memberCount      → pre-fills form
 *   - lastOrder        → tracking info after order placed
 *
 * NOT PERSISTED:
 *   - guestInfoDone    → always false on fresh load; set true only after
 *                        successful checkIn. This forces re-verification
 *                        every time the page loads.
 *   - isOpen           → drawer state, never persisted
 */
const useCartStore = create(
  persist(
    (set, get) => ({
      /* table */
      tableNumber:   null,
      tableId:       null,
      qrCodeId:      null,
      sessionId:     null,

      /* guest info — persisted so returning customers skip the form */
      customerName:  null,
      customerPhone: null,
      customerEmail: null,
      memberCount:   1,

      /* session flag — NOT persisted, must be re-validated every load */
      guestInfoDone: false,

      /* cart */
      items:     [],
      isOpen:    false,
      lastOrder: null,

      /* ── setters ── */
      setTableContext: ({ tableNumber, tableId, qrCodeId }) =>
        set({ tableNumber, tableId, qrCodeId }),

      /** Called after successful checkIn — marks session as active */
      activateSession: ({ sessionId, customerName, customerPhone, customerEmail, memberCount }) =>
        set({ sessionId, customerName, customerPhone, customerEmail: customerEmail || null, memberCount, guestInfoDone: true }),

      /** Wipe session (admin cleared table / session mismatch) */
      clearSession: () => set({
        sessionId:     null,
        guestInfoDone: false,
        items:         [],   // clear cart too — table was reset
      }),

      openCart:   () => set({ isOpen: true }),
      closeCart:  () => set({ isOpen: false }),
      toggleCart: () => set(s => ({ isOpen: !s.isOpen })),

      addItem: (item) => {
        const existing = get().items.find(i => i.id === item.id);
        if (existing) {
          set({ items: get().items.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i) });
        } else {
          set({ items: [...get().items, { ...item, quantity: 1, note: "" }] });
        }
      },

      removeItem:     (id)           => set({ items: get().items.filter(i => i.id !== id) }),
      updateQuantity: (id, quantity) => {
        if (quantity < 1) set({ items: get().items.filter(i => i.id !== id) });
        else set({ items: get().items.map(i => i.id === id ? { ...i, quantity } : i) });
      },
      updateNote: (id, note) =>
        set({ items: get().items.map(i => i.id === id ? { ...i, note } : i) }),

      clearCart:    () => set({ items: [], lastOrder: null }),
      setLastOrder: (order) => set({ lastOrder: order }),
    }),
    {
      name: "beanstalk-cart",
      version: 2,   // ← bumped from 1 → 2: clears all old stored customer data
      migrate: (persistedState, version) => {
        // On version mismatch — return clean slate so fresh form shows
        if (version < 2) {
          return {
            items:         [],
            tableNumber:   null,
            tableId:       null,
            qrCodeId:      null,
            sessionId:     null,
            customerName:  null,
            customerPhone: null,
            customerEmail: null,
            memberCount:   1,
            lastOrder:     null,
          };
        }
        return persistedState;
      },
      partialize: (state) => ({
        items:         state.items,
        tableNumber:   state.tableNumber,
        tableId:       state.tableId,
        qrCodeId:      state.qrCodeId,
        sessionId:     state.sessionId,
        customerName:  state.customerName,
        customerPhone: state.customerPhone,
        customerEmail: state.customerEmail,
        memberCount:   state.memberCount,
        lastOrder:     state.lastOrder,
        // guestInfoDone intentionally NOT here
      }),
    }
  )
);

export default useCartStore;

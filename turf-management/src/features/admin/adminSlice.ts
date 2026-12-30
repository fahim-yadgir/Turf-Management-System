import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useCallback } from "react";
import { useSelector, useStore, useDispatch } from "react-redux";
import { sampleOwners, type Owner } from "@/features/admin/owners";
import { samplePayments, type Payment } from "@/features/admin/payments";
import { samplePlans, sampleSubscriptions, type Plan, type Subscription } from "@/features/admin/subscriptions";

interface AdminState { owners: Owner[]; plans: Plan[]; subs: Subscription[]; payments: Payment[] }
type Key = keyof AdminState;

const initialState: AdminState = { owners: sampleOwners, plans: samplePlans, subs: sampleSubscriptions, payments: samplePayments };

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    setList: (state, { payload }: PayloadAction<{ key: Key; value: unknown }>) => {
      Object.assign(state, { [payload.key]: payload.value });
    },
    renameBusiness: (state, { payload }: PayloadAction<{ from: string; to: string }>) => {
      [...state.subs].forEach((s) => { if (s.business === payload.from) s.business = payload.to; });
      state.payments.forEach((p) => { if (p.owner === payload.from) p.owner = payload.to; });
    },
  },
});

export const { renameBusiness } = adminSlice.actions;
export default adminSlice.reducer;

// Works like useState, but the list is shared by all admin pages.
export function useAdminList<K extends Key>(key: K) {
  const value = useSelector((s: { admin: AdminState }) => s.admin[key]);
  const store = useStore<{ admin: AdminState }>();
  const dispatch = useDispatch();
  const set = useCallback(
    (next: AdminState[K] | ((list: AdminState[K]) => AdminState[K])) => {
      const list = typeof next === "function" ? next(store.getState().admin[key]) : next;
      dispatch(adminSlice.actions.setList({ key, value: list }));
    },
    [dispatch, store, key],
  );
  return [value, set] as const;
}
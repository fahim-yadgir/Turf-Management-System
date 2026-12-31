import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "@/features/admin/adminSlice";
import ownerReducer from "@/features/owner/data";
import authReducer from "@/features/auth/authSlice";

export const store = configureStore({
  reducer: { auth: authReducer, admin: adminReducer, owner: ownerReducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
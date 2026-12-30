import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Role = "super_admin" | "turf_owner";

export interface User {
  id: string;
  name: string;
  role: Role;
}

const initialState: { user: User | null } = { user: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loggedIn: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    loggedOut: (state) => {
      state.user = null;
    },
  },
});

export const { loggedIn, loggedOut } = authSlice.actions;
export default authSlice.reducer;
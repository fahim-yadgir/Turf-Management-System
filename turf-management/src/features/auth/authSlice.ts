import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Role = "super_admin" | "turf_owner";
export interface User { id: string; name: string; role: Role }

const KEY = "turf-session";

function loadSession(): User | null {
  try {
    const saved = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as User) : null;
  } catch {
    return null;
  }
}

// "Remember me" keeps the session after the browser is closed
export function saveSession(user: User, remember: boolean) {
  (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(user));
}

const authSlice = createSlice({
  name: "auth",
  initialState: { user: loadSession() },
  reducers: {
    loggedIn: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    loggedOut: (state) => {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY);
      state.user = null;
    },
  },
});

export const { loggedIn, loggedOut } = authSlice.actions;
export default authSlice.reducer;
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserState {
  firstName: string;
  lastName: string;
  email: string;
}

const initialState: UserState = {
  firstName: "",
  lastName: "",
  email: "",
};

// Safe check for browser localStorage (Node.js 22+ has a broken localStorage global)
const isBrowser = (): boolean => {
  try {
    if (typeof window === "undefined") return false;
    if (window.localStorage == null) return false;
    
    // Test if localStorage actually works by trying to call getItem
    const testKey = "__storage_test__";
    try {
      window.localStorage.setItem(testKey, "test");
      window.localStorage.removeItem(testKey);
      return typeof window.localStorage.getItem === "function" &&
             typeof window.localStorage.setItem === "function";
    } catch {
      return false;
    }
  } catch {
    return false;
  }
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (
      state,
      action: PayloadAction<{
        firstName: string;
        lastName: string;
        email: string;
      }>
    ) => {
      state.firstName = action.payload.firstName;
      state.lastName = action.payload.lastName;
      state.email = action.payload.email;
      // Save to localStorage
      if (isBrowser()) {
        try {
          window.localStorage.setItem("userData", JSON.stringify(action.payload));
        } catch {
          // Silently fail if localStorage is not available
        }
      }
    },
    loadUserFromStorage: (state) => {
      if (!isBrowser()) return;
      try {
        const userData = window.localStorage.getItem("userData");
        if (userData) {
          const parsedData = JSON.parse(userData);
          state.firstName = parsedData.firstName;
          state.lastName = parsedData.lastName;
          state.email = parsedData.email || "";
        }
      } catch {
        // Silently fail if localStorage is not available
      }
    },
    clearUser: (state) => {
      state.firstName = "";
      state.lastName = "";
      state.email = "";
      if (isBrowser()) {
        try {
          window.localStorage.removeItem("userData");
        } catch {
          // Silently fail if localStorage is not available
        }
      }
    },
  },
});

export const { setUser, loadUserFromStorage, clearUser } = userSlice.actions;
export default userSlice.reducer;

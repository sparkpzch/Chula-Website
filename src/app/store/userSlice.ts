import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserState {
  firstName: string;
  lastName: string;
}

const initialState: UserState = {
  firstName: "",
  lastName: "",
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (
      state,
      action: PayloadAction<{ firstName: string; lastName: string }>
    ) => {
      state.firstName = action.payload.firstName;
      state.lastName = action.payload.lastName;
      // Save to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("userData", JSON.stringify(action.payload));
      }
    },
    loadUserFromStorage: (state) => {
      if (typeof window !== "undefined") {
        const userData = localStorage.getItem("userData");
        if (userData) {
          const parsedData = JSON.parse(userData);
          state.firstName = parsedData.firstName;
          state.lastName = parsedData.lastName;
        }
      }
    },
    clearUser: (state) => {
      state.firstName = "";
      state.lastName = "";
      if (typeof window !== "undefined") {
        localStorage.removeItem("userData");
      }
    },
  },
});

export const { setUser, loadUserFromStorage, clearUser } = userSlice.actions;
export default userSlice.reducer;

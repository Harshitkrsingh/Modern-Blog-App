import { createSlice } from "@reduxjs/toolkit";
const userslice = createSlice({
  name: "userslice",
  initialState: JSON.parse(localStorage.getItem("user")) || { token: null },
  reducers: {
    login(state, action) {
      localStorage.setItem("user", JSON.stringify(action.payload));
      return action.payload;
    },
    logout(state, action) {
      localStorage.removeItem("user");
      return {
        token: null,
        
      };
    },
  },
});

export const { login, logout } = userslice.actions;
export default userslice.reducer;

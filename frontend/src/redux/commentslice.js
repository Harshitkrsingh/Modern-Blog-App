import { createSlice } from "@reduxjs/toolkit";

const commentslice = createSlice({
  name: "commentslice",
  initialState: { isopen: false },
  reducers: {
    setisopen(state, action) {
      state.isopen = action.payload == false ? false : !state.isopen;
    },
  },
});

export const { setisopen } = commentslice.actions;
export default commentslice.reducer;

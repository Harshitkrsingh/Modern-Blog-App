import { configureStore } from "@reduxjs/toolkit";
import userslice from "./userslice";
import selectedblogslice from "./blogslice"
import commentslice from "./commentslice"
const store = configureStore({
  reducer: {
    user: userslice,
    selectedblogslice:selectedblogslice,
    commentslice:commentslice
  },
});
export default store;

import { Route, Routes } from "react-router-dom";
import Authform from "../pages/Authform";
import Navbar from "../Components/Navbar";
import Homepage from "../pages/Homepage";
import CreateBlogs from "../Components/createBlogs";
import Blogpage from "../pages/Blogpage";
import Verifyuseremail from "../Components/verifyuseremail";
import Profilepage from "../pages/profilepage";
import Editprofile from "../pages/Editprofile";
import Searchblog from "../Components/Searchblog";
import Settingspage from "../pages/Settingspage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navbar/>}>
        <Route path="/signin" element={<Authform type={"signin"} />}></Route>
        <Route path="/signup" element={<Authform type={"signup"} />}></Route>
        <Route path="/" element={<Homepage/>} ></Route>
        <Route path="/create-blog" element={<CreateBlogs/>} ></Route>
        <Route path="/blog/:id" element={<Blogpage/>} ></Route>
        <Route path="edit/:id" element={<CreateBlogs/>}></Route>
        <Route path="/verify-email/:verificationtoken" element={<Verifyuseremail/>}></Route>
        <Route path="/:username/*" element={<Profilepage/>}></Route>
        <Route path="/Edit-profile" element={<Editprofile/>}></Route>
        <Route path="/Search" element={<Searchblog/>}></Route>
        <Route path="/tag/:tag" element={<Searchblog/>}></Route>
        <Route path="/Settings" element={<Settingspage/>}></Route>
      </Route>
 
    </Routes>
  );
}

export default App;

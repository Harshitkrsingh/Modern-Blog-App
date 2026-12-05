const upload = require("../middleware/multer");

const verifyuser = require("../middleware/auth");

const {
  postuser,
  getuser,
  getuserbyid,
  updateuserbyid,
  deleteuserbyid,
  login,
  verifyuseremail,
  googlelogin,
  followuser,
  Showlikeandsave
} = require("../controllers/usercontroller");

const express = require("express");
const router = express.Router();

// console.log("hii user");

// router.get("/user",(req,res)=>{
//     res.send("hello jiya frm user router")
// })

// 1. Create User
router.post("/signup", postuser);

router.post("/signin", login);

// 2. Get All Users (Exclude password)
router.get("/users", getuser);

router.get("/users/:username", getuserbyid);

// 4. Update User By ID
router.patch(
  "/users/:id",
  verifyuser,
  upload.single("profilepic"),
  updateuserbyid,
);

// 5. Delete User By ID
router.delete("/users/:id", deleteuserbyid);

//  6. verify user email
router.get("/verify-email/:verificationtoken", verifyuseremail);

router.post("/google-login", googlelogin);

router.post("/Follow/:followerid", verifyuser, followuser);

router.patch("/Showlikeandsave", verifyuser, Showlikeandsave);

module.exports = router;

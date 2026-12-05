const upload = require("../middleware/multer");
const verifyuser = require("../middleware/auth");
const express = require("express");
const router = express.Router();

const {
  getblogs,
  createblog,
  updateblog,
  deleteblog,
  getblogbyid,
  likes,
  saveblog,
  Searchblogs,
} = require("../controllers/blogcontroller");

const {
  addcomment,
  deletecomment,
  editcomment,
  likecomment,
  addnestedcomment,
} = require("../controllers/commentcontroller");

// console.log("hii blog");

//blogs
router.post(
  "/Blogs",
  verifyuser,
  upload.fields([{ name: "image" }, { name: "content images" }]),
  createblog,
);

router.get("/Blogs", getblogs);

router.get("/Blogs/:blogid", getblogbyid);

router.put(
  "/Blogs/:id",
  verifyuser,
  upload.fields([{ name: "image" }, { name: "content images" }]),
  updateblog,
);

router.delete("/Blogs/:id", verifyuser, deleteblog);

// like
router.post("/Blogs/likes/:id", verifyuser, likes);

//comment
router.post("/Blogs/comments/:id", verifyuser, addcomment);

router.delete("/Blogs/comment/:id", verifyuser, deletecomment);

router.patch("/Blogs/edit-comment/:id", verifyuser, editcomment);

router.post("/Blogs/like-comments/:id", verifyuser, likecomment);

router.post(
  "/Blogs/comment/:parentcommentid/:id",
  verifyuser,
  addnestedcomment,
);

router.post("/save-blog/:blogid", verifyuser, saveblog);

router.get("/Search-blogs", Searchblogs);

module.exports = router;

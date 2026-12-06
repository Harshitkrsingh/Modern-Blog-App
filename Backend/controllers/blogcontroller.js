const comment = require("../models/commentschema");

const {
  uploadimageoncloud,
  deleteimgfromcloud,
} = require("../utils/uploadimageoncloud");

const blog = require("../models/blogschema");
const user = require("../models/userschema");
const fs = require("fs");
const ShortUniqueId = require("short-unique-id");
const { randomUUID } = new ShortUniqueId({ length: 10 });

async function createblog(req, res) {
  try {
    const createdby = req.user;
    // console.log(req.body)
    const { title, description } = req.body;
    const draft = req.body.draft == "false" ? false : true;
    const { image, "content images": contentimage } = req.files;

    content = JSON.parse(req.body.content);

    tags = JSON.parse(req.body.tags);

    if (!title) {
      return res.status(500).json({ message: "please fill the title field" });
    }
    if (!description) {
      return res
        .status(500)
        .json({ message: "please fill the description field" });
    }
    if (!content) {
      return res
        .status(500)
        .json({ message: "please add some content to your blog" });
    }

    const finduser = await user.findById(createdby);
    if (!finduser) {
      return res.status(500).json({ message: "kon hai bhai tu mai ni janta" });
    }
    let imageindex = 0;
    for (let i = 0; i < content.blocks.length; i++) {
      const block = content.blocks[i];
      if (block.type == "image") {
        // console.log(contentimage[imageindex]);
        const { secure_url, public_id } = await uploadimageoncloud(
          `data:${contentimage[imageindex].mimetype};base64,${contentimage[imageindex].buffer.toString("base64")}`,
        );
        ((block.data.file.url = secure_url),
          (block.data.file.imageid = public_id));
        imageindex++;
      }
    }
    //cloudinary wali cheez
    const { secure_url, public_id } = await uploadimageoncloud(
      `data:${image[0].mimetype};base64,${image[0].buffer.toString("base64")}`,
    );
    //  url.secure_url
    // url.public_id
    const blogid =
      title.toLowerCase().replaceAll(" ", "-") + "-" + randomUUID();

    const newBlog = await blog.create({
      description,
      title,
      draft,
      createdby,
      image: secure_url,
      imageid: public_id,
      blogid,
      content,
      tags,
    });

    await user.findByIdAndUpdate(createdby, { $push: { blogs: newBlog._id } });
    if (draft) {
      return res.status(200).json({ message: "Blog Saved As Draft", newBlog });
    }

    return res
      .status(200)
      .json({ message: "blog created succesfully", newBlog });
  } catch (err) {
    // console.log("actual error", err.message);
    // console.log("error stack", err.stack);
    return res
      .status(500)
      .json({ error: err.message, message: "error while creating blog" });
  }
}

async function getblogs(req, res) {
  try {
    // const blogs = await blog.find({draft:false}).populate("creator");
    const page = parseInt(req.query.page); //string ko ineger me convert kir she h
    const limit = parseInt(req.query.limit);
    const skip = (page - 1) * limit;
    const blogs = await blog
      .find({ draft: false })
      .populate({
        path: "createdby",
        select: "-password",
      })
      .populate({
        path: "likes",
        select: "name email",
      })
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name email",
        },
      })
      .skip(skip)
      .limit(limit);
    const totalblogs = await blog.countDocuments({ draft: false });
    return res.status(200).json({
      message: "blogs fetched succesfully",
      blogs,
      hasmore: skip + limit < totalblogs,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "error while fetching blogs", error: err.message });
  }
}

async function getblogbyid(req, res) {
  try {
    const { blogid } = req.params;
    const Blog = await blog
      .findOne({ blogid })
      .populate({
        path: "createdby",
        select: "name email followers username",
      })
      .populate({
        path: "likes",
        select: "name email",
      })
      .populate({
        path: "comments",
        populate: {
          path: "user",
          select: "name email",
        },
      })
      .lean();

    async function populatedeplies(comments) {
      for (const commentt of comments) {
        let populatedcomment = await comment
          .findById(commentt._id)
          .populate({
            path: "replies",
            populate: {
              path: "user",
              select: "name email",
            },
          })
          .lean();
        commentt.replies = populatedcomment.replies;
        if (commentt.replies && commentt.replies.length > 0) {
          await populatedeplies(commentt.replies);
        }
      }
      return comments;
    }

    Blog.comments = await populatedeplies(Blog.comments);

    return res
      .status(200)
      .json({ success: true, message: "blog fetched successfuly", Blog });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "errror while fetchinng blog",
      error: err.message,
    });
  }
}

async function updateblog(req, res) {
  try {
    // console.log("1");
    const createdby = req.user;
    const { id } = req.params;
    const { title, description } = req.body;
    const { image, "content images": contentimage } = req.files;
    const draft = req.body.draft == "false" ? false : true;
    // console.log("content image-",contentimage)
    // console.log(image);
    const content = JSON.parse(req.body.content);
    const existingimage = JSON.parse(req.body.existingimage);
    const tags = JSON.parse(req.body.tags);

    //  console.log({ title, description, content, existingimage });
    // console.log("Blog id-", id);
    // console.log("userid-", createdby);
    const Blog = await blog.findOne({ blogid: id });
    if (!Blog) {
      return res.status(400).json({
        success: false,
        message: "blog not found",
      });
    }

    const imagetodelete = Blog.content.blocks
      .filter((block) => block.type === "image")
      .filter(
        (oldblock) =>
          !existingimage.some(
            (newblock) => newblock.url === oldblock.data.file.url,
          ),
      )
      .map((block) => block.data.file.imageid);

    if (imagetodelete > 0) {
      await promiseHooks.all(imagetodelete.map((id) => deleteimgfromcloud(id)));
    }

    if (contentimage) {
      let imageindex = 0;
      for (let i = 0; i < content.blocks.length; i++) {
        const block = content.blocks[i];
        if (block.type == "image" && contentimage[imageindex]) {
          // console.log(contentimage[imageindex]);
          const { secure_url, public_id } = await uploadimageoncloud(
            `data:${contentimage[imageindex].mimetype};base64,${contentimage[imageindex].buffer.toString("base64")}`,
          );
          ((block.data.file.url = secure_url),
            (block.data.file.imageid = public_id));
          imageindex++;
        }
      }
    }
    if (createdby.toString() !== Blog.createdby.toString()) {
      return res.status(400).json({
        success: false,
        message: "you are not authorised for this action",
      });
    }
    if (image) {
      await deleteimgfromcloud(Blog.imageid);
      const { secure_url, public_id } = await uploadimageoncloud(
        `data:${image[0].mimetype};base64,${image[0].buffer.toString("base64")}`,
      );
      Blog.image = secure_url;
      Blog.imageid = public_id;
    }

    Blog.title = title ?? Blog.title;
    Blog.description = description ?? Blog.description;
    Blog.draft = draft ?? Blog.draft;
    Blog.content = content ?? Blog.content;
    Blog.tags = tags ?? Blog.tags;

    const updatedblog = await Blog.save();
    // console.log(JSON.stringify(updatedblog.content.blocks, null, 2));
    if (draft) {
      return res
        .status(200)
        .json({ message: "Blog updated succcesfully", updatedblog });
    }

    return res.status(200).json({
      success: true,
      message: "bllog updated successfuly",
      updatedblog,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      success: false,
      message: "error while updating blog",
      error: err.message,
    });
  }
}

async function deleteblog(req, res) {
  try {
    const createdby = req.user;
    const { id } = req.params; //here id is blog id
    const findblog = await blog.findById(id);
    if (!findblog) {
      return res
        .status(500)
        .json({ success: false, message: "blog not found" });
    }

    if (createdby.toString() !== findblog.createdby.toString()) {
      return res.status(400).json({
        success: false,
        message: "you are not authorised for this action",
      });
    }
    await deleteimgfromcloud(findblog.imageid);
    //blog dlt krenge
    await blog.findByIdAndDelete(id);
    //user ke blog array me se us blog ki id dlt krenge

    await user.findByIdAndUpdate(createdby, { $pull: { blogs: id } });

    return res
      .status(200)
      .json({ success: true, message: "blog deleted successfuly" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "error while deleting blog", error: err.message });
  }
}

async function likes(req, res) {
  try {
    const createdby = req.user;
    const { id } = req.params; //here id is blog id
    const findblog = await blog.findById(id);

    if (!findblog) {
      return res.status(400).json({
        success: false,
        message: "blog not found",
      });
    }

    const alreadyliked = findblog.likes.includes(createdby);
    //     const alreadyliked = findblog.likes.some(
    //   (likeid) => likeid.toString() === createdby.toString()
    // );
    if (alreadyliked) {
      await blog.findByIdAndUpdate(id, { $pull: { likes: createdby } });
      await user.findByIdAndUpdate(createdby, { $pull: { likedblog: id } });
      return res.status(200).json({
        success: true,
        message: "blog unliked succesfully",
      });
    }
    await blog.findByIdAndUpdate(id, { $push: { likes: createdby } });
    await user.findByIdAndUpdate(createdby, { $push: { likedblog: id } });
    return res.status(200).json({
      success: true,
      message: "blog liked succesfully",
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "error while liking blog",
      error: err.message,
    });
  }
}

async function saveblog(req, res) {
  try {
    const userid = req.user;

    const { blogid } = req.params;
    const findblog = await blog.findById(blogid);

    if (!findblog) {
      return res.status(400).json({
        success: false,
        message: "blog not found",
      });
    }

    const alreadysaved = findblog.totalsaves.includes(userid);

    if (!alreadysaved) {
      await blog.findByIdAndUpdate(blogid, {
        $addToSet: { totalsaves: userid },
      });
      await user.findByIdAndUpdate(userid, {
        $addToSet: { savedblogs: blogid },
      });
      return res.status(200).json({
        success: true,
        message: "blog has been saved",
      });
    }

    await blog.findByIdAndUpdate(blogid, { $pull: { totalsaves: userid } });
    await user.findByIdAndUpdate(userid, { $pull: { savedblogs: blogid } });
    return res.status(200).json({
      success: true,
      message: "blog has been unsaved",
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "error while saving blog",
      error: err.message,
    });
  }
}

async function Searchblogs(req, res) {
  try {
    const { searchquery, tag } = req.query;
    // console.log(req.query)
    // console.log(searchquery, tag);
    let query;
    if (tag) {
      query = { tags: tag };
    } else {
      query = {
        $or: [
          {
            title: { $regex: searchquery, $options: "i" },
          },
          { description: { $regex: searchquery, $options: "i" } },
        ],
      };
    }

    const blogs = await blog
      .find(query)
      .populate("createdby", "name profilepic");

    if (blogs.length == 0) {
      return res.status(400).json({
        success: false,
        message:
          "Make sure all words are spelled correctly. Try different keywords.Try more general keywords",
      });
    }
    return res.status(200).json({
      success: true,
      message: "fetched succesfully",
      blogs,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "error while fetching search blogs",
      error: err.message,
    });
  }
}
module.exports = {
  createblog,
  updateblog,
  deleteblog,
  getblogbyid,
  getblogs,
  likes,
  saveblog,
  Searchblogs,
};

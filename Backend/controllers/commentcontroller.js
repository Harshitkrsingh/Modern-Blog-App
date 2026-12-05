const blog = require("../models/blogschema");
const comment = require("../models/commentschema");
async function addcomment(req, res) {
  try {
    const createdby = req.user;
    // console.log("req.user:",req.user);
    const { id } = req.params; //here id is blog id
    // console.log(req.body)
    const { commenttext } = req.body;
    if (!commenttext) {
      return res.status(400).json({
        success: false,
        message: "please enter the comment",
      });
    }

    const findblog = await blog.findById(id);
    if (!findblog) {
      return res.status(400).json({
        success: false,
        message: "blog not found",
      });
    }
    const newcomment = await comment.create({
      commenttext,
      blog: id,
      user: createdby,
    });
    await newcomment.populate("user", "name email");
    await blog.findByIdAndUpdate(id, { $push: { comments: newcomment._id } });
    return res.status(200).json({
      success: true,
      message: "comment added succesfully",
      newcomment,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "error while adding comment",
      error: err.message,
    });
  }
}

async function deletecomment(req, res) {
  try {
    const userid = req.user;
    // console.log(userid);
    const { id } = req.params;

    const findcomment = await comment.findById(id);

    if (!findcomment) {
      return res.status(400).json({
        success: false,
        message: "comment not found",
      });
    }
    const findblog = await blog.findById(findcomment.blog);

    if (!findblog) {
      return res.status(400).json({
        success: false,
        message: "blog not found",
      });
    }

    if (
      userid.toString() !== findcomment.user.toString() &&
      findblog.createdby.toString() !== userid.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "you are not authorised to delete",
      });
    }

    async function deletecommentandreplies(id) {
      let Comment = await comment.findById(id);
      if (!Comment) {
        return;
      }
      for (let replyid of Comment.replies) {
        await deletecommentandreplies(replyid);
      }

      if (Comment.parentcommentid) {
        await comment.findByIdAndUpdate(Comment.parentcommentid, {
          $pull: { replies: id },
        });
      }

      await comment.findByIdAndDelete(id); // Delete actual comment document
    }

    await deletecommentandreplies(id);
    // Remove comment ID from blog.comments

    await blog.findByIdAndUpdate(findcomment.blog, { $pull: { comments: id } });

    return res.status(200).json({
      success: true,
      message: "comment deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "error while deleting comment",
      error: err.message,
    });
  }
}

async function editcomment(req, res) {
  try {
    const userid = req.user;
    // console.log(userid);
    const { id } = req.params;
    const { updatedcomment } = req.body;

    const findcomment = await comment.findById(id);

    if (!findcomment) {
      return res.status(400).json({
        success: false,
        message: "comment not found",
      });
    }

    if (userid.toString() !== findcomment.user.toString()) {
      return res.status(400).json({
        success: false,
        message: "you are not authorised to edit comment",
      });
    }
    const editedcomment = await comment.findByIdAndUpdate(
      id,
      { commenttext: updatedcomment },
      { new: true },
    );
    return res.status(200).json({
      editedcomment,
      success: true,
      message: "comment updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "error while updating comment",
      error: err.message,
    });
  }
}

async function likecomment(req, res) {
  try {
    const userid = req.user;
    const { id } = req.params;
    const findcomment = await comment.findById(id);
    if (!findcomment) {
      return res.status(400).json({
        success: false,
        message: "comment not found",
      });
    }
    const alreadtliked = findcomment.likes.includes(userid);
    if (alreadtliked) {
      await comment.findByIdAndUpdate(id, { $pull: { likes: userid } });
      return res.status(200).json({
        success: true,
        message: "comment unliked succesfully",
      });
    }
    await comment.findByIdAndUpdate(id, { $push: { likes: userid } });

    return res.status(200).json({
      success: true,
      message: "comment liked succesfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "error while liking comment",
      error: err.message,
    });
  }
}

async function addnestedcomment(req, res) {
  // console.log("req backend me agyi")
  const userid = req.user; //comming through auth.js
  const { parentcommentid, id: blogid } = req.params;
  const { commenttext } = req.body;
  const findcomment = await comment.findById(parentcommentid);

  try {
    if (!commenttext) {
      return res.status(400).json({
        success: false,
        message: " please enter the comment",
      });
    }
    if (!findcomment) {
      return res.status(400).json({
        success: false,
        message: " parentcomment not found",
      });
    }
    const findblog = await blog.findById(blogid);
    if (!findblog) {
      return res.status(400).json({
        success: false,
        message: "blog not found",
      });
    }

    const newreply = await comment.create({
      commenttext,
      blog: blogid,
      user: userid,
      parentcommentid,
      replies: [],
    });
    await newreply.populate("user", "name email");

    await comment.findByIdAndUpdate(parentcommentid, {
      $push: { replies: newreply._id },
    });

    return res.status(200).json({
      success: true,
      message: "Reply added successfully",
      newreply,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "error ehile creating nested comment",
      error: err.message,
    });
  }
}

async function deletenestedcomment(req, res) {
  try {
    const userid = req.user;
    // console.log(userid);
    const { id } = req.params;

    const findcomment = await comment.findById(id);

    if (!findcomment) {
      return res.status(400).json({
        success: false,
        message: "comment not found",
      });
    }
    const findblog = await blog.findById(findcomment.blog);

    if (!findblog) {
      return res.status(400).json({
        success: false,
        message: "blog not found",
      });
    }

    if (
      userid.toString() !== findcomment.user.toString() &&
      findblog.createdby.toString() !== userid.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "you are not authorised to delete",
      });
    }

    await comment.deleteMany({ _id: { $in: findcomment.replies } });

    // Remove comment ID from blog.comments
    await blog.findByIdAndUpdate(findcomment.blog, { $pull: { comments: id } });

    // Delete actual comment document
    await comment.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "comment deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "error while deleting comment",
      error: err.message,
    });
  }
}

module.exports = {
  addcomment,
  deletecomment,
  editcomment,
  likecomment,
  addnestedcomment,
  deletenestedcomment,
};

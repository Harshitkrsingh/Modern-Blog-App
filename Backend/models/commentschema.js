const mongoose = require("mongoose");
const commentschema = mongoose.Schema(
  {
    commenttext: {
      type: String,
      required: true,
    },
    blog: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "blog",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    replies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "comment",
      },
    ],
    parentcommentid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "comment",
      default:null
    },
  },
  { timestamps: true },
);

const comment = mongoose.model("comment", commentschema);

module.exports = comment;

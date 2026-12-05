const mongoose = require("mongoose");
const blogschema = mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      required: true,
    },
    description: {
      type: String,
    },
    draft: {
      type: Boolean,
      default: false,
    },
    content: {
      type: Object,
      required: true,
    },
    createdby: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "comment",
      },
    ],
    image: {
      type: String,
      required: true,
    },

    imageid: {
      type: String,
      required: true,
    },
    blogid: {
      type: String,
      required: true,
      unique: true,
    },

    totalsaves: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    tags: {
      type: [String],
    },
  },
  {
    timestamps: true,
  },
);

const blog = mongoose.model("blog", blogschema);

module.exports = blog;

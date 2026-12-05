const blog = require("./blogschema");

const mongoose = require("mongoose");

const userschema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      unique: true,
    },
    password: {
      type: String,
      require: true,
    },
    blogs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "blog",
      },
    ],
    verify: {
      type: Boolean,
      default: false,
    },
    googleauth: {
      type: Boolean,
      default: false,
    },
    profilepic: {
      type: String,
      default: null,
    },
    profilepicid: {
      type: String,
      default: null,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    likedblog: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "blog",
      },
    ],
    savedblogs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "blog",
      },
    ],
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
      },
    ],
    bio: {
      type: String,
      ref: "user",
    },

    showlikedblogs: {
      type: Boolean,
      default: true,
    },
    showsavedblogs: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const user = mongoose.model("user", userschema);

module.exports = user;

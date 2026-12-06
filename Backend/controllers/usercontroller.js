require("dotenv").config();
const {
  uploadimageoncloud,
  deleteimgfromcloud,
} = require("../utils/uploadimageoncloud");
const verifytoken = require("../utils/verifytoken");
const transporter = require("../utils/transporter");
const user = require("../models/userschema");
const bcrypt = require("bcrypt");
const generatejwt = require("../utils/generateToken");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const ShortUniqueId = require("short-unique-id");
const { randomUUID } = new ShortUniqueId({ length: 5 });

if (!getApps().length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : require("../config/serviceAccountKey.json");

  initializeApp({
    credential: cert(serviceAccount),
  });
}
async function postuser(req, res) {
  const { name, password, email } = req.body;
  try {
    if (!name)
      return res
        .status(400)
        .json({ success: false, message: "Please enter the name" });
    if (!password)
      return res
        .status(400)
        .json({ success: false, message: "Please enter the password" });
    if (!email)
      return res
        .status(400)
        .json({ success: false, message: "Please enter the email" });
    const checkforexistingemailuser = await user.findOne({ email });
    if (checkforexistingemailuser) {
      if (checkforexistingemailuser.googleauth) {
        return res.status(400).json({
          success: false,
          message:
            "This email is already registered with google.please try through login form",
        });
      }
      if (checkforexistingemailuser.verify) {
        return res.status(400).json({
          success: false,
          message: "This email already has an account, try with another",
        });
      } else {
        let verificationtoken = await generatejwt({
          email: checkforexistingemailuser.email,
          id: checkforexistingemailuser._id,
        });
        const sendingemail = await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: checkforexistingemailuser.email,
          subject: "Email verification",
          text: "please verify your email",
          html: `
  <div style="font-family: Arial; text-align: center; padding: 25px; background: #f8fafc;">
    <h2 style="color: #2563eb;">✦ BlogSpace</h2>

    <h3>Hey there! 👋</h3>

    <p>Thanks for joining BlogSpace!</p>
    <p>Please verify your email to get started.</p>

    <a href="${process.env.FRONTEND_URL}/verify-email/${verificationtoken}"
       style="background: #2563eb; color: white; padding: 12px 25px; 
       text-decoration: none; border-radius: 8px; display: inline-block;">
       Verify Email
    </a>

    <p style="color: gray; font-size: 12px;">
      If you didn't create this account, ignore this email.
    </p>
  </div>
`,
        });

        return res.status(201).json({
          success: true,
          message: "Please check your email to veirfy your account ",
        });
      }
    }
    const hashedpass = await bcrypt.hash(password, 10);
    const username = email.split("@")[0] + randomUUID();
    const newuser = await user.create({
      name,
      email,
      password: hashedpass,
      username,
      verify: true,
    });
    let verificationtoken = await generatejwt({
      email: newuser.email,
      id: newuser._id,
    });
    // const sendingemail = await transporter.sendMail({
    //   from: process.env.EMAIL_USER,
    //   to: email,
    //   subject: "Email verification",
    //   text: "please verify your email",
    //   html: `
    //   <div style="font-family: Arial; text-align: center; padding: 25px; background: #f8fafc;">
    //     <h2 style="color: #2563eb;">✦ BlogSpace</h2>

    //     <h3>Hey there! 👋</h3>

    //     <p>Thanks for joining BlogSpace!</p>
    //     <p>Please verify your email to get started.</p>

    //     <a href="${process.env.FRONTEND_URL}/verify-email/${verificationtoken}"
    //        style="background: #2563eb; color: white; padding: 12px 25px;
    //        text-decoration: none; border-radius: 8px; display: inline-block;">
    //        Verify Email
    //     </a>

    //     <p style="color: gray; font-size: 12px;">
    //       If you didn't create this account, ignore this email.
    //     </p>
    //   </div>
    // `,
    // });
    // return res.status(201).json({
    //   success: true,
    //   message: "Please check your email to veirfy your account ",
    // });
    return res.status(201).json({
      success: true,
      message: "Account created succesfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error while adding user",
      error: err.message,
    });
  }
}
async function verifyuseremail(req, res) {
  try {
    const { verificationtoken } = req.params;
    const verifying = await verifytoken(verificationtoken);
    // console.log("Decoded Token:", verifying);
    if (!verifying) {
      return res.status(400).json({
        success: false,
        message: "Invalid Token/Email expired",
      });
    }

    const { id } = verifying;
    console.log("User ID:", id);
    const userr = await user.findByIdAndUpdate(
      id,
      { verify: true },
      { new: true },
    );

    console.log(userr);

    if (!userr) {
      return res
        .status(404)
        .json({ success: false, message: "user not exist" });
    }

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error while Email verification",
      error: err.message,
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!password)
      return res
        .status(400)
        .json({ success: false, message: "Please enter the password" });
    if (!email)
      return res
        .status(400)
        .json({ success: false, message: "Please enter the email" });

    const checkforexistingemailuser = await user.findOne({ email });

    if (!checkforexistingemailuser) {
      return res
        .status(404)
        .json({ success: false, message: "user not exist" });
    }

    if (checkforexistingemailuser.googleauth) {
      return res.status(400).json({
        success: false,
        message:
          "This email is already registered with google.please try through login form",
      });
    }

    const checkforpassword = await bcrypt.compare(
      password,
      checkforexistingemailuser.password,
    );

    if (!checkforpassword)
      return res
        .status(400)
        .json({ success: false, message: "Incorrect password" });

    if (!checkforexistingemailuser.verify) {
      let verificationtoken = await generatejwt({
        email: checkforexistingemailuser.email,
        id: checkforexistingemailuser._id,
      });

      const sendingemail = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: checkforexistingemailuser.email,
        subject: "Email verification",
        text: "please verify your email",
        html: `
  <div style="font-family: Arial; text-align: center; padding: 25px; background: #f8fafc;">
    <h2 style="color: #2563eb;">✦ BlogSpace</h2>

    <h3>Hey there! 👋</h3>

    <p>Thanks for joining BlogSpace!</p>
    <p>Please verify your email to get started.</p>

    <a href="${process.env.FRONTEND_URL}/verify-email/${verificationtoken}"
       style="background: #2563eb; color: white; padding: 12px 25px; 
       text-decoration: none; border-radius: 8px; display: inline-block;">
       Verify Email
    </a>

    <p style="color: gray; font-size: 12px;">
      If you didn't create this account, ignore this email.
    </p>
  </div>
`,
      });
      return res
        .status(400)
        .json({ success: false, message: "Please verify your Email" });
    }

    const token = await generatejwt({
      email: checkforexistingemailuser.email,
      id: checkforexistingemailuser.id,
    });
    // console.log(checkforexistingemailuser.bio)

    return res.status(200).json({
      success: true,
      message: "logged in successfuly",
      user: {
        id: checkforexistingemailuser._id,
        name: checkforexistingemailuser.name,
        email: checkforexistingemailuser.email,
        profilepic: checkforexistingemailuser.profilepic,
        username: checkforexistingemailuser.username,
        bio: checkforexistingemailuser.bio,
        showlikedblogs: checkforexistingemailuser.showlikedblogs,
        showsavedblogs: checkforexistingemailuser.showsavedblogs,
        token,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Error while login user",
      error: err.message,
    });
  }
}

async function googlelogin(req, res) {
  try {
    const { accesstoken } = req.body;

    const response = await getAuth().verifyIdToken(accesstoken);

    const { name, email } = response;

    let userr = await user.findOne({ email });

    if (userr) {
      // alredy resitered
      if (userr.googleauth) {
        const token = await generatejwt({
          email: userr.email,
          id: userr.id,
        });

        return res.status(200).json({
          success: true,
          message: "logged in successfuly",
          user: {
            id: userr._id,
            name: userr.name,
            email: userr.email,
            profilepic: userr.profilepic,
            username: userr.username,
            bio: userr.bio,
            showlikedblogs: userr.showlikedblogs,
            showsavedblogs: userr.showsavedblogs,
            token,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          message:
            "This email is already registered without google.please try through login form",
        });
      }
    } else {
      let username = email.split("@")[0] + randomUUID();
      let newuser = await user.create({
        name,
        email,
        username,
        googleauth: true,
        verify: true,
      });
      const token = await generatejwt({
        email: newuser.email,
        id: newuser.id,
      });
      return res.status(200).json({
        success: true,
        message: "Account created successfuly",
        user: {
          id: newuser._id,
          name: newuser.name,
          email: newuser.email,
          username: newuser.username,
          token,
        },
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(401).json({
      success: false,
      message: err.message,
    });
  }
}

async function getuser(req, res) {
  try {
    const alluser = await user.find({}).select("-password");
    res.status(200).json({ success: true, alluser });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error while retrieving users",
      error: err.message,
    });
  }
}

async function getuserbyid(req, res) {
  try {
    const { username } = req.params;

    const User = await user
      .findOne({ username })
      .select("-password")
      .populate({
        path: "blogs",
        select:
          "title description image blogid createdAt draft createdby likes comments",
        populate: {
          path: "createdby",
          select: "name username",
        },
      })
      .populate({
        path: "followers",
        select: "name username profilepic",
      })
      .populate({
        path: "following",
        select: "name username profilepic",
      })
      .populate({
        path: "likedblog",
        select:
          "title description image blogid createdAt createdby likes comments",
        populate: {
          path: "createdby",
          select: "name username",
        },
      })
      .populate({
        path: "savedblogs",
        select:
          "title description image blogid createdAt createdby likes comments",
        populate: {
          path: "createdby",
          select: "name username",
        },
      });

    if (!User) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      User,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "error while retrieving user through username",
      error: err.message,
    });
  }
}

async function updateuserbyid(req, res) {
  try {
    const { id } = req.params;
    const { name, bio, username } = req.body;
    const profilepic = req.file;
    const userr = await user.findById(id);
    // console.log(bio);

    if (userr.username != username) {
      const finduser = await user.findOne({ username });
      if (finduser) {
        return res
          .status(400)
          .json({ success: false, message: "username already taken" });
      }
    }

    if (!req.body.profilepic) {
      if (userr.profilepicid) {
        await deleteimgfromcloud(userr.profilepicid);
        userr.profilepic = null;
        userr.profilepicid = null;
      }
    }

    if (profilepic) {
      if (userr.profilepicid) {
        await deleteimgfromcloud(userr.profilepicid);
      }

      const { secure_url, public_id } = await uploadimageoncloud(
        `data:${profilepic.mimetype};base64,${profilepic.buffer.toString("base64")}`,
      );

      userr.profilepic = secure_url;
      userr.profilepicid = public_id;
    }

    userr.name = name && name !== "undefined" ? name : userr.name;

    userr.bio = bio !== undefined ? bio : userr.bio;

    userr.username =
      username && username !== "undefined" ? username : userr.username;
    await userr.save();
    // console.log(user.bio);
    // console.log(userr.profilepic);

    // console.log(profilepic)

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      userr: {
        name: userr.name,
        bio: userr.bio,
        username: userr.username,
        profilepic: userr.profilepic,
      },
    });
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json({ success: false, message: "Error while updating user" });
  }
}

async function deleteuserbyid(req, res) {
  try {
    const { id } = req.params;
    const deletedUser = await user.findByIdAndDelete(id);

    if (!deletedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Error while deleting user" });
  }
}

async function followuser(req, res) {
  try {
    const userid = req.user;
    const { followerid } = req.params;
    const finduser = await user.findById(followerid);

    if (!finduser) {
      return res.status(400).json({
        success: false,
        message: "user not found",
      });
    }

    const alreadyfollowed = finduser.followers.includes(userid);

    if (!alreadyfollowed) {
      await user.findByIdAndUpdate(followerid, {
        $addToSet: { followers: userid },
      });
      await user.findByIdAndUpdate(userid, {
        $addToSet: { following: followerid },
      });
      return res.status(200).json({
        success: true,
        message: "Followed",
      });
    }

    await user.findByIdAndUpdate(followerid, { $pull: { followers: userid } });
    await user.findByIdAndUpdate(userid, { $pull: { following: followerid } });
    return res.status(200).json({
      success: true,
      message: "unfollowed",
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "error while following user",
      error: err.message,
    });
  }
}

async function Showlikeandsave(req, res) {
  try {
    const userid = req.user;
    const { showlikedblogs, showsavedblogs } = req.body;

    const finduser = await user.findById(userid);

    if (!finduser) {
      return res.status(400).json({
        success: false,
        message: "user not found",
      });
    }
    await user.findByIdAndUpdate(userid, { showlikedblogs, showsavedblogs });
    return res.status(200).json({
      success: true,
      message: "visibility updated",
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "error while changing visibility",
      error: err.message,
    });
  }
}

module.exports = {
  postuser,
  getuser,
  getuserbyid,
  updateuserbyid,
  deleteuserbyid,
  login,
  verifyuseremail,
  googlelogin,
  followuser,
  Showlikeandsave,
};

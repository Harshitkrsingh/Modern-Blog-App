const cloudinary = require("cloudinary").v2;
async function uploadimageoncloud(imagepath) {
  try {
    const result = await cloudinary.uploader.upload(imagepath, {
      folder: "blog app",
    });
    //    console.log(result);
    return result;
  } catch (err) {
    console.log("error while uploading image on cloud", err);
    throw err;
  }
}

async function deleteimgfromcloud(imageid) {
  try {
    await cloudinary.uploader.destroy(imageid);
  } catch (err) {
    console.log("error while deleting image from cloud");
  }
}

module.exports = { uploadimageoncloud, deleteimgfromcloud };

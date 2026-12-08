const express = require("express");
const multer = require("multer");
const path = require("path");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

const IMAGE_TYPES = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

const storage = multer.diskStorage({
  destination: (request, file, callback) => {
    callback(null, path.join(__dirname, "..", "images"));
  },
  filename: (request, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    callback(null, "U" + Date.now() + "_" + Math.round(Math.random() * 1e9) + ext);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (request, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    callback(null, file.mimetype.startsWith("image/") && IMAGE_TYPES.includes(ext));
  },
});

router.get("/photosOfUser/:id", async (request, response) => {
  const id = request.params.id;
  try {
    const owner = await User.findOne({ _id: id });
    if (!owner) {
      return response.status(400).send({ message: "Not found user with id: " + id });
    }

    const photos = await Photo.find({ user_id: id }).select(
      "_id user_id comments file_name date_time"
    );

    const result = [];
    for (const photo of photos) {
      const comments = [];
      for (const c of photo.comments) {
        const user = await User.findOne({ _id: c.user_id }).select("_id first_name last_name");
        comments.push({
          _id: c._id,
          comment: c.comment,
          date_time: c.date_time,
          user: user,
        });
      }
      result.push({
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: comments,
      });
    }

    response.send(result);
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(400).send({ message: "Invalid user id: " + id });
    }
    response.status(500).send({ error });
  }
});

router.post("/commentsOfPhoto/:photo_id", async (request, response) => {
  const comment = request.body ? request.body.comment : undefined;
  if (typeof comment !== "string" || comment.trim() === "") {
    return response.status(400).send("Comment must not be empty");
  }
  try {
    const photo = await Photo.findOne({ _id: request.params.photo_id });
    if (!photo) {
      return response.status(400).send("Photo not found");
    }
    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: request.session.user_id,
    });
    await photo.save();
    response.send(photo.comments[photo.comments.length - 1]);
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(400).send("Invalid photo id");
    }
    response.status(500).send({ error });
  }
});

router.post("/photos/new", (request, response) => {
  upload.single("uploadedphoto")(request, response, async (error) => {
    if (error) {
      return response.status(400).send(error.message);
    }
    if (!request.file) {
      return response.status(400).send("No image file in the request");
    }
    try {
      const photo = await Photo.create({
        file_name: request.file.filename,
        date_time: new Date(),
        user_id: request.session.user_id,
        comments: [],
      });
      response.send(photo);
    } catch (err) {
      response.status(500).send({ error: err });
    }
  });
});

module.exports = router;

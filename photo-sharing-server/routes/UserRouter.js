const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../db/userModel");
const router = express.Router();

const isText = (value) => typeof value === "string" && value.trim() !== "";

router.post("/admin/login", async (request, response) => {
  const { login_name, password } = request.body || {};
  if (!isText(login_name) || !isText(password)) {
    return response.status(400).send("Login name and password are required");
  }
  try {
    const user = await User.findOne({ login_name: login_name.trim() });
    if (!user || !(await bcrypt.compare(password, user.password || ""))) {
      return response.status(400).send("Wrong login name or password");
    }
    request.session.regenerate((error) => {
      if (error) {
        return response.status(500).send("Cannot create session");
      }
      request.session.user_id = user._id.toString();
      response.send({
        _id: user._id,
        login_name: user.login_name,
        first_name: user.first_name,
        last_name: user.last_name,
      });
    });
  } catch (error) {
    response.status(500).send({ error });
  }
});

router.post("/admin/logout", (request, response) => {
  if (!request.session.user_id) {
    return response.status(400).send("No user is logged in");
  }
  request.session.destroy((error) => {
    if (error) {
      return response.status(500).send("Cannot logout");
    }
    response.clearCookie("connect.sid");
    response.send({ message: "Logged out" });
  });
});

router.post("/user", async (request, response) => {
  const { login_name, password, first_name, last_name, location, description, occupation } =
    request.body || {};
  if (!isText(login_name)) {
    return response.status(400).send("Login name is required");
  }
  if (!isText(password)) {
    return response.status(400).send("Password is required");
  }
  if (!isText(first_name)) {
    return response.status(400).send("First name is required");
  }
  if (!isText(last_name)) {
    return response.status(400).send("Last name is required");
  }
  try {
    const existed = await User.findOne({ login_name: login_name.trim() });
    if (existed) {
      return response.status(400).send("Login name already exists");
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      login_name: login_name.trim(),
      password: hash,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: typeof location === "string" ? location : "",
      description: typeof description === "string" ? description : "",
      occupation: typeof occupation === "string" ? occupation : "",
    });
    response.send({
      _id: user._id,
      login_name: user.login_name,
      first_name: user.first_name,
      last_name: user.last_name,
    });
  } catch (error) {
    response.status(500).send({ error });
  }
});

router.get("/user/list", async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name");
    response.send(users);
  } catch (error) {
    response.status(500).send({ error });
  }
});

router.get("/user/:id", async (request, response) => {
  const id = request.params.id;
  try {
    const user = await User.findOne({ _id: id }).select(
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      return response.status(400).send({ message: "Not found user with id: " + id });
    }
    response.send(user);
  } catch (error) {
    if (error.name === "CastError") {
      return response.status(400).send({ message: "Invalid user id: " + id });
    }
    response.status(500).send({ error });
  }
});

module.exports = router;

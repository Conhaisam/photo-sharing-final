const express = require("express");
const app = express();
const cors = require("cors");
const session = require("express-session");
const path = require("path");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

dbConnect();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 },
  })
);

app.use("/api", (request, response, next) => {
  const isPublic =
    request.path === "/admin/login" ||
    request.path === "/admin/logout" ||
    (request.method === "POST" && request.path === "/user");
  if (isPublic || request.session.user_id) {
    return next();
  }
  response.status(401).send({ message: "Unauthorized: please login" });
});

app.use("/api/images", express.static(path.join(__dirname, "images")));
app.use("/api", UserRouter);
app.use("/api", PhotoRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

app.listen(8081, () => {
  console.log("server listening on port 8081");
});

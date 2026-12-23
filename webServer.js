/**
 * This builds on the webServer of previous projects in that it exports the
 * current directory via webserver listing on a hard code (see portno below)
 * port. It also establishes a connection to the MongoDB named 'project6'.
 *
 * To start the webserver run the command:
 *    node webServer.js
 *
 * Note that anyone able to connect to localhost:portNo will be able to fetch
 * any file accessible to the current user in the current directory or any of
 * its children.
 *
 * This webServer exports the following URLs:
 * /            - Returns a text status message. Good for testing web server
 *                running.
 * /test        - Returns the SchemaInfo object of the database in JSON format.
 *                This is good for testing connectivity with MongoDB.
 * /test/info   - Same as /test.
 * /test/counts - Returns the population counts of the cs collections in the
 *                database. Format is a JSON object with properties being the
 *                collection name and the values being the counts.
 *
 * The following URLs need to be changed to fetch there reply values from the
 * database:
 * /user/list         - Returns an array containing all the User objects from
 *                      the database (JSON format).
 * /user/:id          - Returns the User object with the _id of id (JSON
 *                      format).
 * /photosOfUser/:id  - Returns an array with all the photos of the User (id).
 *                      Each photo should have all the Comments on the Photo
 *                      (JSON format).
 */

const mongoose = require("mongoose");
mongoose.Promise = require("bluebird");

const async = require("async");

const express = require("express");
const app = express();
const session = require("express-session");
const bodyParser = require("body-parser");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./images");
  },
  filename: (req, file, cb) => {
    cb(null, `U${Date.now()}_${file.originalname}`);
  },
});
const upload = multer({ storage: storage });

// Load the Mongoose schema for User, Photo, and SchemaInfo
const User = require("./schema/user.js");
const Photo = require("./schema/photo.js");
const SchemaInfo = require("./schema/schemaInfo.js");

// Load hash functions.
const pass = require("./password.js");

mongoose.set("strictQuery", false);
const mongoUrl = process.env.MONGO_URL || "mongodb://127.0.0.1/project6";
mongoose.connect(mongoUrl, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// We have the express static module
// (http://expressjs.com/en/starter/static-files.html) do all the work for us.
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  }),
);
app.use(bodyParser.json());
app.use(express.static(__dirname));

app.use((req, res, next) => {
  const openRoutes = ["/admin/login", "/admin/logout"];

  if (openRoutes.includes(req.path)) {
    return next();
  }

  if (req.method === "POST" && req.path === "/user") {
    return next();
  }

  // Everything else requires login.
  if (!req.session.user_id) {
    return res.status(401).send("Unauthorized");
  }

  return next();
});

app.get("/", function (request, response) {
  response.send("Simple web server of files from " + __dirname);
});

/**
 * Use express to handle argument passing in the URL. This .get will cause
 * express to accept URLs with /test/<something> and return the something in
 * request.params.p1.
 *
 * If implement the get as follows:
 * /test        - Returns the SchemaInfo object of the database in JSON format.
 *                This is good for testing connectivity with MongoDB.
 * /test/info   - Same as /test.
 * /test/counts - Returns an object with the counts of the different collections
 *                in JSON format.
 */
app.get("/test/:p1", function (request, response) {
  // Express parses the ":p1" from the URL and returns it in the request.params
  // objects.
  console.log("/test called with param1 = ", request.params.p1);

  const param = request.params.p1 || "info";

  if (param === "info") {
    // Fetch the SchemaInfo. There should only one of them. The query of {} will
    // match it.
    SchemaInfo.find({}, function (err, info) {
      if (err) {
        // Query returned an error. We pass it back to the browser with an
        // Internal Service Error (500) error code.
        console.error("Error in /user/info:", err);
        response.status(500).send(JSON.stringify(err));
        return;
      }
      if (info.length === 0) {
        // Query didn't return an error but didn't find the SchemaInfo object -
        // This is also an internal error return.
        response.status(500).send("Missing SchemaInfo");
        return;
      }

      // We got the object - return it in JSON format.
      console.log("SchemaInfo", info[0]);
      response.end(JSON.stringify(info[0]));
    });
  } else if (param === "counts") {
    // In order to return the counts of all the collections we need to do an
    // async call to each collections. That is tricky to do so we use the async
    // package do the work. We put the collections into array and use async.each
    // to do each .count() query.
    const collections = [
      { name: "user", collection: User },
      { name: "photo", collection: Photo },
      { name: "schemaInfo", collection: SchemaInfo },
    ];
    async.each(
      collections,
      function (col, done_callback) {
        col.collection.countDocuments({}, function (err, count) {
          col.count = count;
          done_callback(err);
        });
      },
      function (err) {
        if (err) {
          response.status(500).send(JSON.stringify(err));
        } else {
          const obj = {};
          for (let i = 0; i < collections.length; i++) {
            obj[collections[i].name] = collections[i].count;
          }
          response.end(JSON.stringify(obj));
        }
      },
    );
  } else {
    // If we know understand the parameter we return a (Bad Parameter) (400)
    // status.
    response.status(400).send("Bad param " + param);
  }
});

/**
 * URL /user/list - Returns all the User objects.
 */
app.get("/user/list", function (request, response) {
  User.find({}, { _id: 1, first_name: 1, last_name: 1 }, function (err, users) {
    if (err) {
      console.error("There is an error in the /user/list", err);
      response.status(500).send(JSON.stringify(err));
      return;
    }
    response.end(JSON.stringify(users));
  });
});

/**
 * URL /user/:id - Returns the information for User (id).
 */
app.get("/user/:id", function (request, response) {
  const id = request.params.id;
  User.findOne(
    { _id: { $eq: id } },
    { __v: 0, login_name: 0, password_digest: 0, salt: 0 },
    function (err, user) {
      if (err) {
        console.error("Error in /user/:id", err);
        response.status(400).send(JSON.stringify(err));
        return;
      }
      if (!user) {
        response.status(400).send("User not found");
        return;
      }
      response.end(JSON.stringify(user));
    },
  );
});

/**
 * URL /photosOfUser/:id - Returns the Photos for User (id).
 * Photos include _id, user_id, file_name, date_time, comments.
 * Each comment includes comment text, date_time, _id, and nested user
 * (_id, first_name, last_name). Mongoose documents are cloned with
 * structuredClone before augmenting comments for the wire format.
 */
app.get("/photosOfUser/:id", async (request, response) => {
  const { id } = request.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    response.status(400).send("Invalid user ID");
    return;
  }

  try {
    const userExists = await User.exists({ _id: id });
    if (!userExists) {
      response.status(400).send("User not found");
      return;
    }

    // structuredClone does the same as JSON.parse(JSON.stringify()) but better
    const photos = structuredClone(
      (
        await Photo.find({ user_id: id })
          .select("_id user_id comments file_name date_time")
          .lean()
      ).map((photo) => ({
        ...photo,
        _id: photo._id.toString(),
        user_id: photo.user_id.toString(),
        comments: (photo.comments ?? []).map((comment) => ({
          ...comment,
          _id: comment._id.toString(),
          user_id: comment.user_id.toString(),
        })),
      })),
    );

    const commentUsers = await User.find(
      {
        _id: {
          $in: [
            ...new Set(
              photos.flatMap(({ comments }) =>
                comments.map(({ user_id }) => user_id),
              ),
            ),
          ],
        },
      },
      "first_name last_name",
    ).lean();

    const commentUserById = Object.fromEntries(
      commentUsers.map(({ _id, first_name, last_name }) => [
        _id.toString(),
        {
          _id: _id.toString(),
          first_name,
          last_name,
        },
      ]),
    );

    response.status(200).json(
      photos.map((photo) => ({
        ...photo,
        comments: photo.comments.map(({ user_id, ...comment }) => ({
          ...comment,
          user: commentUserById[user_id],
        })),
      })),
    );
  } catch (err) {
    console.error("Error in /photosOfUser/:id", err);
    response.status(500).send(JSON.stringify(err));
  }
});

app.post("/admin/login", function (request, response) {
  const { login_name, password } = request.body;
  if (!login_name || !password) {
    response.status(400).send("login_name and password are required");
    return;
  }

  User.findOne({ login_name: login_name }, { __v: 0 }, function (err, user) {
    if (err) {
      console.error("Error in /admin/login", err);
      response.status(500).send(JSON.stringify(err));
      return;
    }

    if (!user) {
      response.status(400).send("Invalid login name or password");
      return;
    }

    if (!pass.doesPasswordMatch(user.password_digest, user.salt, password)) {
      response.status(400).send("Invalid login name or password");
      return;
    }

    request.session.user_id = user._id;
    response.end(JSON.stringify(user));
  });
});

app.post("/admin/logout", function (req, res) {
  if (!req.session.user_id) {
    return res.status(400).send("Not logged in");
  }

  return req.session.destroy(function (err) {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).send("Logout failed");
    }

    return res.status(200).send("Logged out");
  });
});

app.post("/user", function (request, response) {
  const {
    login_name,
    password,
    first_name,
    last_name,
    location,
    description,
    occupation,
  } = request.body;

  if (!login_name) {
    response.status(400).send("login_name is required");
    return;
  }
  if (!password) {
    response.status(400).send("password is required");
    return;
  }
  if (!first_name) {
    response.status(400).send("first_name is required");
    return;
  }
  if (!last_name) {
    response.status(400).send("last_name is required");
    return;
  }

  User.exists({ login_name: login_name }, function (err, exists) {
    if (err) {
      console.error("Error in /user exists check", err);
      response.status(500).send(JSON.stringify(err));
      return;
    }
    if (exists) {
      response.status(400).send("login_name already taken");
      return;
    }

    const hash_salt = pass.makePasswordEntry(password);
    const password_digest = hash_salt.hash;
    const salt = hash_salt.salt;

    User.create({
      _id: new mongoose.Types.ObjectId(),
      login_name,
      password_digest,
      salt,
      first_name,
      last_name,
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    })
      .then((newUser) => {
        request.session.user_id = newUser._id;
        response.end(JSON.stringify(newUser));
      })
      .catch((createErr) => {
        console.error("Error in /user create", createErr);
        response.status(500).send(JSON.stringify(createErr));
      });
  });
});
app.post("/commentsOfPhoto/:photo_id", async function (request, response) {
  const { photo_id } = request.params;
  const { comment } = request.body;

  if (!comment) {
    response.status(400).send("A comment is required!!");
    return;
  }
  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      response.status(400).send("Photo not found");
      return;
    }

    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: request.session.user_id,
    });

    await photo.save();
    response.status(200).send("Comment added");
  } catch (err) {
    console.error("Error in /commentsOfPhoto/:photo_id", err);
    response.status(500).send(JSON.stringify(err));
  }
});

app.post(
  "/photos/new",
  upload.single("uploadedphoto"),
  async (request, response) => {
    if (!request.file) {
      return response.status(400).send("No file uploaded");
    }

    const userId = request.session.user_id;

    if (!userId) {
      return response.status(401).send("Unauthorized");
    }

    try {
      await Photo.create({
        file_name: request.file.filename,
        date_time: new Date().toISOString(),
        user_id: userId,
        comments: [],
      });
      return response.status(200).send("Photo uploaded");
    } catch (err) {
      return response.status(500).send(err);
    }
  },
);
const server = app.listen(3000, function () {
  const port = server.address().port;
  console.log(
    "Listening at http://localhost:" +
      port +
      " exporting the directory " +
      __dirname,
  );
});

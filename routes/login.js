const express = require("express");
const uid = require("uid2");
const sha256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");

const User = require("../models/User");

const router = express.Router();

router.post("/user/signup", async (req, res) => {
  console.log("route : POST /user/signup");

  try {
    const { username, email, password, newsletter } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username missing" });
    }

    const isUserExisting = await User.findOne({ email });

    if (isUserExisting) {
      res.status(400).json({ message: "User already existing" });
    } else {
      const salt = uid(16);
      const token = uid(64);

      const saltedPassword = password + salt;
      const hash = sha256(saltedPassword);

      const encodedHash = encBase64.stringify(hash);

      const user = new User({
        email,
        account: {
          username,
          avatar: {},
        },
        newsletter,
        token,
        hash: encodedHash,
        salt,
      });

      await user.save();

      const returnedResponse = {
        account: {
          username: user.account.username,
        },
        token: user.token,
        _id: user._id,
      };

      res.status(200).json(returnedResponse);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/user/login", async (req, res) => {
  console.log("route : POST /user/login");

  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user) {
      const { salt, hash } = user;

      const saltedPassword = password + salt;
      const shaHash = sha256(saltedPassword);
      const newHash = encBase64.stringify(shaHash);

      if (newHash === hash) {
        const returnedResponse = {
          _id: user.id,
          token: user.token,
          account: {
            username: user.account.username,
          },
        };

        res.status(200).json(returnedResponse);
      } else {
        res.status(401).json({ message: "Wrong email or password" });
      }
    } else {
      res.status(401).json({ message: "User is not existing" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

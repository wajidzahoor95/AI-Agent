const router = require("express").Router();
const User = require("../models/User");
const { signIn, signOut, requireAuth } = require("../auth");

const text = (v) => (typeof v === "string" ? v.trim() : "");
const fail = (res, code, message) => res.status(code).json({ success: false, message });
const send = (res, user) => res.json({ success: true, username: user.username, email: user.email });

router.post("/register", async (req, res) => {
  const username = text(req.body.username), email = text(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (username.length < 3 || username.length > 30 || !/^\S+@\S+\.\S+$/.test(email)) return fail(res, 400, "Enter a valid username and email.");
  if (password.length < 8 || password.length > 72) return fail(res, 400, "Password must be 8 to 72 characters.");
  if (await User.exists({ $or: [{ email }, { username }] })) return fail(res, 400, "That email or username is already in use.");
  const user = await User.create({ username, email, password });
  signIn(res, user._id);
  send(res, user);
});

router.post("/login", async (req, res) => {
  const user = await User.findOne({ email: text(req.body.email).toLowerCase() });
  if (!user || typeof req.body.password !== "string" || !(await user.matchPassword(req.body.password)))
    return fail(res, 401, "Invalid email or password.");
  signIn(res, user._id);
  send(res, user);
});

router.post("/logout", (req, res) => { signOut(res); res.json({ success: true }); });

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  return user ? send(res, user) : fail(res, 401, "Please sign in again.");
});

module.exports = router;

const jwt = require("jsonwebtoken");

const cookie = { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/" };

const signIn = (res, id) =>
  res.cookie("token", jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" }), { ...cookie, maxAge: 7 * 864e5 });

const signOut = (res) => res.clearCookie("token", cookie);

function requireAuth(req, res, next) {
  const token = /(?:^|;\s*)token=([^;]+)/.exec(req.headers.cookie || "")?.[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    next();
  } catch {
    res.status(401).json({ success: false, message: "Please sign in again." });
  }
}

module.exports = { signIn, signOut, requireAuth };

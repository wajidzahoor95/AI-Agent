require("dotenv").config();
const path = require("path");
const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("Set JWT_SECRET (32+ characters) in .env");
  process.exit(1);
}

const app = express();
const web = path.join(__dirname, "../frontend");
const lib = (p) => (req, res) => res.sendFile(path.join(__dirname, "../node_modules", p));

app.use(helmet({ contentSecurityPolicy: { directives: {
  scriptSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
  fontSrc: ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
  upgradeInsecureRequests: process.env.NODE_ENV === "production" ? [] : null,
} } }));
app.use(express.json({ limit: "200kb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60000, limit: 50 }), require("./routes/auth"));
app.use("/api/chat", require("./routes/chat"));
app.get("/vendor/marked.js", lib("marked/lib/marked.umd.js"));
app.get("/vendor/purify.js", lib("dompurify/dist/purify.min.js"));
app.use(express.static(web, { extensions: ["html"] }));
app.use((req, res) => res.status(404).json({ success: false, message: "Not found" }));
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || (err.code === "LIMIT_FILE_SIZE" ? 413 : 500)).json({ success: false, message: "Request failed." });
});

require("./config/db")().then(() => {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Open http://localhost:${port}`));
});

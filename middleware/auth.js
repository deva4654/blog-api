const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  // Read raw header
  const raw = req.header("Authorization");
  console.log("🔐 Authorization header:", raw);

  // Extract token after "Bearer "
  const token =
    raw && raw.startsWith("Bearer ")
      ? raw.slice(7).trim()
      : null;

  console.log("🔐 Extracted token:", token);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "No token, authorization denied"
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Decoded token:", decoded);
    req.user = decoded; // { id, username, iat, exp }
    next();
  } catch (err) {
    console.error("❌ JWT verify error:", err.message);
    return res.status(401).json({
      success: false,
      message: "Token is not valid"
    });
  }
};

module.exports = auth;


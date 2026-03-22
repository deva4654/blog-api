const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
      unique: true,
      lowercase: true
    },
    password: {
      type: String,
    email: {
      type: String,
      required: true,
      required: true,   // already hashed before saving
      select: false
    },
    bio: {
      type: String,
      default: ""
    },
    avatar: {
      type: String,
      default: "https://via.placeholder.com/150"
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  { timestamps: true }
);

// ❌ No pre('save') hook here at all
// ❌ No function using next()

module.exports = mongoose.model("User", userSchema);



const express = require("express");
const Post = require("../models/Post");
const auth = require("../middleware/auth");
const router = express.Router();

// CREATE post (protected)
router.post("/", auth, async (req, res) => {
  try {
    const post = await Post.create({
      ...req.body,
      author: req.user.id  // Auto-set current user as author
    });
    
    // Populate author info
    const populatedPost = await Post.findById(post._id)
      .populate("author", "username avatar")
      .lean();
      
    res.status(201).json({
      success: true,
      post: populatedPost
    });
  } catch (err) {
    res.status(400).json({ 
      success: false, 
      message: err.message 
    });
  }
});

// READ all posts (with populate)
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "username avatar bio")
      .populate("likes", "username avatar")
      .sort({ createdAt: -1 })
      .lean();
      
    res.json({
      success: true,
      posts
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
});

// READ single post (with populate)
router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate("author", "username avatar bio")
      .populate("likes", "username avatar")
      .lean();
      
    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: "Post not found" 
      });
    }
    
    res.json({
      success: true,
      post
    });
  } catch (err) {
    res.status(404).json({ 
      success: false, 
      message: "Post not found" 
    });
  }
});

// UPDATE post (only owner)
router.put("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findOne({ 
      _id: req.params.id, 
      author: req.user.id 
    });
    
    if (!post) {
      return res.status(403).json({ 
        success: false, 
        message: "Not authorized to edit this post" 
      });
    }
    
    const updated = await Post.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
    .populate("author", "username avatar")
    .lean();
    
    res.json({
      success: true,
      post: updated
    });
  } catch (err) {
    res.status(400).json({ 
      success: false, 
      message: err.message 
    });
  }
});

// DELETE post (only owner)
router.delete("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findOneAndDelete({ 
      _id: req.params.id, 
      author: req.user.id 
    });
    
    if (!post) {
      return res.status(403).json({ 
        success: false, 
        message: "Not authorized to delete this post" 
      });
    }
    
    res.json({ 
      success: true, 
      message: "Post deleted successfully" 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
});

// 🔥 LIKE / UNLIKE post (toggle)
router.post("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ 
        success: false, 
        message: "Post not found" 
      });
    }

    const userId = req.user.id;
    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      // Unlike
      await Post.findByIdAndUpdate(req.params.id, {
        $pull: { likes: userId }
      });
      res.json({ 
        success: true, 
        message: "Post unliked", 
        action: "unlike",
        likesCount: post.likes.length - 1 
      });
    } else {
      // Like
      await Post.findByIdAndUpdate(req.params.id, {
        $push: { likes: userId }
      });
      res.json({ 
        success: true, 
        message: "Post liked", 
        action: "like", 
        likesCount: post.likes.length + 1 
      });
    }
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: err.message 
    });
  }
});

module.exports = router;

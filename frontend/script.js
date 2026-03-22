// 🔥 AUTO-DETECT PORT - WORKS ANYWHERE!
const getApiUrl = () => {
  const hostname = window.location.hostname;
  const port = window.location.port || 80;
  return `http://${hostname}:${port}/api`;
};

const API_URL = getApiUrl();
console.log("🚀 API Connected:", API_URL);

function getToken() {
  return localStorage.getItem("token");
}
// ... rest stays same

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

function isLoggedIn() {
  return !!getToken();
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

// Universal API helper
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` }),
        ...options.headers
      }
    });
    return res;
  } catch (error) {
    console.error("🌐 Network Error:", error);
    throw error;
  }
}

// ----------------------
// 🔐 AUTH FUNCTIONS (FIXED)
// ----------------------
async function signup() {
  console.log("📝 Signup clicked!");
  
  const username = document.getElementById("username")?.value?.trim();
  const email = document.getElementById("email")?.value?.trim();
  const password = document.getElementById("password")?.value;

  if (!username || !email || !password) {
    alert("❌ Fill all fields!");
    return;
  }

  try {
    console.log("📤 Sending signup:", { username, email });
    
    const res = await apiRequest("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ username, email, password })
    });
    
    const data = await res.json();
    console.log("📥 Signup response:", data);
    
    if (res.ok) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      alert("🎉 Signup SUCCESS!");
      window.location.href = "index.html";
    } else {
      alert("❌ " + (data.message || data.msg || "Signup failed"));
    }
  } catch (err) {
    alert("❌ Network error - Check server!");
    console.error("Signup error:", err);
  }
}

async function login() {
  console.log("🔑 Login clicked!");
  
  const email = document.getElementById("email")?.value?.trim();
  const password = document.getElementById("password")?.value;

  
  if (!email || !password) {
    alert("❌ Fill all fields!");
    return;
  }

  try {
    console.log("📤 Sending login:", email);
    
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    
    const data = await res.json();
    console.log("📥 Login response:", data);
    
    if (res.ok) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      alert("🎉 Login SUCCESS!");
      window.location.href = "index.html";
    } else {
      alert("❌ " + (data.message || data.msg || "Login failed"));
    }
  } catch (err) {
    alert("❌ Network error!");
    console.error("Login error:", err);
  }
}

// ----------------------
// 📝 POST FUNCTIONS (FIXED)
// ----------------------
async function createBlog(e) {
  e.preventDefault();
  console.log("✍️ Create blog clicked!");
  
  if (!isLoggedIn()) {
    alert("❌ Please login first!");
    window.location.href = "login.html";
    return;
  }

  const title = document.getElementById("title")?.value?.trim();
  const content = document.getElementById("content")?.value?.trim();

  if (!title || !content) {
    alert("❌ Title and content required!");
    return;
  }

  try {
    console.log("📤 Creating post...");
    
    const res = await apiRequest("/posts", {
      method: "POST",
      body: JSON.stringify({ title, content })
    });
    
    const data = await res.json();
    console.log("📥 Create response:", data);
    
    if (res.ok) {
      alert("🎉 Post created successfully!");
      document.getElementById("createForm").reset();
      // window.location.href = "index.html"; // Uncomment to redirect
    } else {
      alert("❌ " + (data.message || "Create failed"));
    }
  } catch (err) {
    alert("❌ Network error!");
    console.error("Create error:", err);
  }
}

async function loadBlogs() {
  console.log("📚 Loading blogs...");
  
  try {
    const res = await fetch(`${API_URL}/posts`);
    const data = await res.json();
    console.log("📥 Blogs data:", data);
    
    const blogsDiv = document.getElementById("blogs");
    if (!blogsDiv) return;

    if (res.ok && data.success && data.posts) {
      blogsDiv.innerHTML = "";
      
      data.posts.forEach(post => {
        const div = document.createElement("div");
        div.className = "blog";
        div.innerHTML = `
          <div class="post-header">
            <img src="${post.author?.avatar || 'https://via.placeholder.com/40'}" 
                 alt="${post.author?.username}" width="40" height="40" style="border-radius: 50%;">
            <div>
              <h3>${post.title}</h3>
              <p class="post-meta">${post.author?.username || 'Unknown'} • ${new Date(post.createdAt).toLocaleDateString()}</p>
              <p>${post.content.substring(0, 150)}${post.content.length > 150 ? '...' : ''}</p>
              <div class="post-actions">
                <span class="likes-count">${post.likesCount || 0} ❤️</span>
                <span>${post.commentsCount || 0} 💬</span>
              </div>
            </div>
          </div>
        `;
        blogsDiv.appendChild(div);
      });
    } else {
      blogsDiv.innerHTML = "<p>No posts found</p>";
    }
  } catch (err) {
    console.error("Load blogs error:", err);
    document.getElementById("blogs").innerHTML = "<p>Error loading posts</p>";
  }
}

async function deleteBlog(postId) {
  if (!confirm("Delete this post?")) return;
  
  try {
    const res = await apiRequest(`/posts/${postId}`, { method: "DELETE" });
    const data = await res.json();
    
    if (res.ok) {
      alert("🗑️ Post deleted!");
      loadBlogs(); // Reload list
    } else {
      alert("❌ " + (data.message || "Delete failed"));
    }
  } catch (err) {
    alert("❌ Delete failed!");
  }
}

async function loadBlogForEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get("id");
  
  if (!postId) return;
  
  try {
    const res = await fetch(`${API_URL}/posts/${postId}`);
    const data = await res.json();
    
    if (res.ok && data.success) {
      document.getElementById("title").value = data.post.title;
      document.getElementById("content").value = data.post.content;
    }
  } catch (err) {
    console.error("Load edit error:", err);
  }
}

async function updateBlog(e) {
  e.preventDefault();
  
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get("id");
  
  if (!postId) {
    alert("❌ No post ID found!");
    return;
  }

  const title = document.getElementById("title").value.trim();
  const content = document.getElementById("content").value.trim();

  try {
    const res = await apiRequest(`/posts/${postId}`, {
      method: "PUT",
      body: JSON.stringify({ title, content })
    });
    
    const data = await res.json();
    
    if (res.ok) {
      alert("✅ Post updated!");
      window.location.href = "index.html";
    } else {
      alert("❌ " + (data.message || "Update failed"));
    }
  } catch (err) {
    alert("❌ Update failed!");
  }
}

// ----------------------
// 🔥 SOCIAL FEATURES
// ----------------------
async function toggleLike(postId, button) {
  try {
    const res = await apiRequest(`/posts/${postId}/like`, { method: "POST" });
    const data = await res.json();
    
    if (res.ok) {
      button.textContent = data.action === "like" ? "❤️ Unlike" : "🤍 Like";
      button.classList.toggle("liked", data.action === "like");
      
      const likesCount = button.parentElement.querySelector(".likes-count");
      if (likesCount) {
        likesCount.textContent = `${data.likesCount} likes`;
      }
    }
  } catch (err) {
    alert("❌ Like failed!");
  }
}

// ----------------------
// 🎛️ MAIN INITIALIZER
// ----------------------
document.addEventListener("DOMContentLoaded", function() {
  console.log("🎉 Page loaded!");
  
  // Update header user display
  const userSpan = document.getElementById("user");
  if (userSpan && isLoggedIn()) {
    const user = getUser();
    userSpan.innerHTML = `👋 ${user?.username || user?.name || 'User'}`;
  }

  // Form event listeners
  const createForm = document.getElementById("createForm");
  if (createForm) createForm.addEventListener("submit", createBlog);

  const editForm = document.getElementById("editForm");
  if (editForm) {
    loadBlogForEdit();
    editForm.addEventListener("submit", updateBlog);
  }

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      login();
    });
  }

  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      signup();
    });
  }

  // Load blogs on index page
  if (document.getElementById("blogs")) {
    loadBlogs();
  }

  console.log("✅ All event listeners attached!");
});

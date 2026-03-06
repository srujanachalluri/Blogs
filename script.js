const STORAGE_KEY = "communityBlogs.posts";
const SESSION_KEY = "communityBlogs.currentUser";

const signinForm = document.getElementById("signin-form");
const blogForm = document.getElementById("blog-form");
const authSection = document.getElementById("auth-section");
const writerSection = document.getElementById("writer-section");
const blogsList = document.getElementById("blogs-list");
const currentUserLabel = document.getElementById("current-user");
const signoutBtn = document.getElementById("signout-btn");
const blogTemplate = document.getElementById("blog-template");

function getPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setPosts(posts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function getCurrentUser() {
  return localStorage.getItem(SESSION_KEY) ?? "";
}

function setCurrentUser(username) {
  if (username) {
    localStorage.setItem(SESSION_KEY, username);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function renderPosts() {
  const posts = getPosts().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  blogsList.innerHTML = "";

  if (!posts.length) {
    blogsList.innerHTML = '<p class="empty-state">No blogs yet. Sign in and publish the first one.</p>';
    return;
  }

  posts.forEach((post) => {
    const node = blogTemplate.content.cloneNode(true);
    node.querySelector(".blog-title").textContent = post.title;
    node.querySelector(".blog-meta").textContent = `By ${post.author} • ${new Date(post.createdAt).toLocaleString()}`;
    node.querySelector(".blog-content").textContent = post.content;
    blogsList.appendChild(node);
  });
}

function renderAuthState() {
  const user = getCurrentUser();
  const signedIn = Boolean(user);

  authSection.classList.toggle("hidden", signedIn);
  writerSection.classList.toggle("hidden", !signedIn);
  currentUserLabel.textContent = signedIn ? `Signed in as ${user}` : "";
}

signinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = String(new FormData(signinForm).get("username") || "")
    .trim()
    .replace(/\s+/g, " ");

  if (username.length < 3) {
    alert("Username must be at least 3 characters.");
    return;
  }

  setCurrentUser(username);
  signinForm.reset();
  renderAuthState();
});

blogForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const user = getCurrentUser();

  if (!user) {
    alert("Please sign in first.");
    renderAuthState();
    return;
  }

  const formData = new FormData(blogForm);
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();

  if (!title || !content) {
    alert("Title and content are required.");
    return;
  }

  const posts = getPosts();
  posts.push({
    id: crypto.randomUUID(),
    author: user,
    title,
    content,
    createdAt: new Date().toISOString(),
  });

  setPosts(posts);
  blogForm.reset();
  renderPosts();
});

signoutBtn.addEventListener("click", () => {
  setCurrentUser("");
  renderAuthState();
});

renderAuthState();
renderPosts();

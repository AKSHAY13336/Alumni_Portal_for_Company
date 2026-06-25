// Local Storage Keys
const USERS_KEY = "alumni_users";
const POSTS_KEY = "alumni_posts";
const SESSION_KEY = "loggedInUser";

let generatedEmailOTP = "";
let generatedPhoneOTP = "";

/* ---------- HELPERS ---------- */
const $ = (id) => document.getElementById(id);

/* ---------- OTP LOGIC ---------- */
function sendEmailOTP() {
    const email = $("regEmail").value;
    if (!/^\S+@\S+\.\S+$/.test(email)) return alert("Enter valid email");
    
    generatedEmailOTP = Math.floor(1000 + Math.random() * 9000).toString();
    alert("📧 Demo Email OTP: " + generatedEmailOTP);
}

function sendPhoneOTP() {
    const phone = $("regPhone").value;
    if (phone.length < 10) return alert("Enter valid phone");
    
    generatedPhoneOTP = Math.floor(1000 + Math.random() * 9000).toString();
    alert("📱 Demo Phone OTP: " + generatedPhoneOTP);
}

/* ---------- REGISTRATION ---------- */
function register() {
    const user = $("regUsername").value;
    const pass = $("regPassword").value;
    const conf = $("regConfirmPassword").value;
    const eOtp = $("regEmailOtp").value;
    const pOtp = $("regPhoneOtp").value;

    if (pass !== conf) return alert("Passwords mismatch");
    if (eOtp !== generatedEmailOTP || pOtp !== generatedPhoneOTP) {
        return alert("Invalid OTPs");
    }

    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    if (users.find(u => u.username === user)) return alert("User exists");

    users.push({ username: user, password: pass });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    alert("Account Created!");
    window.location.href = "index.html";
}

/* ---------- LOGIN ---------- */
function login() {
    const user = $("loginUsername").value;
    const pass = $("loginPassword").value;

    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const found = users.find(u => u.username === user && u.password === pass);

    if (found) {
        localStorage.setItem(SESSION_KEY, user);
        window.location.href = "feed.html";
    } else {
        alert("Wrong credentials");
    }
}

/* ---------- FEED & POSTS ---------- */
if ($("feedContainer")) {
    const currentUser = localStorage.getItem(SESSION_KEY);
    if (!currentUser) window.location.href = "index.html";
    
    $("userName").innerText = currentUser;
    displayPosts();
}

function submitPost() {
    const text = $("postText").value;
    const img = $("preview").src;
    if (!text && !img) return alert("Post cannot be empty");

    let posts = JSON.parse(localStorage.getItem(POSTS_KEY)) || [];
    posts.unshift({
        author: localStorage.getItem(SESSION_KEY),
        text: text,
        image: img.includes("base64") ? img : null,
        time: new Date().toLocaleTimeString()
    });

    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    window.location.href = "feed.html";
}

/* ---------- UPDATED DISPLAY POSTS ---------- */
function displayPosts() {
    const container = document.getElementById("feedContainer");
    if (!container) return;

    let posts = JSON.parse(localStorage.getItem("alumni_posts")) || [];
    
    container.innerHTML = posts.map((p, index) => `
        <div class="post">
            <div style="display:flex; align-items:center; margin-bottom:12px;">
                <div style="width:40px;height:40px;background:#667eea;border-radius:50%;margin-right:10px;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;">
                    ${p.author[0].toUpperCase()}
                </div>
                <div>
                    <strong style="display:block;">${p.author}</strong>
                    <small style="color:#888;">${p.time}</small>
                </div>
            </div>
            
            <p style="margin-bottom:12px; line-height:1.5;">${p.text}</p>
            
            ${p.image ? `<img src="${p.image}" style="width:100%; border-radius:12px; margin-bottom:12px;">` : ""}
            
            <div style="display:flex; border-top:1px solid #eee; padding-top:10px; justify-content:space-around;">
                <button onclick="likePost(${index})" class="action-btn" id="like-${index}">
                    <ion-icon name="heart-outline"></ion-icon> <span>${p.likes || 0}</span>
                </button>
                <button onclick="toggleComment(${index})" class="action-btn">
                    <ion-icon name="chatbubble-outline"></ion-icon> Comment
                </button>
                <button onclick="sharePost(${index})" class="action-btn">
                    <ion-icon name="share-social-outline"></ion-icon> Share
                </button>
            </div>

            <div id="comment-box-${index}" style="display:none; margin-top:15px;">
                <input type="text" placeholder="Write a comment..." style="font-size:13px; padding:8px;">
            </div>
        </div>
    `).join('');
}

// Image Preview logic
if ($("imageInput")) {
    $("imageInput").onchange = (e) => {
        const reader = new FileReader();
        reader.onload = (res) => {
            $("preview").src = res.target.result;
            $("preview").style.display = "block";
        };
        reader.readAsDataURL(e.target.files[0]);
    };
}

let generatedResetOTP = "";

function sendResetOTP() {
    const email = document.getElementById("resetEmail").value;
    let users = JSON.parse(localStorage.getItem("alumni_users")) || [];
    
    // Check if user exists
    const userExists = users.find(u => u.email === email || u.username === email);

    if (email && userExists) {
        generatedResetOTP = Math.floor(1000 + Math.random() * 9000).toString();
        alert("🔒 Password Reset OTP (Demo): " + generatedResetOTP);
        
        // UI Switch
        document.getElementById("step1").style.display = "none";
        document.getElementById("step2").style.display = "block";
    } else {
        alert("Email not found in our database.");
    }
}

function resetPassword() {
    const otp = document.getElementById("resetOtpInput").value;
    const newPass = document.getElementById("newPassword").value;
    const confirmPass = document.getElementById("confirmNewPassword").value;
    const email = document.getElementById("resetEmail").value;

    if (otp !== generatedResetOTP) return alert("Invalid OTP");
    if (newPass.length < 8) return alert("Password must be at least 8 characters");
    if (newPass !== confirmPass) return alert("Passwords do not match");

    // Update the password in LocalStorage
    let users = JSON.parse(localStorage.getItem("alumni_users")) || [];
    let userIndex = users.findIndex(u => u.email === email || u.username === email);

    if (userIndex !== -1) {
        users[userIndex].password = newPass;
        localStorage.setItem("alumni_users", JSON.stringify(users));
        alert("Password updated successfully! Please login.");
        window.location.href = "index.html";
    }
}





/* ---------- ENGAGEMENT FUNCTIONS ---------- */
function likePost(index) {
    let posts = JSON.parse(localStorage.getItem("alumni_posts")) || [];
    posts[index].likes = (posts[index].likes || 0) + 1;
    localStorage.setItem("alumni_posts", JSON.stringify(posts));
    displayPosts(); // Refresh UI
}

function sharePost(index) {
    alert("Link copied to clipboard! (Simulated)");
}

function toggleComment(index) {
    const box = document.getElementById(`comment-box-${index}`);
    box.style.display = box.style.display === "none" ? "block" : "none";
}

// Ensure feed loads on startup
window.onload = displayPosts;

/* ---------- DISPLAY POSTS WITH PERMANENT COMMENTS ---------- */
function displayPosts() {
    const container = document.getElementById("feedContainer");
    if (!container) return;

    let posts = JSON.parse(localStorage.getItem("alumni_posts")) || [];
    const currentUser = localStorage.getItem("loggedInUser");

    container.innerHTML = posts.map((p, postIndex) => {
        // Generate HTML for existing comments
        const commentsHtml = (p.comments || []).map(c => `
            <div style="background: #f0f2f5; padding: 8px 12px; border-radius: 12px; margin-top: 5px; font-size: 13px;">
                <strong>${c.user}:</strong> ${c.text}
            </div>
        `).join('');

        return `
        <div class="post">
            <div style="display:flex; align-items:center; margin-bottom:12px;">
                <div style="width:40px;height:40px;background:#667eea;border-radius:50%;margin-right:10px;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;">
                    ${p.author[0].toUpperCase()}
                </div>
                <div>
                    <strong>${p.author}</strong>
                    <small style="display:block; color:#888;">${p.time}</small>
                </div>
            </div>
            
            <p style="margin-bottom:12px;">${p.text}</p>
            ${p.image ? `<img src="${p.image}" style="width:100%; border-radius:12px; margin-bottom:12px;">` : ""}
            
            <div style="display:flex; border-top:1px solid #eee; padding-top:10px; justify-content:space-around;">
                <button onclick="likePost(${postIndex})" class="action-btn">
                    <ion-icon name="heart-outline"></ion-icon> <span>${p.likes || 0}</span>
                </button>
                <button onclick="toggleComment(${postIndex})" class="action-btn">
                    <ion-icon name="chatbubble-outline"></ion-icon> ${p.comments ? p.comments.length : 0}
                </button>
            </div>

            <div id="comment-box-${postIndex}" style="display:none; margin-top:15px; border-top: 1px solid #f9f9f9; pt-10px;">
                <div id="comments-list-${postIndex}">${commentsHtml}</div>
                
                <div style="display:flex; gap:10px; margin-top:10px;">
                    <input type="text" id="input-${postIndex}" placeholder="Add a comment..." 
                           style="margin:0; padding:8px 12px; font-size:13px;"
                           onkeypress="if(event.key === 'Enter') saveComment(${postIndex})">
                    <button onclick="saveComment(${postIndex})" style="width:auto; margin:0; padding:0 15px; background:#667eea;">
                        <ion-icon name="send"></ion-icon>
                    </button>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

/* ---------- SAVE COMMENT TO LOCAL STORAGE ---------- */
function saveComment(postIndex) {
    const input = document.getElementById(`input-${postIndex}`);
    const commentText = input.value.trim();
    const currentUser = localStorage.getItem("loggedInUser");

    if (!commentText) return;

    let posts = JSON.parse(localStorage.getItem("alumni_posts")) || [];
    
    // Initialize comments array if it doesn't exist
    if (!posts[postIndex].comments) {
        posts[postIndex].comments = [];
    }

    // Add the new comment
    posts[postIndex].comments.push({
        user: currentUser,
        text: commentText,
        time: new Date().toLocaleTimeString()
    });

    localStorage.setItem("alumni_posts", JSON.stringify(posts));
    
    input.value = ""; // Clear input
    displayPosts();   // Refresh feed to show new comment
}

function toggleComment(index) {
    const box = document.getElementById(`comment-box-${index}`);
    box.style.display = box.style.display === "none" ? "block" : "none";
}
/* ---------- DISPLAY POSTS WITH LIKE TRACKING ---------- */
function displayPosts() {
    const container = document.getElementById("feedContainer");
    if (!container) return;

    let posts = JSON.parse(localStorage.getItem("alumni_posts")) || [];
    const currentUser = localStorage.getItem("loggedInUser");

    container.innerHTML = posts.map((p, postIndex) => {
        // Check if current user has already liked this post
        const hasLiked = p.likedBy && p.likedBy.includes(currentUser);
        const likeIcon = hasLiked ? "heart" : "heart-outline";
        const likeColor = hasLiked ? "#e74c3c" : "#555";

        const commentsHtml = (p.comments || []).map(c => `
            <div style="background: #f0f2f5; padding: 8px 12px; border-radius: 12px; margin-top: 5px; font-size: 13px;">
                <strong>${c.user}:</strong> ${c.text}
            </div>
        `).join('');

        return `
        <div class="post">
            <div style="display:flex; align-items:center; margin-bottom:12px;">
                <div style="width:40px;height:40px;background:#667eea;border-radius:50%;margin-right:10px;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;">
                    ${p.author[0].toUpperCase()}
                </div>
                <div>
                    <strong>${p.author}</strong>
                    <small style="display:block; color:#888;">${p.time}</small>
                </div>
            </div>
            
            <p style="margin-bottom:12px;">${p.text}</p>
            ${p.image ? `<img src="${p.image}" style="width:100%; border-radius:12px; margin-bottom:12px;">` : ""}
            
            <div style="display:flex; border-top:1px solid #eee; padding-top:10px; justify-content:space-around;">
                <button onclick="likePost(${postIndex})" class="action-btn" style="color: ${likeColor} !important;">
                    <ion-icon name="${likeIcon}"></ion-icon> 
                    <span>${p.likedBy ? p.likedBy.length : 0}</span>
                </button>
                
                <button onclick="toggleComment(${postIndex})" class="action-btn">
                    <ion-icon name="chatbubble-outline"></ion-icon> 
                    <span>${p.comments ? p.comments.length : 0}</span>
                </button>
            </div>

            <div id="comment-box-${postIndex}" style="display:none; margin-top:15px;">
                <div id="comments-list-${postIndex}">${commentsHtml}</div>
                <div style="display:flex; gap:10px; margin-top:10px;">
                    <input type="text" id="input-${postIndex}" placeholder="Add a comment..." style="margin:0; padding:8px 12px;" onkeypress="if(event.key === 'Enter') saveComment(${postIndex})">
                    <button onclick="saveComment(${postIndex})" style="width:auto; margin:0; padding:0 15px; background:#667eea;"><ion-icon name="send"></ion-icon></button>
                </div>
            </div>
        </div>
        `;
    }).join('');
}

/* ---------- LIKE / UNLIKE LOGIC ---------- */
function likePost(index) {
    let posts = JSON.parse(localStorage.getItem("alumni_posts")) || [];
    const currentUser = localStorage.getItem("loggedInUser");

    if (!posts[index].likedBy) {
        posts[index].likedBy = [];
    }

    const userIndex = posts[index].likedBy.indexOf(currentUser);

    if (userIndex === -1) {
        // User hasn't liked it yet -> Add Like
        posts[index].likedBy.push(currentUser);
    } else {
        // User already liked it -> Remove Like (Unlike)
        posts[index].likedBy.splice(userIndex, 1);
    }

    localStorage.setItem("alumni_posts", JSON.stringify(posts));
    displayPosts(); // Refresh UI to show red heart or grey heart
}
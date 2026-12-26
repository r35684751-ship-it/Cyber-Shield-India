/* ============================================
   CYBER SHIELD INDIA
   Complete Supabase Application
   ============================================ */

"use strict";

/* ---------- SUPABASE CONFIGURATION ---------- */

const SUPABASE_URL = window.SUPABASE_URL;
const SUPABASE_ANON_KEY = window.SUPABASE_ANON_KEY;

let db = null;
let currentUser = null;
let authListener = null;

if (
    window.supabase &&
    SUPABASE_URL &&
    SUPABASE_ANON_KEY
) {
    db = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );
}

/* ---------- COMMON FUNCTIONS ---------- */

function show(id, message, bad = false) {
    const el = document.getElementById(id);

    if (!el) return;

    el.textContent = message;
    el.style.display = "block";
    el.style.color = bad ? "#ff8297" : "#72ffd0";
}

function getInput(id) {
    return (
        document.getElementById(id)?.value.trim() || ""
    );
}

function notify(message) {
    alert(message);
}

function setButtonLoading(button, loading, originalText) {
    if (!button) return;

    button.disabled = loading;
    button.textContent = loading
        ? "Please wait..."
        : originalText;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

/* ---------- SAVE SECURITY HISTORY ---------- */

async function saveSecurityCheck(type, input, result) {

    if (!db || !currentUser) return;

    const { error } = await db
        .from("security_checks")
        .insert({
            user_id: currentUser.id,
            check_type: type,
            checked_input: input,
            result: result
        });

    if (error) {
        console.error(
            "Security history error:",
            error.message
        );
    }
}

/* ---------- LINK CHECKER ---------- */

async function checkLink() {

    const input = getInput("link");

    if (!input) {
        return show(
            "lr",
            "Please enter a website URL.",
            true
        );
    }

    let url;

    try {
        url = new URL(
            input.includes("://")
                ? input
                : "https://" + input
        );
    } catch {
        return show(
            "lr",
            "Invalid website URL.",
            true
        );
    }

    if (
        !["http:", "https:"].includes(url.protocol) ||
        !url.hostname.includes(".")
    ) {
        return show(
            "lr",
            "Please enter a valid HTTP or HTTPS website URL.",
            true
        );
    }

    const flags = [];

    if (url.protocol !== "https:") {
        flags.push("Website is not using HTTPS");
    }

    if (url.username || url.password) {
        flags.push("URL contains unusual login information");
    }

    if (url.hostname.startsWith("xn--")) {
        flags.push("Internationalized domain name detected");
    }

    if (
        /login|verify|bank|claim|free|gift|otp/i.test(
            url.hostname
        )
    ) {
        flags.push("Potentially misleading domain words");
    }

    if (
        /@|%40/i.test(input)
    ) {
        flags.push("Unusual URL characters detected");
    }

    const result = flags.length
        ? "WARNING: " + flags.join("; ") +
          ". Verify the website independently."
        : "No basic warning signs detected. This does NOT guarantee that the website is safe.";

    show(
        "lr",
        result,
        flags.length > 0
    );

    await saveSecurityCheck(
        "link",
        input,
        result
    );
}

/* ---------- SPAM MESSAGE DETECTOR ---------- */

async function checkSpam() {

    const message = getInput("msg");

    if (!message) {
        return show(
            "mr",
            "Please enter a message.",
            true
        );
    }

    const keywords = [
        "urgent",
        "lottery",
        "winner",
        "claim now",
        "free gift",
        "send otp",
        "verify account",
        "click here",
        "prize",
        "bank blocked",
        "send money",
        "account suspended",
        "limited offer",
        "password expired",
        "congratulations",
        "win cash",
        "investment guaranteed",
        "share your pin"
    ];

    const lowerMessage = message.toLowerCase();

    const found = keywords.filter(word =>
        lowerMessage.includes(word)
    );

    let result;

    if (found.length > 0) {
        result =
            "POSSIBLE SPAM DETECTED: " +
            found.join(", ") +
            ". Do not click suspicious links or share OTPs.";
    } else {
        result =
            "No common scam keywords detected. Always verify the sender.";
    }

    show(
        "mr",
        result,
        found.length > 0
    );

    await saveSecurityCheck(
        "message",
        message,
        result
    );
}

/* ---------- PASSWORD STRENGTH CHECKER ---------- */

function checkPass() {

    const password =
        document.getElementById("pass")?.value || "";

    if (!password) {
        return show(
            "pr",
            "Enter a test password.",
            true
        );
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
        "Very Weak",
        "Very Weak",
        "Weak",
        "Fair",
        "Good",
        "Strong",
        "Very Strong"
    ];

    const result =
        levels[score] +
        " - Password strength estimate.";

    show(
        "pr",
        result,
        score < 4
    );

    // Never store or transmit passwords.
}

/* ---------- HINDI AUDIO ---------- */

function audio() {

    if (!("speechSynthesis" in window)) {
        return notify(
            "Your browser does not support Hindi audio."
        );
    }

    const message = new SpeechSynthesisUtterance(
        "नमस्कार। साइबर शील्ड इंडिया में आपका स्वागत है। " +
        "अपना ओटीपी, पासवर्ड और बैंक पिन कभी किसी के साथ साझा न करें। " +
        "अनजान लिंक पर क्लिक करने से बचें। " +
        "साइबर धोखाधड़ी होने पर 1930 पर संपर्क करें। " +
        "सुरक्षित रहें और जागरूक बनें।"
    );

    message.lang = "hi-IN";
    message.rate = 0.9;
    message.pitch = 1;

    speechSynthesis.cancel();
    speechSynthesis.speak(message);
}

/* ---------- CYBERSECURITY QUIZ ---------- */

const bank = [

    [
        "What should you never share with strangers?",
        ["OTP", "Weather", "Public news", "Website title"],
        0
    ],

    [
        "What does HTTPS indicate?",
        [
            "A secure connection",
            "Guaranteed safe website",
            "Free internet",
            "No password needed"
        ],
        0
    ],

    [
        "What should you do with suspicious links?",
        [
            "Verify before opening",
            "Click immediately",
            "Share OTP",
            "Enter bank PIN"
        ],
        0
    ],

    [
        "Which is a strong password?",
        [
            "A long unique password",
            "123456",
            "Your name",
            "password"
        ],
        0
    ],

    [
        "India cyber fraud helpline number?",
        ["1930", "1000", "111", "555"],
        0
    ],

    [
        "What is phishing?",
        [
            "Fake attempt to steal information",
            "Software update",
            "Backup",
            "Firewall"
        ],
        0
    ],

    [
        "Should you share your UPI PIN?",
        [
            "Never",
            "With callers",
            "On social media",
            "With strangers"
        ],
        0
    ],

    [
        "What is two-factor authentication?",
        [
            "Two verification steps",
            "Two usernames",
            "Two phones always",
            "Public password"
        ],
        0
    ],

    [
        "What should you do after a cyber fraud?",
        [
            "Report immediately",
            "Ignore it",
            "Share OTP",
            "Delete all evidence"
        ],
        0
    ],

    [
        "What is ransomware?",
        [
            "Malware that locks or encrypts data",
            "A web browser",
            "A search engine",
            "A password manager"
        ],
        0
    ],

    [
        "Which is safest on public Wi-Fi?",
        [
            "Avoid sensitive transactions",
            "Share bank details",
            "Disable all security",
            "Share passwords"
        ],
        0
    ],

    [
        "What is the purpose of antivirus software?",
        [
            "Help detect and block malware",
            "Increase screen brightness",
            "Create passwords automatically",
            "Provide free internet"
        ],
        0
    ],

    [
        "What should you do with an unknown attachment?",
        [
            "Verify before opening",
            "Open immediately",
            "Forward to everyone",
            "Upload everywhere"
        ],
        0
    ],

    [
        "What is social engineering?",
        [
            "Manipulating people to reveal information",
            "Building a website",
            "Updating software",
            "Creating animations"
        ],
        0
    ],

    [
        "Why should software be updated?",
        [
            "To fix bugs and security vulnerabilities",
            "To share passwords",
            "To remove all files",
            "To disable protection"
        ],
        0
    ]

];

let questions = [];
let index = 0;
let score = 0;
let answered = false;
let quizSaved = false;

/* ---------- START QUIZ ---------- */

function startQuiz() {

    questions = [...bank].sort(
        () => Math.random() - 0.5
    );

    index = 0;
    score = 0;
    answered = false;
    quizSaved = false;

    const scoreElement =
        document.getElementById("score");

    if (scoreElement) {
        scoreElement.textContent = "0";
    }

    renderQuestion();
}

/* ---------- DISPLAY QUESTION ---------- */

function renderQuestion() {

    answered = false;

    const questionElement =
        document.getElementById("question");

    const answersElement =
        document.getElementById("answers");

    const feedbackElement =
        document.getElementById("feedback");

    if (!questionElement || !answersElement) {
        return;
    }

    if (index >= questions.length) {

        questionElement.textContent =
            "Quiz Completed! Final Score: " +
            score + "/" + questions.length;

        answersElement.innerHTML = "";

        if (feedbackElement) {
            feedbackElement.textContent =
                "Congratulations! Start a new quiz to try again.";
        }

        saveQuizScore();

        return;
    }

    const q = questions[index];

    questionElement.textContent =
        "Question " + (index + 1) +
        " of " + questions.length +
        ": " + q[0];

    if (feedbackElement) {
        feedbackElement.textContent = "";
    }

    answersElement.innerHTML = "";

    q[1].forEach((answer, i) => {

        const button =
            document.createElement("button");

        button.textContent = answer;

        button.type = "button";

        button.onclick = () => {
            answerQuestion(i);
        };

        answersElement.appendChild(button);

    });
}

/* ---------- CHECK ANSWER ---------- */

function answerQuestion(selected) {

    if (answered) return;

    answered = true;

    const q = questions[index];

    const feedback =
        document.getElementById("feedback");

    if (selected === q[2]) {

        score++;

        document.getElementById("score")
            .textContent = score;

        if (feedback) {
            feedback.textContent =
                "Correct Answer! +1 Point";
        }

    } else {

        if (feedback) {
            feedback.textContent =
                "Incorrect! No negative marking. Correct answer: " +
                q[1][q[2]];
        }
    }

    // Disable answer buttons after selection.
    document
        .querySelectorAll("#answers button")
        .forEach(button => {
            button.disabled = true;
        });
}

/* ---------- NEXT QUESTION ---------- */

function nextQuestion() {

    if (!questions.length) {
        return startQuiz();
    }

    if (!answered && index < questions.length) {
        return notify(
            "Please answer the current question first."
        );
    }

    index++;

    renderQuestion();
}

/* ---------- SAVE QUIZ SCORE ---------- */

async function saveQuizScore() {

    if (quizSaved) return;

    quizSaved = true;

    if (!db || !currentUser) {

        const feedback =
            document.getElementById("feedback");

        if (feedback) {
            feedback.textContent +=
                " Login to save your score.";
        }

        return;
    }

    const { error } = await db
        .from("quiz_scores")
        .insert({
            user_id: currentUser.id,
            score: score,
            total_questions: questions.length
        });

    const feedback =
        document.getElementById("feedback");

    if (error) {

        console.error(
            "Quiz score error:",
            error.message
        );

        if (feedback) {
            feedback.textContent +=
                " Score could not be saved.";
        }

    } else {

        if (feedback) {
            feedback.textContent +=
                " Score saved successfully!";
        }
    }
}

/* ---------- SIGN UP ---------- */

async function signup() {

    if (!db) {
        return notify(
            "Supabase connection not configured."
        );
    }

    const name = getInput("name");
    const email = getInput("email");

    const password =
        document.getElementById("password")?.value || "";

    if (!name || !email || password.length < 8) {
        return notify(
            "Enter your name, valid email and password of at least 8 characters."
        );
    }

    const { data, error } =
        await db.auth.signUp({

            email,
            password,

            options: {
                data: {
                    full_name: name
                }
            }
        });

    if (error) {
        return notify(error.message);
    }

    if (data.session) {

        currentUser = data.user;

        updateAccountStatus();

        notify(
            "Account created successfully! You are logged in."
        );

    } else {

        notify(
            "Registration successful! Please verify your email."
        );
    }
}

/* ---------- LOGIN ---------- */

async function login() {

    if (!db) {
        return notify(
            "Supabase connection not configured."
        );
    }

    const email = getInput("email");

    const password =
        document.getElementById("password")?.value || "";

    if (!email || !password) {
        return notify(
            "Please enter email and password."
        );
    }

    const { data, error } =
        await db.auth.signInWithPassword({

            email,
            password
        });

    if (error) {
        return notify(error.message);
    }

    currentUser = data.user;

    updateAccountStatus();

    notify("Login successful! Welcome to Cyber Shield India.");
}

/* ---------- LOGOUT ---------- */

async function logout() {

    if (!db) {
        return notify(
            "Supabase connection not configured."
        );
    }

    const { error } =
        await db.auth.signOut();

    if (error) {
        return notify(error.message);
    }

    currentUser = null;

    updateAccountStatus();

    notify("Logged out successfully.");
}

/* ---------- ACCOUNT STATUS ---------- */

function updateAccountStatus() {

    const status =
        document.getElementById("status");

    if (!status) return;

    if (currentUser) {

        status.textContent =
            "Logged in: " + currentUser.email;

    } else {

        status.textContent = "Guest User";
    }
}

/* ---------- AUTH SESSION ---------- */

async function initializeApp() {

    if (!db) {

        const status =
            document.getElementById("status");

        if (status) {
            status.textContent =
                "Supabase connection failed. Check config.js.";
        }

        console.error(
            "Supabase client could not be initialized."
        );

        return;
    }

    const { data, error } =
        await db.auth.getSession();

    if (error) {

        console.error(
            "Session error:",
            error.message
        );

        return;
    }

    currentUser =
        data.session?.user || null;

    updateAccountStatus();

    if (!authListener) {

        const { data: listener } =
            db.auth.onAuthStateChange(
                (event, session) => {

                    currentUser =
                        session?.user || null;

                    setTimeout(
                        updateAccountStatus,
                        0
                    );
                }
            );

        authListener = listener.subscription;
    }
}

/* ---------- APPLICATION START ---------- */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        await initializeApp();

        startQuiz();

        console.log(
            "Cyber Shield India application started successfully."
        );
    }
);
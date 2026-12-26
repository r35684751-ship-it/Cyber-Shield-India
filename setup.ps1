$ErrorActionPreference = "Stop"
$P = $PSScriptRoot

New-Item -ItemType Directory -Force "$P\assets" | Out-Null

@'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cyber Shield India</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header><h2>🛡 CYBER SHIELD INDIA</h2><nav><a href="#home">Home</a><a href="#learn">Learn</a><a href="#tools">Tools</a><a href="#quiz">Quiz</a><a href="#account">Login</a></nav></header>
<main>
<section class="hero" id="home"><p>YOUR DIGITAL SAFETY STARTS HERE</p><h1>Stay Safe.<br><span>Stay Cyber Smart.</span></h1><h3>भारत को साइबर सुरक्षित बनाना हमारा लक्ष्य है।</h3><a class="btn" href="#tools">Explore Security Tools →</a></section>
<section id="learn"><h2>Cybersecurity Learning</h2><div class="cards"><article><h3>🎣 Phishing</h3><p>Fake links aur emails ko pehchanein.</p></article><article><h3>🔐 Password Safety</h3><p>Strong passwords banana seekhein.</p></article><article><h3>📱 Online Fraud</h3><p>UPI aur OTP fraud se bachein.</p></article></div><h3>Hindi Audio Lesson</h3><button onclick="audio()">▶ Play Hindi Audio</button><button onclick="speechSynthesis.cancel()">Stop Audio</button><h3>Hindi Video Lessons</h3><a class="btn" href="https://www.youtube.com/results?search_query=cyber+security+awareness+hindi" target="_blank">Watch Hindi Videos</a></section>
<section id="tools"><h2>Cyber Security Tools</h2><div class="cards"><article><h3>🔗 Link Checker</h3><input id="link" placeholder="Paste URL"><button onclick="checkLink()">Check Link</button><p id="lr"></p></article><article><h3>💬 Spam Checker</h3><textarea id="msg" placeholder="Paste suspicious message"></textarea><button onclick="checkSpam()">Check Message</button><p id="mr"></p></article><article><h3>🔑 Password Checker</h3><input type="password" id="pass" placeholder="Test password"><button onclick="checkPass()">Check Strength</button><p id="pr"></p></article></div><p>Educational checks only. Never enter real passwords, OTPs or banking details.</p></section>
<section id="quiz"><h2>Cyber Safety Quiz</h2><div class="quiz"><p id="question">Press Start Quiz</p><div id="answers"></div><p id="feedback"></p><h3>Score: <span id="score">0</span></h3><button onclick="startQuiz()">Start / New Quiz</button><button onclick="nextQuestion()">Next Question</button></div></section>
<section id="account"><h2>Login / Signup</h2><div class="quiz"><input id="name" placeholder="Name (signup)"><input id="email" type="email" placeholder="Email"><input id="password" type="password" placeholder="Password"><button onclick="signup()">Signup</button><button onclick="login()">Login</button><button onclick="logout()">Logout</button><p id="status">Guest User</p></div></section>
<section id="admin"><h2>Admin Dashboard</h2><p>Admin access requires a securely configured Supabase admin role.</p></section>
<section><h2>Cyber Crime Help</h2><p>India Cyber Crime Helpline: 1930</p><a class="btn" href="https://cybercrime.gov.in/" target="_blank">Official Cyber Crime Portal</a></section>
</main>
<footer>🛡 CYBER SHIELD INDIA | Built by CK - Chandan Kumar</footer>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="app.js"></script>
</body></html>
'@ | Set-Content "$P\index.html" -Encoding UTF8

@'
*{box-sizing:border-box;scroll-behavior:smooth}
body{margin:0;background:#080d1b;color:#f4f7ff;font-family:Arial,sans-serif}
header{background:#111a30;padding:18px 5%;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;position:sticky;top:0;z-index:5}
header h2{color:#32dafa}nav{display:flex;gap:16px;flex-wrap:wrap}nav a{color:white;text-decoration:none}
section{padding:65px 8%;min-height:300px}
.hero{text-align:center;padding:120px 10%;background:radial-gradient(ellipse at center,#243e78,#080d1b 70%)}
.hero h1{font-size:clamp(40px,7vw,75px)}span{color:#32dafa}
.hero p{color:#b8c6e4;font-size:19px}
h2{color:#32dafa;font-size:32px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:22px}
article,.quiz{background:#151f38;padding:25px;border:1px solid #30446b;border-radius:15px;margin:12px 0}
article h3{color:#39d9ef}
input,textarea{display:block;width:100%;padding:13px;margin:12px 0;background:#080f20;border:1px solid #40547c;border-radius:8px;color:white}
textarea{min-height:90px}
button,.btn{background:linear-gradient(100deg,#287bff,#9655ff);border:0;color:white;padding:12px 18px;border-radius:8px;margin:5px;text-decoration:none;cursor:pointer;font-weight:bold}
#answers button{display:block;width:100%;text-align:left}
footer{text-align:center;background:#111a30;padding:35px;color:#32dafa}
@media(max-width:600px){header{justify-content:center}nav{justify-content:center}.hero{padding:80px 5%}}
'@ | Set-Content "$P\style.css" -Encoding UTF8

@'
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
let db = null;
if(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase){
 db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
}
function show(id,msg,bad=false){
 const el=document.getElementById(id);
 el.textContent=msg;el.style.display="block";
 el.style.color=bad?"#ff9eae":"#8fffd3";
}
function checkLink(){
 const s=document.getElementById("link").value.trim();
 if(!s)return show("lr","Please enter a URL.",true);
 let u;
 try{u=new URL(s.includes("://")?s:"https://"+s)}catch(e){return show("lr","Invalid URL format.",true)}
 let flags=[];
 if(u.protocol!=="https:")flags.push("Not using HTTPS");
 if(u.username||u.password)flags.push("Contains unusual login information");
 if(u.hostname.startsWith("xn--"))flags.push("Internationalized domain — check carefully");
 if(/(login|verify|bank|claim|free|gift|otp)/i.test(u.hostname))flags.push("Potentially misleading words in domain");
 if(flags.length)show("lr","Warning signs: "+flags.join("; ")+". Verify independently before opening.",true);
 else show("lr","No basic warning signs detected. This does NOT prove the website is safe.");
}
function checkSpam(){
 const s=document.getElementById("msg").value.trim();
 if(!s)return show("mr","Enter a message first.",true);
 const words=["urgent","lottery","winner","claim now","free gift","send otp","verify account","click here","prize","bank blocked","send money"];
 const found=words.filter(w=>s.toLowerCase().includes(w));
 show("mr",found.length?"Possible scam indicators: "+found.join(", ")+". Do not click links or share OTPs.":"No common scam keywords found. Still verify the sender.",!!found.length);
}
function checkPass(){
 const s=document.getElementById("pass").value;
 if(!s)return show("pr","Enter a test password.",true);
 let n=0;
 if(s.length>=12)n++;
 if(/[A-Z]/.test(s))n++;
 if(/[a-z]/.test(s))n++;
 if(/[0-9]/.test(s))n++;
 if(/[^A-Za-z0-9]/.test(s))n++;
 show("pr",["Very weak","Weak","Fair","Good","Strong","Very strong"][n]+" (basic estimate).",n<3);
}
function audio(){
 if(!("speechSynthesis" in window))return alert("Audio not supported in this browser.");
 let t=new SpeechSynthesisUtterance("नमस्कार। साइबर शील्ड इंडिया में आपका स्वागत है। अपना ओटीपी, पासवर्ड और बैंक पिन कभी किसी के साथ साझा न करें। अनजान लिंक पर क्लिक न करें। साइबर धोखाधड़ी होने पर 1930 पर संपर्क करें। सुरक्षित रहें।");
 t.lang="hi-IN";speechSynthesis.cancel();speechSynthesis.speak(t);
}
const bank=[
["What should you never share with strangers?",["OTP","Weather","Public news","Website title"],0],
["What does HTTPS indicate?",["A secure connection","Guaranteed safe website","Free internet","No password needed"],0],
["What should you do with suspicious links?",["Verify before opening","Click immediately","Share OTP","Enter bank PIN"],0],
["Which is a strong password?",["A long unique password","123456","Your name","password"],0],
["India cyber fraud helpline number?",["1930","1000","111","555"],0],
["What is phishing?",["Fake attempt to steal information","A software update","A backup","A firewall"],0],
["Should you share your UPI PIN?",["Never","With callers","On social media","With strangers"],0],
["What is two-factor authentication?",["Two verification steps","Two usernames","Two phones always","A public password"],0]
];
let questions=[],index=0,score=0,answered=false;
function startQuiz(){
 questions=[...bank].sort(()=>Math.random()-.5);
 index=0;score=0;document.getElementById("score").textContent=0;renderQuestion();
}
function renderQuestion(){
 answered=false;
 if(index>=questions.length){
 document.getElementById("question").textContent="Quiz completed! Final score: "+score+"/"+questions.length;
 document.getElementById("answers").innerHTML="";
 document.getElementById("feedback").textContent="Start a new quiz for a different question order.";
 return;
 }
 const q=questions[index];
 document.getElementById("question").textContent=q[0];
 document.getElementById("feedback").textContent="";
 document.getElementById("answers").innerHTML="";
 q[1].forEach((a,i)=>{
 const b=document.createElement("button");b.textContent=a;
 b.onclick=()=>answer(i);document.getElementById("answers").appendChild(b);
 });
}
function answer(i){
 if(answered)return;answered=true;
 const q=questions[index];
 if(i===q[2]){score++;document.getElementById("score").textContent=score;document.getElementById("feedback").textContent="Correct! +1 point";}
 else document.getElementById("feedback").textContent="Incorrect. No negative marking. Correct answer: "+q[1][q[2]];
}
function nextQuestion(){if(!questions.length){startQuiz();return}if(!answered&&index<questions.length)return;index++;renderQuestion();}
async function signup(){
 if(!db)return alert("Supabase is not configured yet. Add your project URL and anon key in app.js.");
 const name=document.getElementById("name").value.trim(),email=document.getElementById("email").value.trim(),password=document.getElementById("password").value;
 if(!name||!email||password.length<8)return alert("Enter name, valid email and password of at least 8 characters.");
 const {data,error}=await db.auth.signUp({email,password,options:{data:{full_name:name}}});
 if(error)return alert(error.message);
 alert("Signup submitted. Check your email if verification is enabled.");
}
async function login(){
 if(!db)return alert("Supabase is not configured yet.");
 const email=document.getElementById("email").value.trim(),password=document.getElementById("password").value;
 const {data,error}=await db.auth.signInWithPassword({email,password});
 if(error)return alert(error.message);
 document.getElementById("status").textContent="Logged in: "+(data.user.email||"User");
}
async function logout(){
 if(!db)return alert("Supabase is not configured yet.");
 const {error}=await db.auth.signOut();
 if(error)return alert(error.message);
 document.getElementById("status").textContent="Guest User";
}
if(db)db.auth.onAuthStateChange((event,session)=>{
 document.getElementById("status").textContent=session?"Logged in: "+session.user.email:"Guest User";
});
startQuiz();
'@ | Set-Content "$P\app.js" -Encoding UTF8

@'
-- Run this SQL in Supabase SQL Editor.
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Users can read own profile" on public.profiles
 for select to authenticated using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
 for insert to authenticated with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
 for update to authenticated using (auth.uid() = id);
'@ | Set-Content "$P\supabase\schema.sql" -Encoding UTF8

@'
# Cyber Shield India
Open index.html in a browser.
For Supabase, add your project URL and anon key to app.js.
Run supabase/schema.sql in Supabase SQL Editor.
Never put a service_role key in frontend code.
'@ | Set-Content "$P\README.md" -Encoding UTF8

Write-Host ""
Write-Host "CYBER SHIELD INDIA FILES CREATED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "Project: $P"
Write-Host "Files: index.html, style.css, app.js, supabase/schema.sql, README.md"
Write-Host "Open index.html in your browser."
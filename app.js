// ================================================================
//  OUTR – Student Registration & Enrollment Portal
//  app.js  |  Works standalone + Firebase-ready
// ================================================================

// ──────────────────────────────────────────────────────────────
//  FIREBASE  (only activates when you paste your real config)
// ──────────────────────────────────────────────────────────────
let db = null;

// ════════════════════════════════════════════════════════════
//  YOUR REAL FIREBASE CONFIG — Already connected!
//  Project: outr-portal
// ════════════════════════════════════════════════════════════
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyCvVHwlR_aOEF6iW3QMg6yPZbqcLdP7Wng",
  authDomain:        "outr-portal.firebaseapp.com",
  projectId:         "outr-portal",
  storageBucket:     "outr-portal.firebasestorage.app",
  messagingSenderId: "344578455339",
  appId:             "1:344578455339:web:893104c484d4d47d31776e"
};

async function initFirebase() {
  try {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const { getFirestore }  = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    db = getFirestore(initializeApp(FIREBASE_CONFIG));
    console.log("✅ Firebase connected to project: outr-portal");
  } catch (e) {
    console.warn("❌ Firebase failed to connect:", e);
  }
}

async function fbGet(colName, filters) {
  if (!db) { console.log("fbGet: db not ready, using local demo data"); return null; }
  try {
    const { collection, getDocs, query, where } =
      await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    let q = collection(db, colName);
    if (filters && filters.length)
      q = query(q, ...filters.map(([f, op, v]) => where(f, op, v)));
    const snap = await getDocs(q);
    console.log("fbGet:", colName, "→", snap.docs.length, "docs");
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch(e) { console.warn("fbGet error:", e); return null; }
}

async function fbAdd(colName, data) {
  if (!db) { console.log("fbAdd: db not ready, saving locally only"); return null; }
  try {
    const { collection, addDoc } =
      await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const ref = await addDoc(collection(db, colName), data);
    console.log("fbAdd:", colName, "→ saved with ID:", ref.id);
    return ref.id;
  } catch(e) { console.warn("fbAdd error:", e); return null; }
}

async function fbUpdate(colName, docId, data) {
  if (!db) return false;
  try {
    const { doc, updateDoc } =
      await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    await updateDoc(doc(db, colName, docId), data);
    return true;
  } catch { return false; }
}

// ──────────────────────────────────────────────────────────────
//  DEMO DATA
// ──────────────────────────────────────────────────────────────
const DEMO_STUDENTS = [
  {
    id: "demo1", username: "sudhananda", regno: "23110699",
    name: "Sudhananda Patra", email: "sudhananda@outr.ac.in", phone: "9876543210",
    level: "UG", school: "School of Computer Science",
    branch: "B.Tech in Computer Science and Engineering",
    semester: "Semester 5", year: "2024-25", cgpa: "8.7", credits: "98",
    electives: ["Machine Learning", "Cybersecurity"]
  },
  {
    id: "demo2", username: "ravi_cs", regno: "23110001",
    name: "Ravi Kumar Panda", email: "ravi@outr.ac.in", phone: "9876500001",
    level: "UG", school: "School of Computer Science",
    branch: "B.Tech in Information Technology",
    semester: "Semester 3", year: "2024-25", cgpa: "8.2", credits: "56",
    electives: ["Cloud Computing", "IoT and Edge Computing"]
  }
];

const DEMO_ADMIN = { id: "admin001", password: "outr@2025" };

let currentStudent = null;
let isAdmin        = false;
let allStudents    = [...DEMO_STUDENTS];
let allEnrollments = [];

// ──────────────────────────────────────────────────────────────
//  COURSE DATA
// ──────────────────────────────────────────────────────────────
const COURSE_DATA = {
  "School of Computer Science": {
    UG: ["B.Tech in Computer Science and Engineering","B.Tech in Information Technology","B.Tech in CSE – AI & Machine Learning (AIML)","B.Tech in Computer Engineering"],
    PG: ["M.Tech in Computer Science & Engineering","M.Tech in Information Technology","M.Tech in Information Technology (Part-time)","Master in Computer Application (MCA)"]
  },
  "School of Mechanical Sciences": {
    UG: ["B.Tech in Mechanical Engineering","B.Tech in Artificial Intelligence and Robotics"],
    PG: ["M.Tech in Industrial Engineering and Management","M.Tech in Mechanical System Design","M.Tech in Mechatronics and Machine Learning","M.Tech in Thermal Engineering","Master of Business Administration (MBA)"]
  },
  "School of Infrastructure and Planning": {
    UG: ["B.Tech in Civil Engineering","B.Architecture","B.Planning"],
    PG: ["M.Plan in Urban and Regional Planning","M.Tech in Geotechnical Engineering","M.Tech in Structural Engineering","M.Tech in Structural Engineering (Part-time)","M.Tech in Water Resources Engineering","M.Tech in Water Resources Engineering (Part-time)"]
  },
  "School of Electronic Sciences": {
    UG: ["B.Tech in Electronics and Communication Engineering","B.Tech in Electronics and Instrumentation Engineering"],
    PG: ["M.Tech in VLSI Design and Embedded System","M.Tech in Electronics and Communication Engineering","M.Tech in Instrumentation and Control Engineering","M.Tech in Instrumentation and Control Engineering (Part-time)"]
  },
  "School of Electrical Engineering": {
    UG: ["B.Tech in Electrical Engineering"],
    PG: ["M.Tech in Energy System and Management","M.Tech in Power Electronics and Drives","M.Tech in Power System Engineering","M.Tech in Power System Engineering (Part-time)"]
  },
  "Biotechnology Department": {
    UG: ["B.Tech in Biotechnology"],
    PG: ["M.Tech in Biotechnology"]
  },
  "Textile Engineering Department": {
    UG: ["B.Tech in Textile Engineering"],
    PG: ["M.Tech in Textile and Chemical Processing","M.Tech in Textile Engineering"]
  },
  "Other / New Branch": {
    UG: ["B.Tech in Aerospace Engineering"],
    PG: ["M.Tech in Semiconductor Technology"]
  }
};

const ELECTIVES = [
  "Machine Learning","Deep Learning","Computer Vision","Cybersecurity",
  "Cloud Computing","IoT and Edge Computing","VLSI Design","Robotics",
  "Renewable Energy Systems","Data Science & Analytics","Blockchain Technology",
  "Embedded Systems","Digital Signal Processing","Advanced Database Management",
  "Network Security","Quantum Computing","Bioinformatics","Smart Manufacturing"
];

// ──────────────────────────────────────────────────────────────
//  PAGE NAVIGATION
// ──────────────────────────────────────────────────────────────
function showPage(id) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.remove("active");
    p.style.display = "none";
  });
  const target = document.getElementById(id);
  if (target) {
    target.classList.add("active");
    target.style.display = "flex";
  }
}

// ──────────────────────────────────────────────────────────────
//  LOGIN TABS
// ──────────────────────────────────────────────────────────────
function switchLoginTab(type) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".login-form").forEach(f => f.classList.remove("active"));
  document.getElementById("tab-" + type).classList.add("active");
  document.getElementById("form-" + type).classList.add("active");
}

// ──────────────────────────────────────────────────────────────
//  STUDENT LOGIN
// ──────────────────────────────────────────────────────────────
async function studentLogin() {
  const username = document.getElementById("s-username").value.trim();
  const regno    = document.getElementById("s-regno").value.trim();
  const err      = document.getElementById("s-error");
  err.textContent = "";

  if (!username || !regno) { err.textContent = "Please enter both username and registration number."; return; }
  if (!/^\d{8}$/.test(regno)) { err.textContent = "Registration number must be exactly 8 digits."; return; }

  const fbResults = await fbGet("students", [["username","==",username],["regno","==",regno]]);
  if (fbResults && fbResults.length > 0) { currentStudent = fbResults[0]; openStudentDashboard(); return; }

  const found = allStudents.find(s => s.username.toLowerCase() === username.toLowerCase() && s.regno === regno);
  if (found) { currentStudent = found; openStudentDashboard(); }
  else err.textContent = "Invalid username or registration number. (Demo: sudhananda / 23110699)";
}

// ──────────────────────────────────────────────────────────────
//  ADMIN LOGIN
// ──────────────────────────────────────────────────────────────
async function adminLogin() {
  const id   = document.getElementById("a-id").value.trim();
  const pass = document.getElementById("a-pass").value.trim();
  const err  = document.getElementById("a-error");
  err.textContent = "";

  if (!id || !pass) { err.textContent = "Please enter Admin ID and Password."; return; }

  const fbResults = await fbGet("admins", [["adminId","==",id],["password","==",pass]]);
  if (fbResults && fbResults.length > 0) { isAdmin = true; openAdminDashboard(); return; }

  if (id === DEMO_ADMIN.id && pass === DEMO_ADMIN.password) { isAdmin = true; openAdminDashboard(); }
  else err.textContent = "Invalid Admin ID or Password. (Demo: admin001 / outr@2025)";
}

// ──────────────────────────────────────────────────────────────
//  OPEN DASHBOARDS
// ──────────────────────────────────────────────────────────────
function openStudentDashboard() { showPage("page-student-dashboard"); populateStudentDashboard(); }
function openAdminDashboard()   { showPage("page-admin-dashboard");   populateAdminDashboard(); }

function logout() {
  currentStudent = null; isAdmin = false;
  ["s-username","s-regno","a-id","a-pass"].forEach(id => { document.getElementById(id).value = ""; });
  ["s-error","a-error"].forEach(id => { document.getElementById(id).textContent = ""; });
  showPage("page-login");
}

// ──────────────────────────────────────────────────────────────
//  STUDENT DASHBOARD
// ──────────────────────────────────────────────────────────────
function populateStudentDashboard() {
  const s = currentStudent;
  const I = (s.name || "S")[0].toUpperCase();

  document.getElementById("topbar-greeting").textContent = "Welcome, " + s.name.split(" ")[0] + "!";
  document.getElementById("topbar-avatar").textContent   = I;
  document.getElementById("hero-avatar").textContent     = I;
  document.getElementById("hero-name").textContent       = s.name;
  document.getElementById("hero-details").textContent    = (s.branch||"—") + " · " + (s.semester||"—") + " · " + (s.year||"—");
  document.getElementById("hstat-sem").textContent       = s.semester ? s.semester.replace("Semester ","Sem ") : "—";
  document.getElementById("hstat-att").textContent       = "87%";
  document.getElementById("hstat-cgpa").textContent      = s.cgpa    || "8.5";
  document.getElementById("hstat-credits").textContent   = s.credits || "96";

  // Profile
  const fields = [
    {label:"Full Name",val:s.name},{label:"Registration No.",val:s.regno},
    {label:"Email",val:s.email},{label:"Phone",val:s.phone},
    {label:"Program Level",val:s.level},{label:"School",val:s.school},
    {label:"Branch / Program",val:s.branch},{label:"Current Semester",val:s.semester},
    {label:"Academic Year",val:s.year},{label:"Electives",val:(s.electives||[]).join(", ")}
  ];
  document.getElementById("profile-avatar").textContent = I;
  document.getElementById("profile-fields").innerHTML   = fields.map(f=>
    `<div class="pf-item"><label>${f.label}</label><span>${f.val||"—"}</span></div>`).join("");

  // Courses
  const courses = [
    {code:"CS501",name:"Machine Learning",    credits:4,faculty:"Dr. A. Mishra",   status:"Enrolled"},
    {code:"CS502",name:"Cloud Computing",     credits:3,faculty:"Prof. B. Nayak",  status:"Enrolled"},
    {code:"CS503",name:"Distributed Systems", credits:4,faculty:"Dr. C. Das",      status:"Enrolled"},
    {code:"CS504",name:"Compiler Design",     credits:3,faculty:"Prof. D. Mohanty",status:"Enrolled"},
    {code:"CS505",name:"Cybersecurity",       credits:3,faculty:"Dr. E. Patnaik",  status:"Enrolled"}
  ];
  document.getElementById("courses-sem-label").textContent = s.semester || "";
  document.getElementById("courses-tbody").innerHTML = courses.map((c,i)=>
    `<tr><td>${i+1}</td><td><code>${c.code}</code></td><td>${c.name}</td><td>${c.credits}</td><td>${c.faculty}</td><td><span class="badge badge-ok">${c.status}</span></td></tr>`
  ).join("");

  // Attendance
  const att = [
    {sub:"Machine Learning",   total:40,attended:38},
    {sub:"Cloud Computing",    total:36,attended:30},
    {sub:"Distributed Systems",total:40,attended:40},
    {sub:"Compiler Design",    total:36,attended:32},
    {sub:"Cybersecurity",      total:38,attended:33}
  ];
  const tC = att.reduce((a,x)=>a+x.total,0), tA = att.reduce((a,x)=>a+x.attended,0);
  document.getElementById("att-summary").innerHTML = `
    <div class="att-card"><div class="big-num">${Math.round(tA/tC*100)}%</div><small>Overall Attendance</small></div>
    <div class="att-card"><div class="big-num">${tA}</div><small>Classes Attended</small></div>
    <div class="att-card"><div class="big-num">${tC-tA}</div><small>Classes Missed</small></div>`;
  document.getElementById("att-tbody").innerHTML = att.map(a=>{
    const p=Math.round(a.attended/a.total*100);
    return `<tr><td>${a.sub}</td><td>${a.total}</td><td>${a.attended}</td><td><b>${p}%</b></td><td><span class="badge ${p>=75?"badge-ok":p>=60?"badge-warn":"badge-fail"}">${p>=75?"Good":p>=60?"Low":"Defaulter"}</span></td></tr>`;
  }).join("");

  // Results
  const res = [
    {sub:"Data Structures",     int:28,ext:62,grade:"A"},
    {sub:"Operating Systems",   int:25,ext:55,grade:"B+"},
    {sub:"DBMS",                int:29,ext:65,grade:"A+"},
    {sub:"Computer Networks",   int:27,ext:58,grade:"A"},
    {sub:"Software Engineering",int:26,ext:52,grade:"B"}
  ];
  document.getElementById("result-sem-tabs").innerHTML =
    ["Sem 1","Sem 2","Sem 3","Sem 4"].map((sm,i)=>
      `<span class="sem-pill ${i===3?"active":""}">${sm}</span>`).join("");
  document.getElementById("results-tbody").innerHTML = res.map(r=>{
    const t=r.int+r.ext;
    return `<tr><td>${r.sub}</td><td>${r.int}/30</td><td>${r.ext}/70</td><td>${t}/100</td><td><b>${r.grade}</b></td><td><span class="badge ${t>=40?"badge-ok":"badge-fail"}">${t>=40?"Pass":"Fail"}</span></td></tr>`;
  }).join("");
  document.getElementById("result-cgpa-row").innerHTML =
    `<i class="fa-solid fa-star" style="color:var(--gold2)"></i> &nbsp; CGPA : <b>${s.cgpa||"8.7"}</b> &nbsp;·&nbsp; Credits Earned: <b>${s.credits||"98"}</b>`;

  // ── Semester Registration tab – just render electives, student fills form manually ──
  renderElectives("sr-electives");

  showDashTab("dt-home", document.querySelector("#student-sidebar .nav-item"));
}

// ──────────────────────────────────────────────────────────────
//  ADMIN DASHBOARD
// ──────────────────────────────────────────────────────────────
async function populateAdminDashboard() {
  const fbS = await fbGet("students");    if (fbS) allStudents    = fbS;
  const fbE = await fbGet("enrollments"); if (fbE) allEnrollments = fbE;

  document.getElementById("as-total").textContent    = allStudents.length;
  document.getElementById("as-pending").textContent  = allEnrollments.filter(e=>e.status==="pending").length;
  document.getElementById("as-approved").textContent = allEnrollments.filter(e=>e.status==="approved").length;

  renderRecentRegistrations();
  renderStudentsTable();
  renderEnrollmentsTable("all");
  renderAdminCourses();
  showAdminTab("at-home", document.querySelector("#admin-sidebar .nav-item"));
}

function renderRecentRegistrations() {
  const tbody = document.getElementById("recent-tbody");
  const data  = allEnrollments.slice(0,8);
  tbody.innerHTML = data.length ? data.map(e=>
    `<tr>
      <td><code>${e.regno||"—"}</code></td><td>${e.name||"—"}</td>
      <td>${(e.branch||"—").substring(0,35)}…</td><td>${e.semester||"—"}</td>
      <td>${e.submittedAt?new Date(e.submittedAt).toLocaleDateString("en-IN"):"—"}</td>
      <td><span class="badge badge-${e.status||"pending"}">${(e.status||"Pending").toUpperCase()}</span></td>
    </tr>`).join("")
    : `<tr><td colspan="6" class="empty-row">No registrations yet.</td></tr>`;
}

function renderStudentsTable(list) {
  const tbody = document.getElementById("students-tbody");
  const data  = list || allStudents;
  tbody.innerHTML = data.length ? data.map(s=>
    `<tr>
      <td><code>${s.regno}</code></td><td>${s.name}</td>
      <td>${(s.branch||"—").substring(0,35)}</td><td>${s.semester||"—"}</td>
      <td><span class="badge badge-pending">${s.level||"UG"}</span></td>
      <td>
        <button class="btn-view"    onclick="viewStudent('${s.id||s.regno}')">View</button>
        <button class="btn-approve" onclick="editStudent('${s.id||s.regno}')">Edit</button>
      </td>
    </tr>`).join("")
    : `<tr><td colspan="6" class="empty-row">No student records found.</td></tr>`;
}

function viewStudent(id) {
  const s = allStudents.find(x=>(x.id||x.regno)===id);
  if (!s) return;
  alert("Student Details\n──────────────\nName: "+s.name+"\nReg No.: "+s.regno+"\nBranch: "+s.branch+"\nSemester: "+s.semester+"\nCGPA: "+(s.cgpa||"—")+"\nEmail: "+(s.email||"—"));
}
function editStudent(id) { alert("Edit: Connect Firebase to update student ID: "+id); }

function filterStudents() {
  const q = document.getElementById("student-search").value.toLowerCase();
  renderStudentsTable(allStudents.filter(s=>
    s.name.toLowerCase().includes(q)||s.regno.includes(q)||(s.branch||"").toLowerCase().includes(q)));
}

function renderEnrollmentsTable(filter) {
  const tbody = document.getElementById("enrollments-tbody");
  const list  = filter==="all" ? allEnrollments : allEnrollments.filter(e=>e.status===filter);
  tbody.innerHTML = list.length ? list.map(e=>
    `<tr>
      <td><code>${e.regno||"—"}</code></td><td>${e.name||"—"}</td>
      <td>${e.semester||"—"}</td>
      <td>${e.submittedAt?new Date(e.submittedAt).toLocaleDateString("en-IN"):"—"}</td>
      <td><span class="badge badge-${e.status||"pending"}">${(e.status||"Pending").toUpperCase()}</span></td>
      <td>${(!e.status||e.status==="pending")
        ? `<button class="btn-approve" onclick="updateEnrollmentStatus('${e.id}','approved')">Approve</button>
           <button class="btn-reject"  onclick="updateEnrollmentStatus('${e.id}','rejected')">Reject</button>`
        : `<span style="font-size:0.8rem;color:var(--muted)">—</span>`}</td>
    </tr>`).join("")
    : `<tr><td colspan="6" class="empty-row">No enrollment records.</td></tr>`;
}

function filterEnrollments() { renderEnrollmentsTable(document.getElementById("enroll-filter").value); }

async function updateEnrollmentStatus(id, status) {
  await fbUpdate("enrollments", id, {status});
  const e = allEnrollments.find(e=>e.id===id); if(e) e.status=status;
  renderEnrollmentsTable(document.getElementById("enroll-filter").value);
  renderRecentRegistrations();
  document.getElementById("as-pending").textContent  = allEnrollments.filter(e=>e.status==="pending").length;
  document.getElementById("as-approved").textContent = allEnrollments.filter(e=>e.status==="approved").length;
}

function renderAdminCourses() {
  document.getElementById("admin-courses-list").innerHTML =
    Object.entries(COURSE_DATA).map(([school,levels])=>
      `<div class="school-block">
        <h4><i class="fa-solid fa-building-columns" style="color:var(--blue2);margin-right:8px"></i>${school}</h4>
        ${Object.entries(levels).map(([lvl,progs])=>progs.map(p=>
          `<span class="program-tag program-${lvl.toLowerCase()}">${lvl}: ${p}</span>`).join("")).join("")}
      </div>`).join("");
}

// ──────────────────────────────────────────────────────────────
//  TAB SWITCHING
// ──────────────────────────────────────────────────────────────
function showDashTab(tabId, el) {
  document.querySelectorAll("#page-student-dashboard .dash-tab").forEach(t=>t.classList.remove("active"));
  document.querySelectorAll("#student-sidebar .nav-item").forEach(n=>n.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  if(el) el.classList.add("active");
}
function showAdminTab(tabId, el) {
  document.querySelectorAll("#page-admin-dashboard .dash-tab").forEach(t=>t.classList.remove("active"));
  document.querySelectorAll("#admin-sidebar .nav-item").forEach(n=>n.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  if(el) el.classList.add("active");
}

function toggleSidebar()      { document.getElementById("student-sidebar").classList.toggle("open"); }
function toggleAdminSidebar() { document.getElementById("admin-sidebar").classList.toggle("open"); }

// ──────────────────────────────────────────────────────────────
//  ELECTIVES
// ──────────────────────────────────────────────────────────────
function renderElectives(containerId) {
  const c = document.getElementById(containerId); if(!c) return;
  c.innerHTML = ELECTIVES.map(e=>
    `<label class="elective-item">
      <input type="checkbox" name="elective" value="${e}" onchange="limitElectives(this,'${containerId}')"/>
      <span>${e}</span>
    </label>`).join("");
}

function limitElectives(cb, containerId) {
  if([...document.querySelectorAll(`#${containerId} input[name="elective"]:checked`)].length > 2) {
    cb.checked = false;
    alert("You can select a maximum of 2 electives.");
  }
}

// ──────────────────────────────────────────────────────────────
//  SEMESTER REGISTRATION (student dashboard)
// ──────────────────────────────────────────────────────────────
async function submitSemRegistration(e) {
  e.preventDefault();
  const err = document.getElementById("sr-error");
  err.textContent = "";

  // Validate registration number
  const regno = document.getElementById("sr-regno").value.trim();
  if (!/^\d{8}$/.test(regno)) {
    err.textContent = "Registration number must be exactly 8 digits.";
    return;
  }

  // Validate phone
  const phone = document.getElementById("sr-phone").value.trim();
  if (!/^\d{10}$/.test(phone)) {
    err.textContent = "Phone number must be exactly 10 digits.";
    return;
  }

  const nextsem = document.getElementById("sr-nextsem").value;
  if (!nextsem) {
    err.textContent = "Please select your Current Semester first.";
    return;
  }

  const electives = [...document.querySelectorAll("#sr-electives input[name='elective']:checked")].map(c=>c.value);

  const data = {
    name:        document.getElementById("sr-name").value.trim(),
    regno,
    email:       document.getElementById("sr-email").value.trim(),
    phone,
    level:       document.getElementById("sr-level").value,
    school:      document.getElementById("sr-school").value,
    branch:      document.getElementById("sr-branch").value,
    currentSem:  document.getElementById("sr-cursem").value,
    semester:    nextsem,
    year:        document.getElementById("sr-year").value,
    electives,
    loginRegno:  currentStudent.regno,   // links back to the logged-in student
    status:      "pending",
    submittedAt: new Date().toISOString()
  };

  const fbId = await fbAdd("enrollments", data);
  allEnrollments.unshift({...data, id: fbId || Date.now().toString()});

  // Reset form completely after submit
  document.getElementById("sem-reg-form").reset();
  document.getElementById("sr-nextsem").value = "";
  renderElectives("sr-electives");

  showModal(
    "Registration Submitted Successfully!",
    "Your semester registration for " + data.semester + " (" + data.year + ") has been submitted. It is now pending admin approval."
  );
}

// ──────────────────────────────────────────────────────────────
//  REPORTS
// ──────────────────────────────────────────────────────────────
function generateReport(type) {
  const out = document.getElementById("report-output");
  let html  = `<h3 style="margin-bottom:16px">${{admission:"Admissions",enrollment:"Enrollment",attendance:"Attendance",results:"Results"}[type]} Report &nbsp;—&nbsp; ${new Date().toLocaleDateString("en-IN")}</h3>`;

  if (type==="admission") {
    html += `<table class="data-table"><thead><tr><th>School</th><th>UG Programs</th><th>PG Programs</th><th>Students</th></tr></thead><tbody>`;
    Object.entries(COURSE_DATA).forEach(([s,l])=>{
      html += `<tr><td>${s}</td><td>${(l.UG||[]).length}</td><td>${(l.PG||[]).length}</td><td>${allStudents.filter(x=>x.school===s).length}</td></tr>`;
    });
    html += `</tbody></table>`;
  } else if (type==="enrollment") {
    const sems={};
    allEnrollments.forEach(e=>{sems[e.semester]=(sems[e.semester]||0)+1;});
    html += `<table class="data-table"><thead><tr><th>Semester</th><th>Total</th><th>Approved</th><th>Pending</th><th>Rejected</th></tr></thead><tbody>`;
    if(!Object.keys(sems).length) html+=`<tr><td colspan="5" class="empty-row">No enrollment data yet.</td></tr>`;
    else Object.entries(sems).forEach(([sem,cnt])=>{
      const app=allEnrollments.filter(e=>e.semester===sem&&e.status==="approved").length;
      const rej=allEnrollments.filter(e=>e.semester===sem&&e.status==="rejected").length;
      html+=`<tr><td>${sem}</td><td>${cnt}</td><td>${app}</td><td>${cnt-app-rej}</td><td>${rej}</td></tr>`;
    });
    html += `</tbody></table>`;
  } else if (type==="attendance") {
    html += `<div style="padding:20px;background:#fffbeb;border-radius:8px;border:1px solid #fde68a"><p><b>Demo Mode:</b> Overall avg attendance is <b>84%</b>. Connect Firebase for live data.</p></div>`;
  } else {
    html += `<div style="padding:20px;background:#f0fdf4;border-radius:8px;border:1px solid #bbf7d0"><p><b>Demo Mode:</b> Avg CGPA: <b>8.2</b>. Pass %: <b>91%</b>. Connect Firebase for live data.</p></div>`;
  }
  out.innerHTML = html;
}

// ──────────────────────────────────────────────────────────────
//  MODAL
// ──────────────────────────────────────────────────────────────
function showModal(title, msg) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-msg").textContent   = msg;
  document.getElementById("modal-success").style.display = "flex";
}
function closeModal() { document.getElementById("modal-success").style.display = "none"; }

// ──────────────────────────────────────────────────────────────
//  INIT
// ──────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initFirebase();
  showPage("page-login");
  renderElectives("sr-electives");
  document.getElementById("s-regno").addEventListener("keydown", e=>{if(e.key==="Enter")studentLogin();});
  document.getElementById("a-pass").addEventListener("keydown",  e=>{if(e.key==="Enter")adminLogin();});
});

// Global exposure for inline HTML handlers
window.switchLoginTab=switchLoginTab; window.showPage=showPage;
window.studentLogin=studentLogin;     window.adminLogin=adminLogin;
window.logout=logout;
window.showDashTab=showDashTab;       window.showAdminTab=showAdminTab;
window.toggleSidebar=toggleSidebar;   window.toggleAdminSidebar=toggleAdminSidebar;
window.renderElectives=renderElectives; window.limitElectives=limitElectives;

// ── Branch dropdown for Registration tab (separate from admin form) ──
function updateSrBranches() {
  const level  = document.getElementById("sr-level")  ? document.getElementById("sr-level").value  : "";
  const school = document.getElementById("sr-school") ? document.getElementById("sr-school").value : "";
  const sel    = document.getElementById("sr-branch");
  if (!sel) return;
  sel.innerHTML = `<option value="">-- Select Branch --</option>`;
  if (!level || !school) return;
  const options = (COURSE_DATA[school] || {})[level] || [];
  if (!options.length) { sel.innerHTML = `<option value="">No programs available</option>`; return; }
  options.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p; opt.textContent = p;
    sel.appendChild(opt);
  });
}

// ── Auto-calculate next semester when current semester is selected ──
function updateNextSem() {
  const curSel = document.getElementById("sr-cursem");
  const nextEl = document.getElementById("sr-nextsem");
  if (!curSel || !nextEl) return;
  const semNum = parseInt((curSel.value || "Semester 0").replace(/\D/g,"")) || 0;
  nextEl.value = semNum > 0 ? "Semester " + (semNum + 1) : "";
}
window.submitSemRegistration=submitSemRegistration;
window.filterStudents=filterStudents; window.filterEnrollments=filterEnrollments;
window.updateEnrollmentStatus=updateEnrollmentStatus;
window.generateReport=generateReport;
window.viewStudent=viewStudent;       window.editStudent=editStudent;
window.closeModal=closeModal;
window.updateSrBranches=updateSrBranches;
window.updateNextSem=updateNextSem;
window.resetSemRegForm = resetSemRegForm;

function resetSemRegForm() {
  document.getElementById("sem-reg-form").reset();
  document.getElementById("sr-nextsem").value = "";
  const err = document.getElementById("sr-error"); if(err) err.textContent = "";
  renderElectives("sr-electives");
}

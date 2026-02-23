import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("school.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT, -- 'principal', 'teacher', 'student'
    linked_id INTEGER
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    photo TEXT,
    name TEXT,
    phone TEXT,
    father_name TEXT,
    mother_name TEXT,
    dob TEXT,
    age INTEGER,
    class_id INTEGER,
    admission_no TEXT,
    education_data TEXT,
    certificates TEXT, -- JSON string
    status TEXT DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS teachers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id TEXT UNIQUE,
    photo TEXT,
    name TEXT,
    phone TEXT,
    dob TEXT,
    qualification TEXT,
    subject TEXT,
    family_members TEXT, -- JSON string
    family_condition TEXT,
    joining_date TEXT,
    status TEXT DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    section TEXT,
    class_teacher_id INTEGER
  );

  CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER,
    teacher_id INTEGER,
    subject TEXT,
    day TEXT,
    period INTEGER,
    room TEXT
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    type TEXT, -- 'student', 'teacher'
    entity_id INTEGER,
    status TEXT -- 'present', 'absent', 'leave'
  );

  CREATE TABLE IF NOT EXISTS donations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    donor_name TEXT,
    amount REAL,
    date TEXT,
    purpose TEXT,
    receipt_no TEXT,
    ai_bill_content TEXT
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL,
    date TEXT,
    category TEXT,
    description TEXT,
    approved_by INTEGER
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS otps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    otp TEXT,
    expires_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS registration_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    password TEXT,
    role TEXT,
    linked_id INTEGER,
    status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    created_at INTEGER
  );

  -- Migration: Add teacher_id to teachers if it doesn't exist
  -- Note: SQLite doesn't support IF NOT EXISTS for ADD COLUMN directly in a script easily without PRAGMA
`);

try {
  db.prepare("ALTER TABLE teachers ADD COLUMN teacher_id TEXT UNIQUE").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE students ADD COLUMN photo TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE teachers ADD COLUMN photo TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE students ADD COLUMN phone TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE teachers ADD COLUMN phone TEXT").run();
} catch (e) {}

try {
  db.prepare("ALTER TABLE users ADD COLUMN phone TEXT").run();
} catch (e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS fees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    template_id INTEGER,
    amount REAL,
    due_date TEXT,
    status TEXT DEFAULT 'pending', -- 'pending', 'paid'
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS billing_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    amount REAL,
    description TEXT,
    template_content TEXT
  );

  -- Seed default settings
  INSERT OR IGNORE INTO settings (key, value) VALUES ('auto_billing_enabled', 'false');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('monthly_fee_amount', '500');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('donation_template', '<html><head><title>Donation Receipt</title><style>@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap");body{font-family:"Inter",sans-serif;padding:0;margin:0;color:#333}.container{max-width:800px;margin:40px auto;padding:40px;border:1px solid #eee;border-radius:20px;box-shadow:0 0 20px rgba(0,0,0,0.05)}.header{display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #10b981;padding-bottom:30px;margin-bottom:30px}.logo-text h1{margin:0;color:#10b981;font-size:28px}.logo-text p{margin:5px 0 0;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:2px}.receipt-info{text-align:right}.receipt-info h2{margin:0;font-size:32px;color:#999;text-transform:uppercase}.details{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-bottom:40px}.donor-info h3{color:#10b981;font-size:14px;text-transform:uppercase;margin-bottom:15px}.donor-info p{margin:5px 0;font-weight:bold}.table{width:100%;border-collapse:collapse;margin-bottom:40px}.table th{background:#f9fafb;text-align:left;padding:15px;border-bottom:2px solid #eee;color:#666;font-size:12px;text-transform:uppercase}.table td{padding:15px;border-bottom:1px solid #eee}.total-section{display:flex;justify-content:flex-end}.total-box{background:#10b981;color:white;padding:20px 40px;border-radius:15px;text-align:right}.total-box p{margin:0;font-size:14px;opacity:0.8}.total-box h3{margin:5px 0 0;font-size:24px}.footer{margin-top:60px;text-align:center;color:#999;font-size:12px;border-top:1px solid #eee;padding-top:20px}</style></head><body><div class="container"><div class="header"><div class="logo-text">{{LOGO}}<h1>Ayesha Siddiqa</h1><p>Girls Madrasah & Educational Trust</p></div><div class="receipt-info"><h2>Receipt</h2><p>#REC-{{RECEIPT_NO}}</p></div></div><div class="details"><div class="donor-info"><h3>Donor Details</h3><p>{{DONOR_NAME}}</p></div><div class="donor-info" style="text-align:right"><h3>Date Details</h3><p>Date: {{DATE}}</p></div></div><table class="table"><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td>Donation for {{PURPOSE}}</td><td style="text-align:right">₹{{AMOUNT}}</td></tr></tbody></table><div class="total-section"><div class="total-box"><p>Total Amount</p><h3>₹{{AMOUNT}}</h3></div></div><div class="footer"><p>Thank you for your generous contribution!</p><p>This is a computer generated receipt.</p></div></div><script>window.print()</script></body></html>');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('invoice_template', '<html><head><title>Invoice</title><style>@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap");body{font-family:"Inter",sans-serif;padding:0;margin:0;color:#333}.container{max-width:800px;margin:40px auto;padding:40px;border:1px solid #eee;border-radius:20px;box-shadow:0 0 20px rgba(0,0,0,0.05)}.header{display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #059669;padding-bottom:30px;margin-bottom:30px}.logo-text h1{margin:0;color:#059669;font-size:28px}.logo-text p{margin:5px 0 0;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:2px}.invoice-info{text-align:right}.invoice-info h2{margin:0;font-size:32px;color:#999;text-transform:uppercase}.details{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-bottom:40px}.bill-to h3{color:#059669;font-size:14px;text-transform:uppercase;margin-bottom:15px}.bill-to p{margin:5px 0;font-weight:bold}.table{width:100%;border-collapse:collapse;margin-bottom:40px}.table th{background:#f9fafb;text-align:left;padding:15px;border-bottom:2px solid #eee;color:#666;font-size:12px;text-transform:uppercase}.table td{padding:15px;border-bottom:1px solid #eee}.total-section{display:flex;justify-content:flex-end}.total-box{background:#059669;color:white;padding:20px 40px;border-radius:15px;text-align:right}.total-box p{margin:0;font-size:14px;opacity:0.8}.total-box h3{margin:5px 0 0;font-size:24px}.footer{margin-top:60px;text-align:center;color:#999;font-size:12px;border-top:1px solid #eee;padding-top:20px}.status-stamp{display:inline-block;padding:5px 15px;border:3px solid #059669;color:#059669;border-radius:10px;font-weight:bold;text-transform:uppercase;transform:rotate(-15deg);margin-top:20px}</style></head><body><div class="container"><div class="header"><div class="logo-text">{{LOGO}}<h1>Ayesha Siddiqa</h1><p>Girls Madrasah & Educational Trust</p></div><div class="invoice-info"><h2>Invoice</h2><p>#INV-{{INVOICE_ID}}</p></div></div><div class="details"><div class="bill-to"><h3>Bill To</h3><p>{{STUDENT_NAME}}</p><p>Student ID: {{STUDENT_ID}}</p></div><div class="bill-to" style="text-align:right"><h3>Date Details</h3><p>Issue Date: {{ISSUE_DATE}}</p><p>Due Date: {{DUE_DATE}}</p></div></div><table class="table"><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td>{{DESCRIPTION}}</td><td style="text-align:right">₹{{AMOUNT}}</td></tr></tbody></table><div class="total-section"><div style="text-align:left;flex:1"><div class="status-stamp" style="color:{{STATUS_COLOR}};border-color:{{STATUS_COLOR}}">{{STATUS}}</div></div><div class="total-box"><p>Total Amount</p><h3>₹{{AMOUNT}}</h3></div></div><div class="footer"><p>This is a computer generated invoice. No signature required.</p><p>Contact: +91 XXXXXXXXXX | Email: info@ayeshasiddiqa.org</p></div></div><script>window.print()</script></body></html>');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('expense_template', '<html><head><title>Expense Voucher</title><style>@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap");body{font-family:"Inter",sans-serif;padding:0;margin:0;color:#333}.container{max-width:800px;margin:40px auto;padding:40px;border:1px solid #eee;border-radius:20px;box-shadow:0 0 20px rgba(0,0,0,0.05)}.header{display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #ef4444;padding-bottom:30px;margin-bottom:30px}.logo-text h1{margin:0;color:#ef4444;font-size:28px}.logo-text p{margin:5px 0 0;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:2px}.voucher-info{text-align:right}.voucher-info h2{margin:0;font-size:32px;color:#999;text-transform:uppercase}.details{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-bottom:40px}.expense-info h3{color:#ef4444;font-size:14px;text-transform:uppercase;margin-bottom:15px}.expense-info p{margin:5px 0;font-weight:bold}.table{width:100%;border-collapse:collapse;margin-bottom:40px}.table th{background:#f9fafb;text-align:left;padding:15px;border-bottom:2px solid #eee;color:#666;font-size:12px;text-transform:uppercase}.table td{padding:15px;border-bottom:1px solid #eee}.total-section{display:flex;justify-content:flex-end}.total-box{background:#ef4444;color:white;padding:20px 40px;border-radius:15px;text-align:right}.total-box p{margin:0;font-size:14px;opacity:0.8}.total-box h3{margin:5px 0 0;font-size:24px}.footer{margin-top:60px;text-align:center;color:#999;font-size:12px;border-top:1px solid #eee;padding-top:20px}.signature-box{margin-top:40px;display:flex;justify-content:space-between}.signature-line{border-top:1px solid #333;width:150px;text-align:center;padding-top:5px;font-size:12px}</style></head><body><div class="container"><div class="header"><div class="logo-text">{{LOGO}}<h1>Ayesha Siddiqa</h1><p>Girls Madrasah & Educational Trust</p></div><div class="voucher-info"><h2>Voucher</h2><p>#EXP-{{EXPENSE_ID}}</p></div></div><div class="details"><div class="expense-info"><h3>Expense Details</h3><p>Category: {{CATEGORY}}</p><p>Description: {{DESCRIPTION}}</p></div><div class="expense-info" style="text-align:right"><h3>Date Details</h3><p>Date: {{DATE}}</p></div></div><table class="table"><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td>{{DESCRIPTION}} ({{CATEGORY}})</td><td style="text-align:right">₹{{AMOUNT}}</td></tr></tbody></table><div class="total-section"><div class="total-box"><p>Total Amount Paid</p><h3>₹{{AMOUNT}}</h3></div></div><div class="signature-box"><div class="signature-line">Receiver Signature</div><div class="signature-line">Authorized Signature</div></div><div class="footer"><p>This is a computer generated expense voucher.</p></div></div><script>window.print()</script></body></html>');

  -- Seed default template
  INSERT OR IGNORE INTO billing_templates (name, amount, description) VALUES ('Monthly Tuition Fee', 500, 'Standard monthly tuition fee for all students');

  -- Seed Principal if not exists
  INSERT OR IGNORE INTO users (username, password, role, phone) VALUES ('principal', 'admin123', 'principal', '9999999999');
`);

// Migrations
try {
  db.prepare("ALTER TABLE fees ADD COLUMN template_id INTEGER").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE billing_templates ADD COLUMN template_content TEXT").run();
} catch (e) {}

const app = express();
app.use(express.json());

const PORT = 3000;

// API Routes
app.get("/api/settings", (req, res) => {
  const settings = db.prepare("SELECT * FROM settings").all();
  const settingsMap = settings.reduce((acc: any, s: any) => {
    acc[s.key] = s.value;
    return acc;
  }, {});
  res.json(settingsMap);
});

app.post("/api/settings", (req, res) => {
  const { key, value } = req.body;
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run(key, String(value));
  res.json({ success: true });
});

app.post("/api/change-password", (req, res) => {
  const { userId, currentPassword, newPassword } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE id = ? AND password = ?").get(userId, currentPassword);
  
  if (!user) {
    return res.status(400).json({ success: false, message: "Incorrect current password" });
  }

  db.prepare("UPDATE users SET password = ? WHERE id = ?").run(newPassword, userId);
  res.json({ success: true });
});

// Fees API
app.get("/api/fees", (req, res) => {
  const fees = db.prepare(`
    SELECT f.*, s.name as student_name, bt.template_content
    FROM fees f 
    JOIN students s ON f.student_id = s.id
    LEFT JOIN billing_templates bt ON f.template_id = bt.id
  `).all();
  res.json(fees);
});

app.post("/api/fees", (req, res) => {
  const { student_id, template_id, amount, due_date, description } = req.body;
  const info = db.prepare(`
    INSERT INTO fees (student_id, template_id, amount, due_date, description)
    VALUES (?, ?, ?, ?, ?)
  `).run(student_id, template_id, amount, due_date, description);
  res.json({ id: info.lastInsertRowid });
});

app.patch("/api/fees/:id", (req, res) => {
  const { status } = req.body;
  db.prepare("UPDATE fees SET status = ? WHERE id = ?").run(status, req.params.id);
  res.json({ success: true });
});

// Billing Templates API
app.get("/api/billing-templates", (req, res) => {
  const templates = db.prepare("SELECT * FROM billing_templates").all();
  res.json(templates);
});

app.post("/api/billing-templates", (req, res) => {
  const { name, amount, description, template_content } = req.body;
  const info = db.prepare("INSERT INTO billing_templates (name, amount, description, template_content) VALUES (?, ?, ?, ?)").run(name, amount, description, template_content);
  res.json({ id: info.lastInsertRowid });
});

app.patch("/api/billing-templates/:id", (req, res) => {
  const { template_content } = req.body;
  db.prepare("UPDATE billing_templates SET template_content = ? WHERE id = ?").run(template_content, req.params.id);
  res.json({ success: true });
});

app.delete("/api/billing-templates/:id", (req, res) => {
  db.prepare("DELETE FROM billing_templates WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.post("/api/fees/bulk-generate", (req, res) => {
  const { templateId, due_date } = req.body;
  const template = db.prepare("SELECT * FROM billing_templates WHERE id = ?").get(templateId);
  const students = db.prepare("SELECT id FROM students WHERE status = 'active'").all();
  
  if (!template) return res.status(404).json({ error: "Template not found" });

  const insertStmt = db.prepare(`
    INSERT INTO fees (student_id, template_id, amount, due_date, description)
    VALUES (?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction((studentList) => {
    for (const student of studentList) {
      insertStmt.run(student.id, templateId, template.amount, due_date, template.name);
    }
  });

  transaction(students);
  res.json({ success: true, count: students.length });
});

// Auth API
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
  if (user) {
    res.json({ success: true, user });
  } else {
    res.status(401).json({ success: false, message: "Invalid credentials" });
  }
});

// Students API
app.get("/api/students", (req, res) => {
  const students = db.prepare("SELECT * FROM students").all();
  res.json(students);
});

app.post("/api/students", (req, res) => {
  const { photo, name, phone, father_name, mother_name, dob, age, class_id, education_data, certificates } = req.body;
  
  // Auto-generate admission number
  const year = new Date().getFullYear();
  const lastStudent = db.prepare("SELECT admission_no FROM students ORDER BY id DESC LIMIT 1").get();
  let nextNum = 1;
  if (lastStudent && lastStudent.admission_no && lastStudent.admission_no.startsWith(`ADM-${year}`)) {
    const parts = lastStudent.admission_no.split('-');
    nextNum = parseInt(parts[parts.length - 1]) + 1;
  }
  const admission_no = `ADM-${year}-${String(nextNum).padStart(4, '0')}`;

  const info = db.prepare(`
    INSERT INTO students (photo, name, phone, father_name, mother_name, dob, age, class_id, admission_no, education_data, certificates)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(photo, name, phone, father_name, mother_name, dob, age, class_id, admission_no, education_data, JSON.stringify(certificates));
  
  // Create user account
  db.prepare("INSERT INTO users (username, password, role, linked_id) VALUES (?, ?, ?, ?)").run(admission_no, '123456', 'student', info.lastInsertRowid);

  res.json({ id: info.lastInsertRowid, admission_no });
});

// Teachers API
app.get("/api/teachers", (req, res) => {
  const teachers = db.prepare("SELECT * FROM teachers").all();
  res.json(teachers);
});

app.post("/api/teachers", (req, res) => {
  const { photo, name, phone, dob, qualification, subject, family_members, family_condition, joining_date } = req.body;
  
  // Auto-generate teacher ID
  const year = new Date().getFullYear();
  const lastTeacher = db.prepare("SELECT teacher_id FROM teachers ORDER BY id DESC LIMIT 1").get();
  let nextNum = 1;
  if (lastTeacher && lastTeacher.teacher_id && lastTeacher.teacher_id.startsWith(`TEA-${year}`)) {
    const parts = lastTeacher.teacher_id.split('-');
    nextNum = parseInt(parts[parts.length - 1]) + 1;
  }
  const teacher_id = `TEA-${year}-${String(nextNum).padStart(4, '0')}`;

  const info = db.prepare(`
    INSERT INTO teachers (teacher_id, photo, name, phone, dob, qualification, subject, family_members, family_condition, joining_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(teacher_id, photo, name, phone, dob, qualification, subject, JSON.stringify(family_members), family_condition, joining_date);
  
  // Create user account
  db.prepare("INSERT INTO users (username, password, role, linked_id) VALUES (?, ?, ?, ?)").run(teacher_id, '123456', 'teacher', info.lastInsertRowid);

  res.json({ id: info.lastInsertRowid, teacher_id });
});

// Forgot Password API
app.post("/api/forgot-password/request", (req, res) => {
  const { username } = req.body;
  
  // Check if user exists
  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  let phone = user.phone || '';
  if (!phone) {
    if (user.role === 'student') {
      const student = db.prepare("SELECT phone FROM students WHERE id = ?").get(user.linked_id);
      phone = student?.phone || '';
    } else if (user.role === 'teacher') {
      const teacher = db.prepare("SELECT phone FROM teachers WHERE id = ?").get(user.linked_id);
      phone = teacher?.phone || '';
    }
  }

  if (!phone) {
    return res.status(400).json({ success: false, message: "No phone number associated with this account. Please contact the administrator." });
  }

  // Generate OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires_at = Date.now() + 10 * 60 * 1000; // 10 minutes

  // Store OTP
  db.prepare("DELETE FROM otps WHERE username = ?").run(username);
  db.prepare("INSERT INTO otps (username, otp, expires_at) VALUES (?, ?, ?)").run(username, otp, expires_at);

  // In a real app, send SMS here. For demo, we return it or log it.
  console.log(`OTP for ${username} (${phone}): ${otp}`);
  
  // Return masked phone number
  const maskedPhone = phone.replace(/.(?=.{4})/g, '*');
  res.json({ success: true, maskedPhone, otp }); // Returning OTP for demo purposes
});

app.post("/api/forgot-password/verify", (req, res) => {
  const { username, otp } = req.body;
  const record = db.prepare("SELECT * FROM otps WHERE username = ? AND otp = ?").get(username, otp);
  
  if (record && record.expires_at > Date.now()) {
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false, message: "Invalid or expired OTP" });
  }
});

app.post("/api/forgot-password/reset", (req, res) => {
  const { username, otp, newPassword } = req.body;
  const record = db.prepare("SELECT * FROM otps WHERE username = ? AND otp = ?").get(username, otp);
  
  if (record && record.expires_at > Date.now()) {
    db.prepare("UPDATE users SET password = ? WHERE username = ?").run(newPassword, username);
    db.prepare("DELETE FROM otps WHERE username = ?").run(username);
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false, message: "Invalid or expired OTP" });
  }
});

// Registration API
app.post("/api/register/request", (req, res) => {
  const { username, password } = req.body;
  
  // Check if user already has an account
  const existingUser = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Account already exists for this ID" });
  }

  // Check if there's a pending request
  const pendingRequest = db.prepare("SELECT * FROM registration_requests WHERE username = ? AND status = 'pending'").get(username);
  if (pendingRequest) {
    return res.status(400).json({ success: false, message: "A registration request is already pending for this ID" });
  }

  // Verify if ID exists in students or teachers
  let role = '';
  let linked_id = null;

  const student = db.prepare("SELECT id FROM students WHERE admission_no = ?").get(username);
  if (student) {
    role = 'student';
    linked_id = student.id;
  } else {
    const teacher = db.prepare("SELECT id FROM teachers WHERE teacher_id = ?").get(username);
    if (teacher) {
      role = 'teacher';
      linked_id = teacher.id;
    }
  }

  if (!role) {
    return res.status(404).json({ success: false, message: "Invalid ID. Please provide a valid Admission No or Teacher ID." });
  }

  db.prepare(`
    INSERT INTO registration_requests (username, password, role, linked_id, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(username, password, role, linked_id, Date.now());

  res.json({ success: true, message: "Registration request submitted successfully. Please wait for Principal approval." });
});

app.get("/api/register/requests", (req, res) => {
  const requests = db.prepare("SELECT * FROM registration_requests WHERE status = 'pending'").all();
  res.json(requests);
});

app.post("/api/register/approve", (req, res) => {
  const { requestId } = req.body;
  const request = db.prepare("SELECT * FROM registration_requests WHERE id = ?").get(requestId);
  
  if (!request) {
    return res.status(404).json({ success: false, message: "Request not found" });
  }

  // Create user
  db.prepare("INSERT INTO users (username, password, role, linked_id) VALUES (?, ?, ?, ?)").run(request.username, request.password, request.role, request.linked_id);
  
  // Update request status
  db.prepare("UPDATE registration_requests SET status = 'approved' WHERE id = ?").run(requestId);
  
  res.json({ success: true });
});

app.post("/api/register/reject", (req, res) => {
  const { requestId } = req.body;
  db.prepare("UPDATE registration_requests SET status = 'rejected' WHERE id = ?").run(requestId);
  res.json({ success: true });
});

app.post("/api/users/create", (req, res) => {
  const { username, password } = req.body;
  
  // Check if user already exists
  const existingUser = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Account already exists for this ID" });
  }

  // Verify if ID exists in students or teachers
  let role = '';
  let linked_id = null;

  const student = db.prepare("SELECT id FROM students WHERE admission_no = ?").get(username);
  if (student) {
    role = 'student';
    linked_id = student.id;
  } else {
    const teacher = db.prepare("SELECT id FROM teachers WHERE teacher_id = ?").get(username);
    if (teacher) {
      role = 'teacher';
      linked_id = teacher.id;
    }
  }

  if (!role) {
    return res.status(404).json({ success: false, message: "Invalid ID. Please provide a valid Admission No or Teacher ID." });
  }

  db.prepare("INSERT INTO users (username, password, role, linked_id) VALUES (?, ?, ?, ?)").run(username, password, role, linked_id);
  res.json({ success: true });
});

app.get("/api/classes", (req, res) => {
  const classes = db.prepare("SELECT * FROM classes").all();
  res.json(classes);
});

app.post("/api/classes", (req, res) => {
  const { name, section, class_teacher_id } = req.body;
  const info = db.prepare("INSERT INTO classes (name, section, class_teacher_id) VALUES (?, ?, ?)").run(name, section, class_teacher_id);
  res.json({ id: info.lastInsertRowid });
});

app.delete("/api/classes/:id", (req, res) => {
  db.prepare("DELETE FROM classes WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/schedules", (req, res) => {
  const schedules = db.prepare("SELECT * FROM schedules").all();
  res.json(schedules);
});

app.post("/api/schedules", (req, res) => {
  const { class_id, teacher_id, subject, day, period, room } = req.body;
  const info = db.prepare(`
    INSERT INTO schedules (class_id, teacher_id, subject, day, period, room)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(class_id, teacher_id, subject, day, period, room);
  res.json({ id: info.lastInsertRowid });
});

app.delete("/api/schedules/:id", (req, res) => {
  db.prepare("DELETE FROM schedules WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Attendance
app.get("/api/attendance", (req, res) => {
  const { date, type } = req.query;
  const attendance = db.prepare("SELECT * FROM attendance WHERE date = ? AND type = ?").all(date, type);
  res.json(attendance);
});

app.post("/api/attendance", (req, res) => {
  const { date, type, records } = req.body; // records: [{entity_id, status}]
  const deleteStmt = db.prepare("DELETE FROM attendance WHERE date = ? AND type = ?");
  const insertStmt = db.prepare("INSERT INTO attendance (date, type, entity_id, status) VALUES (?, ?, ?, ?)");
  
  const transaction = db.transaction((recs) => {
    deleteStmt.run(date, type);
    for (const rec of recs) {
      insertStmt.run(date, type, rec.entity_id, rec.status);
    }
  });
  
  transaction(records);
  res.json({ success: true });
});

// Donations & AI Bill
app.get("/api/donations", (req, res) => {
  const donations = db.prepare("SELECT * FROM donations").all();
  res.json(donations);
});

app.post("/api/donations", async (req, res) => {
  const { donor_name, amount, date, purpose } = req.body;
  const receipt_no = `REC-${Date.now()}`;
  
  // AI Generation of receipt content
  let ai_bill_content = "";
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a formal donation receipt for Ayesha Siddiqa(R.A) Girls Madrasah & Educational Welfare Trust. 
      Donor: ${donor_name}, Amount: ${amount}, Date: ${date}, Purpose: ${purpose}, Receipt No: ${receipt_no}. 
      Include a thank you message and a professional layout description.`,
    });
    ai_bill_content = response.text || "";
  } catch (error) {
    console.error("AI Generation failed", error);
    ai_bill_content = "Receipt generated manually due to AI unavailability.";
  }

  const info = db.prepare(`
    INSERT INTO donations (donor_name, amount, date, purpose, receipt_no, ai_bill_content)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(donor_name, amount, date, purpose, receipt_no, ai_bill_content);
  
  res.json({ id: info.lastInsertRowid, receipt_no, ai_bill_content });
});

// Expenses
app.get("/api/expenses", (req, res) => {
  const expenses = db.prepare("SELECT * FROM expenses").all();
  res.json(expenses);
});

app.post("/api/expenses", (req, res) => {
  const { amount, date, category, description, approved_by } = req.body;
  const info = db.prepare(`
    INSERT INTO expenses (amount, date, category, description, approved_by)
    VALUES (?, ?, ?, ?, ?)
  `).run(amount, date, category, description, approved_by);
  res.json({ id: info.lastInsertRowid });
});

// Financial Reports
app.get("/api/reports/financial", (req, res) => {
  const donations = db.prepare("SELECT amount, date FROM donations").all();
  const expenses = db.prepare("SELECT amount, date FROM expenses").all();
  res.json({ donations, expenses });
});

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

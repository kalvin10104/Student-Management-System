// Student Management System - localStorage frontend
const SUBJECTS = ["DAA","C","C++","Java","Python","React","NodeJS","MongoDB","Express","HTML","CSS","JavaScript"];

document.addEventListener("DOMContentLoaded", () => {

  const signupPanel = document.querySelector(".signup-panel");
  const loginPanel = document.querySelector(".login-panel");

  // Switch panels
  document.getElementById("switchToLogin").addEventListener("click", () => {
    signupPanel.classList.remove("active");
    loginPanel.classList.add("active");
  });

  document.getElementById("switchToSignup").addEventListener("click", () => {
    loginPanel.classList.remove("active");
    signupPanel.classList.add("active");
  });

  // Load subjects checkboxes dynamically
  const container = document.getElementById("subjectsCheckboxes");
  SUBJECTS.forEach(sub => {
    const div = document.createElement('div');
    div.className = 'subject-item';
    div.innerHTML = `<input type="checkbox" value="${sub}" id="sub-${sub}">
                     <label for="sub-${sub}">${sub}</label>`;
    container.appendChild(div);
  });

  // Helper functions
  function getStudents() {
    return JSON.parse(localStorage.getItem('students') || '[]');
  }

  function saveStudents(list) {
    localStorage.setItem('students', JSON.stringify(list));
  }

  function validateEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
  }

  // Signup form submission
  document.getElementById("signupForm").addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const course = document.getElementById("course").value.trim();
    const electives = Array.from(document.querySelectorAll('#subjectsCheckboxes input:checked'))
                           .map(i => i.value);

    // Validation
    if (!validateEmail(email)) return alert("Enter a valid email like example123@gmail.com");
    if (electives.length === 0) return alert("Choose at least one elective subject.");
    if (electives.length > 5) return alert("Choose up to 5 electives.");

    const students = getStudents();
    if (students.some(s => s.email.toLowerCase() === email.toLowerCase())) {
      return alert("Email already registered. Please login.");
    }

    // Save student
    const newStudent = {
      id: 'stu-' + Date.now(),
      name,
      email,
      password,
      course,
      electives,
      marks: {},
      attendance: {},
      createdAt: new Date().toISOString()
    };
    students.push(newStudent);
    saveStudents(students);
    alert("Enrollment successful! You can now login.");
    document.getElementById("signupForm").reset();
  });

  // Login form submission
  document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    // Admin login
    if (email.toLowerCase() === "admin@admin.com" && password === "admin123") {
      alert("Admin login successful!");
      location.href = "admin.html";
      return;
    }

    const students = getStudents();
    const user = students.find(s => s.email.toLowerCase() === email.toLowerCase() && s.password === password);
    if (!user) return alert("No matching student found. Check your email/password or enroll.");

    // Save current user and redirect
    localStorage.setItem("currentUser", JSON.stringify(user));
    alert("Login successful!");
    location.href = "dashboard.html";
  });
});
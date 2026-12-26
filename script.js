function makeDate(daysFromToday) {
  var d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysFromToday);
  var y = d.getFullYear();
  var m = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function getSampleMedicines() {
  return [
    {
      id: "m1",
      name: "Amoxicillin Syrup",
      category: "Antibiotic",
      formType: "Syrup",
      expiry: makeDate(-12),
      opened: makeDate(-30),
      location: "Refrigerator (2-8°C)",
      qty: "1 bottle",
      notes: "Expired antibiotic liquid — dispose safely."
    },
    {
      id: "m2",
      name: "Carboxymethylcellulose Eye Drops",
      category: "Eye Drops",
      formType: "Drops",
      expiry: makeDate(180),
      opened: makeDate(-35),
      location: "Bedroom Cool Drawer",
      qty: "1 bottle",
      notes: "Opened 35 days ago — past 28-day eye drop safe limit."
    },
    {
      id: "m3",
      name: "Cetirizine 10mg",
      category: "Allergy & Cold",
      formType: "Tablet",
      expiry: makeDate(12),
      opened: "",
      location: "First-Aid Box",
      qty: "8 tablets",
      notes: "For seasonal allergies."
    },
    {
      id: "m4",
      name: "Paracetamol 500mg",
      category: "Pain & Fever",
      formType: "Tablet",
      expiry: makeDate(200),
      opened: "",
      location: "First-Aid Box",
      qty: "14 tablets",
      notes: "Keep in original blister pack."
    }
  ];
}
var today = new Date();
document.getElementById("today-date").textContent = today.toLocaleDateString("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

var isSignupMode = false;

function toggleAuthMode() {
  isSignupMode = !isSignupMode;
  document.getElementById("auth-title").textContent = isSignupMode ? "Create account" : "Log in";
  document.getElementById("name-group").style.display = isSignupMode ? "flex" : "none";
  document.getElementById("auth-name").required = isSignupMode;
  document.getElementById("auth-submit-btn").textContent = isSignupMode ? "Sign up" : "Log in";
  document.getElementById("switch-text").textContent = isSignupMode ? "Already have an account?" : "Don't have an account?";
  document.getElementById("switch-btn").textContent = isSignupMode ? "Log in" : "Sign up";
  document.getElementById("auth-msg").style.display = "none";
}

function togglePassword() {
  var input = document.getElementById("auth-password");
  input.type = input.type === "password" ? "text" : "password";
}

function showLoginHint() {
  var msg = document.getElementById("auth-msg");
  msg.textContent = "Demo tip: Enter any email & password (4+ chars) or click 'Continue with Demo Account'.";
  msg.className = "auth-msg";
  msg.style.display = "block";
}

function hidePrivacyBar() {
  document.getElementById("privacy-bar").style.display = "none";
}

function openAppForUser(name) {
  localStorage.setItem("doseguard_user", name);
  document.getElementById("login-page").style.display = "none";
  document.getElementById("app-page").style.display = "flex";

  var firstName = name.split(" ")[0];
  document.getElementById("welcome-greeting").textContent = "Good morning, " + firstName + "!";
  document.getElementById("user-display-name").textContent = name;
  document.getElementById("user-initials").textContent = name.slice(0, 2).toUpperCase();

  renderAll();
}

function googleLogin() {
  openAppForUser("Prince Gupta");
}

function demoLogin() {
  openAppForUser("Prince Gupta");
}

function logoutUser() {
  localStorage.removeItem("doseguard_user");
  document.getElementById("auth-form").reset();
  document.getElementById("app-page").style.display = "none";
  document.getElementById("login-page").style.display = "flex";
}

document.getElementById("auth-form").addEventListener("submit", function (event) {
  event.preventDefault();
  var email = document.getElementById("auth-email").value.trim();
  var nameInput = document.getElementById("auth-name").value.trim();
  var userName = isSignupMode && nameInput ? nameInput : email.split("@")[0];
  userName = userName.charAt(0).toUpperCase() + userName.slice(1);
  openAppForUser(userName);
});

var navLinks = document.querySelectorAll(".nav-link");
var views = document.querySelectorAll(".view");

function showView(viewName) {
  navLinks.forEach(function (link) {
    link.classList.remove("active");
  });
  views.forEach(function (view) {
    view.classList.remove("active");
  });

  var selectedLink = document.querySelector('.nav-link[data-view="' + viewName + '"]');
  var selectedView = document.getElementById(viewName);
  if (!selectedLink || !selectedView) return;

  selectedLink.classList.add("active");
  selectedView.classList.add("active");

  var title = selectedLink.textContent.trim();
  document.getElementById("page-heading").textContent = title;
  document.getElementById("current-page").textContent = title;
}

navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    showView(link.dataset.view);
  });
});

document.querySelectorAll("[data-go]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    showView(btn.dataset.go);
  });
});

var medicines = JSON.parse(localStorage.getItem("doseguard_easy_meds")) || getSampleMedicines();
var disposalLog = JSON.parse(localStorage.getItem("doseguard_easy_logs")) || [];
var editingId = null;

function saveData() {
  localStorage.setItem("doseguard_easy_meds", JSON.stringify(medicines));
  localStorage.setItem("doseguard_easy_logs", JSON.stringify(disposalLog));
}

function escapeHTML(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function getStatus(med) {
  var now = new Date();
  now.setHours(0, 0, 0, 0);

  var p = med.expiry.split("-");
  var expDate = new Date(p[0], p[1] - 1, p[2]);
  var daysLeft = Math.round((expDate - now) / 86400000);
  if (med.opened && (med.formType === "Drops" || med.formType === "Syrup")) {
    var op = med.opened.split("-");
    var openDate = new Date(op[0], op[1] - 1, op[2]);
    var limit = med.formType === "Drops" ? 28 : 30;
    openDate.setDate(openDate.getDate() + limit);
    var openDaysLeft = Math.round((openDate - now) / 86400000);
    if (openDaysLeft < daysLeft) daysLeft = openDaysLeft;
  }

  if (daysLeft < 0) return { type: "expired", text: "Expired (" + Math.abs(daysLeft) + "d ago)", days: daysLeft };
  if (daysLeft === 0) return { type: "expired", text: "Expires today", days: 0 };
  if (daysLeft <= 30) return { type: "soon", text: "Expiring in " + daysLeft + "d", days: daysLeft };
  return { type: "safe", text: "Safe (" + daysLeft + "d left)", days: daysLeft };
}

var medFormCard = document.getElementById("med-form-card");
var medForm = document.getElementById("med-form");

document.getElementById("open-med-form-btn").addEventListener("click", function () {
  editingId = null;
  medForm.reset();
  document.getElementById("form-title").textContent = "Add a New Medicine";
  medFormCard.classList.add("show");
});

function closeMedForm() {
  medFormCard.classList.remove("show");
  medForm.reset();
  editingId = null;
}

medForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var item = {
    id: editingId || "med-" + Date.now(),
    name: document.getElementById("med-name").value.trim(),
    category: document.getElementById("med-category").value,
    formType: document.getElementById("med-form-type").value,
    expiry: document.getElementById("med-expiry").value,
    opened: document.getElementById("med-opened").value,
    location: document.getElementById("med-location").value.trim(),
    qty: document.getElementById("med-qty").value.trim() || "1 unit",
    notes: document.getElementById("med-notes").value.trim()
  };

  if (editingId) {
    for (var i = 0; i < medicines.length; i++) {
      if (medicines[i].id === editingId) medicines[i] = item;
    }
  } else {
    medicines.unshift(item);
  }

  saveData();
  closeMedForm();
  renderAll();
});

function editMedicine(id) {
  for (var i = 0; i < medicines.length; i++) {
    if (medicines[i].id === id) {
      var m = medicines[i];
      editingId = m.id;
      document.getElementById("form-title").textContent = "Edit Medicine";
      document.getElementById("med-name").value = m.name;
      document.getElementById("med-category").value = m.category;
      document.getElementById("med-form-type").value = m.formType;
      document.getElementById("med-expiry").value = m.expiry;
      document.getElementById("med-opened").value = m.opened || "";
      document.getElementById("med-location").value = m.location;
      document.getElementById("med-qty").value = m.qty;
      document.getElementById("med-notes").value = m.notes;
      medFormCard.classList.add("show");
      showView("medicines");
      return;
    }
  }
}

function disposeMedicine(id) {
  for (var i = 0; i < medicines.length; i++) {
    if (medicines[i].id === id) {
      var med = medicines[i];
      var st = getStatus(med);
      disposalLog.unshift({
        name: med.name,
        info: st.text + " • " + today.toLocaleDateString("en-IN")
      });
      medicines.splice(i, 1);
      saveData();
      renderAll();
      return;
    }
  }
}

function clearDisposalLog() {
  disposalLog = [];
  saveData();
  renderAll();
}

function resetDemoMedicines() {
  medicines = getSampleMedicines();
  saveData();
  renderAll();
}

document.getElementById("search-input").addEventListener("input", renderMedicinesGrid);
document.getElementById("status-filter").addEventListener("change", renderMedicinesGrid);

function renderAll() {
  renderDashboard();
  renderMedicinesGrid();
  renderAlertsPage();
}

function renderDashboard() {
  var safe = 0, soon = 0, expired = 0;
  var alertsHtml = "";
  var recentHtml = "";

  for (var i = 0; i < medicines.length; i++) {
    var m = medicines[i];
    var st = getStatus(m);

    if (st.type === "safe") safe++;
    else if (st.type === "soon") soon++;
    else expired++;

    if (st.type === "expired" || st.type === "soon") {
      alertsHtml +=
        '<div class="list-item">' +
          "<div><strong>" + escapeHTML(m.name) + "</strong><br><small>" + escapeHTML(m.location) + "</small></div>" +
          '<span class="badge ' + st.type + '">' + st.text + "</span>" +
        "</div>";
    }

    if (i < 4) {
      recentHtml +=
        '<div class="list-item">' +
          "<div><strong>" + escapeHTML(m.name) + "</strong><br><small>" + escapeHTML(m.qty) + " • " + escapeHTML(m.location) + "</small></div>" +
          '<span class="badge ' + st.type + '">' + st.text + "</span>" +
        "</div>";
    }
  }

  document.getElementById("total-meds").textContent = medicines.length;
  document.getElementById("safe-meds").textContent = safe;
  document.getElementById("soon-meds").textContent = soon;
  document.getElementById("expired-meds").textContent = expired;

  document.getElementById("dashboard-alerts").innerHTML = alertsHtml || "<p class='small-muted'>All medicines are safe!</p>";
  document.getElementById("dashboard-meds").innerHTML = recentHtml || "<p class='small-muted'>No medicines added yet.</p>";
}

function renderMedicinesGrid() {
  var query = document.getElementById("search-input").value.toLowerCase();
  var statusFilter = document.getElementById("status-filter").value;
  var html = "";

  for (var i = 0; i < medicines.length; i++) {
    var m = medicines[i];
    var st = getStatus(m);

    var matchesSearch = (m.name + " " + m.location + " " + m.category).toLowerCase().indexOf(query) !== -1;
    var matchesFilter = statusFilter === "all" || statusFilter === st.type;

    if (matchesSearch && matchesFilter) {
      html +=
        '<div class="med-card ' + st.type + '">' +
          '<div class="med-top">' +
            "<h4>" + escapeHTML(m.name) + "</h4>" +
            '<span class="badge ' + st.type + '">' + st.text + "</span>" +
          "</div>" +
          '<div class="med-details">' +
            "<p><strong>Category:</strong> " + escapeHTML(m.category) + " (" + escapeHTML(m.formType) + ")</p>" +
            "<p><strong>Storage:</strong> " + escapeHTML(m.location) + "</p>" +
            "<p><strong>Printed Expiry:</strong> " + escapeHTML(m.expiry) + "</p>" +
            "<p><strong>Quantity:</strong> " + escapeHTML(m.qty) + "</p>" +
            (m.notes ? "<p><strong>Notes:</strong> " + escapeHTML(m.notes) + "</p>" : "") +
          "</div>" +
          '<div class="med-actions">' +
            '<button type="button" class="secondary-btn" onclick="editMedicine(\'' + escapeHTML(m.id) + '\')">Edit</button>' +
            '<button type="button" class="danger-btn" onclick="disposeMedicine(\'' + escapeHTML(m.id) + '\')">Dispose</button>' +
          "</div>" +
        "</div>";
    }
  }

  document.getElementById("med-grid").innerHTML = html || "<p class='small-muted'>No matching medicines found.</p>";
}

function renderAlertsPage() {
  var alertsHtml = "";
  for (var i = 0; i < medicines.length; i++) {
    var m = medicines[i];
    var st = getStatus(m);
    if (st.type === "expired" || st.type === "soon") {
      alertsHtml +=
        '<div class="list-item">' +
          "<div><strong>" + escapeHTML(m.name) + "</strong> <span class='badge " + st.type + "'>" + st.text + "</span><br><small>Storage: " + escapeHTML(m.location) + "</small></div>" +
          '<button type="button" class="danger-btn" onclick="disposeMedicine(\'' + escapeHTML(m.id) + '\')">Mark Disposed</button>' +
        "</div>";
    }
  }
  document.getElementById("alerts-list").innerHTML = alertsHtml || "<p class='small-muted'>No urgent alerts.</p>";

  var logHtml = "";
  for (var j = 0; j < disposalLog.length; j++) {
    logHtml +=
      '<div class="list-item">' +
        "<strong>" + escapeHTML(disposalLog[j].name) + "</strong>" +
        "<small>" + escapeHTML(disposalLog[j].info) + "</small>" +
      "</div>";
  }
  document.getElementById("disposal-log").innerHTML = logHtml || "<p class='small-muted'>No disposed medicines logged yet.</p>";
}

function checkSpot(spot) {
  var box = document.getElementById("spot-result");
  if (spot === "bedroom") {
    box.className = "spot-result safe";
    box.textContent = "✅ SAFE: A cool, dry bedroom drawer (15–25°C) away from sunlight is ideal.";
  } else if (spot === "bathroom") {
    box.className = "spot-result danger";
    box.textContent = "❌ UNSAFE: Shower steam and humidity spoil tablets before their printed expiry date.";
  } else if (spot === "stove") {
    box.className = "spot-result danger";
    box.textContent = "❌ UNSAFE: Heat and cooking steam damage medicine ingredients quickly.";
  } else {
    box.className = "spot-result warning";
    box.textContent = "⚠️ ONLY IF LABELLED: Keep in fridge (2–8°C) only when instructed; never freeze.";
  }
}

function checkQuiz() {
  var answers = { q1: "b", q2: "b", q3: "c", q4: "a", q5: "b" };
  var score = 0;
  for (var q in answers) {
    var picked = document.querySelector('input[name="' + q + '"]:checked');
    if (picked && picked.value === answers[q]) score++;
  }
  document.getElementById("quiz-result").textContent = "Your Score: " + score + " / 5";
}

function resetQuiz() {
  var radios = document.querySelectorAll('#quiz input[type="radio"]');
  radios.forEach(function (r) { r.checked = false; });
  document.getElementById("quiz-result").textContent = "";
}
var savedUser = localStorage.getItem("doseguard_user");
if (savedUser) {
  openAppForUser(savedUser);
}

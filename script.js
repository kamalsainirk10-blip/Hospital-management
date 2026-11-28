// LIFELINE - Hospital Management System
// All app logic: modules, navigation, login, blood bank, AI assistant.
// Data is kept in memory only, so it resets when the page is refreshed.
var views = [
  ["dash", "Dashboard"],
  ["reception", "Reception"],
  ["appts", "Appointments"],
  ["opd", "OPD"],
  ["avail", "Doctors"],
  ["doctor", "Doctor queue"],
  ["lab", "Laboratory"],
  ["blood", "Blood bank"],
  ["pharmacy", "Pharmacy"],
  ["inv", "Medicine stock"],
  ["beds", "Beds and wards"],
  ["ipd", "IPD admissions"],
  ["billing", "Billing"],
  ["amb", "Ambulance"],
  ["tasks", "Attendants"],
  ["staff", "Nurses and staff"],
  ["attendance", "Attendance"],
  ["portal", "Patient portal"],
  ["reports", "Reports"],
  ["activity", "Admin log"],
  ["bot", "AI assistant"],
  ["admin", "Admin"],
  ["modules", "All modules"],
];
var specs = [
  "General medicine",
  "Pediatrics",
  "Orthopedics",
  "Gynecology",
  "Cardiology",
  "ENT",
  "Dermatology",
  "Eye care",
];
var roles = ["Nurse", "Receptionist", "Pharmacist", "Attendant", "Admin"];
var stages = ["Registered", "OPD visit", "Seen by doctor", "Pharmacy", "Paid"];
var doctors = [
  "Dr. Rawat (General medicine)",
  "Dr. Negi (Pediatrics)",
  "Dr. Bisht (Orthopedics)",
  "Dr. Joshi (Gynecology)",
];
var S = {
  pts: [],
  log: [],
  n: 0,
  view: "dash",
  user: null,
  at: "doctor",
  am: "login",
  sf: "",
  att: {},
  docs: [
    {
      id: "DR-201",
      name: "Dr. Rawat",
      spec: "General medicine",
      days: "Mon–Sat",
      time: "9:00–14:00",
      email: "rawat@lifeline.in",
      pw: "1234",
      avail: true,
    },
    {
      id: "DR-202",
      name: "Dr. Negi",
      spec: "Pediatrics",
      days: "Mon–Fri",
      time: "10:00–15:00",
      email: "negi@lifeline.in",
      pw: "1234",
      avail: true,
    },
    {
      id: "DR-203",
      name: "Dr. Bisht",
      spec: "Orthopedics",
      days: "Tue, Thu, Sat",
      time: "16:00–20:00",
      email: "bisht@lifeline.in",
      pw: "1234",
      avail: false,
    },
    {
      id: "DR-204",
      name: "Dr. Joshi",
      spec: "Gynecology",
      days: "Mon–Sat",
      time: "9:00–14:00",
      email: "joshi@lifeline.in",
      pw: "1234",
      avail: true,
    },
    {
      id: "DR-205",
      name: "Dr. Panwar",
      spec: "Cardiology",
      days: "Mon–Fri",
      time: "9:00–20:00",
      email: "panwar@lifeline.in",
      pw: "1234",
      avail: true,
    },
  ],
  staff: [
    {
      id: "ST-101",
      name: "Meena Rana",
      role: "Nurse",
      shift: "Morning 6:00–14:00",
      pw: "1234",
    },
    {
      id: "ST-102",
      name: "Rakesh Kumar",
      role: "Admin",
      shift: "Morning 6:00–14:00",
      pw: "1234",
    },
    {
      id: "ST-103",
      name: "Anil Thapa",
      role: "Pharmacist",
      shift: "Evening 14:00–22:00",
      pw: "1234",
    },
  ],
};
var mods = [
  ["Patient registration", "Reception creates the patient ID"],
  ["OPD", "Visit record for every check-in"],
  ["Doctors", "Profiles, specialities, schedules"],
  ["Nurses and staff", "Duty rosters and attendance"],
  ["Reception desk", "Check-in and enquiries"],
  ["Appointments", "Book, move and cancel slots"],
  ["Beds and wards", "Live bed availability"],
  ["IPD admissions", "Admit, transfer, discharge"],
  ["Pharmacy", "Receives prescriptions, dispenses"],
  ["Medicine inventory", "Stock, expiry, reorder alerts"],
  ["Laboratory", "Test orders and reports"],
  ["Billing", "Charges, payments, receipts"],
  ["Ambulance", "Dispatch and trip tracking"],
  ["Attendants", "Ward helpers and transport tasks"],
  ["Patient portal", "Reports, bills, appointments"],
  ["Reports", "Daily and monthly summaries"],
  ["Admin and activity log", "Every action in one place"],
  ["Blood bank", "Donors, live stock, blood issue"],
];
function $(s) {
  return document.querySelector(s);
}
function esc(t) {
  return String(t).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function now() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
function say(msg, who) {
  S.log.unshift({ t: now(), m: msg, w: who });
}
function toast(m) {
  var t = $("#toast");
  t.textContent = m;
  t.classList.add("show");
  clearTimeout(toast.h);
  toast.h = setTimeout(function () {
    t.classList.remove("show");
  }, 2200);
}
function go(v) {
  hp(v);
  S.view = v;
  S.sheet = false;
  scrollTo(0, 0);
  render();
}
function nav() {
  var n = $("#nav");
  n.querySelectorAll("button,.who").forEach(function (b) {
    b.remove();
  });
  views.forEach(function (v) {
    var b = document.createElement("button");
    b.textContent = v[1];
    if (v[0] === S.view) b.setAttribute("aria-current", "page");
    b.onclick = function () {
      go(v[0]);
    };
    n.appendChild(b);
  });
  var w = document.createElement("div");
  w.className = "who";
  if (!S.user) {
    var lb = document.createElement("button");
    lb.textContent = "Doctor / staff login";
    lb.onclick = function () {
      go("attendance");
    };
    w.appendChild(lb);
    n.appendChild(w);
    var c0 = n.querySelector("[aria-current]");
    if (c0 && c0.scrollIntoView)
      c0.scrollIntoView({ inline: "center", block: "nearest" });
    return;
  }
  var u = me();
  w.innerHTML =
    "<div><b>" +
    esc(u.name) +
    "</b><span>" +
    esc(S.user.t === "doctor" ? u.spec : u.role) +
    "</span></div>";
  var o = document.createElement("button");
  o.textContent = "Log out";
  o.onclick = function () {
    say(u.name + " logged out", S.user.t === "doctor" ? "Doctor" : u.role);
    S.user = null;
    S.am = "login";
    render();
  };
  w.appendChild(o);
  n.appendChild(w);
  var c = n.querySelector("[aria-current]");
  if (c && c.scrollIntoView)
    c.scrollIntoView({ inline: "center", block: "nearest" });
}
function me() {
  var l =
    S.user.t === "doctor" ? S.docs : S.user.t === "admin" ? S.admins : S.staff;
  return l.filter(function (x) {
    return x.id === S.user.id;
  })[0];
}
function tab(k, v, l) {
  return (
    '<button type="button" class="tab' +
    (S[k] === v ? " on" : "") +
    '" onclick="S.' +
    k +
    "='" +
    v +
    "';render()\">" +
    l +
    "</button>"
  );
}
function fld(l, n, t) {
  return (
    "<label>" +
    l +
    '<input name="' +
    n +
    '" type="' +
    (t || "text") +
    '" required></label>'
  );
}
function sel(l, n, a) {
  return (
    "<label>" +
    l +
    '<select name="' +
    n +
    '">' +
    a
      .map(function (x) {
        return "<option>" + x + "</option>";
      })
      .join("") +
    "</select></label>"
  );
}
function auth() {
  var t = S.at,
    m = S.am,
    d = t === "doctor";
  var h =
    '<div style="max-width:520px;margin:4vh auto 0">' +
    (t === "admin"
      ? '<h1>Admin login</h1><p class="sub">For administrators only. Doctors and staff sign in on a separate page.</p>'
      : '<h1>Doctor and staff login</h1><p class="sub">Login is only needed for attendance and doctor availability. OPD, reception, pharmacy and billing work without login.</p>') +
    '<div class="card">' +
    (t === "admin"
      ? ""
      : '<div class="tabs">' +
        tab("at", "doctor", "Doctor") +
        tab("at", "staff", "Staff") +
        "</div>") +
    '<div class="tabs">' +
    tab("am", "login", "Log in") +
    tab("am", "reg", "Register") +
    '</div><form class="grid" id="authf" style="grid-template-columns:1fr">';
  if (m === "login")
    h +=
      fld(S.at === "staff" ? "Staff ID" : "Email", "id") +
      fld("Password", "pw", "password");
  else if (t === "admin")
    h +=
      fld("Full name", "name") +
      fld("Email", "email", "email") +
      fld("Admin setup code", "code", "password") +
      fld("Password", "pw", "password");
  else if (d)
    h +=
      fld("Full name", "name") +
      sel("Field of practice", "spec", specs) +
      fld("Email", "email", "email") +
      fld("Phone", "ph", "tel") +
      sel("Working days", "days", [
        "Mon–Sat",
        "Mon–Fri",
        "Tue, Thu, Sat",
        "Alternate days",
      ]) +
      sel("Timing", "time", [
        "9:00–14:00",
        "10:00–15:00",
        "16:00–20:00",
        "9:00–20:00",
      ]) +
      fld("Password", "pw", "password");
  else
    h +=
      fld("Full name", "name") +
      sel("Role", "role", roles) +
      sel("Shift", "shift", [
        "Morning 6:00–14:00",
        "Evening 14:00–22:00",
        "Night 22:00–6:00",
      ]) +
      fld("Phone", "ph", "tel") +
      fld("Password", "pw", "password");
  h +=
    '<button class="btn" type="submit">' +
    (m === "login" ? "Log in" : "Create account") +
    "</button></form>";
  if (m === "login")
    h +=
      '<p class="hint">Demo: ' +
      (t === "admin" ? "admin@lifeline.in" : "rawat@lifeline.in or ST-101") +
      ", password 1234.</p>";
  if (m === "reg" && t === "admin")
    h += '<p class="hint">Demo setup code: LIFELINE-ADMIN</p>';
  return (
    h +
    "</div>" +
    (t === "admin"
      ? '<p class="hint" style="text-align:center">Not an admin? <button class="chip" onclick="go(\'attendance\')">Doctor / staff login</button></p>'
      : '<p class="hint" style="text-align:center">Hospital admin? <button class="chip" onclick="go(\'admin\')">Admin login</button></p>') +
    "</div>"
  );
}
function bindAuth() {
  var f = $("#authf");
  f.onsubmit = function (e) {
    e.preventDefault();
    var d = new FormData(f),
      t = S.at,
      u;
    if (S.am === "login") {
      var id = String(d.get("id")).trim().toLowerCase(),
        pw = d.get("pw");
      u = (
        t === "doctor"
          ? S.docs.filter(function (x) {
              return x.email.toLowerCase() === id;
            })
          : t === "admin"
            ? S.admins.filter(function (x) {
                return x.email.toLowerCase() === id;
              })
            : S.staff.filter(function (x) {
                return x.id.toLowerCase() === id;
              })
      )[0];
      if (!u || u.pw !== pw) {
        toast(
          "Wrong " + (t === "staff" ? "staff ID" : "email") + " or password",
        );
        return;
      }
    } else if (t === "admin") {
      var ea = String(d.get("email")).trim().toLowerCase();
      if (d.get("code") !== "LIFELINE-ADMIN") {
        toast("Wrong admin setup code");
        return;
      }
      if (S.admins.some((x) => x.email.toLowerCase() === ea)) {
        toast("This email is already registered");
        return;
      }
      u = {
        id: "AD-00" + (S.admins.length + 1),
        name: String(d.get("name")).trim(),
        email: ea,
        pw: d.get("pw"),
        role: "Admin",
      };
      S.admins.push(u);
      say(u.name + " registered as admin (" + u.id + ")", "Admin");
      toast("Admin account created");
    } else if (t === "doctor") {
      var em = String(d.get("email")).trim().toLowerCase();
      if (
        S.docs.some(function (x) {
          return x.email.toLowerCase() === em;
        })
      ) {
        toast("This email is already registered");
        return;
      }
      var n = String(d.get("name")).trim();
      u = {
        id: "DR-" + (201 + S.docs.length),
        name: /^dr\.?\s/i.test(n) ? n : "Dr. " + n,
        spec: d.get("spec"),
        days: d.get("days"),
        time: d.get("time"),
        email: em,
        pw: d.get("pw"),
        avail: false,
      };
      S.docs.push(u);
      say(
        u.name + " registered as " + u.spec + " doctor (" + u.id + ")",
        "Admin",
      );
      toast("Registered. Your ID is " + u.id);
    } else {
      u = {
        id: "ST-" + (101 + S.staff.length),
        name: String(d.get("name")).trim(),
        role: d.get("role"),
        shift: d.get("shift"),
        pw: d.get("pw"),
      };
      S.staff.push(u);
      say(u.name + " registered as " + u.role + " (" + u.id + ")", "Admin");
      toast("Registered. Your staff ID is " + u.id);
    }
    S.user = { t: t, id: u.id };
    say(u.name + " logged in", t === "doctor" ? "Doctor" : u.role);
    S.view = t === "admin" ? "admin" : "attendance";
    render();
  };
}
function chk(i) {
  var u = me(),
    a = (S.att[u.id] = S.att[u.id] || {}),
    d = S.user.t === "doctor";
  if (i) {
    a.in = now();
    if (d) u.avail = true;
    say(
      u.name + " checked in" + (d ? " and is available" : ""),
      d ? "Doctor" : u.role,
    );
  } else {
    a.out = now();
    if (d) u.avail = false;
    say(u.name + " checked out", d ? "Doctor" : u.role);
  }
  render();
}
function attendance() {
  var u = me(),
    a = S.att[u.id] || {};
  var h =
    '<h1>Attendance</h1><p class="sub">Check in when your shift starts and check out when it ends. Doctors who check in are shown as available.</p><div class="card"><h2>' +
    esc(u.name) +
    '</h2><p style="margin:0 0 12px;color:var(--mute)">' +
    (a.in
      ? "Checked in at " + a.in + (a.out ? ", checked out at " + a.out : "")
      : "Not checked in today") +
    "</p>" +
    (!a.in
      ? '<button class="btn" onclick="chk(1)">Check in</button>'
      : !a.out
        ? '<button class="btn alt" onclick="chk(0)">Check out</button>'
        : '<span class="pill s3">Shift complete</span>') +
    "</div>";
  var all = S.staff
    .map(function (x) {
      return { id: x.id, name: x.name, role: x.role };
    })
    .concat(
      S.docs.map(function (x) {
        return { id: x.id, name: x.name, role: "Doctor, " + x.spec };
      }),
    );
  h +=
    '<div class="card"><h2>Today’s attendance</h2><div class="tw"><table><tr><th>ID</th><th>Name</th><th>Role</th><th>In</th><th>Out</th><th>Status</th></tr>' +
    all
      .map(function (x) {
        var r = S.att[x.id] || {},
          s = !r.in
            ? ["Absent", "s0"]
            : r.out
              ? ["Left", "s1"]
              : ["Present", "s3"];
        return (
          "<tr><td>" +
          x.id +
          "</td><td>" +
          esc(x.name) +
          "</td><td>" +
          esc(x.role) +
          "</td><td>" +
          (r.in || "–") +
          "</td><td>" +
          (r.out || "–") +
          '</td><td><span class="pill ' +
          s[1] +
          '">' +
          s[0] +
          "</span></td></tr>"
        );
      })
      .join("") +
    "</table></div></div>";
  return h;
}
function togg() {
  var u = me();
  u.avail = !u.avail;
  say(u.name + " is now " + (u.avail ? "available" : "off duty"), "Doctor");
  render();
}
function availPage() {
  var u = S.user && S.user.t === "doctor" ? me() : null,
    f = S.sf;
  var h =
    '<h1>Doctor availability</h1><p class="sub">See which doctors are on duty in every field, so reception can send each patient to the right one.</p>';
  if (u)
    h +=
      '<div class="card"><h2>' +
      esc(u.name) +
      '</h2><p style="margin:0 0 12px;color:var(--mute)">You are shown as ' +
      (u.avail ? "available" : "off duty") +
      '.</p><button class="btn' +
      (u.avail ? " alt" : "") +
      '" onclick="togg()">' +
      (u.avail ? "Go off duty" : "Go available") +
      "</button></div>";
  h +=
    '<div class="chips">' +
    specs
      .map(function (s) {
        var c = S.docs.filter(function (d) {
          return d.spec === s && d.avail;
        }).length;
        return (
          '<span class="pill ' +
          (c ? "s3" : "s0") +
          '">' +
          s +
          ": " +
          c +
          " available</span>"
        );
      })
      .join("") +
    "</div>";
  var l = S.docs.filter(function (d) {
    return !f || d.spec === f;
  });
  h +=
    '<div class="card"><label style="max-width:260px;margin-bottom:12px">Field<select onchange="S.sf=this.value;render()"><option value="">All fields</option>' +
    specs
      .map(function (s) {
        return "<option" + (s === f ? " selected" : "") + ">" + s + "</option>";
      })
      .join("") +
    "</select></label>" +
    (l.length
      ? '<div class="tw"><table><tr><th>Doctor</th><th>Field</th><th>Days</th><th>Timing</th><th>Status</th></tr>' +
        l
          .map(function (d) {
            return (
              "<tr><td>" +
              esc(d.name) +
              "</td><td>" +
              d.spec +
              "</td><td>" +
              d.days +
              "</td><td>" +
              d.time +
              '</td><td><span class="pill ' +
              (d.avail ? "s3" : "s0") +
              '">' +
              (d.avail ? "Available" : "Off duty") +
              "</span></td></tr>"
            );
          })
          .join("") +
        "</table></div>"
      : '<p class="empty">No doctors registered in this field yet.</p>') +
    "</div>";
  return h;
}
function stage(p) {
  return p.stage;
}
function journey(p) {
  var h = '<div class="journey">';
  for (var i = 0; i < 5; i++) {
    h +=
      (i ? '<div class="seg' + (i <= p.stage ? " on" : "") + '"></div>' : "") +
      '<div class="dot' +
      (i <= p.stage ? " on" : "") +
      '"></div>';
  }
  return (
    h +
    '</div><div class="jl"><span>Reg</span><span>OPD</span><span>Doctor</span><span>Pharmacy</span><span>Paid</span></div>'
  );
}
function pill(p) {
  var c = ["s0", "s1", "s2", "s3", "s3"][
    Math.min(p.stage, 4) >= 3 && p.paid ? 4 : p.stage
  ];
  if (p.stage === 0) c = "s0";
  else if (p.stage === 1) c = "s1";
  else if (p.stage === 2) c = "s2";
  else c = "s3";
  return (
    '<span class="pill ' +
    c +
    '">' +
    (p.paid ? "Complete" : stages[p.stage]) +
    "</span>"
  );
}
var ECG =
  "M0 40h120l12-26 16 52 14-60 14 34h40l12-14 12 14h80l12-26 16 52 14-60 14 34h120l12-14 12 14h160";
function dash() {
  var tot = S.pts.length,
    wait = S.pts.filter(function (p) {
      return p.stage === 1;
    }).length,
    rx = S.pts.filter(function (p) {
      return p.stage === 3 && !p.paid;
    }).length,
    paid = S.pts.reduce(function (a, p) {
      return a + (p.paid ? p.amount : 0);
    }, 0);
  var rows = S.pts
    .map(function (p) {
      return (
        "<tr><td>" +
        p.id +
        "</td><td>" +
        esc(p.name) +
        '</td><td style="min-width:220px">' +
        journey(p) +
        "</td><td>" +
        pill(p) +
        "</td></tr>"
      );
    })
    .join("");
  return (
    '<h1>Hospital today</h1><p class="sub">One patient, one record. Every step from reception to billing shows up here as it happens.</p>' +
    '<div class="card"><svg class="ecg" viewBox="0 0 800 80" preserveAspectRatio="none" aria-hidden="true"><path d="' +
    ECG +
    '"/></svg></div>' +
    '<div class="stats"><div class="stat"><b>' +
    tot +
    '</b><span>Patients registered</span></div><div class="stat"><b>' +
    wait +
    '</b><span>Waiting for doctor</span></div><div class="stat"><b>' +
    rx +
    '</b><span>Prescriptions to dispense</span></div><div class="stat"><b>₹' +
    paid +
    "</b><span>Collected today</span></div></div>" +
    '<div class="card"><h2>Patient journeys</h2>' +
    (tot
      ? '<div class="tw"><table><tr><th>ID</th><th>Patient</th><th>Progress</th><th>Status</th></tr>' +
        rows +
        "</table></div>"
      : '<p class="empty">No patients yet. Open Reception and register the first patient to watch the flow begin.</p><button class="btn" onclick="go(\'reception\')">Register a patient</button>') +
    "</div>"
  );
}
function reception() {
  var av = S.docs.filter(function (d) {
      return d.avail;
    }),
    opts = av.length
      ? av
          .map(function (d) {
            return "<option>" + d.name + " (" + d.spec + ")</option>";
          })
          .join("")
      : '<option value="">No doctor available</option>';
  return (
    '<h1>Reception</h1><p class="sub">Registering a patient creates the ID, opens an OPD visit and puts them in the doctor’s queue in one step.</p>' +
    '<div class="card"><form class="grid" id="regf"><label>Full name<input name="name" required></label><label>Age<input name="age" type="number" min="0" max="120" required></label><label>Gender<select name="g"><option>Female</option><option>Male</option><option>Other</option></select></label><label>Phone<input name="ph" inputmode="tel" required></label><label>Doctor<select name="doc">' +
    opts +
    '</select></label><label>Complaint<input name="c" required></label><div style="align-self:end"><button class="btn" type="submit">Register patient</button></div></form></div>'
  );
}
function doctor() {
  var q = S.pts.filter(function (p) {
    return p.stage === 1;
  });
  var done = S.pts.filter(function (p) {
    return p.stage >= 2;
  });
  var h =
    '<h1>Doctor queue</h1><p class="sub">Patients registered at reception appear here automatically. Write the prescription and it goes straight to the pharmacy.</p>';
  if (!q.length)
    h +=
      '<div class="card"><p class="empty">Queue is empty. New registrations will appear here.</p></div>';
  q.forEach(function (p) {
    h +=
      '<div class="card"><h2>' +
      esc(p.name) +
      ' <small style="color:var(--mute);font-weight:400">' +
      p.id +
      " · " +
      p.age +
      " yrs · " +
      esc(p.doc) +
      '</small></h2><p style="margin:0 0 10px;color:var(--mute)">Complaint: ' +
      esc(p.c) +
      '</p><label>Prescription<textarea rows="2" id="rx' +
      p.num +
      '" placeholder="Medicine, dose, days"></textarea></label><p><button class="btn" onclick="prescribe(' +
      p.num +
      ')">Send to pharmacy</button></p></div>';
  });
  return h;
}
function pharmacy() {
  var q = S.pts.filter(function (p) {
    return p.stage === 2;
  });
  var h =
    '<h1>Pharmacy</h1><p class="sub">Prescriptions arrive from the doctor. Dispense, and the bill is created for the billing desk.</p>';
  if (!q.length)
    return (
      h +
      '<div class="card"><p class="empty">No prescriptions waiting.</p></div>'
    );
  q.forEach(function (p) {
    h +=
      '<div class="card"><h2>' +
      esc(p.name) +
      ' <small style="color:var(--mute);font-weight:400">' +
      p.id +
      '</small></h2><p style="margin:0 0 10px">' +
      esc(p.rx) +
      '</p><button class="btn" onclick="dispense(' +
      p.num +
      ')">Dispense medicines</button></div>';
  });
  return h;
}
function billing() {
  var q = S.pts.filter(function (p) {
    return p.stage === 3 && !p.paid;
  });
  var done = S.pts.filter(function (p) {
    return p.paid;
  });
  var h =
    '<h1>Billing</h1><p class="sub">Consultation and medicine charges are added automatically. Record the payment to close the visit.</p>';
  if (!q.length)
    h += '<div class="card"><p class="empty">No pending bills.</p></div>';
  q.forEach(function (p) {
    h +=
      '<div class="card"><h2>' +
      esc(p.name) +
      ' <small style="color:var(--mute);font-weight:400">' +
      p.id +
      '</small></h2><p style="margin:0 0 10px">Consultation ₹300 + medicines ₹' +
      (p.amount - 300) +
      " = <b>₹" +
      p.amount +
      '</b></p><button class="btn" onclick="pay(' +
      p.num +
      ')">Record payment</button></div>';
  });
  if (done.length)
    h +=
      '<div class="card"><h2>Paid</h2><div class="tw"><table><tr><th>ID</th><th>Patient</th><th>Amount</th></tr>' +
      done
        .map(function (p) {
          return (
            "<tr><td>" +
            p.id +
            "</td><td>" +
            esc(p.name) +
            "</td><td>₹" +
            p.amount +
            "</td></tr>"
          );
        })
        .join("") +
      "</table></div></div>";
  return h;
}
function activity() {
  return (
    '<h1>Activity log</h1><p class="sub">What the administrator sees: every action from every desk, in order.</p><div class="card">' +
    (S.log.length
      ? '<ul class="log">' +
        S.log
          .map(function (l) {
            return (
              "<li><time>" +
              l.t +
              "</time><span><b>" +
              l.w +
              "</b> – " +
              esc(l.m) +
              "</span></li>"
            );
          })
          .join("") +
        "</ul>"
      : '<p class="empty">Nothing yet. Register a patient to start the log.</p>') +
    "</div>"
  );
}
function modules() {
  return (
    '<h1>All modules</h1><p class="sub">All modules share one patient record. Tap a module to open it.</p><div class="mods">' +
    mods
      .map(function (m) {
        return (
          '<button class="mod" onclick="go(\'' +
          MV[m[0]] +
          "')\"><b>" +
          m[0] +
          "</b><span>" +
          m[1] +
          "</span></button>"
        );
      })
      .join("") +
    "</div>"
  );
}
var TB = [
  ["dash", "Home", "M3 11l9-8 9 8v9h-6v-6H9v6H3z"],
  [
    "reception",
    "Register",
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6",
  ],
  ["doctor", "Queue", "M9 3h6v3H9zM7 5H5v16h14V5h-2M9 11h6M9 15h6"],
  [
    "avail",
    "Doctors",
    "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  ],
  ["more", "More", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
];
var ic = (p) =>
  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${p}"/></svg>`;
function mo() {
  S.sheet = !S.sheet;
  nav2();
  sheetUp();
}
function outU() {
  var u = me();
  say(u.name + " logged out", S.user.t === "doctor" ? "Doctor" : u.role);
  S.user = null;
  S.am = "login";
  S.sheet = false;
  S.tabs = S.tabs.filter((k) => k !== "admin");
  if (S.view === "admin") S.view = "dash";
  render();
}
function nav2() {
  theme();
  if (S.tabs.indexOf(S.view) < 0) S.tabs.push(S.view);
  var cur = views.filter((v) => v[0] === S.view)[0],
    mn = TB.slice(0, 4).some((t) => t[0] === S.view),
    u = S.user ? me() : null;
  $("#top").innerHTML =
    `${S.view !== "dash" ? `<button class="bk" onclick="back()" aria-label="Go back">‹ Back</button>` : ""}<div class="logo" style="padding:0"><svg viewBox="0 0 34 20"><path d="M1 11h8l3-8 5 15 4-10 2 3h10" fill="none" stroke="#ff8a8f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>LIFELINE</div><span class="pg">${u ? esc(u.name) + " · " + (u.role || u.spec) : ""}</span>${u ? `<button class="chip" onclick="outU()">Log out</button>` : `<button class="chip" onclick="go('attendance')">Login</button>`}<div class="ctabs">${S.tabs.map((k) => `<div class="ctab ${k === S.view ? "on" : ""}" style="--ta:${THM[k][0]}" onclick="sw('${k}')"><span>${views.filter((v) => v[0] === k)[0][1]}</span><b onclick="event.stopPropagation();ct('${k}')" aria-label="Close tab">×</b></div>`).join("")}<button class="ctab plus" onclick="mo()" aria-label="Open another page">+</button></div>`;
  $("#nav").innerHTML = TB.map(
    (t) =>
      `<button class="tb" ${(t[0] === "more" ? !mn || S.sheet : t[0] === S.view && !S.sheet) ? 'aria-current="page"' : ""} onclick="${t[0] === "more" ? "mo()" : `S.sheet=false;go('${t[0]}')`}">${ic(t[2])}${t[1]}</button>`,
  ).join("");
  $("#sheet").className = "sheet" + (S.sheet ? " open" : "");
  $("#sheet").innerHTML =
    `<div onclick="mo()" style="position:absolute;inset:0"></div><div class="pn"><div class="tiles">${views.map((v) => `<button class="tile" onclick="go('${v[0]}')"><i style="background:${rg(THM[v[0]][0], 0.25)}">${S.off[v[0]] ? "✕" : EM[v[0]]}</i>${v[1]}</button>`).join("")}<button class="tile" onclick="${u ? "outU()" : "go('attendance')"}"><i>${u ? "×" : "→"}</i>${u ? "Log out" : "Login"}</button></div></div>`;
}
S.admins = [
  {
    id: "AD-001",
    name: "Hospital Admin",
    email: "admin@lifeline.in",
    pw: "1234",
    role: "Admin",
  },
];
S.off = {};
S.busy = false;
S.chat = [
  {
    r: "bot",
    t: "Namaste! I can help with first aid and with finding the right doctor. In an emergency, call 108 or 112 first.",
  },
];
var CL = views.filter((v) => ["dash", "modules", "admin"].indexOf(v[0]) < 0);
function svc(k) {
  S.off[k] = !S.off[k];
  say(
    (S.off[k] ? "Closed " : "Opened ") + views.filter((v) => v[0] === k)[0][1],
    "Admin",
  );
  render();
}
function openAll() {
  S.off = {};
  say("All services opened", "Admin");
  toast("All services are open");
  render();
}
function adminPg() {
  var u = me(),
    n = CL.filter((v) => S.off[v[0]]).length,
    st = (b, l) => `<div class="stat"><b>${b}</b><span>${l}</span></div>`;
  return (
    H(
      "Admin control",
      `Signed in as ${esc(u.name)}. Admins can open every module, even closed ones. Closing a service blocks it for everyone else.`,
    ) +
    `<div class="stats">${st(S.docs.length, "Doctors")}${st(S.staff.length, "Staff")}${st(S.pts.length, "Patients")}${st(n, "Services closed")}</div><div class="card"><h2>Add doctor</h2><form class="grid" onsubmit="return sub(event,'adoc')">${fld("Full name", "name")}${sel("Field of practice", "spec", specs)}${fld("Email", "email", "email")}${fld("Phone", "ph", "tel")}${sel("Working days", "days", ["Mon–Sat", "Mon–Fri", "Tue, Thu, Sat", "Alternate days"])}${sel("Timing", "time", ["9:00–14:00", "10:00–15:00", "16:00–20:00", "9:00–20:00"])}${sel("Available now", "av", ["Yes", "No"])}${fld("Password", "pw", "password")}${GO}<button class="btn" type="submit">Add doctor</button></div></form></div><div class="card"><h2>Add staff</h2><form class="grid" onsubmit="return sub(event,'astaff')">${fld("Full name", "name")}${sel("Role", "role", roles)}${sel("Shift", "shift", ["Morning 6:00–14:00", "Evening 14:00–22:00", "Night 22:00–6:00"])}${fld("Password", "pw", "password")}${GO}<button class="btn" type="submit">Add staff</button></div></form></div><div class="card"><h2>Services</h2>${CL.map((v) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><span>${v[1]}</span><button class="btn ${S.off[v[0]] ? "" : "alt"}" onclick="svc('${v[0]}')">${S.off[v[0]] ? "Closed: open" : "Open: close"}</button></div>`).join("")}<p>${bt("Open all services", "openAll()")}</p></div>`
  );
}
var CH = [
  "Best doctor for chest pain",
  "First aid for a burn",
  "Heavy bleeding, what to do?",
  "Child has high fever",
  "Snake bite first aid",
  "Which doctors are available now?",
];
var FA = [
  [
    /burn|scald|jal(a|i)\b/i,
    `Burns:\n1) Cool the burn under cool running water for 20 minutes.\n2) Take off rings or watches before it swells.\n3) Cover loosely with a clean non-fluffy cloth or cling film.\n4) Do not use ice, butter or toothpaste, and do not burst blisters.\nGo to hospital for large, deep, face, hand, chemical or electrical burns.`,
  ],
  [
    /bleed|blood loss|cut\b|khoon/i,
    `Bleeding:\n1) Press firmly on the wound with a clean cloth.\n2) Keep pressing. If blood soaks through, add more cloth on top.\n3) Raise the injured limb if no fracture is suspected.\n4) Call 108 if bleeding is heavy or does not stop in 10 minutes.`,
  ],
  [
    /chok|stuck in (the )?throat/i,
    `Choking adult or child:\n1) Ask them to cough hard.\n2) If they cannot cough, speak or breathe: give 5 firm back blows between the shoulder blades.\n3) Then 5 abdominal thrusts. Alternate until it clears.\n4) Call 108 if it does not clear. For babies under 1 year use 5 back blows and 5 chest thrusts, no abdominal thrusts.`,
  ],
  [
    /chest pain|heart attack|dil ka dard|seene/i,
    `Chest pain can be a heart attack. Call 108 now.\n1) Sit the person down and keep them calm.\n2) Loosen tight clothes.\n3) If not allergic and no doctor has said otherwise, they can chew one aspirin.\n4) Do not let them walk or drive. If they collapse and stop breathing, start CPR.`,
  ],
  [
    /stroke|face droop|slurred|lakwa/i,
    `Possible stroke, act fast. Call 108 now.\n1) Check face drooping, arm weakness, speech trouble.\n2) Note the time symptoms started.\n3) Keep them still and comfortable. Give no food or drink.`,
  ],
  [
    /cpr|not breathing|unconscious|no pulse|behosh/i,
    `Unresponsive and not breathing normally: call 108 and start CPR.\n1) Lay them on a firm flat surface.\n2) Push hard and fast in the centre of the chest, about 100 to 120 times a minute, 5 to 6 cm deep.\n3) Keep going until help arrives. If breathing normally but unconscious, lay them on their side.`,
  ],
  [
    /snake|saanp|sanp/i,
    `Snake bite: call 108 and go to hospital now for antivenom.\n1) Keep the person calm and still.\n2) Keep the bitten limb still, at or below heart level. Remove rings and tight items.\n3) Do not cut, suck, tie a tight band or apply anything.\n4) Note the snake's look if safe, do not try to catch it.`,
  ],
  [
    /fracture|broken bone|sprain|twist|haddi/i,
    `Fracture or sprain:\n1) Keep the area still and support it as it is. Do not straighten it.\n2) Wrap ice in a cloth and hold it on for 15 to 20 minutes.\n3) Go to hospital for X-ray. Call 108 for head, neck or back injury.`,
  ],
  [
    /fever|bukhar|temperature/i,
    `Fever:\n1) Light clothes, plenty of fluids, rest.\n2) Wipe with lukewarm, not cold, water.\n3) See a doctor the same day for a baby under 3 months, fever over 3 days, fits, stiff neck, rash, or unusual sleepiness.`,
  ],
  [
    /seizure|fit\b|convuls|mirgi/i,
    `Seizure:\n1) Clear hard objects away and cushion the head.\n2) Do not hold them down or put anything in the mouth.\n3) Turn them on their side when the shaking stops.\n4) Call 108 if it lasts over 5 minutes or they do not wake up.`,
  ],
  [
    /poison|overdose|swallowed|zehar/i,
    `Poisoning:\n1) Call 108 or a poison helpline now.\n2) Do not make them vomit.\n3) Keep the container or tablets to show the doctor.\n4) Go to hospital at once.`,
  ],
  [
    /dog bite|animal bite|kutta/i,
    `Animal bite:\n1) Wash the wound with soap and running water for 15 minutes.\n2) Cover with a clean cloth.\n3) See a doctor today for rabies and tetanus vaccination.`,
  ],
  [
    /nosebleed|nose bleed|nakseer/i,
    `Nosebleed:\n1) Sit and lean forward.\n2) Pinch the soft part of the nose for 10 minutes without letting go.\n3) Go to hospital if it lasts over 20 minutes.`,
  ],
  [
    /shock|electric|current lag/i,
    `Electric shock:\n1) Switch off the power first. Do not touch the person until it is off.\n2) Call 108.\n3) If not breathing, start CPR.`,
  ],
];
var DR = [
  [/chest|heart|dil|\bbp\b|blood pressure|palpit/i, "Cardiology"],
  [/child|baby|infant|bachch|kid/i, "Pediatrics"],
  [/bone|fracture|joint|back pain|knee|haddi/i, "Orthopedics"],
  [/pregnan|period|gyn|delivery/i, "Gynecology"],
  [/\bear\b|\bnose\b|throat|sinus|\bent\b/i, "ENT"],
  [/skin|rash|acne|itch/i, "Dermatology"],
  [/\beye\b|vision|aankh/i, "Eye care"],
  [
    /fever|cold|cough|stomach|headache|vomit|general|bukhar/i,
    "General medicine",
  ],
];
var DS = "\n\nThis is advice, not a diagnosis.";
var dl = (l) =>
  l
    .slice()
    .sort((a, b) => b.avail - a.avail)
    .map(
      (d) =>
        `${d.name} (${d.spec}), ${d.days}, ${d.time}: ${d.avail ? "available now" : "off duty"}`,
    )
    .join("\n");
function local(q) {
  var f = FA.filter((x) => x[0].test(q))[0];
  if (f) return f[1] + DS;
  var r = DR.filter((x) => x[0].test(q))[0];
  if (r) {
    var l = S.docs.filter((d) => d.spec === r[1]);
    return (
      (l.length
        ? `For this problem, see a ${r[1]} doctor:\n` + dl(l)
        : `No ${r[1]} doctor is registered yet.`) + DS
    );
  }
  if (/doctor|available|best/i.test(q))
    return "Doctors on the list:\n" + dl(S.docs) + DS;
  return "I can help with first aid (burns, bleeding, choking, chest pain, snake bite, fever, fractures, CPR) and with finding the right doctor. Tell me the problem.";
}
var SYS = () =>
  `You are the LIFELINE hospital assistant for a government hospital in Uttarakhand, India. Help with first aid advice and with choosing the right doctor. Reply in the patient's language (English, Hindi or Hinglish), under 120 words, with short numbered steps for first aid. For danger signs (chest pain, stroke signs, heavy bleeding, unconsciousness, trouble breathing, poisoning, snake bite, severe burns, a seizure over 5 minutes) start with: call 108 or 112 now, and mention the hospital ambulance desk. Never diagnose, never give prescription drug doses, never advise cutting, sucking or tourniquets for snake bites. Recommend doctors only from this list (name, field, days, time, status): ${S.docs.map((d) => `${d.name}, ${d.spec}, ${d.days}, ${d.time}, ${d.avail ? "available now" : "off duty"}`).join(" | ")}. Prefer doctors available now and say which field fits the problem. If the question is not about health, politely say you only help with first aid and doctors. End with: This is advice, not a diagnosis.`;
function drawChat() {
  var c = $("#chat");
  if (!c) return;
  c.innerHTML = S.chat
    .map((m) => `<div class="msg ${m.r}">${esc(m.t)}</div>`)
    .join("");
  c.scrollTop = c.scrollHeight;
}
async function ask(q) {
  if (S.busy) return;
  S.busy = true;
  S.chat.push({ r: "me", t: q });
  var m = { r: "bot", t: "Thinking…" };
  S.chat.push(m);
  drawChat();
  var sm = null;
  try {
    sm = await claude.use("sample");
  } catch (e) {}
  try {
    if (!sm) throw 0;
    var ctx = S.chat
      .slice(-9, -2)
      .map((x) => (x.r === "me" ? "Patient: " : "Assistant: ") + x.t)
      .join(" / ");
    var r = await sm(
      SYS() +
        "\n\nConversation so far: " +
        ctx +
        "\n\nPatient: " +
        q +
        "\nAssistant:",
      {
        cache: false,
        modelTier: "quick",
        onText: (o) => {
          m.t = o.text;
          drawChat();
        },
      },
    );
    m.t = r.text || local(q);
  } catch (e) {
    m.t = local(q);
  }
  say("Assistant answered a patient question", "AI assistant");
  S.busy = false;
  drawChat();
}
function sendQ(e) {
  e.preventDefault();
  var i = $("#q"),
    q = i.value.trim();
  if (!q || S.busy) return false;
  i.value = "";
  ask(q);
  return false;
}
function botPg() {
  setTimeout(drawChat, 0);
  return (
    H(
      "AI assistant",
      "Ask for first aid steps or the right doctor. In an emergency, call 108 or 112 first.",
    ) +
    `<div class="card"><div id="chat" class="chat"></div><div class="chips">${CH.map((c, i) => `<button class="chip" onclick="ask(CH[${i}])">${c}</button>`).join("")}</div><form class="grid" style="grid-template-columns:1fr auto" onsubmit="return sendQ(event)"><input id="q" placeholder="Type your question" autocomplete="off"><button class="btn" type="submit">Send</button></form></div><p class="hint">Advice only, not a diagnosis. Doctor suggestions come from the live doctor list.</p>`
  );
}
S.tabs = ["dash"];
function sw(v) {
  hp(v);
  S.view = v;
  S.sheet = false;
  scrollTo(0, 0);
  render();
}
function ct(k) {
  var i = S.tabs.indexOf(k);
  S.tabs.splice(i, 1);
  if (!S.tabs.length) S.tabs = ["dash"];
  if (S.view === k) S.view = S.tabs[Math.min(i, S.tabs.length - 1)];
  render();
}
function find(n) {
  return S.pts.filter(function (p) {
    return p.num === n;
  })[0];
}
var MV = {
  "Patient registration": "reception",
  OPD: "opd",
  Doctors: "avail",
  "Nurses and staff": "staff",
  "Reception desk": "reception",
  Appointments: "appts",
  "Beds and wards": "beds",
  "IPD admissions": "ipd",
  Pharmacy: "pharmacy",
  "Medicine inventory": "inv",
  Laboratory: "lab",
  Billing: "billing",
  Ambulance: "amb",
  Attendants: "tasks",
  "Patient portal": "portal",
  Reports: "reports",
  "Admin and activity log": "activity",
  "Blood bank": "blood",
};
var tests = [
    "Blood count",
    "Blood sugar",
    "Urine routine",
    "X-ray",
    "Malaria test",
    "Typhoid test",
  ],
  wards = [
    ["General", 8],
    ["ICU", 4],
    ["Maternity", 4],
    ["Pediatrics", 4],
  ];
S.beds = [];
wards.forEach((w) => {
  for (var i = 1; i <= w[1]; i++)
    S.beds.push({ id: w[0][0] + i, w: w[0], pt: null });
});
S.ap = [];
S.lab = [];
S.ipd = [];
S.tasks = [];
S.pp = null;
S.trips = 0;
S.amb = [
  { id: "UK07-A101", st: "Available", trip: "" },
  { id: "UK07-A102", st: "Available", trip: "" },
  { id: "UK07-A103", st: "Available", trip: "" },
];
S.inv = [
  { n: "Paracetamol 500mg", st: 120, rl: 50, ex: "2027-08" },
  { n: "Amoxicillin 250mg", st: 40, rl: 50, ex: "2027-02" },
  { n: "ORS sachet", st: 200, rl: 80, ex: "2028-01" },
  { n: "Cetirizine 10mg", st: 15, rl: 30, ex: "2026-12" },
  { n: "Insulin vial", st: 8, rl: 10, ex: "2027-03" },
];
S.staff.push({
  id: "ST-104",
  name: "Dinesh Negi",
  role: "Attendant",
  shift: "Morning 6:00–14:00",
  pw: "1234",
});
var T = (h, r) =>
  `<div class="tw"><table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${r.map((c) => `<tr>${c.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</table></div>`;
var H = (t, s) => `<h1>${t}</h1><p class="sub">${s}</p>`,
  P = (f) => S.pts.filter(f || (() => true)),
  empty = (m) => `<p class="empty">${m}</p>`,
  bt = (l, fn, c = "alt") =>
    `<button class="btn ${c}" onclick="${fn}">${l}</button>`;
var po = (l, n, a) =>
  `<label>${l}<select name="${n}">${a.length ? a.map((p) => `<option value="${p.num}">${esc(p.name)} (${p.id})</option>`).join("") : '<option value="">No patients</option>'}</select></label>`;
var bars = (a) =>
  a
    .map(
      (x) =>
        `<div class="br"><span>${esc(x[0])}</span><u><i style="width:${x[2] ? Math.round((x[1] / x[2]) * 100) : 0}%"></i></u><b>${x[1]}</b></div>`,
    )
    .join("");
var GO = '<div style="align-self:end">';
function sub(e, k) {
  e.preventDefault();
  A[k](new FormData(e.target));
  return false;
}
function newPt(name, age, g, ph, doc, c) {
  S.n++;
  var p = {
    num: S.n,
    id: "LL-" + (1000 + S.n),
    name: name,
    age: age,
    g: g,
    ph: ph,
    doc: doc,
    c: c,
    stage: 1,
    paid: false,
    amount: 0,
    rx: "",
  };
  S.pts.push(p);
  say(`Registered ${name} (appointment) and issued ID ${p.id}`, "Reception");
  say("OPD visit opened for " + name, "OPD");
  say(name + " added to queue of " + doc, "Doctor");
  return p;
}
var A = {
  appt(d) {
    S.ap.push({
      n: S.ap.length + 1,
      name: d.get("name"),
      age: d.get("age"),
      ph: d.get("ph"),
      doc: d.get("doc"),
      when: d.get("date") + " " + d.get("time"),
      why: d.get("why"),
      st: "Booked",
    });
    say(
      `Appointment booked for ${d.get("name")} on ${d.get("date")}`,
      "Reception",
    );
    toast("Appointment booked");
    render();
  },
  lab(d) {
    var p = find(+d.get("pt"));
    if (!p) {
      toast("Register a patient first");
      return;
    }
    S.lab.push({
      n: S.lab.length + 1,
      pid: p.num,
      test: d.get("test"),
      res: "",
      st: "Ordered",
    });
    say(`${d.get("test")} ordered for ${p.name}`, "Laboratory");
    toast("Test ordered");
    render();
  },
  stock(d) {
    var i = S.inv[+d.get("i")];
    i.st += +d.get("q");
    say(`${d.get("q")} units of ${i.n} added to stock`, "Pharmacy");
    toast("Stock updated");
    render();
  },
  item(d) {
    S.inv.push({
      n: d.get("n"),
      st: +d.get("q"),
      rl: +d.get("rl"),
      ex: d.get("ex"),
    });
    say(d.get("n") + " added to inventory", "Pharmacy");
    toast("Medicine added");
    render();
  },
  adm(d) {
    var p = find(+d.get("pt")),
      w = d.get("ward");
    if (!p) {
      toast("No patient to admit");
      return;
    }
    var b = S.beds.find((x) => x.w === w && !x.pt);
    if (!b) {
      toast("No free bed in " + w);
      return;
    }
    b.pt = p.num;
    S.ipd.push({
      n: S.ipd.length + 1,
      pid: p.num,
      bed: b.id,
      w: w,
      t: now(),
      why: d.get("why"),
      out: "",
    });
    say(`${p.name} admitted to bed ${b.id} (${w})`, "IPD");
    toast("Admitted to bed " + b.id);
    render();
  },
  disp(d) {
    var a = S.amb.find((x) => x.id === d.get("amb"));
    if (!a) {
      toast("No ambulance is free");
      return;
    }
    a.st = "On trip";
    a.trip = d.get("from") + " to " + d.get("to");
    say(`${a.id} dispatched: ${a.trip}`, "Ambulance");
    toast(a.id + " dispatched");
    render();
  },
  task(d) {
    if (!d.get("who")) {
      toast("Register an attendant first");
      return;
    }
    S.tasks.push({
      txt: d.get("txt"),
      type: d.get("type"),
      who: d.get("who"),
      st: "Open",
    });
    say(`${d.get("type")} task assigned to ${d.get("who")}`, "Attendants");
    toast("Task assigned");
    render();
  },
  portal(d) {
    var id = String(d.get("id")).trim().toLowerCase(),
      p = S.pts.find(
        (x) => x.id.toLowerCase() === id && x.ph === String(d.get("ph")).trim(),
      );
    if (!p) {
      toast("ID and phone number do not match");
      return;
    }
    S.pp = p.num;
    render();
  },
};
A.adoc = function (d) {
  var em = String(d.get("email")).trim().toLowerCase();
  if (S.docs.some((x) => x.email.toLowerCase() === em)) {
    toast("This email is already registered");
    return;
  }
  var n = String(d.get("name")).trim(),
    u = {
      id: "DR-" + (201 + S.docs.length),
      name: /^dr\.?\s/i.test(n) ? n : "Dr. " + n,
      spec: d.get("spec"),
      days: d.get("days"),
      time: d.get("time"),
      email: em,
      pw: d.get("pw"),
      avail: d.get("av") === "Yes",
    };
  S.docs.push(u);
  say(`Added ${u.name} (${u.spec}), ID ${u.id}`, "Admin");
  toast(u.name + " added, ID " + u.id);
  render();
};
A.astaff = function (d) {
  var u = {
    id: "ST-" + (101 + S.staff.length),
    name: String(d.get("name")).trim(),
    role: d.get("role"),
    shift: d.get("shift"),
    pw: d.get("pw"),
  };
  S.staff.push(u);
  say(`Added ${u.name} as ${u.role}, ID ${u.id}`, "Admin");
  toast(u.name + " added, ID " + u.id);
  render();
};
var BG = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
  CMP = {
    "A+": ["A+", "A-", "O+", "O-"],
    "A-": ["A-", "O-"],
    "B+": ["B+", "B-", "O+", "O-"],
    "B-": ["B-", "O-"],
    "O+": ["O+", "O-"],
    "O-": ["O-"],
    "AB+": ["AB+", "A+", "B+", "O+", "AB-", "A-", "B-", "O-"],
    "AB-": ["AB-", "A-", "B-", "O-"],
  };
S.bb = [];
S.bq = [];
S.bn = 0;
var dt = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10),
  live = (u) => u.st === "Available" && u.exp >= dt(0),
  cnt = (g) => S.bb.filter((u) => u.g === g && live(u)).length;
function addU(g, donor, ph, days) {
  S.bn++;
  var u = {
    id: "BU-" + (1000 + S.bn),
    g: g,
    donor: donor,
    ph: ph,
    dn: dt(0),
    exp: dt(days),
    st: "Available",
  };
  S.bb.push(u);
  return u;
}
[
  ["O+", 12],
  ["A+", 9],
  ["B+", 8],
  ["AB+", 3],
  ["O-", 2],
  ["A-", 4],
  ["B-", 5],
  ["AB-", 1],
].forEach((x) => {
  for (var i = 0; i < x[1]; i++)
    addU(x[0], "Camp donor", "", 5 + ((i * 7) % 31));
});
function bIssue(q) {
  var order = q.comp === "Yes" ? CMP[q.g] : [q.g],
    got = [];
  order.forEach((g) => {
    S.bb
      .filter((u) => u.g === g && live(u))
      .sort((a, b) => (a.exp < b.exp ? -1 : 1))
      .forEach((u) => {
        if (got.length < q.u) got.push(u);
      });
  });
  if (got.length < q.u) return false;
  got.forEach((u) => {
    u.st = "Issued";
  });
  q.st = "Issued";
  q.ids = got.map((u) => u.id + " (" + u.g + ")").join(", ");
  return true;
}
A.bdon = function (d) {
  var age = +d.get("age"),
    wt = +d.get("wt"),
    hb = +d.get("hb");
  if (age < 18 || age > 65) {
    toast("Donor must be 18 to 65 years old");
    return;
  }
  if (wt < 45) {
    toast("Donor must weigh at least 45 kg");
    return;
  }
  if (hb < 12.5) {
    toast("Hemoglobin must be at least 12.5 g/dl");
    return;
  }
  if (d.get("last") === "Within 4 months") {
    toast("Donor must wait 4 months between donations");
    return;
  }
  var u = addU(d.get("g"), String(d.get("name")).trim(), d.get("ph"), 35);
  say(`Donation recorded: ${u.donor}, ${u.g}, unit ${u.id}`, "Blood bank");
  toast("Donation recorded, unit " + u.id);
  render();
};
A.breq = function (d) {
  var q = {
    id: S.bq.length + 1,
    p: String(d.get("p")).trim(),
    g: d.get("g"),
    u: +d.get("u"),
    urg: d.get("urg"),
    comp: d.get("comp"),
    st: "Pending",
    ids: "",
    t: now(),
  };
  S.bq.push(q);
  if (bIssue(q)) {
    say(`${q.u} unit(s) ${q.g} issued for ${q.p}`, "Blood bank");
    toast("Blood issued");
  } else {
    say(
      `Request for ${q.u} unit(s) ${q.g} for ${q.p} is pending: not enough stock`,
      "Blood bank",
    );
    toast("Not enough stock. Request kept pending.");
  }
  render();
};
function bRetry(id) {
  var q = S.bq[id - 1];
  if (bIssue(q)) {
    say(`${q.u} unit(s) ${q.g} issued for ${q.p}`, "Blood bank");
    toast("Blood issued");
  } else toast("Still not enough stock");
  render();
}
function bDiscard() {
  var n = 0;
  S.bb.forEach((u) => {
    if (u.st === "Available" && u.exp < dt(0)) {
      u.st = "Discarded";
      n++;
    }
  });
  say(n + " expired blood units discarded", "Blood bank");
  toast(n + " expired units discarded");
  render();
}
function blood() {
  var low = BG.filter((g) => cnt(g) < 5),
    tot = BG.reduce((a, g) => a + cnt(g), 0),
    soon = S.bb
      .filter((u) => live(u) && u.exp <= dt(7))
      .sort((a, b) => (a.exp < b.exp ? -1 : 1)),
    ex = S.bb.filter((u) => u.st === "Available" && u.exp < dt(0)).length,
    pend = S.bq.filter((q) => q.st === "Pending").length,
    st = (b, l) => `<div class="stat"><b>${b}</b><span>${l}</span></div>`,
    uc = { Emergency: "s2", Urgent: "s0", Routine: "s1" };
  var dn = S.bb
    .filter((u) => u.donor !== "Camp donor")
    .slice(-6)
    .reverse();
  return (
    H(
      "Blood bank",
      "Donor registration, live stock by blood group, expiry tracking and blood issue for patients.",
    ) +
    `<div class="stats">${st(tot, "Units available")}${st(low.length, "Groups low (under 5)")}${st(soon.length, "Expiring in 7 days")}${st(pend, "Pending requests")}</div><div class="card"><h2>Stock by blood group</h2><div class="bg">${BG.map((g) => `<div class="bed ${cnt(g) < 5 ? "occ" : ""}"><b>${g}</b><span>${cnt(g)} units</span></div>`).join("")}</div>${ex ? `<p class="hint">${ex} expired units are still on the shelf.</p>${bt("Discard expired", "bDiscard()")}` : ""}</div>` +
    `<div class="card"><h2>Record a donation</h2><form class="grid" onsubmit="return sub(event,'bdon')">${fld("Donor name", "name")}${fld("Phone", "ph", "tel")}${sel("Blood group", "g", BG)}${fld("Age", "age", "number")}${fld("Weight (kg)", "wt", "number")}<label>Hemoglobin (g/dl)<input name="hb" type="number" step="0.1" required></label>${sel("Last donation", "last", ["Never donated", "More than 4 months ago", "Within 4 months"])}${GO}<button class="btn" type="submit">Record donation</button></div></form><p class="hint">Donor must be 18 to 65 years, at least 45 kg, hemoglobin 12.5 g/dl or more. Each unit is kept for 35 days.</p></div>` +
    `<div class="card"><h2>Request blood</h2><form class="grid" onsubmit="return sub(event,'breq')">${fld("Patient name", "p")}${sel("Blood group needed", "g", BG)}<label>Units<input name="u" type="number" min="1" max="10" required></label>${sel("Urgency", "urg", ["Routine", "Urgent", "Emergency"])}${sel("Allow compatible groups", "comp", ["No", "Yes"])}${GO}<button class="btn" type="submit">Request blood</button></div></form><p class="hint">Units closest to expiry are issued first. If stock is short, the request stays pending.</p></div>` +
    `<div class="card"><h2>Requests</h2>${
      S.bq.length
        ? T(
            ["Patient", "Need", "Urgency", "Status", "Details"],
            S.bq
              .slice()
              .reverse()
              .map((q) => [
                esc(q.p),
                q.u + " × " + q.g,
                `<span class="pill ${uc[q.urg]}">${q.urg}</span>`,
                `<span class="pill ${q.st === "Issued" ? "s3" : "s0"}">${q.st}</span>`,
                q.st === "Issued"
                  ? esc(q.ids)
                  : bt("Try again", `bRetry(${q.id})`),
              ]),
          )
        : empty("No blood requests yet.")
    }</div>` +
    `<div class="card"><h2>Expiring within 7 days</h2>${
      soon.length
        ? T(
            ["Unit", "Group", "Expires"],
            soon.slice(0, 8).map((u) => [u.id, u.g, u.exp]),
          )
        : empty("No units expiring this week.")
    }</div>` +
    `<div class="card"><h2>Recent donations</h2>${
      dn.length
        ? T(
            ["Unit", "Donor", "Group", "Date"],
            dn.map((u) => [u.id, esc(u.donor), u.g, u.dn]),
          )
        : empty("No donations recorded today.")
    }</div>`
  );
}
var THM = {
  dash: ["#5ee1d3", "#1fa7b3"],
  modules: ["#5ee1d3", "#1fa7b3"],
  reception: ["#c4a8ff", "#8b5cf6"],
  appts: ["#8ea2ff", "#5a67d8"],
  opd: ["#8bdcff", "#2ea8e6"],
  avail: ["#6ee7b7", "#10b981"],
  doctor: ["#38e1f0", "#0891b2"],
  lab: ["#f07bff", "#c026d3"],
  blood: ["#ff6b6b", "#d93a4a"],
  pharmacy: ["#c6f26b", "#84cc16"],
  inv: ["#ffb870", "#f97316"],
  beds: ["#7fb8ff", "#3b82f6"],
  ipd: ["#b9a4ff", "#7c5ce6"],
  billing: ["#ffd95e", "#f0a500"],
  amb: ["#ff9d78", "#f0592b"],
  tasks: ["#ffa8d5", "#e0489a"],
  staff: ["#e8c9a0", "#b98a55"],
  attendance: ["#ff9fae", "#e5475f"],
  portal: ["#5eead4", "#14b8a6"],
  reports: ["#aab6ff", "#6370e6"],
  activity: ["#c2cddb", "#7488a3"],
  bot: ["#d28bff", "#9a3fe6"],
  admin: ["#e8eef5", "#8da2c0"],
};
var EM = {
  modules: "🧩",
  reception: "📝",
  appts: "📅",
  opd: "🩺",
  avail: "👨‍⚕️",
  doctor: "📋",
  lab: "🧪",
  blood: "🩸",
  pharmacy: "💊",
  inv: "📦",
  beds: "🛏️",
  ipd: "🏥",
  billing: "💳",
  amb: "🚑",
  tasks: "🧹",
  staff: "👩‍⚕️",
  attendance: "🕒",
  portal: "👤",
  reports: "📊",
  activity: "📜",
  bot: "🤖",
  admin: "⚙️",
  dash: "🏠",
};
var KW = {
  reception: "register patient new registration",
  appts: "appointment booking schedule",
  opd: "outpatient visit",
  avail: "doctors availability specialist field",
  doctor: "queue prescription consult",
  lab: "test report pathology",
  blood: "donor donation transfusion group",
  pharmacy: "medicine dispense",
  inv: "stock medicine inventory expiry",
  beds: "ward bed icu",
  ipd: "admit admission discharge inpatient",
  billing: "bill payment invoice",
  amb: "ambulance dispatch trip",
  tasks: "attendant helper cleaning transport",
  staff: "nurse team",
  attendance: "check in out present",
  portal: "patient records my report",
  reports: "summary numbers charts",
  activity: "log history audit",
  bot: "ai chat first aid advice",
  admin: "admin control services doctor add",
};
var rg = (h, a) =>
    "rgba(" +
    [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16)).join(",") +
    "," +
    a +
    ")",
  dk = (h, k) =>
    "#" +
    [1, 3, 5]
      .map((i) =>
        ("0" + Math.round(parseInt(h.substr(i, 2), 16) * k).toString(16)).slice(
          -2,
        ),
      )
      .join("");
function theme() {
  var t = THM[S.view] || THM.dash,
    a = t[0],
    b = t[1],
    base = dk(b, 0.16),
    s = document.body && document.body.style;
  if (!s) return;
  [
    ["--a1", a],
    ["--a2", b],
    ["--ab", rg(a, 0.2)],
    ["--as", rg(b, 0.35)],
    ["--teal", a],
    ["--tealbg", rg(a, 0.16)],
    ["--g1", rg(b, 0.75)],
    ["--g2", rg(a, 0.35)],
    ["--g3", rg(b, 0.5)],
    ["--bgc", base],
  ].forEach((x) => s.setProperty(x[0], x[1]));
  document.documentElement.style.background = base;
}
function mm(q) {
  var tm = String(q || "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return views.filter(
    (v) =>
      v[0] !== "dash" &&
      v[0] !== "modules" &&
      tm.every((w) => (v[1] + " " + KW[v[0]]).toLowerCase().indexOf(w) > -1),
  );
}
function mgrid(q) {
  if (!String(q || "").trim())
    return `<p class="empty" style="text-align:center">Type a module name, like blood, bed or doctor.</p>`;
  var l = mm(q);
  return l.length
    ? l
        .map((v) => {
          var a = THM[v[0]],
            c = S.off[v[0]];
          return `<button class="mr" style="background:linear-gradient(120deg,${rg(a[0], 0.28)},${rg(a[1], 0.08)});border:1px solid ${rg(a[0], 0.5)}" onclick="go('${v[0]}')"><i>${c ? "\ud83d\udd12" : EM[v[0]]}</i><span><b>${v[1]}</b><small>${KW[v[0]].split(" ").slice(0, 3).join(" \u00b7 ")}</small></span></button>`;
        })
        .join("")
    : `<p class="empty" style="text-align:center">No module matches \u201c${esc(q)}\u201d.</p>`;
}
function msrch(q) {
  $("#mgrid").innerHTML = mgrid(q);
}
function msgo() {
  var l = mm($("#ms").value);
  if (l.length) go(l[0][0]);
}
function dash2() {
  return (
    `<div class="hero"><svg width="64" height="36" viewBox="0 0 34 20" aria-hidden="true"><path d="M1 11h8l3-8 5 15 4-10 2 3h10" fill="none" stroke="var(--a1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg><h1>LIFELINE</h1><p class="sub">What do you want to open?</p></div><div class="sb big"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="flex:none;color:var(--mute)"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="ms" type="search" placeholder="Search modules, like blood or bed" autocomplete="off" oninput="msrch(this.value)" onkeydown="if(event.key==='Enter')msgo()" aria-label="Search modules"></div><div class="mres" id="mgrid">${mgrid("")}</div>` +
    extras() +
    dash()
  );
}
var GR = [
  ["Patient care", ["reception", "appts", "opd", "doctor", "ipd", "portal"]],
  ["Diagnostics and pharmacy", ["lab", "blood", "pharmacy", "inv"]],
  ["Hospital operations", ["beds", "billing", "amb", "tasks", "reports"]],
  ["People", ["avail", "staff", "attendance"]],
  ["Smart tools and control", ["bot", "activity", "admin"]],
];
function stile(k, i) {
  var a = THM[k],
    c = S.off[k],
    l = views.filter((v) => v[0] === k)[0][1];
  return `<button class="mt" style="--d:${i * 28}ms;background:linear-gradient(145deg,${rg(a[0], 0.32)},${rg(a[1], 0.1)});border:1px solid ${rg(a[0], 0.5)};${c ? "opacity:.5" : ""}" onclick="go('${k}')"><i>${c ? "🔒" : EM[k]}</i>${l}</button>`;
}
function sbody(q) {
  var ids = mm(q).map((v) => v[0]),
    i = 0,
    h = GR.map((g) => {
      var l = g[1].filter((k) => ids.indexOf(k) > -1);
      return l.length
        ? `<h3>${g[0]}</h3><div class="mgrid">${l.map((k) => stile(k, i++)).join("")}</div>`
        : "";
    }).join("");
  return h || `<p class="empty">No module matches “${esc(q)}”.</p>`;
}
function ssrch(q) {
  $("#sbody").innerHTML = sbody(q);
}
function sheetUp() {
  var sh = $("#sheet");
  if (!S.sheet) {
    sh.innerHTML = "";
    return;
  }
  var u = S.user ? me() : null;
  sh.innerHTML = `<div onclick="mo()" style="position:absolute;inset:0"></div><div class="pn"><div class="grab"></div><div class="sh"><b>All modules</b><button class="chip" onclick="mo()">Close</button></div>${u ? `<div class="me"><span><b>${esc(u.name)}</b><small>${esc(u.role || u.spec)}</small></span><button class="chip" onclick="outU()">Log out</button></div>` : `<div class="me"><span><b>Not signed in</b><small>Doctor, staff and admin login</small></span><button class="chip" onclick="go('attendance')">Login</button></div>`}<div class="sb"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="flex:none;color:var(--mute)"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg><input id="ss" type="search" placeholder="Search modules" autocomplete="off" oninput="ssrch(this.value)" aria-label="Search modules"></div><div id="sbody">${sbody("")}</div></div>`;
}
S.hist = [];
function hp(v) {
  if (v !== S.view) {
    S.hist.push(S.view);
    if (S.hist.length > 30) S.hist.shift();
  }
}
function back() {
  var p;
  do {
    p = S.hist.pop();
  } while (p === S.view);
  S.view = p || "dash";
  S.sheet = false;
  scrollTo(0, 0);
  render();
}
var CP = {
  reception: () => [S.pts.length + " patients"],
  appts: () => [S.ap.filter((a) => a.st === "Booked").length + " booked"],
  opd: () => [
    S.pts.length + " visits",
    P((p) => p.stage === 1).length + " waiting",
  ],
  doctor: () => [P((p) => p.stage === 1).length + " in queue"],
  lab: () => [S.lab.filter((l) => l.st !== "Done").length + " pending tests"],
  blood: () => [
    BG.reduce((a, g) => a + cnt(g), 0) + " units",
    BG.filter((g) => cnt(g) < 5).length + " low groups",
  ],
  pharmacy: () => [P((p) => p.stage === 2).length + " to dispense"],
  inv: () => [S.inv.filter((i) => i.st <= i.rl).length + " low stock"],
  beds: () => [
    S.beds.filter((b) => b.pt).length + "/" + S.beds.length + " beds used",
  ],
  ipd: () => [S.ipd.filter((x) => !x.out).length + " admitted"],
  billing: () => [P((p) => p.stage === 3 && !p.paid).length + " bills pending"],
  amb: () => [
    S.amb.filter((a) => a.st === "Available").length + " ambulances free",
  ],
  tasks: () => [S.tasks.filter((t) => t.st !== "Done").length + " open tasks"],
  staff: () => [S.staff.length + " staff"],
  attendance: () => [
    Object.keys(S.att).filter((k) => S.att[k].in && !S.att[k].out).length +
      " present now",
  ],
  avail: () => [S.docs.filter((d) => d.avail).length + " doctors on duty"],
  activity: () => [S.log.length + " events"],
  admin: () => [
    Object.keys(S.off).filter((k) => S.off[k]).length + " services closed",
  ],
  bot: () => ["Open 24 hours", "First aid"],
  portal: () => ["ID + phone"],
  reports: () => ["Live numbers"],
};
function banner(v) {
  var f = CP[v];
  if (!f) return "";
  var a = THM[v];
  return `<div class="bn" style="background:linear-gradient(120deg,${rg(a[0], 0.34)},${rg(a[1], 0.1)});border:1px solid ${rg(a[0], 0.5)}"><i>${EM[v]}</i><div class="bc">${f()
    .map((x) => `<span>${x}</span>`)
    .join("")}</div></div>`;
}
function extras() {
  var tips = [
      "Wash your hands with soap for 20 seconds before meals.",
      "Drink 2 to 3 litres of water a day unless your doctor says otherwise.",
      "Walk for 30 minutes a day to keep your heart strong.",
      "Finish the full course of antibiotics, even if you feel better.",
      "Sleep 7 to 8 hours. Poor sleep can raise blood pressure.",
      "Check your blood pressure at least once a year after the age of 30.",
      "A healthy adult can donate blood every 4 months. One donation can help up to three people.",
    ],
    pal = [
      "#8bdcff",
      "#6ee7b7",
      "#ffb870",
      "#f07bff",
      "#ffd95e",
      "#ff9d78",
      "#b9a4ff",
    ],
    on = S.docs.filter((d) => d.avail);
  var qa = (tag, at, e, l, s, c) =>
    `<${tag} class="mt" ${at} style="text-decoration:none;background:linear-gradient(145deg,${rg(c, 0.32)},${rg(c, 0.08)});border:1px solid ${rg(c, 0.5)}"><i>${e}</i><b>${l}</b><small style="color:var(--mute)">${s}</small></${tag}>`;
  return `<div class="qa">${qa("a", 'href="tel:108"', "📞", "Emergency", "Call 108", "#ff6b6b")}${qa("button", `onclick="go('bot')"`, "🤖", "First aid", "Ask AI", "#d28bff")}${qa("button", `onclick="go('appts')"`, "📅", "Book visit", "Appointment", "#8ea2ff")}</div><h2 class="sec">Doctors on duty</h2><div class="duty">${on.length ? on.map((d, i) => `<div class="dc"><span class="av" style="background:${pal[i % 7]}">${esc(d.name.replace(/^Dr\.?\s*/, "").charAt(0))}</span><b>${esc(d.name)}</b><small>${d.spec}</small><small>${d.time}</small></div>`).join("") : `<p class="empty">No doctor is on duty right now.</p>`}</div><div class="card"><h2>Health tip</h2><p style="margin:0">${tips[new Date().getDate() % 7]}</p></div>`;
}
function apChk(n) {
  var a = S.ap[n - 1],
    p = newPt(a.name, a.age, "Not stated", a.ph, a.doc, a.why);
  a.st = "Checked in";
  toast(p.id + " is in the doctor queue");
  render();
}
function apCx(n) {
  S.ap[n - 1].st = "Cancelled";
  say("Appointment cancelled for " + S.ap[n - 1].name, "Reception");
  render();
}
function labDone(n) {
  var l = S.lab[n - 1],
    r = $("#lr" + n).value.trim();
  if (!r) {
    toast("Enter the result first");
    return;
  }
  l.res = r;
  l.st = "Done";
  say(`${l.test} result ready for ${find(l.pid).name}`, "Laboratory");
  toast("Result saved");
  render();
}
function disch(n) {
  var x = S.ipd[n - 1];
  x.out = now();
  S.beds.find((b) => b.id === x.bed).pt = null;
  say(`${find(x.pid).name} discharged from bed ${x.bed}`, "IPD");
  render();
}
function ambDone(i) {
  S.amb[i].st = "Available";
  S.amb[i].trip = "";
  S.trips++;
  say(S.amb[i].id + " completed its trip", "Ambulance");
  render();
}
function taskDone(i) {
  S.tasks[i].st = "Done";
  say(`${S.tasks[i].type} task done by ${S.tasks[i].who}`, "Attendants");
  render();
}
function appts() {
  var sl = ["09:00", "10:00", "11:00", "12:00", "15:00", "16:00", "17:00"],
    cl = { Booked: "s1", Cancelled: "s2" };
  return (
    H(
      "Appointments",
      "Book a visit in advance. On the day, check in the patient and they join the doctor’s queue.",
    ) +
    `<div class="card"><form class="grid" onsubmit="return sub(event,'appt')">${fld("Patient name", "name")}${fld("Age", "age", "number")}${fld("Phone", "ph", "tel")}<label>Doctor<select name="doc">${S.docs.map((d) => `<option>${d.name} (${d.spec})</option>`).join("")}</select></label><label>Date<input name="date" type="date" required></label>${sel("Time", "time", sl)}${fld("Reason", "why")}${GO}<button class="btn" type="submit">Book appointment</button></div></form></div><div class="card"><h2>Booked</h2>${
      S.ap.length
        ? T(
            ["When", "Patient", "Doctor", "Status", ""],
            S.ap.map((a) => [
              a.when,
              esc(a.name),
              esc(a.doc),
              `<span class="pill ${cl[a.st] || "s3"}">${a.st}</span>`,
              a.st === "Booked"
                ? bt("Check in", `apChk(${a.n})`, "") +
                  " " +
                  bt("Cancel", `apCx(${a.n})`)
                : "",
            ]),
          )
        : empty("No appointments yet.")
    }</div>`
  );
}
function opd() {
  var l = P();
  return (
    H(
      "OPD",
      "Every visit opened at reception, with where the patient is now.",
    ) +
    `<div class="card">${
      l.length
        ? T(
            ["Visit", "Patient", "Doctor", "Complaint", "Status"],
            l.map((p) => [p.id, esc(p.name), esc(p.doc), esc(p.c), pill(p)]),
          )
        : empty(
            "No OPD visits yet. Register a patient or check in an appointment.",
          )
    }</div>`
  );
}
function staffPg() {
  return (
    H(
      "Nurses and staff",
      "Everyone on the team, with shift and today’s attendance.",
    ) +
    `<div class="card">${T(
      ["ID", "Name", "Role", "Shift", "Today"],
      S.staff.map((x) => {
        var r = S.att[x.id] || {};
        return [
          x.id,
          esc(x.name),
          x.role,
          x.shift,
          r.in ? (r.out ? "Left " + r.out : "Present since " + r.in) : "Not in",
        ];
      }),
    )}</div><p class="hint">New staff join through Doctor / staff login.</p>`
  );
}
function lab() {
  return (
    H(
      "Laboratory",
      "Order tests for any registered patient and enter results. Results show in the patient portal.",
    ) +
    `<div class="card"><form class="grid" onsubmit="return sub(event,'lab')">${po("Patient", "pt", P())}${sel("Test", "test", tests)}${GO}<button class="btn" type="submit">Order test</button></div></form></div><div class="card"><h2>Tests</h2>${
      S.lab.length
        ? T(
            ["Patient", "Test", "Status", "Result"],
            S.lab.map((l) => [
              esc(find(l.pid).name),
              l.test,
              l.st,
              l.st === "Done"
                ? esc(l.res)
                : `<input id="lr${l.n}" placeholder="Result" style="max-width:160px"> ` +
                  bt("Save", `labDone(${l.n})`),
            ]),
          )
        : empty("No tests ordered yet.")
    }</div>`
  );
}
function inv() {
  var d90 = Date.now() + 90 * 864e5;
  return (
    H(
      "Medicine inventory",
      "Stock, expiry and reorder alerts. Dispensing at the pharmacy reduces stock automatically.",
    ) +
    `<div class="card"><form class="grid" onsubmit="return sub(event,'stock')"><label>Medicine<select name="i">${S.inv.map((x, i) => `<option value="${i}">${x.n}</option>`).join("")}</select></label>${fld("Quantity to add", "q", "number")}${GO}<button class="btn" type="submit">Add stock</button></div></form></div><div class="card"><form class="grid" onsubmit="return sub(event,'item')">${fld("New medicine", "n")}${fld("Opening stock", "q", "number")}${fld("Reorder level", "rl", "number")}<label>Expiry<input name="ex" type="month" required></label>${GO}<button class="btn" type="submit">Add medicine</button></div></form></div><div class="card">${T(
      ["Medicine", "In stock", "Reorder at", "Expiry", "Status"],
      S.inv.map((x) => {
        var e = new Date(x.ex + "-28").getTime(),
          s =
            e < Date.now()
              ? ["Expired", "s2"]
              : x.st <= x.rl
                ? ["Low stock", "s2"]
                : e < d90
                  ? ["Expiring soon", "s0"]
                  : ["OK", "s3"];
        return [
          esc(x.n),
          x.st,
          x.rl,
          x.ex,
          `<span class="pill ${s[1]}">${s[0]}</span>`,
        ];
      }),
    )}</div>`
  );
}
function beds() {
  return (
    H(
      "Beds and wards",
      "Live bed availability. Beds fill when a patient is admitted and free up on discharge.",
    ) +
    wards
      .map((w) => {
        var b = S.beds.filter((x) => x.w === w[0]),
          o = b.filter((x) => x.pt).length;
        return `<div class="card"><h2>${w[0]} <small style="color:var(--mute);font-weight:400">${o} of ${b.length} occupied</small></h2><div class="bg">${b.map((x) => `<div class="bed ${x.pt ? "occ" : ""}"><b>${x.id}</b><span>${x.pt ? esc(find(x.pt).name) : "Free"}</span></div>`).join("")}</div></div>`;
      })
      .join("")
  );
}
function ipd() {
  var adm = S.ipd.filter((x) => !x.out).map((x) => x.pid),
    l = P((p) => adm.indexOf(p.num) < 0);
  return (
    H(
      "IPD admissions",
      "Admit a registered patient to a ward. A free bed is assigned automatically.",
    ) +
    `<div class="card"><form class="grid" onsubmit="return sub(event,'adm')">${po("Patient", "pt", l)}${sel(
      "Ward",
      "ward",
      wards.map((w) => w[0]),
    )}${fld("Admitted for", "why")}${GO}<button class="btn" type="submit">Admit patient</button></div></form></div><div class="card"><h2>Admissions</h2>${
      S.ipd.length
        ? T(
            ["Patient", "Bed", "Admitted", "Reason", "Status"],
            S.ipd.map((x) => [
              esc(find(x.pid).name),
              x.bed + " (" + x.w + ")",
              x.t,
              esc(x.why),
              x.out ? "Discharged " + x.out : bt("Discharge", `disch(${x.n})`),
            ]),
          )
        : empty("No admissions yet.")
    }</div>`
  );
}
function amb() {
  var f = S.amb.filter((a) => a.st === "Available");
  return (
    H(
      "Ambulance",
      "Dispatch a free ambulance and close the trip when it returns.",
    ) +
    `<div class="stats"><div class="stat"><b>${f.length}</b><span>Available</span></div><div class="stat"><b>${S.amb.length - f.length}</b><span>On trip</span></div><div class="stat"><b>${S.trips}</b><span>Trips completed</span></div></div><div class="card"><form class="grid" onsubmit="return sub(event,'disp')"><label>Ambulance<select name="amb">${f.length ? f.map((a) => `<option>${a.id}</option>`).join("") : '<option value="">None free</option>'}</select></label>${fld("Pickup place", "from")}${fld("Destination", "to")}${GO}<button class="btn" type="submit">Dispatch</button></div></form></div><div class="card">${T(
      ["Ambulance", "Status", "Trip", ""],
      S.amb.map((a, i) => [
        a.id,
        `<span class="pill ${a.st === "Available" ? "s3" : "s2"}">${a.st}</span>`,
        esc(a.trip) || "–",
        a.st === "Available" ? "" : bt("Trip completed", `ambDone(${i})`),
      ]),
    )}</div>`
  );
}
function tasks() {
  var at = S.staff.filter((x) => x.role === "Attendant");
  return (
    H(
      "Attendants",
      "Assign ward helper, patient transport and cleaning jobs to attendants.",
    ) +
    `<div class="card"><form class="grid" onsubmit="return sub(event,'task')">${fld("Task", "txt")}${sel("Type", "type", ["Ward helper", "Patient transport", "Cleaning"])}<label>Assign to<select name="who">${at.map((x) => `<option>${x.name}</option>`).join("")}</select></label>${GO}<button class="btn" type="submit">Assign task</button></div></form></div><div class="card"><h2>Tasks</h2>${
      S.tasks.length
        ? T(
            ["Task", "Type", "Attendant", "Status"],
            S.tasks.map((t, i) => [
              esc(t.txt),
              t.type,
              esc(t.who),
              t.st === "Done"
                ? '<span class="pill s3">Done</span>'
                : bt("Mark done", `taskDone(${i})`),
            ]),
          )
        : empty("No tasks yet.")
    }</div>`
  );
}
function portal() {
  var h =
    H(
      "Patient portal",
      "Patients check their visit, prescription, lab reports and bill with their ID and phone number.",
    ) +
    `<div class="card"><form class="grid" onsubmit="return sub(event,'portal')">${fld("Patient ID", "id")}${fld("Phone number", "ph", "tel")}${GO}<button class="btn" type="submit">View my records</button></div></form><p class="hint">Demo: LL-1001 and 9000000000.</p></div>`;
  var p = S.pp && find(S.pp);
  if (!p) return h;
  var bd = S.beds.find((b) => b.pt === p.num),
    ls = S.lab.filter((l) => l.pid === p.num);
  return (
    h +
    `<div class="card"><h2>${esc(p.name)} <small style="color:var(--mute);font-weight:400">${p.id}</small></h2>${journey(p)}<p>Doctor: ${esc(p.doc)}</p><p>Prescription: ${esc(p.rx) || "Not written yet"}</p><p>Bill: ${p.amount ? "₹" + p.amount + (p.paid ? " (paid)" : " (pending)") : "Not generated yet"}</p><p>Bed: ${bd ? bd.id + " (" + bd.w + ")" : "Not admitted"}</p><h2>Lab reports</h2>${
      ls.length
        ? T(
            ["Test", "Status", "Result"],
            ls.map((l) => [l.test, l.st, esc(l.res) || "–"]),
          )
        : empty("No lab tests.")
    }</div>`
  );
}
function reports() {
  var occ = S.beds.filter((b) => b.pt).length,
    rev = P((p) => p.paid).reduce((a, p) => a + p.amount, 0),
    low = S.inv.filter((i) => i.st <= i.rl).length,
    pr = S.docs.map((d) => [
      d.name,
      P((p) => p.doc.indexOf(d.name) === 0).length,
    ]),
    mx = Math.max(1, ...pr.map((x) => x[1])),
    on = Object.keys(S.att).filter((k) => S.att[k].in && !S.att[k].out).length,
    st = (b, l) => `<div class="stat"><b>${b}</b><span>${l}</span></div>`;
  return (
    H("Reports", "Today’s numbers from every module.") +
    `<div class="stats">${st(S.pts.length, "Patients")}${st("₹" + rev, "Collected")}${st(occ + "/" + S.beds.length, "Beds occupied")}${st(S.lab.filter((l) => l.st !== "Done").length, "Lab tests pending")}${st(low, "Low stock items")}${st(S.trips, "Ambulance trips")}${st(S.tasks.filter((t) => t.st !== "Done").length, "Open tasks")}${st(on, "Staff present")}${st(
      BG.reduce((a, g) => a + cnt(g), 0),
      "Blood units",
    )}</div><div class="card"><h2>Patients per doctor</h2>${bars(pr.map((x) => [x[0], x[1], mx]))}</div><div class="card"><h2>Bed occupancy by ward</h2>${bars(wards.map((w) => [w[0], S.beds.filter((b) => b.w === w[0] && b.pt).length, w[1]]))}</div>`
  );
}
function prescribe(n) {
  var p = find(n),
    t = $("#rx" + n).value.trim();
  if (!t) {
    toast("Enter a prescription first");
    return;
  }
  p.rx = t;
  p.stage = 2;
  say("Prescription for " + p.name + " sent to pharmacy", "Doctor");
  toast("Sent to pharmacy");
  render();
}
function dispense(n) {
  var p = find(n);
  S.inv.forEach(function (i) {
    if (p.rx.toLowerCase().indexOf(i.n.split(" ")[0].toLowerCase()) > -1)
      i.st = Math.max(0, i.st - 10);
  });
  p.amount = 300 + ((p.rx.length % 7) + 2) * 60;
  p.stage = 3;
  say("Medicines dispensed to " + p.name + "; bill created", "Pharmacy");
  toast("Bill sent to billing");
  render();
}
function pay(n) {
  var p = find(n);
  p.paid = true;
  p.stage = 4;
  say("Payment of ₹" + p.amount + " recorded for " + p.name, "Billing");
  toast("Payment recorded");
  render();
}
function render() {
  nav2();
  sheetUp();
  var v = S.view;
  if ((v === "attendance" || v === "admin") && !S.user) {
    S.at = v === "admin" ? "admin" : S.at === "admin" ? "doctor" : S.at;
    $("#main").innerHTML = auth();
    bindAuth();
    return;
  }
  var ad = S.user && S.user.t === "admin";
  if (v === "admin" && !ad) {
    $("#main").innerHTML = H(
      "Admin only",
      "Log out, then sign in with an admin account to manage services.",
    );
    return;
  }
  if (S.off[v] && !ad) {
    $("#main").innerHTML = H(
      "Service closed",
      "The administrator has closed this service for now. Please contact the hospital help desk.",
    );
    return;
  }
  $("#main").innerHTML =
    banner(v) +
    {
      dash: dash2,
      reception: reception,
      appts: appts,
      opd: opd,
      avail: availPage,
      doctor: doctor,
      lab: lab,
      blood: blood,
      pharmacy: pharmacy,
      inv: inv,
      beds: beds,
      ipd: ipd,
      billing: billing,
      amb: amb,
      tasks: tasks,
      staff: staffPg,
      attendance: attendance,
      portal: portal,
      reports: reports,
      activity: activity,
      bot: botPg,
      admin: adminPg,
      modules: modules,
    }[v]();
  var f = $("#regf");
  if (f)
    f.onsubmit = function (e) {
      e.preventDefault();
      var d = new FormData(f);
      if (!d.get("doc")) {
        toast("No doctor is available right now");
        return;
      }
      S.n++;
      var id = "LL-" + String(1000 + S.n);
      var p = {
        num: S.n,
        id: id,
        name: d.get("name"),
        age: d.get("age"),
        g: d.get("g"),
        ph: d.get("ph"),
        doc: d.get("doc"),
        c: d.get("c"),
        stage: 1,
        paid: false,
        amount: 0,
        rx: "",
      };
      S.pts.push(p);
      say("Registered " + p.name + " and issued ID " + id, "Reception");
      say("OPD visit opened for " + p.name, "OPD");
      say(p.name + " added to queue of " + p.doc, "Doctor");
      toast(id + " registered. Added to doctor queue.");
      go("doctor");
    };
}
var seed = function () {
  S.n = 1;
  S.pts.push({
    num: 1,
    id: "LL-1001",
    name: "Sunita Devi",
    age: 46,
    g: "Female",
    ph: "9000000000",
    doc: doctors[0],
    c: "Fever for three days",
    stage: 1,
    paid: false,
    amount: 0,
    rx: "",
  });
  say("Registered Sunita Devi and issued ID LL-1001", "Reception");
  say("OPD visit opened for Sunita Devi", "OPD");
  say("Sunita Devi added to queue of " + doctors[0], "Doctor");
};
seed();
render();

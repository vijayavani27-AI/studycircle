(() => {
  function daysFromNowIso(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function defaultSubjects() {
    return [
      {
        id: "ml",
        name: "Machine Learning Fundamentals",
        examDate: daysFromNowIso(8),
        units: [
          { name: "Unit 1: Supervised Learning & Linear Models", done: true, conf: "mastered" },
          { name: "Unit 2: Decision Trees & Ensembles", done: true, conf: "ok" },
          { name: "Unit 3: Neural Networks & Backpropagation", done: false, conf: "needs" },
          { name: "Unit 4: Unsupervised Clustering & PCA", done: false, conf: "needs" },
          { name: "Unit 5: Model Evaluation & Regularization", done: false, conf: "ok" }
        ]
      },
      {
        id: "dbms",
        name: "Database Management Systems",
        examDate: daysFromNowIso(12),
        units: [
          { name: "Unit 1: ER Modeling & Relational Algebra", done: true, conf: "mastered" },
          { name: "Unit 2: SQL Joins, Views & Indexing", done: true, conf: "ok" },
          { name: "Unit 3: Normalization (1NF to BCNF)", done: false, conf: "needs" },
          { name: "Unit 4: Transactions & Concurrency Control", done: false, conf: "needs" }
        ]
      },
      {
        id: "cn",
        name: "Computer Networks",
        examDate: daysFromNowIso(16),
        units: [
          { name: "Unit 1: OSI & TCP/IP Layers", done: true, conf: "ok" },
          { name: "Unit 2: Subnetting & IPv4/IPv6 Routing", done: false, conf: "needs" },
          { name: "Unit 3: TCP Congestion Control", done: false, conf: "ok" },
          { name: "Unit 4: DNS, HTTP/3 & TLS Basics", done: false, conf: "needs" }
        ]
      }
    ];
  }

  function defaultSessions() {
    const dt = new Date();
    dt.setDate(dt.getDate() + 1);
    dt.setHours(18, 30, 0, 0);
    return [
      {
        id: "s1",
        title: "ML Backpropagation & Gradient Check Walkthrough",
        subject: "Machine Learning Fundamentals",
        datetime: dt.toISOString().slice(0, 16),
        link: "College Library Study Room 2 / Google Meet",
        agenda: [
          "Derive chain rule for 2-layer MLP together",
          "Compare L1 vs L2 regularization on past exam problems",
          "15-minute rapid-fire concept check"
        ]
      }
    ];
  }

  function loadData() {
    try {
      const saved = JSON.parse(localStorage.getItem("sc_state_v1") || "null");
      if (saved && Array.isArray(saved.subjects)) return saved;
    } catch {}
    return {
      subjects: defaultSubjects(),
      sessions: defaultSessions(),
      focusMinutes: 50,
      focusSessions: 2
    };
  }

  let data = loadData();
  function persist() {
    localStorage.setItem("sc_state_v1", JSON.stringify(data));
  }

  function daysUntil(isoDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(isoDate + "T00:00:00");
    return Math.ceil((target - today) / 86400000);
  }

  function renderKpis() {
    const sorted = [...data.subjects].sort((a, b) => daysUntil(a.examDate) - daysUntil(b.examDate));
    const upcoming = sorted.find((s) => daysUntil(s.examDate) >= 0) || sorted[0];
    if (upcoming) {
      const d = daysUntil(upcoming.examDate);
      document.getElementById("kpiNextExam").textContent = d <= 0 ? "Today" : `${d} days`;
      document.getElementById("kpiNextSub").textContent = `${upcoming.name} (${upcoming.examDate})`;
    } else {
      document.getElementById("kpiNextExam").textContent = "—";
      document.getElementById("kpiNextSub").textContent = "Add a subject to begin";
    }

    let totalUnits = 0, doneUnits = 0, needsRev = 0;
    data.subjects.forEach((s) => {
      s.units.forEach((u) => {
        totalUnits++;
        if (u.done) doneUnits++;
        if (u.conf === "needs") needsRev++;
      });
    });

    const pct = totalUnits ? Math.round((doneUnits / totalUnits) * 100) : 0;
    document.getElementById("kpiSyllabusPct").textContent = pct + "%";
    document.getElementById("kpiSyllabusSub").textContent = `${doneUnits} of ${totalUnits} units checked`;
    document.getElementById("kpiNeedsRev").textContent = String(needsRev);
    document.getElementById("kpiFocusMins").textContent = `${data.focusMinutes} min`;
    document.getElementById("kpiFocusSub").textContent = `Across ${data.focusSessions} logged blocks`;
  }

  function renderSubjects() {
    const container = document.getElementById("subjectsContainer");
    container.innerHTML = "";

    const timerSelect = document.getElementById("timerSubjectSelect");
    const prevSel = timerSelect.value;
    timerSelect.innerHTML = "";

    data.subjects.forEach((sub, sIdx) => {
      const opt = document.createElement("option");
      opt.value = sub.id;
      opt.textContent = sub.name;
      timerSelect.appendChild(opt);

      const dLeft = daysUntil(sub.examDate);
      const done = sub.units.filter((u) => u.done).length;
      const pct = sub.units.length ? Math.round((done / sub.units.length) * 100) : 0;

      const box = document.createElement("div");
      box.className = "subject-box";

      const head = document.createElement("div");
      head.className = "subject-head";
      head.innerHTML = `
        <div>
          <div class="subject-title">${sub.name}</div>
          <div class="muted">${done}/${sub.units.length} units done (${pct}%) · Exam: ${sub.examDate}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="exam-badge ${dLeft <= 5 ? "urgent" : ""}">${dLeft <= 0 ? "Exam day" : dLeft + "d left"}</span>
          <button class="btn btn-secondary btn-sm" data-del-sub="${sIdx}" type="button" title="Remove subject">Remove</button>
        </div>
      `;

      const track = document.createElement("div");
      track.className = "prog-track";
      track.innerHTML = `<div class="prog-fill" style="width:${pct}%"></div>`;

      box.append(head, track);

      sub.units.forEach((u, uIdx) => {
        const row = document.createElement("div");
        row.className = "unit-row";

        const left = document.createElement("label");
        left.className = "unit-left";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = u.done;
        cb.addEventListener("change", () => {
          data.subjects[sIdx].units[uIdx].done = cb.checked;
          persist();
          renderAll();
        });
        const span = document.createElement("span");
        span.className = u.done ? "unit-done" : "";
        span.textContent = u.name;
        left.append(cb, span);

        const sel = document.createElement("select");
        sel.className = `conf-select conf-${u.conf}`;
        sel.innerHTML = `
          <option value="needs" ${u.conf === "needs" ? "selected" : ""}>Needs Revision</option>
          <option value="ok" ${u.conf === "ok" ? "selected" : ""}>Comfortable</option>
          <option value="mastered" ${u.conf === "mastered" ? "selected" : ""}>Mastered</option>
        `;
        sel.addEventListener("change", () => {
          data.subjects[sIdx].units[uIdx].conf = sel.value;
          persist();
          renderAll();
        });

        row.append(left, sel);
        box.appendChild(row);
      });

      container.appendChild(box);
    });

    if (prevSel && [...timerSelect.options].some((o) => o.value === prevSel)) {
      timerSelect.value = prevSel;
    }

    container.querySelectorAll("[data-del-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-del-sub"));
        data.subjects.splice(idx, 1);
        persist();
        renderAll();
      });
    });
  }

  function renderRevisionPlan() {
    const hrsPerDay = Number(document.getElementById("dailyHoursSelect").value || 3);
    const listEl = document.getElementById("revisionPlanList");
    listEl.innerHTML = "";

    const tasks = [];
    data.subjects.forEach((sub) => {
      const d = Math.max(1, daysUntil(sub.examDate));
      const urgency = 10 / d;
      sub.units.forEach((u) => {
        if (u.done && u.conf === "mastered") return;
        const confW = u.conf === "needs" ? 3.0 : u.conf === "ok" ? 1.5 : 0.6;
        const doneW = u.done ? 0.7 : 1.25;
        tasks.push({
          subject: sub.name,
          unit: u.name,
          conf: u.conf,
          score: urgency * confW * doneW,
          estHours: u.conf === "needs" ? 1.5 : 1.0
        });
      });
    });
    tasks.sort((a, b) => b.score - a.score);

    if (tasks.length === 0) {
      listEl.innerHTML = '<div class="plan-day">All units are checked off and mastered! Great position for final mock tests.</div>';
      return;
    }

    const slotsPerDay = Math.max(1, Math.floor(hrsPerDay / 1.0));
    let cursor = 0;
    for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
      const dt = new Date();
      dt.setDate(dt.getDate() + dayOffset);
      const dayLabel = dayOffset === 0 ? "Today" : dayOffset === 1 ? "Tomorrow" : dt.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });

      const picked = [];
      let usedHrs = 0;
      while (cursor < tasks.length && picked.length < slotsPerDay && usedHrs + 0.5 <= hrsPerDay) {
        picked.push(tasks[cursor]);
        usedHrs += tasks[cursor].estHours;
        cursor++;
      }
      if (picked.length === 0) break;

      const box = document.createElement("div");
      box.className = "plan-day";
      box.innerHTML = `
        <div class="plan-day-head"><span>${dayLabel}</span><span>~${usedHrs.toFixed(1)} hrs</span></div>
        ${picked.map((t) => `<div class="plan-item">• <strong>${t.subject}:</strong> ${t.unit} (${t.conf === "needs" ? "High priority" : "Review"})</div>`).join("")}
      `;
      listEl.appendChild(box);
    }
  }

  function makeIcs(sess) {
    const start = new Date(sess.datetime);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const desc = (sess.agenda || []).join("\\n");
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//StudyCircle//Student Study Planner//EN",
      "BEGIN:VEVENT",
      "DTSTART:" + fmt(start),
      "DTEND:" + fmt(end),
      "SUMMARY:" + sess.title + " (" + sess.subject + ")",
      "LOCATION:" + sess.link,
      "DESCRIPTION:" + desc,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
  }

  function renderSessions() {
    const el = document.getElementById("sessionsList");
    el.innerHTML = "";
    if (data.sessions.length === 0) {
      el.innerHTML = '<p class="muted">No peer study sessions planned yet. Create one on the left to generate a calendar invite.</p>';
      return;
    }

    data.sessions.forEach((sess, idx) => {
      const card = document.createElement("div");
      card.className = "session-card";
      const niceDate = sess.datetime ? new Date(sess.datetime).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "TBD";
      card.innerHTML = `
        <div class="session-head">
          <strong>${sess.title}</strong>
          <span class="muted">${niceDate}</span>
        </div>
        <div class="muted">${sess.subject} · ${sess.link}</div>
        <ul class="session-agenda">
          ${(sess.agenda || []).map((a) => `<li>${a}</li>`).join("")}
        </ul>
      `;

      const actions = document.createElement("div");
      actions.className = "session-actions";

      const icsBtn = document.createElement("button");
      icsBtn.className = "btn btn-primary btn-sm";
      icsBtn.type = "button";
      icsBtn.textContent = "Download .ics";
      icsBtn.addEventListener("click", () => {
        const blob = new Blob([makeIcs(sess)], { type: "text/calendar;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "studycircle-session.ics";
        a.click();
      });

      const copyBtn = document.createElement("button");
      copyBtn.className = "btn btn-secondary btn-sm";
      copyBtn.type = "button";
      copyBtn.textContent = "Copy Group Invite";
      copyBtn.addEventListener("click", async () => {
        const text = `StudyCircle Session: ${sess.title}\nSubject: ${sess.subject}\nWhen: ${niceDate}\nWhere: ${sess.link}\nAgenda:\n${(sess.agenda || []).map((a, i) => `${i + 1}. ${a}`).join("\n")}`;
        try { await navigator.clipboard.writeText(text); copyBtn.textContent = "Copied!"; }
        catch { copyBtn.textContent = "Invite Ready"; }
        setTimeout(() => { copyBtn.textContent = "Copy Group Invite"; }, 2000);
      });

      const delBtn = document.createElement("button");
      delBtn.className = "btn btn-secondary btn-sm";
      delBtn.type = "button";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        data.sessions.splice(idx, 1);
        persist();
        renderSessions();
      });

      actions.append(icsBtn, copyBtn, delBtn);
      card.appendChild(actions);
      el.appendChild(card);
    });
  }

  function renderAll() {
    renderKpis();
    renderSubjects();
    renderRevisionPlan();
    renderSessions();
  }

  let timerMins = 25;
  let secondsLeft = 25 * 60;
  let timerId = null;

  function updateTimerDisplay() {
    const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const s = String(secondsLeft % 60).padStart(2, "0");
    document.getElementById("timerDisplay").textContent = `${m}:${s}`;
  }

  document.querySelectorAll(".pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      clearInterval(timerId);
      timerId = null;
      timerMins = Number(btn.dataset.mins);
      secondsLeft = timerMins * 60;
      document.getElementById("timerStartBtn").textContent = "Start Focus";
      document.getElementById("timerLogBtn").textContent = `Log +${timerMins}m Now`;
      updateTimerDisplay();
    });
  });

  document.getElementById("timerStartBtn").addEventListener("click", () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      document.getElementById("timerStartBtn").textContent = "Resume Focus";
      document.getElementById("timerStatus").textContent = "Paused.";
      return;
    }
    document.getElementById("timerStartBtn").textContent = "Pause";
    document.getElementById("timerStatus").textContent = "Focus session in progress...";
    timerId = setInterval(() => {
      secondsLeft--;
      updateTimerDisplay();
      if (secondsLeft <= 0) {
        clearInterval(timerId);
        timerId = null;
        data.focusMinutes += timerMins;
        data.focusSessions += 1;
        persist();
        renderKpis();
        secondsLeft = timerMins * 60;
        updateTimerDisplay();
        document.getElementById("timerStartBtn").textContent = "Start Focus";
        document.getElementById("timerStatus").textContent = `Completed and logged +${timerMins} min!`;
      }
    }, 1000);
  });

  document.getElementById("timerResetBtn").addEventListener("click", () => {
    clearInterval(timerId);
    timerId = null;
    secondsLeft = timerMins * 60;
    updateTimerDisplay();
    document.getElementById("timerStartBtn").textContent = "Start Focus";
    document.getElementById("timerStatus").textContent = "Timer reset.";
  });

  document.getElementById("timerLogBtn").addEventListener("click", () => {
    data.focusMinutes += timerMins;
    data.focusSessions += 1;
    persist();
    renderKpis();
    document.getElementById("timerStatus").textContent = `Logged +${timerMins} min to your study log.`;
  });

  const addForm = document.getElementById("addSubjectForm");
  document.getElementById("toggleAddSubjectBtn").addEventListener("click", () => {
    addForm.classList.toggle("hidden");
    if (!document.getElementById("newSubDate").value) {
      document.getElementById("newSubDate").value = daysFromNowIso(10);
    }
  });
  document.getElementById("cancelAddSubjectBtn").addEventListener("click", () => addForm.classList.add("hidden"));

  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("newSubName").value.trim();
    const examDate = document.getElementById("newSubDate").value;
    const rawUnits = document.getElementById("newSubUnits").value.split(",").map((s) => s.trim()).filter(Boolean);
    if (!name || !examDate || rawUnits.length === 0) return;
    data.subjects.push({
      id: "sub-" + Date.now(),
      name,
      examDate,
      units: rawUnits.map((u) => ({ name: u, done: false, conf: "needs" }))
    });
    persist();
    addForm.reset();
    addForm.classList.add("hidden");
    renderAll();
  });

  document.getElementById("dailyHoursSelect").addEventListener("change", renderRevisionPlan);

  document.getElementById("sessionForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const agenda = document.getElementById("sessAgenda").value.split("\n").map((s) => s.trim()).filter(Boolean);
    data.sessions.unshift({
      id: "sess-" + Date.now(),
      title: document.getElementById("sessTitle").value.trim(),
      subject: document.getElementById("sessSubject").value.trim(),
      datetime: document.getElementById("sessDatetime").value,
      link: document.getElementById("sessLink").value.trim(),
      agenda: agenda.length ? agenda : ["Review key concepts & solve practice questions"]
    });
    persist();
    e.target.reset();
    renderSessions();
  });

  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "studycircle-backup.json";
    a.click();
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    data = { subjects: defaultSubjects(), sessions: defaultSessions(), focusMinutes: 50, focusSessions: 2 };
    persist();
    renderAll();
  });

  renderAll();
  updateTimerDisplay();
})();

// ========================================
// CODESTAR LEARNING PLATFORM
// Separate course pages + separate study pages
// ========================================

let courses = {};

const STORAGE_KEY = "codestar-learning-v2";
let progress = readProgress();
let toastTimer;

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const normalized = {};
    // Support both the older { course: { completed: [...] } } format
    // and the current { course: [...] } format so earlier progress is kept.
    Object.entries(saved || {}).forEach(([courseId, value]) => {
      const list = Array.isArray(value) ? value : value && Array.isArray(value.completed) ? value.completed : [];
      normalized[courseId] = [...new Set(list.filter(Number.isInteger))];
    });
    return normalized;
  } catch (error) { return {}; }
}
function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
  catch (error) { showToast("Your browser could not save progress. Check browser storage settings."); }
}
function courseProgress(courseId) {
  const course = courses[courseId];
  if (!course) return 0;
  const done = Array.isArray(progress[courseId]) ? progress[courseId] : [];
  return Math.round(done.length / course.lessons.length * 100);
}
function isLessonDone(courseId, index) {
  return Array.isArray(progress[courseId]) && progress[courseId].includes(index);
}
function markLessonDone(courseId, index) {
  if (!Array.isArray(progress[courseId])) progress[courseId] = [];
  if (!progress[courseId].includes(index)) progress[courseId].push(index);
  progress[courseId].sort((a, b) => a - b);
  saveProgress();
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function getParams() { return new URLSearchParams(window.location.search); }
function courseURL(id) { return `course.html?course=${encodeURIComponent(id)}`; }
function studyURL(id, index) { return `study.html?course=${encodeURIComponent(id)}&lesson=${index}`; }
async function loadCoursesFromData() {
  const index = await loadCourseIndex();
  if (!index || !Array.isArray(index.courses)) {
    throw new Error("Course index does not contain a courses list.");
  }

  courses = Object.fromEntries(index.courses.map(metadata => [metadata.id, metadata]));
  const courseId = getParams().get("course");
  const metadata = index.courses.find(course => course.id === courseId);
  if (metadata) {
    const data = await loadCourseData(metadata.jsonFile);
    if (!data.course || data.course.id !== metadata.id || !Array.isArray(data.lessons)) {
      throw new Error(`Course data is incomplete or does not match "${metadata.id}".`);
    }
    courses[metadata.id] = {
      ...metadata,
      ...data.course,
      lessons: data.lessons.map(lesson => [lesson.title, lesson.description]),
      lessonData: data.lessons
    };
  }
  return index.courses;
}

function renderIndexPage(courseIndex) {
  const grid = document.getElementById("courseGrid");
  if (!grid) return;

  grid.innerHTML = courseIndex.map(({ id }) => {
    const course = courses[id];
    return `<article class="course-card">
      <div class="icon" aria-hidden="true">${escapeHTML(course.icon)}</div>
      <h3>${escapeHTML(course.title)}</h3>
      <p>${escapeHTML(course.description)}</p>
      <span class="tag">${course.lessonCount} lessons</span>
      <a class="btn btn-primary btn-small" href="${courseURL(id)}">View lessons →</a>
    </article>`;
  }).join("");

  const courseCount = document.getElementById("courseCount");
  const lessonCount = document.getElementById("lessonCount");
  if (courseCount) courseCount.textContent = String(courseIndex.length);
  if (lessonCount) {
    lessonCount.textContent = String(courseIndex.reduce((total, course) => total + course.lessonCount, 0));
  }
}

// ========================================
// COURSE PAGE
// ========================================
function renderCoursePage() {
  const root = document.getElementById("coursePageContent");
  if (!root) return;
  const courseId = getParams().get("course");
  const course = courses[courseId];
  if (!course) {
    root.innerHTML = `<section class="page-panel"><h1>Course not found</h1><p>The course link may be incorrect. Return to the home page and choose a course.</p><a class="btn btn-primary" href="index.html#courses">Browse courses</a></section>`;
    return;
  }
  const doneCount = Array.isArray(progress[courseId]) ? progress[courseId].length : 0;
  const percent = courseProgress(courseId);
  const firstIncomplete = course.lessons.findIndex((_, i) => !isLessonDone(courseId, i));
  root.innerHTML = `
    <section class="course-page-heading">
      <a class="back-link" href="index.html#courses">← All courses</a>
      <div class="course-heading-icon">${course.icon}</div>
      <p class="eyebrow">CODESTAR LEARNING PATH</p>
      <h1>${escapeHTML(course.title)}</h1>
      <p>${escapeHTML(course.description)}</p>
      <div class="course-page-stats"><span>${course.lessons.length} lessons</span><span>${doneCount} completed</span><span>${percent}% progress</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div>
      <button class="btn btn-primary" id="continueCourse">${firstIncomplete === -1 ? "Review course" : doneCount ? "Continue studying" : "Start studying"} →</button>
    </section>
    <section class="page-panel">
      <div class="section-title left-title"><h2>Course curriculum</h2><p>All lessons are listed below. Open any lesson to read the notes, follow the study plan, practise, and find video resources.</p></div>
      <div class="course-lesson-list">
        ${course.lessons.map((lesson, i) => {
          const done = isLessonDone(courseId, i);
          return `<article class="course-lesson-card">
            <div class="lesson-number ${done ? "is-done" : ""}">${done ? "✓" : String(i + 1).padStart(2, "0")}</div>
            <div class="course-lesson-info"><h3>${escapeHTML(lesson[0])}</h3><p>${escapeHTML(lesson[1])}</p><span class="lesson-status ${done ? "status-done" : ""}">${done ? "Completed · available to review" : "Not started"}</span></div>
            <a class="btn ${done ? "btn-secondary" : "btn-primary"} btn-small" href="${studyURL(courseId, i)}">${done ? "Review lesson" : "Start lesson"} →</a>
          </article>`;
        }).join("")}
      </div>
    </section>`;
  document.getElementById("continueCourse").addEventListener("click", () => {
    const index = firstIncomplete === -1 ? 0 : firstIncomplete;
    window.location.href = studyURL(courseId, index);
  });
}

// ========================================
// STUDY PAGE
// ========================================
function renderStudyPage() {
  const root = document.getElementById("studyPageContent");
  if (!root) return;
  const params = getParams();
  const courseId = params.get("course");
  const index = Number(params.get("lesson"));
  const course = courses[courseId];
  if (!course || !Number.isInteger(index) || index < 0 || index >= (course?.lessons.length || 0)) {
    root.innerHTML = `<section class="page-panel"><h1>Lesson not found</h1><p>Return to the course page and select a lesson.</p><a class="btn btn-primary" href="index.html#courses">Browse courses</a></section>`;
    return;
  }
  const lesson = course.lessonData[index];
  const completed = isLessonDone(courseId, index);
  const answerKey = `codestar-notes-${courseId}-${index}`;
  const previous = index > 0 ? `<a class="btn btn-secondary" href="${studyURL(courseId, index - 1)}">← Previous lesson</a>` : `<span></span>`;
  const next = index < course.lessons.length - 1 ? `<a class="btn btn-secondary" href="${studyURL(courseId, index + 1)}">Next lesson →</a>` : `<a class="btn btn-secondary" href="${courseURL(courseId)}">Back to course</a>`;
  root.innerHTML = `
    <article class="study-page-standalone">
      <a class="back-link" href="${courseURL(courseId)}">← Back to ${escapeHTML(course.title)} lessons</a>
      <div class="study-page-top"><span>${course.icon} ${escapeHTML(course.title)}</span><span>Lesson ${index + 1} of ${course.lessons.length}</span></div>
      <h1>${escapeHTML(lesson.title)}</h1>
      <p class="study-intro">${escapeHTML(lesson.description)}</p>
      <div class="study-progress-label"><span>Course progress</span><strong>${courseProgress(courseId)}%</strong></div>
      <div class="progress-track"><div class="progress-fill" style="width:${courseProgress(courseId)}%"></div></div>
      ${renderLessonFromJSON(lesson)}
      <section class="study-section practice-box">
        <label for="studentNotes">Your answers and study notes</label>
        <textarea id="studentNotes" rows="8" placeholder="Write your answer here. Your notes are saved automatically on this device..."></textarea>
        <p class="study-caption" id="saveStatus" role="status">Your notes and assignment answers are saved automatically in this browser.</p>
      </section>

      <div class="study-actions"><button class="btn ${completed ? "btn-secondary" : "btn-primary"}" id="markComplete">${completed ? "✓ Lesson completed" : "Mark lesson complete"}</button></div>
      <div class="study-navigation">${previous}${next}</div>
    </article>`;

  const textarea = document.getElementById("studentNotes");
  const status = document.getElementById("saveStatus");
  try { textarea.value = localStorage.getItem(answerKey) || ""; } catch (error) { status.textContent = "Browser storage is unavailable; copy your notes somewhere safe."; }
  textarea.addEventListener("input", () => {
    try { localStorage.setItem(answerKey, textarea.value); status.textContent = "✓ Notes saved on this device."; }
    catch (error) { status.textContent = "Could not save notes. Please copy them somewhere safe."; }
  });
  root.querySelectorAll("textarea[data-question-id]").forEach(answer => {
    const storageKey = `${answerKey}-${answer.dataset.questionId}`;
    try { answer.value = localStorage.getItem(storageKey) || ""; }
    catch (error) { status.textContent = "Browser storage is unavailable; copy your notes and answers somewhere safe."; }
    answer.addEventListener("input", () => {
      try {
        localStorage.setItem(storageKey, answer.value);
        status.textContent = "✓ Notes and assignment answers saved on this device.";
      } catch (error) {
        status.textContent = "Could not save notes or answers. Please copy them somewhere safe.";
      }
    });
  });
  document.getElementById("markComplete").addEventListener("click", () => {
    markLessonDone(courseId, index);
    showToast("Lesson marked complete. Your progress has been saved.");
    const button = document.getElementById("markComplete");
    button.textContent = "✓ Lesson completed";
    button.classList.remove("btn-primary");
    button.classList.add("btn-secondary");
    if (index < course.lessons.length - 1) {
      window.location.href = studyURL(courseId, index + 1);
    } else {
      window.location.href = courseURL(courseId);
    }
  });
}

// ========================================
// SHARED NAVIGATION AND PAGE STARTUP
// ========================================
function setupNavigation() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");
  const overlay = document.getElementById("mobileMenuOverlay");
  if (toggle && nav) {
    const closeMenu = () => {
      nav.classList.remove("open");
      if (overlay) overlay.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "☰ Menu";
    };

    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
      if (overlay) overlay.classList.toggle("open", !open);
      toggle.textContent = open ? "☰ Menu" : "× Close";
    });
    if (overlay) overlay.addEventListener("click", closeMenu);
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu();
    });
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
}

function showCourseLoadError(error) {
  console.error("Could not load CodeStar course data.", error);
  const message = window.location.protocol === "file:"
    ? "Run a local web server in this project folder (for example: python -m http.server 8000), then open http://localhost:8000."
    : "Check the JSON files in js/data and reload the page.";
  const content = `<section class="page-panel"><h1>Course data could not be loaded</h1><p>${message}</p></section>`;
  ["courseGrid", "coursePageContent", "studyPageContent"].forEach(id => {
    const root = document.getElementById(id);
    if (root) root.innerHTML = content;
  });
}

async function initializeCoursePages() {
  setupNavigation();
  try {
    const courseIndex = await loadCoursesFromData();
    renderIndexPage(courseIndex);
    renderCoursePage();
    renderStudyPage();
  } catch (error) {
    showCourseLoadError(error);
  }
}

initializeCoursePages();

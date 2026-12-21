// CodeStar course data loader
// Use a local server (for example: python -m http.server 8000), not file://.
async function loadCourseIndex() {
  const response = await fetch("js/data/courses.json");
  if (!response.ok) throw new Error(`Could not load courses.json: ${response.status}`);
  return response.json();
}

async function loadCourseData(file) {
  if (typeof file !== "string" || !/^[\w-]+\.json$/.test(file)) {
    throw new Error(`Invalid course data filename: ${file}`);
  }
  const response = await fetch(`js/data/${file}`);
  if (!response.ok) throw new Error(`Could not load ${file}: ${response.status}`);
  return response.json();
}

function renderLessonFromJSON(lesson) {
  return `
    <section class="study-section lesson-plan">
      <h2>Lesson plan · ${lesson.estimatedMinutes} minutes</h2>
      <h3>Learning objectives</h3>
      <ul>${lesson.learningObjectives.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
      <ol>${lesson.lessonPlan.map(step => `<li><strong>${escapeHTML(step.step)} (${step.minutes} min):</strong> ${escapeHTML(step.instruction)}</li>`).join("")}</ol>
    </section>
    <section class="study-section">
      <h2>Lesson concepts</h2>
      ${lesson.concepts.map(item => `<h3>${escapeHTML(item.heading)}</h3><p>${escapeHTML(item.explanation)}</p>`).join("")}
    </section>
    <section class="study-section">
      <h2>Real-world example: ${escapeHTML(lesson.realWorldExample.title)}</h2>
        <p>${escapeHTML(lesson.realWorldExample.scenario)}</p>
        <p>${escapeHTML(lesson.realWorldExample.takeaway)}</p>
    </section>
    <section class="study-section">
      <h2>Example</h2>
      <pre class="study-code"><code>${escapeHTML(lesson.codeExample.code)}</code></pre>
      <p>${escapeHTML(lesson.codeExample.explanation)}</p>
    </section>
    <section class="study-section">
      <h2>Important points</h2>
      <ul>${lesson.importantPoints.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
    </section>
    <section class="study-section">
      <h2>Vocabulary</h2>
      <ul>${lesson.vocabulary.map(item => `<li><strong>${escapeHTML(item.term)}:</strong> ${escapeHTML(item.definition)}</li>`).join("")}</ul>
    </section>
    <section class="study-section practice-box">
      <h2>${escapeHTML(lesson.practiceActivity.title)}</h2>
      <p>${escapeHTML(lesson.practiceActivity.instructions)}</p>
      <ul>${lesson.practiceActivity.submissionChecklist.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
    </section>
    <section class="study-section review-check">
      <h2>Review questions</h2>
      <ol>${lesson.reviewQuestions.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ol>
    </section>
    <section class="study-section video-section">
      <h2>Lesson resources</h2>
      <div class="video-resource-grid">
        ${lesson.resources.map(resource => {
          const href = resource.type === "youtube-search"
            ? `https://www.youtube.com/results?search_query=${encodeURIComponent(resource.query)}`
            : resource.url;
          return `<a class="video-resource-card" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">
            <strong>${escapeHTML(resource.label)}</strong><span aria-hidden="true"> ↗</span>
          </a>`;
        }).join("")}
      </div>
    </section>
    <section class="study-section assignment-section">
      <h2>${escapeHTML(lesson.assignment.title)}</h2>
      <p>${escapeHTML(lesson.assignment.instructions)}</p>
      ${lesson.assignment.questions.map(item => `
        <article class="assignment-question">
          <p><strong>Question ${item.number} (${item.marks} marks)</strong></p>
          <p>${escapeHTML(item.question)}</p>
          <textarea rows="4" data-question-id="${escapeHTML(item.id)}" aria-label="Answer for question ${item.number}" placeholder="Write your answer..."></textarea>
        </article>`).join("")}
    </section>`;
}
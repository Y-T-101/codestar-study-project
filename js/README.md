# CodeStar course JSON package

## Included content

- `data/courses.json`: course index and JSON filenames.
- `data/html-css.json`: 15 HTML & CSS lessons and 150 assignment questions.
- `data/python.json`: 15 Python lessons and 150 assignment questions.
- `data/ai-prompt-engineering.json`: 15 AI Prompt Engineering lessons and 150 assignment questions.
- `data/wifi-auditing.json`: 15 WiFi Auditing lessons and 150 assignment questions.
- `js/course-data-loader.js`: a starter loader and lesson/assignment renderer.

Total: 60 lessons and 600 assignment questions. Each lesson contains 10 questions in its own assignment object.

## Folder placement

Keep `course-data-loader.js` and `script.js` in `js/`. Keep the course JSON files in `js/data/`; the pages load them from there.

## Important: run through a local server

Because the loader uses `fetch()`, do not open the project by double-clicking `index.html` with a `file://` URL. Open a terminal in the project folder and run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Loading a course

```js
const courseIndex = await loadCourseIndex();
const pythonCourse = courseIndex.courses.find(course => course.id === 'python');
const courseData = await loadCourseData(pythonCourse.jsonFile);
const lesson = courseData.lessons[0];
console.log(lesson.title);
console.log(lesson.assignment.questions);
```

Course IDs and JSON filenames are listed in `data/courses.json`.

## Assignment question types

Each lesson has a 10-question assignment containing understanding, key-term, real-world, reasoning, comparison, scenario, error-analysis, practical, teach-back, and reflection questions. Every question includes a mark value and marking guidance.

## Safety note

The WiFi Auditing course is designed for defensive learning and authorized environments only. Its assignments use fictional networks or networks the learner owns or has explicit permission to assess.

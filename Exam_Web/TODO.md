# Course Module — Consolidated Status & TODO

This document groups the Course module work into clear buckets: Completed, In Progress (Partially Completed), and Not Started (Remaining).

## ✅ Completed
- Models (server/src/models/): `Course`, `CourseCard`, `ExerciseQuestion`, `ExerciseAttempt`.
- Controllers (server/src/controllers/courseController.js):
  - `createCourse`, `addCard`, `uploadCardFile`, `addExerciseQuestion`, `getCourse`, `shareCourse`, `evaluateExercise`.
  - New: `reorderCards`, `updateCard`, `deleteCard` (with cascade delete of exercise questions).
- Routes (server/src/routes/course.js): mounted under `/api/course` with all endpoints:
  - `POST /create`
  - `POST /card/add`
  - `POST /card/upload-file` (uses strict whitelist & 20MB limit via `uploadCourseFiles`)
  - `POST /card/exercise/add-question`
  - `PATCH /card/reorder`
  - `PUT /card/:cardId`
  - `DELETE /card/:cardId`
  - `GET /:courseId`
  - `PATCH /share-course`
  - `POST /exercise/evaluate`
- Middleware:
  - Validation (server/src/middleware/validators/courseValidators.js) applied to create/add/reorder/update/delete/question endpoints.
  - Upload security hardening (server/src/middleware/uploadCourseFiles.js): strict MIME/extension whitelist; 20MB max.
- Frontend (teacher) `client/src/pages/teacher/ManageCourses.jsx`:
  - Create course, add text/file/exercise cards, add MCQ questions (multiple correct + marks).
  - Share to classes (multi-select), refresh, list cards.
  - Reorder (move up/down) with "Save Order" to persist.
  - Update (title/content for text) and Delete card actions wired to backend.
- Frontend (student) `client/src/pages/student/CourseViewer.jsx`:
  - Route `/student/course/:courseId` (wired in `App.jsx`).
  - Renders text/file/exercise cards; submit exercise to evaluate API and shows summary.

## 🟡 In Progress (Partially Completed)
- Validation coverage is added for core flows; expand messages and edge cases as needed.
- Upload handling hardened for Course uploads; consider centralizing policies for all uploads.

## ❌ Not Started (Remaining)
- Testing
  - Unit & integration tests for course controllers/routes (Jest + Supertest + mongodb-memory-server).
  - E2E tests for ManageCourses and CourseViewer flows (Playwright).
- Optional UX/DevEx
  - True drag & drop reorder (react-beautiful-dnd) replacing move up/down.
  - Postman collection (JSON) for all Course endpoints.
  - ER diagram for Course module.
- Performance & Security
  - Additional indexes review (courseId+order; cardId; createdBy) and load testing.
  - Further hardening for uploads (server-side MIME probing extensions if needed, scan integration if required).

## 🎯 Next Actions
1) Add unit + integration tests for create/add/reorder/update/delete/question/evaluate.
2) Add Playwright E2E for: create course → add cards → reorder → student evaluate.
3) Optional: implement drag & drop reorder UX; keep same reorder API.
4) Prepare Postman collection and ER diagram.
5) Review indexes and run a quick performance check on large courses.
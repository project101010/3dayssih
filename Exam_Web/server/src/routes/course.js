import express from 'express';
import { authenticate, requireTeacher } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import uploadCourseFiles from '../middleware/uploadCourseFiles.js';
import {
  validateCreateCourse,
  validateAddCard,
  validateAddExerciseQuestion,
  validateReorderCards,
  validateUpdateCard,
  validateDeleteCard,
} from '../middleware/courseValidators.js';
import {
  createCourse,
  addCard,
  uploadCardFile,
  addExerciseQuestion,
  getCourse,
  shareCourse,
  evaluateExercise,
  reorderCards,
  updateCard,
  deleteCard,
  getMyCourses,
  updateCourse,
  deleteCourse,
} from '../controllers/courseController.js';

const router = express.Router();

// Course creation
router.post('/create', authenticate, requireTeacher, validateCreateCourse, createCourse);

// List my courses
router.get('/mine', authenticate, requireTeacher, getMyCourses);

// Update a course
router.put('/:courseId', authenticate, requireTeacher, updateCourse);

// Delete a course
router.delete('/:courseId', authenticate, requireTeacher, deleteCourse);

// Add card to a course
router.post('/card/add', authenticate, requireTeacher, validateAddCard, addCard);

// Upload file for a card (strict whitelist + 20MB limit)
router.post('/card/upload-file', authenticate, requireTeacher, uploadCourseFiles.single('file'), uploadCardFile);

// Add exercise question to an exercise-type card
router.post('/card/exercise/add-question', authenticate, requireTeacher, validateAddExerciseQuestion, addExerciseQuestion);

// Reorder cards
router.patch('/card/reorder', authenticate, requireTeacher, validateReorderCards, reorderCards);

// Update a card
router.put('/card/:cardId', authenticate, requireTeacher, validateUpdateCard, updateCard);

// Delete a card
router.delete('/card/:cardId', authenticate, requireTeacher, validateDeleteCard, deleteCard);

// Get a course with populated cards and questions
router.get('/:courseId', authenticate, getCourse);

// Share course to classes
router.patch('/share-course', authenticate, requireTeacher, shareCourse);

// Evaluate exercise (student answers)
router.post('/exercise/evaluate', authenticate, evaluateExercise);

export default router;

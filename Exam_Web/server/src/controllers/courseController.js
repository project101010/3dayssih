import mongoose from 'mongoose';
import Course from '../models/Course.js';
import ExerciseQuestion from '../models/ExerciseQuestion.js';
import ExerciseAttempt from '../models/ExerciseAttempt.js';

/**
 * Create course
 */
export const createCourse = async (req, res) => {
  try {
    const { title, description = '', classAssigned = [] } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const course = await Course.create({
      title,
      description,
      classAssigned,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course,
    });
  } catch (err) {
    console.error('❌ createCourse Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create course' });
  }
};

/**
 * Delete a course and cascade delete cards, questions, and attempts
 */
export const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    // collect embedded card ids and remove related questions and attempts
    const cardIds = course.cards.map((c) => c._id);
    if (cardIds.length) {
      await ExerciseQuestion.deleteMany({ cardId: { $in: cardIds } });
      await ExerciseAttempt.deleteMany({ cardId: { $in: cardIds } });
    }

    await Course.findByIdAndDelete(courseId);

    return res.status(200).json({ success: true, message: 'Course deleted' });
  } catch (err) {
    console.error('❌ deleteCourse Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete course' });
  }
};

/**
 * List courses created by current teacher
 */
export const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, message: 'Courses fetched', data: courses });
  } catch (err) {
    console.error('❌ getMyCourses Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch courses' });
  }
};

/**
 * Update course (title/description/classAssigned)
 */
export const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, classAssigned } = req.body;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    if (title != null && String(title).trim()) course.title = title;
    if (description != null) course.description = description;
    if (Array.isArray(classAssigned)) course.classAssigned = classAssigned;

    await course.save();
    return res.status(200).json({ success: true, message: 'Course updated', data: course });
  } catch (err) {
    console.error('❌ updateCourse Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update course' });
  }
};

/**
 * Add card (text / file / exercise)
 */
export const addCard = async (req, res) => {
  try {
    const { courseId, type, title, content = '', fileUrl = '', order } = req.body;

    if (!courseId || !type || !title?.trim()) {
      return res.status(400).json({ success: false, message: 'courseId, type and title are required' });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    // prevent duplicate title inside same course
    const duplicate = course.cards.find((c) => c.title === title);
    if (duplicate) {
      return res.status(400).json({ success: false, message: 'A card with this title already exists in this course' });
    }

    if (type === 'text' && !content.trim()) {
      return res.status(400).json({ success: false, message: 'Content required for text card' });
    }

    // determine order from existing embedded cards
    const lastCard = course.cards.reduce((acc, c) => (c.order > acc ? c.order : acc), -1);
    const newOrder = typeof order === 'number' ? order : lastCard + 1;

    const newCard = {
      _id: new mongoose.Types.ObjectId(),
      type,
      title,
      content,
      fileUrl,
      order: newOrder,
      questions: [],
    };

    course.cards.push(newCard);
    await course.save();

    const added = course.cards.id(newCard._id);
    return res.status(201).json({ success: true, message: 'Card added', data: added });
  } catch (err) {
    console.error('❌ addCard Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to add card' });
  }
};

/**
 * Upload file for a card
 */
export const uploadCardFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    // multer-storage-cloudinary v4 sets file.path to the secure URL
    const fileUrl = req.file.path || req.file.secure_url || req.file.url;

    return res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: { fileUrl, mimetype: req.file.mimetype },
    });
  } catch (err) {
    console.error('❌ File upload error', err);
    return res.status(500).json({ success: false, message: 'Failed to upload file' });
  }
};

/**
 * Reorder cards (drag/drop reorder)
 */
export const reorderCards = async (req, res) => {
  try {
    const { courseId, orderedCardIds } = req.body;

    if (!courseId || !Array.isArray(orderedCardIds) || orderedCardIds.length === 0) {
      return res.status(400).json({ success: false, message: 'courseId and orderedCardIds required' });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    // Update order for embedded cards
    orderedCardIds.forEach((cardId, index) => {
      const card = course.cards.id(cardId);
      if (card) card.order = index;
    });

    await course.save();

    return res.status(200).json({ success: true, message: 'Order updated' });
  } catch (err) {
    console.error('❌ reorderCards Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to reorder cards' });
  }
};

/**
 * Update card (title/content/file replacement)
 */
export const updateCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const { title, content, fileUrl } = req.body;

    // find the course that contains this card
    const course = await Course.findOne({ 'cards._id': cardId });
    if (!course) return res.status(404).json({ success: false, message: 'Card not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const card = course.cards.id(cardId);
    if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

    if (title?.trim()) card.title = title;
    if (content !== undefined) card.content = content;
    if (fileUrl?.trim()) card.fileUrl = fileUrl;

    await course.save();

    return res.status(200).json({ success: true, message: 'Card updated', data: card });
  } catch (err) {
    console.error('❌ updateCard Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update card' });
  }
};

/**
 * Delete card
 */
export const deleteCard = async (req, res) => {
  try {
    const { cardId } = req.params;

    // find course containing the card
    const course = await Course.findOne({ 'cards._id': cardId });
    if (!course) return res.status(404).json({ success: false, message: 'Card not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const card = course.cards.id(cardId);
    if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

    // remove related exercise questions & attempts
    if (card.type === 'exercise') {
      await ExerciseQuestion.deleteMany({ cardId });
      await ExerciseAttempt.deleteMany({ cardId });
    } else {
      await ExerciseAttempt.deleteMany({ cardId });
    }

    // remove subdocument and save
    card.remove();
    await course.save();

    return res.status(200).json({ success: true, message: 'Card deleted' });
  } catch (err) {
    console.error('❌ deleteCard Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete card' });
  }
};

/**
 * Add exercise question
 */
export const addExerciseQuestion = async (req, res) => {
  try {
    const { cardId, questionText, options, marks } = req.body;

    if (!options.some((o) => o.isCorrect)) {
      return res.status(400).json({ success: false, message: 'At least one correct option required' });
    }

    // find container course & card
    const course = await Course.findOne({ 'cards._id': cardId });
    if (!course) return res.status(404).json({ success: false, message: 'Card not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const card = course.cards.id(cardId);
    if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

    const question = await ExerciseQuestion.create({ cardId, questionText, options, marks });

    card.questions.push(question._id);
    await course.save();

    return res.status(201).json({ success: true, message: 'Question added', data: question });
  } catch (err) {
    console.error('❌ addExerciseQuestion Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to add question' });
  }
};

/**
 * Get full course with cards and questions
 */
export const getCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    // sort embedded cards by order
    course.cards.sort((a, b) => (a.order || 0) - (b.order || 0));

    // populate questions inside embedded cards
    await Course.populate(course, { path: 'cards.questions' });

    return res.status(200).json({ success: true, message: 'Course fetched', data: course });
  } catch (err) {
    console.error('❌ getCourse Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch course' });
  }
};

/**
 * Share course to classes
 */
export const shareCourse = async (req, res) => {
  try {
    const { courseId, classIds = [] } = req.body;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    if (String(course.createdBy) !== String(req.user._id))
      return res.status(403).json({ success: false, message: 'Not authorized' });

    course.classAssigned = classIds;
    await course.save();

    return res.status(200).json({ success: true, message: 'Course shared', data: course });
  } catch (err) {
    console.error('❌ shareCourse Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to share course' });
  }
};

/**
 * Evaluate exercise (student attempt)
 */
export const evaluateExercise = async (req, res) => {
  try {
    const { cardId, submittedAnswers } = req.body;

    // find the course that contains this card
    const course = await Course.findOne({ 'cards._id': cardId });
    if (!course) return res.status(404).json({ success: false, message: 'Card not found' });

    const card = course.cards.id(cardId);
    if (!card) return res.status(404).json({ success: false, message: 'Card not found' });

    if (card.type !== 'exercise')
      return res.status(400).json({ success: false, message: 'Card is not an exercise type' });

    // fetch questions from ExerciseQuestion collection
    const questions = await ExerciseQuestion.find({ cardId }).lean();

    let totalMarks = 0;
    let correctCount = 0;
    let wrongCount = 0;

    const submittedMap = new Map(
      (submittedAnswers || []).map((x) => [String(x.questionId), (x.selectedOptionIndexes || []).sort()])
    );

    const answers = questions.map((q) => {
      const submittedIndexes = submittedMap.get(String(q._id)) || [];

      const correctIndexes = q.options
        .map((o, i) => (o.isCorrect ? i : -1))
        .filter((i) => i !== -1)
        .sort();

      const isCorrect = JSON.stringify(submittedIndexes) === JSON.stringify(correctIndexes);

      const earnedMarks = isCorrect ? q.marks : 0;
      totalMarks += earnedMarks;
      if (isCorrect) correctCount++;
      else wrongCount++;

      return { questionId: q._id, selectedOptionIndexes: submittedIndexes, isCorrect, earnedMarks };
    });

    const attempt = await ExerciseAttempt.create({
      userId: req.user._id,
      cardId,
      answers,
      totalMarks,
      correctCount,
      wrongCount,
    });

    return res.status(200).json({
      success: true,
      message: 'Exercise evaluated successfully',
      data: { attemptId: attempt._id, totalMarks, correctCount, wrongCount, breakdown: answers },
    });
  } catch (err) {
    console.error('❌ evaluateExercise Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to evaluate exercise' });
  }
};

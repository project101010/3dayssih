import mongoose from 'mongoose';

const validCardTypes = new Set(['text', 'image', 'pdf', 'docx', 'ppt', 'video', 'audio', 'exercise']);

const isObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

export const validateCreateCourse = (req, res, next) => {
  const { title, description, classAssigned } = req.body;
  if (!title || !String(title).trim()) {
    return res.status(400).json({ success: false, message: 'Title is required' });
  }
  if (classAssigned && !Array.isArray(classAssigned)) {
    return res.status(400).json({ success: false, message: 'classAssigned must be an array' });
  }
  if (Array.isArray(classAssigned) && classAssigned.some((id) => !isObjectId(id))) {
    return res.status(400).json({ success: false, message: 'classAssigned must contain valid ObjectIds' });
  }
  next();
};

export const validateAddCard = (req, res, next) => {
  const { courseId, type, title, content, fileUrl } = req.body;
  if (!courseId || !isObjectId(courseId)) {
    return res.status(400).json({ success: false, message: 'Valid courseId is required' });
  }
  if (!title || !String(title).trim()) {
    return res.status(400).json({ success: false, message: 'Card title is required' });
  }
  if (!type || !validCardTypes.has(type)) {
    return res.status(400).json({ success: false, message: 'Invalid card type' });
  }
  if (type === 'text' && (!content || !String(content).trim())) {
    return res.status(400).json({ success: false, message: 'Content is required for text cards' });
  }
  if (
    ['image', 'pdf', 'docx', 'ppt', 'video', 'audio'].includes(type) &&
    fileUrl && typeof fileUrl !== 'string'
  ) {
    return res.status(400).json({ success: false, message: 'fileUrl must be a string' });
  }
  next();
};

export const validateAddExerciseQuestion = (req, res, next) => {
  const { cardId, questionText, options, marks } = req.body;
  if (!cardId || !isObjectId(cardId)) {
    return res.status(400).json({ success: false, message: 'Valid cardId is required' });
  }
  if (!questionText || !String(questionText).trim()) {
    return res.status(400).json({ success: false, message: 'questionText is required' });
  }
  if (!Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ success: false, message: 'At least two options are required' });
  }
  const hasCorrect = options.some((o) => o && typeof o.isCorrect === 'boolean' && o.isCorrect === true);
  if (!hasCorrect) {
    return res.status(400).json({ success: false, message: 'At least one option must be marked correct' });
  }
  const marksNum = Number(marks);
  if (Number.isNaN(marksNum) || marksNum < 0) {
    return res.status(400).json({ success: false, message: 'marks must be a non-negative number' });
  }
  next();
};

export const validateReorderCards = (req, res, next) => {
  const { courseId, orderedCardIds } = req.body;
  if (!courseId || !isObjectId(courseId)) {
    return res.status(400).json({ success: false, message: 'Valid courseId is required' });
  }
  if (!Array.isArray(orderedCardIds) || orderedCardIds.length === 0) {
    return res.status(400).json({ success: false, message: 'orderedCardIds must be a non-empty array' });
  }
  if (orderedCardIds.some((id) => !isObjectId(id))) {
    return res.status(400).json({ success: false, message: 'orderedCardIds must contain valid ObjectIds' });
  }
  next();
};

export const validateUpdateCard = (req, res, next) => {
  const { cardId } = req.params;
  if (!cardId || !isObjectId(cardId)) {
    return res.status(400).json({ success: false, message: 'Valid cardId is required' });
  }
  const { title, content, fileUrl } = req.body;
  if (title != null && typeof title !== 'string') {
    return res.status(400).json({ success: false, message: 'title must be a string' });
  }
  if (content != null && typeof content !== 'string') {
    return res.status(400).json({ success: false, message: 'content must be a string' });
  }
  if (fileUrl != null && typeof fileUrl !== 'string') {
    return res.status(400).json({ success: false, message: 'fileUrl must be a string' });
  }
  next();
};

export const validateDeleteCard = (req, res, next) => {
  const { cardId } = req.params;
  if (!cardId || !isObjectId(cardId)) {
    return res.status(400).json({ success: false, message: 'Valid cardId is required' });
  }
  next();
};

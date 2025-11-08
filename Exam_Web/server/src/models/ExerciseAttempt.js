import mongoose from 'mongoose';

const { Schema } = mongoose;

const AnswerSchema = new Schema(
  {
    questionId: { type: Schema.Types.ObjectId, ref: 'ExerciseQuestion', required: true },
    selectedOptionIndexes: { type: [Number], default: [] },
    isCorrect: { type: Boolean, default: false },
    earnedMarks: { type: Number, default: 0 },
  },
  { _id: false }
);

const ExerciseAttemptSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    cardId: { type: Schema.Types.ObjectId, ref: 'CourseCard', required: true, index: true },
    answers: { type: [AnswerSchema], default: [] },
    totalMarks: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    wrongCount: { type: Number, default: 0 },
    attemptDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('ExerciseAttempt', ExerciseAttemptSchema);

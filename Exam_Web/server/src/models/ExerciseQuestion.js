import mongoose from 'mongoose';

const { Schema } = mongoose;

const OptionSchema = new Schema(
  {
    text: { type: String, required: true },
    isCorrect: { type: Boolean, required: true, default: false },
  },
  { _id: false }
);

const ExerciseQuestionSchema = new Schema(
  {
    cardId: { type: Schema.Types.ObjectId, ref: 'CourseCard', required: true, index: true },
    questionText: { type: String, required: true, trim: true },
    options: { type: [OptionSchema], validate: v => Array.isArray(v) && v.length >= 2 },
    marks: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('ExerciseQuestion', ExerciseQuestionSchema);

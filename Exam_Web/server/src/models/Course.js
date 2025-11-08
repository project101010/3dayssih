import mongoose from 'mongoose';

const { Schema } = mongoose;

const CourseCardSubSchema = new Schema(
  {
    type: {
      type: String,
      enum: ['text', 'image', 'pdf', 'docx', 'ppt', 'video', 'audio', 'exercise'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    order: { type: Number, default: 0, index: true },
    questions: [{ type: Schema.Types.ObjectId, ref: 'ExerciseQuestion', default: [] }],
  },
  { timestamps: true }
);

const CourseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, default: '' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    classAssigned: [{ type: Schema.Types.ObjectId, ref: 'Class', default: [] }],
    // Embed cards as subdocuments to keep course and cards in a single model/file
    cards: { type: [CourseCardSubSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Course', CourseSchema);

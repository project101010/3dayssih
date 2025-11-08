import mongoose from 'mongoose';

const { Schema } = mongoose;

const CourseCardSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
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

export default mongoose.model('CourseCard', CourseCardSchema);

import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    address: { type: String, required: true, trim: true, maxlength: 250 },
    phone: { type: String, required: true, match: /^[6-9]\d{9}$/ },
    email: {
      type: String, required: true, unique: true, trim: true,
      lowercase: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Patient', registrationSchema);
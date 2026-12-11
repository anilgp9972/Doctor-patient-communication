import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  doctorId: { type: String, required: true },
  email: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
});

schema.index({ doctorId: 1, date: 1, time: 1 }, { unique: true }); // one patient per slot
schema.index({ email: 1, doctorId: 1, date: 1 }, { unique: true }); // no repeat booking

export default mongoose.model('Appointment', schema);
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import otpRoutes from './controller/otp.js';
import { registerPatient } from './controller/RegistrationPatient.js';
import { getFullDoctors, bookAppointment } from './controller/appointment.js';

const app = express();
app.use(express.json());

// booking routes: ABOVE the strict limiter
const bookingLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 });
app.get('/api/appointments/full', bookingLimit, getFullDoctors);
app.post('/api/appointments', bookingLimit, bookAppointment);

app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }));
app.post('/api/register', registerPatient);
app.use('/api', otpRoutes);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
    app.listen(5000, () => console.log('Server running on port 5000'));
  })
  .catch((error) => console.error('MongoDB connection failed:', error));
import Patient from '../model/Registration.js';

export async function registerPatient(req, res) {
  try {
    const { firstName, lastName, address, phone, email } = req.body ?? {};

    const patient = await Patient.create({
      firstName, lastName, address, phone, email,
    });

    return res.status(201).json({
      message: 'Registration successful',
      id: patient._id,
    });
  } catch (error) {
    // duplicate email (unique index)
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    // schema validation failed
    if (error.name === 'ValidationError') {
      const errors = Object.fromEntries(
        Object.values(error.errors).map((e) => [e.path, e.message])
      );
      return res.status(400).json({ message: 'Please check your details', errors });
    }

    console.error('Registration failed:', error);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
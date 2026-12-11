import Appointment from '../model/appointment.js';

// change these to your clinic timings (24-hour format)
const SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '15:00', '16:20', '17:00'];

function today() {
  const [date, clock] = new Date()
    .toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' })
    .split(' ');
  return { date, upcoming: SLOTS.filter((slot) => slot > clock.slice(0, 5)) };
}

function message(time) {
  const [h, m] = time.split(':').map(Number);
  const clock = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  return `Your appointment is today at ${clock}.`;
}

export async function getFullDoctors(req, res) {
  try {
    const { date, upcoming } = today();
    const booked = await Appointment.find({ date, time: { $in: upcoming } });
    const count = {};
    booked.forEach((a) => (count[a.doctorId] = (count[a.doctorId] ?? 0) + 1));
    const full = Object.keys(count).filter((id) => count[id] >= upcoming.length);
    res.json({ full, closed: upcoming.length === 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong' });
  }
}

export async function bookAppointment(req, res) {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const doctorId = String(req.body?.doctorId ?? '');
    if (!email || !doctorId) {
      return res.status(400).json({ message: 'Missing details' });
    }

    const { date, upcoming } = today();
    const mine = () => Appointment.findOne({ email, doctorId, date });

    const existing = await mine();
    if (existing) return res.json({ message: message(existing.time) });

    for (const time of upcoming) {
      try {
        await Appointment.create({ email, doctorId, date, time });
        return res.status(201).json({ message: message(time) });
      } catch (error) {
        if (error.code !== 11000) throw error;
        const again = await mine();
        if (again) return res.json({ message: message(again.time) });
        // slot taken, try the next one
      }
    }

    res.status(409).json({ message: 'Sorry, this doctor is not free today.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong' });
  }
}
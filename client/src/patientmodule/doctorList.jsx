import { useEffect, useState } from 'react';
import doctors from '../static.json';
import './doctorList.css';

const DoctorList = ({ email }) => {
  const [full, setFull] = useState([]);
  const [closed, setClosed] = useState(false);
  const [booked, setBooked] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/appointments/full')
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setFull(data.full);
        setClosed(data.closed);
      })
      .catch(() => setMessage('Could not check availability.'));
  }, []);

  async function book(doctor) {
    const id = String(doctor.id);
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, doctorId: id }),
      });
      const data = await res.json();
      setMessage(`${doctor.name}: ${data.message}`);
      if (res.ok) setBooked((list) => [...list, id]);
      if (res.status === 409) setFull((list) => [...list, id]);
    } catch {
      setMessage('Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="doctor-page">
      <h3>Doctor List</h3>
      <div role="status">
        {closed && <p className="appointment-message">No more appointments today.</p>}
        {message && <p className="appointment-message">{message}</p>}
      </div>

      <div className="table-wrap">
        <table className="doctor-table">
          <thead>
            <tr>
              <th>Book</th>
              <th>Name</th>
              <th>Specialization</th>
              <th>Experience</th>
              <th>Consultation Fee</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => {
              const id = String(doctor.id);
              const isBooked = booked.includes(id);
              const isFull = !isBooked && (closed || full.includes(id));

              return (
                <tr key={doctor.id}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Book appointment with ${doctor.name}`}
                      checked={isBooked}
                      disabled={loading || isBooked || isFull}
                      onChange={() => book(doctor)}
                    />
                    {isFull && ' Not free'}
                  </td>
                  <td>{doctor.name}</td>
                  <td>{doctor.specialization}</td>
                  <td>{doctor.experience}</td>
                  <td>₹{doctor.consultationFee}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DoctorList;
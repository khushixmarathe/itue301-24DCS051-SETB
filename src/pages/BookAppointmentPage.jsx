import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayDateString() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  // Controlled form inputs
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedAppt, setConfirmedAppt] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const res = await apiRequest('/doctors');
        if (!active) return;
        const list = res.data || [];
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setDoctorsError(err.message || 'Unable to load doctors list.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee directly during render (not stored in separate state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId) || null;
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setConfirmedAppt(null);
    setSubmitting(true);

    try {
      const res = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: {
          doctorId,
          date,
          timeSlot,
          visitType,
        },
      });
      setConfirmedAppt(res.data);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Could not book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="book-heading">
      <div className="page-header">
        <div>
          <h1 id="book-heading" className="page-title">
            Book an Appointment
          </h1>
          <p className="page-subtitle">
            Choose your specialist, date, and preferred 30-minute consultation slot.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-secondary">
          View My Appointments
        </Link>
      </div>

      {loadingDoctors ? (
        <div className="state-box" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading available specialists…</p>
        </div>
      ) : doctorsError ? (
        <div className="alert alert-error" role="alert">
          {doctorsError}
        </div>
      ) : (
        <div className="booking-grid">
          <form className="surface-card" onSubmit={handleSubmit}>
            {submitError && (
              <div className="alert alert-error" role="alert" aria-live="polite">
                {submitError}
              </div>
            )}

            {confirmedAppt && (
              <div className="alert alert-success" role="status" aria-live="polite">
                <strong>Appointment Booked!</strong> Your reference number is{' '}
                <span className="mono">{confirmedAppt.appointmentNo}</span> (₹
                {confirmedAppt.fee}).{' '}
                <Link to="/my-appointments" style={{ fontWeight: 700, color: 'inherit' }}>
                  Track it in My Appointments →
                </Link>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="book-doctor" className="form-label">
                Select Doctor <span aria-hidden="true">*</span>
              </label>
              <select
                id="book-doctor"
                name="doctorId"
                className="form-control"
                value={doctorId}
                onChange={(e) => {
                  setDoctorId(e.target.value);
                  if (submitError) setSubmitError('');
                }}
                required
              >
                <option value="" disabled>
                  Choose a specialist…
                </option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
              {selectedDoctor && !selectedDoctor.isAvailable && (
                <span className="form-hint" style={{ color: '#b91c1c' }}>
                  This doctor is currently marked unavailable; booking will be rejected by the clinic.
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="book-date" className="form-label">
                Appointment Date <span aria-hidden="true">*</span>
              </label>
              <input
                id="book-date"
                name="date"
                type="date"
                className="form-control"
                min={getTodayDateString()}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (submitError) setSubmitError('');
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="book-slot" className="form-label">
                Time Slot <span aria-hidden="true">*</span>
              </label>
              <select
                id="book-slot"
                name="timeSlot"
                className="form-control"
                value={timeSlot}
                onChange={(e) => {
                  setTimeSlot(e.target.value);
                  if (submitError) setSubmitError('');
                }}
                required
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} hrs
                  </option>
                ))}
              </select>
            </div>

            <fieldset className="form-group" style={{ border: 0, padding: 0 }}>
              <legend className="form-label" style={{ marginBottom: '0.45rem' }}>
                Visit Type <span aria-hidden="true">*</span>
              </legend>
              <div className="radio-group">
                <label className="choice-card">
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <span>
                    <span className="choice-title">In-Person Visit</span>
                    <span className="choice-sub">Standard clinic consultation</span>
                  </span>
                </label>

                <label className="choice-card">
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <span>
                    <span className="choice-title">Video Visit (20% Off)</span>
                    <span className="choice-sub">80% of consultation fee</span>
                  </span>
                </label>
              </div>
            </fieldset>

            <div
              className="alert"
              style={{
                backgroundColor: 'var(--bg-mint-soft)',
                borderColor: 'rgba(15, 118, 110, 0.25)',
                color: 'var(--text-primary)',
                fontWeight: 600,
              }}
            >
              Payable fee: ₹{payableFee}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || !doctorId}
            >
              {submitting ? 'Confirming Slot…' : `Confirm Booking (₹${payableFee})`}
            </button>
          </form>

          <aside>
            <div className="fee-summary-box">
              <div className="fee-summary-label">Live Payable Summary</div>
              <div className="fee-summary-amount">Payable fee: ₹{payableFee}</div>
              <p className="fee-summary-note">
                {selectedDoctor
                  ? visitType === 'video'
                    ? `Video discount applied: 80% of ₹${selectedDoctor.consultationFee} for ${selectedDoctor.name}.`
                    : `Full in-person consultation fee for ${selectedDoctor.name}.`
                  : 'Select a doctor to preview your fee.'}
              </p>
            </div>

            <div className="info-panel">
              <h3>Clinic Specialists ({doctors.length})</h3>
              <ul className="doctor-mini-list">
                {doctors.map((doc) => (
                  <li key={doc._id} className="doctor-mini-item">
                    <span>
                      <span
                        className={`avail-dot ${doc.isAvailable ? 'avail-on' : 'avail-off'}`}
                        aria-hidden="true"
                      />
                      <strong>{doc.name}</strong>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {' '}
                        · {doc.specialization}
                      </span>
                    </span>
                    <span className="mono">₹{doc.consultationFee}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

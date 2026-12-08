import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  // Client-side filters operating on already-fetched array
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function loadAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/appointments/my', { token });
        if (!active) return;
        setAppointments(res.data || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    const target = appointments.find((appt) => appt.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await apiRequest(`/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      const updated = res.data;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionError(err.message || 'Unable to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <section aria-labelledby="my-appts-heading">
      <div className="page-header">
        <div>
          <h1 id="my-appts-heading" className="page-title">
            My Appointments
          </h1>
          <p className="page-subtitle">
            Track upcoming consultations, filter by status or visit mode, and cancel booked slots.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      {actionError && (
        <div className="alert alert-error" role="alert" aria-live="polite">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="state-box" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your appointments…</p>
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : (
        <>
          <search>
            <div className="filter-bar" aria-label="Filter appointments">
              <div className="filter-field">
                <label htmlFor="filter-status" className="form-label">
                  Status
                </label>
                <select
                  id="filter-status"
                  className="form-control"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-field">
                <label htmlFor="filter-visit-type" className="form-label">
                  Visit Type
                </label>
                <select
                  id="filter-visit-type"
                  className="form-control"
                  value={visitTypeFilter}
                  onChange={(e) => setVisitTypeFilter(e.target.value)}
                >
                  {VISIT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-count" aria-live="polite">
                Showing {filteredAppointments.length} of {appointments.length} bookings
              </div>
            </div>
          </search>

          {filteredAppointments.length === 0 ? (
            <div className="state-box">
              <p>
                {appointments.length === 0
                  ? 'You have no appointments yet. Book your first visit to get started.'
                  : 'No appointments match the selected filters.'}
              </p>
              {appointments.length === 0 && (
                <Link to="/book" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                  Book Appointment
                </Link>
              )}
            </div>
          ) : (
            <div className="cards-grid">
              {filteredAppointments.map((appt) => (
                <AppointmentCard
                  key={appt._id}
                  appointmentNo={appt.appointmentNo}
                  doctorName={appt.doctorId?.name || 'Assigned Doctor'}
                  date={appt.date}
                  timeSlot={appt.timeSlot}
                  visitType={appt.visitType}
                  status={appt.status}
                  fee={appt.fee}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

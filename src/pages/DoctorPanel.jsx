import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/api';
import { useAuth } from '../context/AuthContext';

const NEXT_STAGE = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function formatDateDDMMYYYY(rawDate) {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return '—';
  const dd = String(parsed.getUTCDate()).padStart(2, '0');
  const mm = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDoctorDashboard() {
      setLoading(true);
      setFeedback('');
      try {
        const [apptRes, docRes] = await Promise.all([
          apiRequest('/appointments', { token }),
          apiRequest('/doctors'),
        ]);
        if (!active) return;
        setAppointments(apptRes.data || []);
        setDoctors(docRes.data || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setFeedback(err.message || 'Unable to load doctor workspace.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDoctorDashboard();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (apptId, nextStatus) => {
    setFeedback('');
    try {
      const res = await apiRequest(`/appointments/${apptId}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setAppointments((prev) =>
        prev.map((item) => (item._id === apptId ? res.data : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setFeedback(err.message || 'Failed to update appointment status.');
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    setFeedback('');
    try {
      const res = await apiRequest(`/doctors/${doctorId}`, {
        method: 'PATCH',
        token,
      });
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === doctorId ? res.data : doc))
      );
    } catch (err) {
      setFeedback(err.message || 'Failed to toggle doctor availability.');
    }
  };

  return (
    <section aria-labelledby="doctor-panel-heading">
      <div className="page-header">
        <div>
          <h1 id="doctor-panel-heading" className="page-title">
            Doctor Panel
          </h1>
          <p className="page-subtitle">
            Move patients forward through consultation stages and manage clinic availability.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="alert alert-error" role="alert">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="state-box" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading clinic queue…</p>
        </div>
      ) : (
        <div className="doctor-sections">
          <div className="surface-card">
            <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>
              Patient Visit Status Updates
            </h2>
            {appointments.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
                No appointments scheduled yet.
              </p>
            ) : (
              <div className="queue-list">
                {appointments.map((appt) => {
                  const nextStage = NEXT_STAGE[appt.status];
                  return (
                    <div key={appt._id} className="queue-row">
                      <div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <span className="appt-no mono">{appt.appointmentNo}</span>
                          <strong>{appt.patientId?.name || 'Patient'}</strong>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                            with {appt.doctorId?.name || 'Doctor'}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                          {formatDateDDMMYYYY(appt.date)} · {appt.timeSlot} ·{' '}
                          <span className="capitalize">{appt.visitType}</span> · Status:{' '}
                          <strong>{appt.status}</strong>
                        </div>
                      </div>

                      <div>
                        {nextStage ? (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleAdvanceStatus(appt._id, nextStage)}
                          >
                            Move to {nextStage}
                          </button>
                        ) : (
                          <span className="status-pill status-completed" style={{ backgroundColor: '#F1F5F9', color: '#475569' }}>
                            {appt.status}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="surface-card">
            <h2 style={{ marginTop: 0, fontSize: '1.2rem' }}>
              Doctor Availability Controls (Cache Invalidation)
            </h2>
            <div className="queue-list">
              {doctors.map((doc) => (
                <div key={doc._id} className="queue-row">
                  <div>
                    <strong>{doc.name}</strong>{' '}
                    <span style={{ color: 'var(--text-secondary)' }}>
                      — {doc.specialization} (₹{doc.consultationFee})
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${doc.isAvailable ? 'btn-secondary' : 'btn-ghost'}`}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Available (Click to Pause)' : 'Unavailable (Click to Enable)'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

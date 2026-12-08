const STATUS_COLOR_MAP = {
  booked: {
    label: 'Booked',
    className: 'status-pill status-booked',
    bg: '#E0F2FE',
    color: '#0369A1',
    border: '#BAE6FD',
  },
  'checked-in': {
    label: 'Checked In',
    className: 'status-pill status-checked-in',
    bg: '#CCFBF1',
    color: '#0F766E',
    border: '#99F6E4',
  },
  'in-consultation': {
    label: 'In Consultation',
    className: 'status-pill status-in-consultation',
    bg: '#FFEDD5',
    color: '#C2410C',
    border: '#FED7AA',
  },
  completed: {
    label: 'Completed',
    className: 'status-pill status-completed',
    bg: '#DCFCE7',
    color: '#15803D',
    border: '#BBF7D0',
  },
  cancelled: {
    label: 'Cancelled',
    className: 'status-pill status-cancelled',
    bg: '#F1F5F9',
    color: '#475569',
    border: '#CBD5E1',
  },
};

function formatDateDDMMYYYY(rawDate) {
  if (!rawDate) return '—';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  const dd = String(parsed.getUTCDate()).padStart(2, '0');
  const mm = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.booked;

  return (
    <article className="appointment-card">
      <header className="card-header">
        <div className="card-id-group">
          <span className="appt-no mono">{appointmentNo}</span>
          {visitType === 'video' && (
            <span className="video-tag" title="Video Consultation">
              VIDEO
            </span>
          )}
        </div>

        <span
          className={statusStyle.className}
          style={{
            backgroundColor: statusStyle.bg,
            color: statusStyle.color,
            borderColor: statusStyle.border,
          }}
        >
          {statusStyle.label}
        </span>
      </header>

      <h3 className="card-doctor">{doctorName}</h3>

      <dl className="card-details">
        <div className="detail-item">
          <dt>Date</dt>
          <dd>{formatDateDDMMYYYY(date)}</dd>
        </div>
        <div className="detail-item">
          <dt>Time Slot</dt>
          <dd className="mono">{timeSlot}</dd>
        </div>
        <div className="detail-item">
          <dt>Visit Type</dt>
          <dd className="capitalize">{visitType}</dd>
        </div>
        <div className="detail-item">
          <dt>Fee</dt>
          <dd className="fee-value">₹{fee}</dd>
        </div>
      </dl>

      {status === 'booked' && typeof onCancel === 'function' && (
        <footer className="card-footer">
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </footer>
      )}
    </article>
  );
}

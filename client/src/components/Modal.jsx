// Reusable modal overlay component
export default function Modal({ title, onClose, children }) {
  return (
    <div
      className="orbitus-modal-overlay"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="orbitus-modal">
        <div className="orbitus-modal-header">
          <h3>{title}</h3>
          <button className="orbitus-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="orbitus-modal-body" style={{ whiteSpace: "normal" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

import { X, AlertTriangle, CheckCircle, Trash2 } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'confirm', // 'confirm', 'danger', 'success'
  confirmText = 'Konfirmasi',
  cancelText = 'Batal'
}) {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return (
          <div style={{ padding: '1.25rem', background: '#fee2e2', borderRadius: '1.25rem', color: '#ef4444' }}>
            <Trash2 size={40} />
          </div>
        );
      case 'success':
        return (
          <div style={{ padding: '1.25rem', background: '#dcfce7', borderRadius: '1.25rem', color: '#22c55e' }}>
            <CheckCircle size={40} />
          </div>
        );
      default:
        return (
          <div style={{ padding: '1.25rem', background: '#fef3c7', borderRadius: '1.25rem', color: '#f59e0b' }}>
            <AlertTriangle size={40} />
          </div>
        );
    }
  };

  const getButtonColor = () => {
    switch (type) {
      case 'danger':
        return 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      case 'success':
        return 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)';
      default:
        return 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)';
    }
  };

  const getShadowColor = () => {
    switch (type) {
      case 'danger': return 'rgba(239, 68, 68, 0.4)';
      case 'success': return 'rgba(34, 197, 94, 0.4)';
      default: return 'rgba(99, 102, 241, 0.4)';
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(8px)',
          zIndex: 9998,
          animation: 'fadeIn 0.3s ease-out'
        }}
      />

      <div style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'white',
        borderRadius: '2rem',
        padding: '3rem 2.5rem',
        maxWidth: '480px',
        width: '90%',
        zIndex: 9999,
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        animation: 'modalIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.5rem',
            right: '1.5rem',
            color: '#94a3b8',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#1e293b'}
          onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
        >
          <X size={24} />
        </button>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          {getIcon()}
        </div>

        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', textAlign: 'center', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
          {title}
        </h2>

        <p style={{ color: '#64748b', textAlign: 'center', marginBottom: '2.5rem', lineHeight: '1.6', fontSize: '1.05rem' }}>
          {message}
        </p>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '1rem',
              background: '#f1f5f9',
              borderRadius: '1.1rem',
              color: '#475569',
              fontWeight: 700,
              fontSize: '1rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#e2e8f0'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#f1f5f9'}
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            style={{
              flex: 1,
              padding: '1rem',
              background: getButtonColor(),
              borderRadius: '1.1rem',
              color: 'white',
              fontWeight: 700,
              fontSize: '1rem',
              transition: 'all 0.3s',
              boxShadow: `0 10px 20px -5px ${getShadowColor()}`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
              e.currentTarget.style.filter = 'brightness(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.filter = 'brightness(1)';
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalIn {
          from { opacity: 0; transform: translate(-50%, -40%) scale(0.9); }
          to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
      `}</style>
    </>
  );
}

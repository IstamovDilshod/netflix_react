import { useEffect, useState } from 'react';
import api from '../api/axios';
import '../style.css'

export default function Subscription() {
  const [plans, setPlans] = useState([]);
  const [mySub, setMySub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Payment modal
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentStep, setPaymentStep] = useState(1); // 1=karta, 2=tasdiqlash, 3=muvaffaqiyat
  const [paying, setPaying] = useState(false);
  const [payForm, setPayForm] = useState({
    cardHolder: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [payErrors, setPayErrors] = useState({});

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [p, s] = await Promise.all([
        api.get('/subscriptions/'),
        api.get('/subscriptions/my/'),
      ]);
      setPlans(p.data.results || p.data);
      setMySub(s.data?.active !== false ? s.data : null);
    } catch {}
    setLoading(false);
  };

  // Karta raqamini formatlash: 1234 5678 9012 3456
  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  // Muddatni formatlash: 12/28
  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const validatePayForm = () => {
    const errors = {};
    if (!payForm.cardHolder.trim()) errors.cardHolder = 'Ism familiya kiriting';
    if (payForm.cardNumber.replace(/\s/g, '').length < 16) errors.cardNumber = 'Karta raqami 16 ta raqam';
    if (payForm.expiry.length < 5) errors.expiry = 'MM/YY formatda kiriting';
    if (payForm.cvv.length < 3) errors.cvv = 'CVV 3 ta raqam';
    setPayErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePaymentOpen = (plan) => {
    setSelectedPlan(plan);
    setPaymentStep(1);
    setPayForm({ cardHolder: '', cardNumber: '', expiry: '', cvv: '' });
    setPayErrors({});
  };

  const handlePaymentClose = () => {
    setSelectedPlan(null);
    setPaymentStep(1);
    setPaying(false);
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!validatePayForm()) return;
    setPaymentStep(2);
  };

  const handleConfirmPayment = async () => {
    setPaying(true);
    try {
      // To'lov simulyatsiyasi — 1.5 sekund kuting
      await new Promise(r => setTimeout(r, 1500));
      const res = await api.post('/subscriptions/subscribe/', { plan_id: selectedPlan.id });
      setPaymentStep(3);
      fetchData();
      setTimeout(() => {
        handlePaymentClose();
        setMessage({ text: res.data.message || `${selectedPlan.name} obunasi faollashtirildi!`, type: 'success' });
      }, 2000);
    } catch {
      setMessage({ text: 'To\'lov xatosi yuz berdi', type: 'error' });
      handlePaymentClose();
    }
    setPaying(false);
  };

  const periodLabel = { monthly: '/ oy', quarterly: '/ 3 oy', yearly: '/ yil' };

  const maskCard = (num) => {
    const digits = num.replace(/\s/g, '');
    return '**** **** **** ' + digits.slice(-4);
  };

  return (
    <div className="page-wrapper">
      <div className="container">

        {/* Header */}
        <div className="subscription-page__header">
          <h1 className="subscription-page__title">⭐ Obuna rejalari</h1>
          <p className="subscription-page__subtitle">Cheksiz filmlar va seriallarni ko'ring</p>
        </div>

        {/* Faol obuna banner */}
        {mySub && (
          <div className="active-sub-banner">
            <span className="active-sub-banner__icon">✅</span>
            <div className="active-sub-banner__info">
              <p className="active-sub-banner__title">Faol obuna: {mySub.plan?.name}</p>
              <p className="active-sub-banner__text">{mySub.days_left} kun qoldi</p>
            </div>
          </div>
        )}

        {/* Xabar */}
        {message.text && (
          <div className={message.type === 'success' ? 'success-box' : 'error-box'} style={{ marginBottom: 24 }}>
            {message.type === 'success' ? '✅' : '⚠️'} {message.text}
          </div>
        )}

        {/* Plans */}
        {loading ? (
          <div className="plans-grid">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="plan-card" style={{ height: 360 }}>
                <div className="skeleton-line" style={{ width: '50%', height: 24 }} />
                <div className="skeleton-line" style={{ width: '70%', height: 48 }} />
                <div className="skeleton-line" />
                {Array(4).fill(0).map((_, j) => (
                  <div key={j} className="skeleton-line" style={{ width: '80%' }} />
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="plans-grid">
            {plans.map((plan, i) => (
              <div key={plan.id} className={`plan-card ${i === 1 ? 'plan-card--popular' : ''}`}>
                {i === 1 && <span className="plan-card__popular-tag">⭐ MASHHUR</span>}
                <h3 className="plan-card__name">{plan.name}</h3>
                <div className="plan-card__price-wrap">
                  <span className="plan-card__price">{Number(plan.price).toLocaleString()}</span>
                  <span className="plan-card__currency">so'm</span>
                </div>
                <p className="plan-card__period">{periodLabel[plan.period] || plan.period}</p>
                <div className="plan-card__divider" />
                <ul className="plan-card__features">
                  {plan.features?.map((f, j) => (
                    <li key={j} className="plan-card__feature">
                      <span className="plan-card__feature-check">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className="plan-card__btn"
                  onClick={() => handlePaymentOpen(plan)}
                >
                  💳 Obuna bo'lish
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── PAYMENT MODAL ── */}
      {selectedPlan && (
        <div style={modal.backdrop} onClick={(e) => e.target === e.currentTarget && handlePaymentClose()}>
          <div style={modal.box}>

            {/* Yopish */}
            <button style={modal.closeBtn} onClick={handlePaymentClose}>✕</button>

            {/* Step 1: Karta ma'lumotlari */}
            {paymentStep === 1 && (
              <>
                <div style={modal.header}>
                  <div style={modal.icon}>💳</div>
                  <h2 style={modal.title}>To'lov ma'lumotlari</h2>
                  <p style={modal.subtitle}>
                    {selectedPlan.name} — {Number(selectedPlan.price).toLocaleString()} so'm
                    {periodLabel[selectedPlan.period]}
                  </p>
                </div>

                {/* Karta vizuali */}
                <div style={modal.cardVisual}>
                  <div style={modal.cardTop}>
                    <span style={modal.cardBank}>StreamUZ Pay</span>
                    <span style={modal.cardChip}>▣</span>
                  </div>
                  <div style={modal.cardNum}>
                    {payForm.cardNumber ? payForm.cardNumber.padEnd(19, '•').slice(0, 19) : '•••• •••• •••• ••••'}
                  </div>
                  <div style={modal.cardBottom}>
                    <div>
                      <div style={modal.cardLabel}>KARTA EGASI</div>
                      <div style={modal.cardValue}>{payForm.cardHolder || 'ISM FAMILIYA'}</div>
                    </div>
                    <div>
                      <div style={modal.cardLabel}>MUDDAT</div>
                      <div style={modal.cardValue}>{payForm.expiry || 'MM/YY'}</div>
                    </div>
                  </div>
                </div>

                <form onSubmit={handlePaySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* Ism Familiya */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Karta egasining ismi</label>
                    <div className={`form-input-wrap ${payErrors.cardHolder ? 'form-input-wrap--error' : ''}`}>
                      <span className="form-input-icon">👤</span>
                      <input
                        className="form-input"
                        placeholder="JOHN DOE"
                        value={payForm.cardHolder}
                        onChange={e => setPayForm({ ...payForm, cardHolder: e.target.value.toUpperCase() })}
                        style={{ textTransform: 'uppercase' }}
                      />
                    </div>
                    {payErrors.cardHolder && <span className="form-field-error">⚠ {payErrors.cardHolder}</span>}
                  </div>

                  {/* Karta raqami */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Karta raqami</label>
                    <div className={`form-input-wrap ${payErrors.cardNumber ? 'form-input-wrap--error' : ''}`}>
                      <span className="form-input-icon">💳</span>
                      <input
                        className="form-input"
                        placeholder="1234 5678 9012 3456"
                        value={payForm.cardNumber}
                        onChange={e => setPayForm({ ...payForm, cardNumber: formatCardNumber(e.target.value) })}
                        maxLength={19}
                      />
                    </div>
                    {payErrors.cardNumber && <span className="form-field-error">⚠ {payErrors.cardNumber}</span>}
                  </div>

                  {/* Muddat va CVV */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Muddat</label>
                      <div className={`form-input-wrap ${payErrors.expiry ? 'form-input-wrap--error' : ''}`}>
                        <span className="form-input-icon">📅</span>
                        <input
                          className="form-input"
                          placeholder="MM/YY"
                          value={payForm.expiry}
                          onChange={e => setPayForm({ ...payForm, expiry: formatExpiry(e.target.value) })}
                          maxLength={5}
                        />
                      </div>
                      {payErrors.expiry && <span className="form-field-error">⚠ {payErrors.expiry}</span>}
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">CVV</label>
                      <div className={`form-input-wrap ${payErrors.cvv ? 'form-input-wrap--error' : ''}`}>
                        <span className="form-input-icon">🔒</span>
                        <input
                          className="form-input"
                          placeholder="•••"
                          type="password"
                          value={payForm.cvv}
                          onChange={e => setPayForm({ ...payForm, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                          maxLength={3}
                        />
                      </div>
                      {payErrors.cvv && <span className="form-field-error">⚠ {payErrors.cvv}</span>}
                    </div>
                  </div>

                  <div style={modal.secureNote}>
                    🔐 Ma'lumotlaringiz xavfsiz SSL orqali uzatiladi
                  </div>

                  <button type="submit" className="submit-btn">
                    Keyingi → Tasdiqlash
                  </button>
                </form>
              </>
            )}

            {/* Step 2: Tasdiqlash */}
            {paymentStep === 2 && (
              <>
                <div style={modal.header}>
                  <div style={modal.icon}>✅</div>
                  <h2 style={modal.title}>To'lovni tasdiqlang</h2>
                  <p style={modal.subtitle}>Quyidagi ma'lumotlarni tekshiring</p>
                </div>

                <div style={modal.confirmBox}>
                  <div style={modal.confirmRow}>
                    <span style={modal.confirmLabel}>Obuna rejasi</span>
                    <span style={modal.confirmValue}>{selectedPlan.name}</span>
                  </div>
                  <div style={modal.confirmRow}>
                    <span style={modal.confirmLabel}>Muddat</span>
                    <span style={modal.confirmValue}>
                      {selectedPlan.period === 'monthly' ? '1 oy' : selectedPlan.period === 'quarterly' ? '3 oy' : '1 yil'}
                    </span>
                  </div>
                  <div style={modal.confirmRow}>
                    <span style={modal.confirmLabel}>Karta egasi</span>
                    <span style={modal.confirmValue}>{payForm.cardHolder}</span>
                  </div>
                  <div style={modal.confirmRow}>
                    <span style={modal.confirmLabel}>Karta raqami</span>
                    <span style={modal.confirmValue}>{maskCard(payForm.cardNumber)}</span>
                  </div>
                  <div style={{ ...modal.confirmRow, borderBottom: 'none', paddingBottom: 0 }}>
                    <span style={modal.confirmLabel}>To'lov summasi</span>
                    <span style={{ ...modal.confirmValue, color: 'var(--indigo-400)', fontWeight: 800, fontSize: 20 }}>
                      {Number(selectedPlan.price).toLocaleString()} so'm
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                  <button
                    style={{ flex: 1, padding: 12, borderRadius: 10, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14 }}
                    onClick={() => setPaymentStep(1)}
                  >
                    ← Orqaga
                  </button>
                  <button
                    className="submit-btn"
                    style={{ flex: 2 }}
                    onClick={handleConfirmPayment}
                    disabled={paying}
                  >
                    {paying ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="spinner" /> To'lanmoqda...
                      </span>
                    ) : `💳 ${Number(selectedPlan.price).toLocaleString()} so'm to'lash`}
                  </button>
                </div>
              </>
            )}

            {/* Step 3: Muvaffaqiyat */}
            {paymentStep === 3 && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ fontSize: 64, marginBottom: 16, animation: 'float 1s ease-in-out' }}>🎉</div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
                  To'lov muvaffaqiyatli!
                </h2>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 4 }}>
                  {selectedPlan?.name} obunasi faollashtirildi
                </p>
                <p style={{ fontSize: 13, color: 'var(--green-500)' }}>
                  ✅ Endi barcha PRO filmlarni ko'rishingiz mumkin
                </p>
              </div>
            )}

          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}

const modal = {
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 1000,
    background: 'rgba(0,0,0,0.7)',
    backdropFilter: 'blur(8px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 16,
  },
  box: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    padding: '36px 32px',
    width: '100%', maxWidth: 460,
    position: 'relative',
    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
    animation: 'modalIn 0.3s cubic-bezier(0.34,1.56,0.64,1)',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  closeBtn: {
    position: 'absolute', top: 16, right: 16,
    width: 32, height: 32, borderRadius: 8,
    border: '1px solid var(--border)',
    background: 'var(--bg-overlay)',
    color: 'var(--text-muted)',
    fontSize: 14, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  header: { textAlign: 'center', marginBottom: 24 },
  icon: { fontSize: 36, marginBottom: 10 },
  title: {
    fontFamily: 'var(--font-display)', fontWeight: 800,
    fontSize: 22, color: 'var(--text-primary)', marginBottom: 6,
  },
  subtitle: { fontSize: 13, color: 'var(--text-muted)' },

  // Karta vizuali
  cardVisual: {
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #a78bfa 100%)',
    borderRadius: 14, padding: '20px 22px',
    marginBottom: 22, color: '#fff',
    boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
  },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  cardBank: { fontSize: 13, fontWeight: 700, letterSpacing: '0.5px', opacity: 0.9 },
  cardChip: { fontSize: 20, opacity: 0.8 },
  cardNum: {
    fontFamily: 'monospace', fontSize: 18, letterSpacing: '3px',
    marginBottom: 20, fontWeight: 600,
  },
  cardBottom: { display: 'flex', gap: 32 },
  cardLabel: { fontSize: 9, opacity: 0.7, letterSpacing: '1px', marginBottom: 2 },
  cardValue: { fontSize: 13, fontWeight: 600, letterSpacing: '0.5px' },

  secureNote: {
    fontSize: 11, color: 'var(--text-muted)',
    textAlign: 'center', padding: '8px',
    background: 'rgba(16,185,129,0.06)',
    border: '1px solid rgba(16,185,129,0.15)',
    borderRadius: 8,
  },

  // Tasdiqlash
  confirmBox: {
    background: 'var(--bg-overlay)',
    border: '1px solid var(--border)',
    borderRadius: 12, marginBottom: 20,
    overflow: 'hidden',
  },
  confirmRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid var(--border)',
  },
  confirmLabel: { fontSize: 13, color: 'var(--text-muted)' },
  confirmValue: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' },
};
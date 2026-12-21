import { useState, useEffect } from 'react'

// غيّرها لـ false لقفل الرسالة، أو حدد تاريخ انتهاء بصيغة ISO (مثال: '2027-02-01T00:00:00')
export const BETA_BANNER_CONFIG = {
  enabled: true,
  expiresAt: null, // مثال: '2027-01-15T23:59:59'
  autoHideMs: 9000, // يختفي تلقائياً بعد 9 ثواني (ضع 0 لتعطيل الإخفاء التلقائي)
  storageKey: 'timeway_beta_banner_dismissed_v1'
}

export default function BetaBanner({ dir = 'rtl' }) {
  const [visible, setVisible] = useState(() => {
    if (!BETA_BANNER_CONFIG.enabled) return false
    if (BETA_BANNER_CONFIG.expiresAt) {
      const exp = Date.parse(BETA_BANNER_CONFIG.expiresAt)
      if (!Number.isNaN(exp) && Date.now() > exp) return false
    }
    try {
      return sessionStorage.getItem(BETA_BANNER_CONFIG.storageKey) !== '1'
    } catch {
      return true
    }
  })

  useEffect(() => {
    if (!visible || !BETA_BANNER_CONFIG.autoHideMs) return
    const timer = setTimeout(() => setVisible(false), BETA_BANNER_CONFIG.autoHideMs)
    return () => clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  const dismiss = () => {
    setVisible(false)
    try {
      sessionStorage.setItem(BETA_BANNER_CONFIG.storageKey, '1')
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div
      role="status"
      dir={dir}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '9px 16px',
        backgroundColor: '#fef08a',
        color: '#422006',
        borderBottom: '1px solid #eab308',
        fontSize: '13px',
        fontWeight: 600,
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
        <span aria-hidden="true">⚠️</span>
        <span style={{ lineHeight: 1.45 }}>
          نسخة أولية (Beta): قد توجد بعض الأخطاء، ويجري حالياً صيانة وإضافة ميزات جديدة وسيتم إزالة هذا التنبيه قريباً.
        </span>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="إغلاق التنبيه"
        style={{
          background: 'rgba(66, 32, 6, 0.12)',
          color: '#422006',
          border: '1px solid rgba(66, 32, 6, 0.25)',
          borderRadius: '6px',
          padding: '3px 9px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 700,
          flexShrink: 0
        }}
      >
        إخفاء
      </button>
    </div>
  )
}
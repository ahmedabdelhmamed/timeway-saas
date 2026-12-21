export default function AuthConfirm() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#030305', color: '#fff', fontFamily: 'Cairo, sans-serif' }} dir="rtl">
      <div style={{ backgroundColor: '#0a0a10', padding: '40px', borderRadius: '20px', border: '1px solid #1f1f2e', textAlign: 'center', maxWidth: '450px' }}>
        <div style={{ fontSize: '50px', marginBottom: '15px' }}>🎉</div>
        <h2 style={{ color: '#10b981', marginBottom: '10px' }}>تم تفعيل الحساب بنجاح!</h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.6', marginBottom: '25px' }}>
          لقد تم تأكيد بريدك الإلكتروني وتفعيل حسابك في منصة TimeWay SaaS بنجاح تام. يمكنك الآن العودة لتسجيل الدخول والبدء في تنظيم وقتك ومذاكرتك! 🚀
        </p>
        <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.6', marginBottom: '25px' }}>
Your email has been confirmed, and your account on the TimeWay SaaS platform has been successfully activated. You can now return to log in and start organizing your time and studies! 🚀        </p>
        <a href="/" style={{ display: 'inline-block', padding: '12px 30px', backgroundColor: '#3b82f6', color: '#fff', borderRadius: '10px', textDecoration: 'none', fontWeight: 'bold' }}>
          الذهاب لتسجيل الدخول ➔
        </a>
      </div>
    </div>
  )
}
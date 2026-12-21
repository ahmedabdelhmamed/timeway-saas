import { useState } from 'react'
import { supabase } from './supabaseClient'

export default function Auth({ onBackToHome, onSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [isForgotPass, setIsForgotPass] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [gradeLevel, setGradeLevel] = useState('') // تبدأ فارغة تماماً لكي يكتب المستخدم مرحلته الحقيقية
  const [loading, setLoading] = useState(false)

  // دخول تجريبي فوري للجنة التحكيم أو الزوار بدون كلمة مرور
  const handleDemoLogin = () => {
    const demoUser = {
      id: 'demo-judge-user',
      email: 'demo@timeway.app',
      user_metadata: {
        full_name: 'طالب تجريبي (معاينة المسابقة)',
        grade_level: 'ثانية بكالوريا',
        avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=timeway-demo'
      }
    }

    localStorage.setItem('timeway_is_demo', 'true')
    localStorage.setItem('timeway_demo_user', JSON.stringify(demoUser))
    window.dispatchEvent(new Event('timeway-demo-change'))

    if (onSuccess) {
      onSuccess({ user: demoUser, isDemo: true })
    }
  }

  // تسجيل الدخول أو إنشاء حساب
  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)

    if (isForgotPass) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })
      if (error) {
        alert('خطأ في إرسال رابط استعادة الباسورد: ' + error.message)
      } else {
        alert('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني بنجاح! ✉️')
        setIsForgotPass(false)
      }
    } else if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) {
        alert('خطأ في إنشاء الحساب: ' + error.message)
      } else if (data.user) {
        // حفظ وتثبيت الاسم والمرحلة الدراسية التي أدخلها المستخدم حصرياً
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName,
          grade_level: gradeLevel,
          avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=' + Math.random()
        })

        if (profileError) {
          alert('خطأ في حفظ بيانات البروفايل: ' + profileError.message)
        } else {
          alert('تم إنشاء الحساب بنجاح! تفقد بريدك الإلكتروني لتأكيد الحساب 🚀')
          if (onSuccess) onSuccess()
        }
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        alert('خطأ في تسجيل الدخول: ' + error.message)
      } else {
        localStorage.removeItem('timeway_is_demo')
        localStorage.removeItem('timeway_demo_user')
        if (onSuccess) onSuccess()
      }
    }
    setLoading(false)
  }

  // تسجيل الدخول باستخدام حساب جوجل
  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    })
    if (error) {
      alert('خطأ في التسجيل بواسطة جوجل: ' + error.message)
    }
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#030305', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cairo, sans-serif', padding: '20px' }} dir="rtl">

      {/* إضاءات خلفية نيون */}
      <div style={{ position: 'fixed', top: '-100px', right: '-100px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(239,68,68,0.2) 0%, rgba(0,0,0,0) 70%)', filter: 'blur(60px)', pointerEvents: 'none' }}></div>
      <div style={{ position: 'fixed', bottom: '-100px', left: '-100px', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, rgba(0,0,0,0) 70%)', filter: 'blur(60px)', pointerEvents: 'none' }}></div>

      <div style={{ width: '100%', maxWidth: '420px', backgroundColor: '#0a0a10', border: '1px solid #1f1f2e', borderRadius: '24px', padding: '35px', boxShadow: '0 20px 50px rgba(0,0,0,0.8)', zIndex: 2 }}>

        <button onClick={onBackToHome} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '13px', marginBottom: '20px', fontWeight: 'bold' }}>
          ← العودة للرئيسية
        </button>

        <h2 style={{ color: '#fff', fontSize: '24px', margin: '0 0 8px 0', textAlign: 'center' }}>
          {isForgotPass ? 'استعادة كلمة المرور 🔑' : (isSignUp ? 'أنشئ حسابك في TimeWay 🚀' : 'مرحباً بعودتك! 👋')}
        </h2>
        <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', marginBottom: '20px' }}>
          {isForgotPass ? 'اكتب بريدك الإلكتروني لإرسال رابط الاستعادة' : (isSignUp ? 'ادخل بياناتك للبدء في تنظيم ذاكرتك' : 'سجل دخولك لمتابعة جدولك ومهامك اليومية')}
        </p>

        {!isForgotPass && (
          <>
            <button
              type="button"
              onClick={handleDemoLogin}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '12px',
                border: '1px solid rgba(16, 185, 129, 0.5)',
                background: 'linear-gradient(90deg, rgba(16,185,129,0.2) 0%, rgba(59,130,246,0.2) 100%)',
                color: '#6ee7b7',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '12px'
              }}
            >
              ⚡ دخول تجريبي فوري (بدون كلمة مرور)
            </button>

            <button onClick={handleGoogleLogin} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #27273a', backgroundColor: '#12121c', color: '#fff', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '18px' }}>
              <span style={{ fontSize: '18px' }}>🌐</span> المتابعة باستخدام حساب جوجل (Google)
            </button>

            <div style={{ display: 'flex', alignItems: 'center', textAlign: 'center', color: '#475569', fontSize: '12px', margin: '15px 0' }}>
              <div style={{ flex: 1, borderBottom: '1px solid #1f1f2e' }}></div>
              <span style={{ padding: '0 10px' }}>أو بالبريد الإلكتروني</span>
              <div style={{ flex: 1, borderBottom: '1px solid #1f1f2e' }}></div>
            </div>
          </>
        )}

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {isSignUp && !isForgotPass && (
            <>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>الاسم الكامل:</label>
                <input type="text" placeholder="اكتب اسمك الكامل هنا..." value={fullName} onChange={(e) => setFullName(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #27273a', backgroundColor: '#030305', color: '#fff', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>المرحلة الدراسية:</label>
                <input type="text" placeholder="مثل: ثانية ثانوي، ثالثة ثانوي..." value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #27273a', backgroundColor: '#030305', color: '#fff', boxSizing: 'border-box' }} />
              </div>
            </>
          )}

          <div>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>البريد الإلكتروني:</label>
            <input type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #27273a', backgroundColor: '#030305', color: '#fff', boxSizing: 'border-box' }} />
          </div>

          {!isForgotPass && (
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>كلمة المرور:</label>
              <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #27273a', backgroundColor: '#030305', color: '#fff', boxSizing: 'border-box' }} />
            </div>
          )}

          <button type="submit" disabled={loading} style={{ padding: '14px', borderRadius: '12px', border: 'none', background: 'linear-gradient(90deg, #ef4444 0%, #3b82f6 100%)', color: '#fff', fontWeight: 'bold', fontSize: '15px', cursor: 'pointer', marginTop: '10px' }}>
            {loading ? 'جاري التحميل...' : (isForgotPass ? 'إرسال رابط الاستعادة ✉️' : (isSignUp ? 'إنشاء حساب جديد ✨' : 'تسجيل الدخول 🚀'))}
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center', marginTop: '20px' }}>
          {!isForgotPass ? (
            <>
              <button onClick={() => setIsSignUp(!isSignUp)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
                {isSignUp ? 'لديك حساب بالفعل؟ سجل الدخول' : 'ليس لديك حساب؟ أنشئ حساباً جديداً'}
              </button>
              <button onClick={() => setIsForgotPass(true)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px' }}>
                نسيت كلمة المرور؟
              </button>
            </>
          ) : (
            <button onClick={() => setIsForgotPass(false)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
              ← العودة لتسجيل الدخول
            </button>
          )}
        </div>

      </div>
    </div>
  )
}
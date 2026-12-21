import { useState, useEffect } from 'react'
import BetaBanner from './BetaBanner'
import { supabase } from './supabaseClient'
import Dashboard from './Dashboard'
import Auth from './Auth'
import { searchDictionary } from './dictionaryData'

export default function App() {
  const [session, setSession] = useState(null)
  const [isDemo, setIsDemo] = useState(() => localStorage.getItem('timeway_is_demo') === 'true')
  const [demoUser, setDemoUser] = useState(() => {
    try {
      const saved = localStorage.getItem('timeway_demo_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [currentView, setCurrentView] = useState('home') // 'home', 'auth', 'dashboard', 'dictionary'
  const [activeSlide, setActiveSlide] = useState(0)

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('timeway_theme')
    return savedTheme ? JSON.parse(savedTheme) : true
  })

  useEffect(() => {
    localStorage.setItem('timeway_theme', JSON.stringify(isDarkMode))
  }, [isDarkMode])

  const [showProfileModal, setShowProfileModal] = useState(false)

  const [commentName, setCommentName] = useState('')
  const [commentRole, setCommentRole] = useState('')
  const [commentText, setCommentText] = useState('')
  const [commentsList, setCommentsList] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [dictQuery, setDictQuery] = useState('')
  const [dictResult, setDictResult] = useState(null)
  const [isDictLoading, setIsDictLoading] = useState(false)

  const activeSession = session || (isDemo && demoUser ? { user: demoUser, isDemo: true } : null)
  const hasAccess = Boolean(session || isDemo)

  useEffect(() => {
    const syncDemoState = () => {
      const demoFlag = localStorage.getItem('timeway_is_demo') === 'true'
      setIsDemo(demoFlag)
      if (demoFlag) {
        try {
          const parsed = JSON.parse(localStorage.getItem('timeway_demo_user') || 'null')
          setDemoUser(parsed)
        } catch {
          setDemoUser(null)
        }
      } else {
        setDemoUser(null)
      }
    }

    window.addEventListener('timeway-demo-change', syncDemoState)
    return () => window.removeEventListener('timeway-demo-change', syncDemoState)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) {
        localStorage.removeItem('timeway_is_demo')
        localStorage.removeItem('timeway_demo_user')
        setIsDemo(false)
        setCommentName(
          session.user.user_metadata?.full_name || session.user.email.split('@')[0]
        )
      }
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session?.user) {
        localStorage.removeItem('timeway_is_demo')
        localStorage.removeItem('timeway_demo_user')
        setIsDemo(false)
        setCommentName(
          session.user.user_metadata?.full_name || session.user.email.split('@')[0]
        )
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission()
    }
  }, [])

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    try {
      const { data } = await supabase
        .from('feedbacks')
        .select('*')
        .order('created_at', { ascending: false })

      if (data) {
        setCommentsList(data)
      }
    } catch (err) {
      console.error('Error fetching comments:', err)
    }
  }

  const slides = [
    {
      title: '📅 جدول الدروس والمنبه اللحظي',
      desc: 'نظام مراقبة بالدقيقة ينبهك بصوت عذب راقٍ فور حلول وقت درسك.',
      color: '#ef4444'
    },
    {
      title: '⏱️ مؤقت بومودورو للتركيز',
      desc: 'جلسات مذاكرة متبوعة باستراحة قصيرة لرفع جودة التحصيل.',
      color: '#3b82f6'
    },
    {
      title: '📝 بنك الأسئلة والامتحانات',
      desc: 'اختبر نفسك فورياً وصحح أخطاءك لضمان الدرجة النهائية.',
      color: '#10b981'
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [slides.length])

  const handleStartClick = () => {
    if (hasAccess) {
      setCurrentView('dashboard')
    } else {
      setCurrentView('auth')
    }
  }

  const handleDirectDemoEntry = () => {
    const quickDemoUser = {
      id: 'demo-judge-user',
      email: 'demo@timeway.app',
      user_metadata: {
        full_name: 'طالب تجريبي (معاينة المسابقة)',
        grade_level: 'ثانية بكالوريا',
        avatar_url: 'https://api.dicebear.com/7.x/bottts/svg?seed=timeway-demo'
      }
    }
    localStorage.setItem('timeway_is_demo', 'true')
    localStorage.setItem('timeway_demo_user', JSON.stringify(quickDemoUser))
    setIsDemo(true)
    setDemoUser(quickDemoUser)
    setCurrentView('dashboard')
  }

  const handleLogout = async () => {
    if (isDemo) {
      localStorage.removeItem('timeway_is_demo')
      localStorage.removeItem('timeway_demo_user')
      setIsDemo(false)
      setDemoUser(null)
    }
    if (session) {
      await supabase.auth.signOut()
    }
    setShowProfileModal(false)
    setCurrentView('home')
  }

  const handleSendComment = async (e) => {
    e.preventDefault()
    if (!session) {
      alert('يجب تسجيل الدخول بحساب حقيقي لتتمكن من حفظ التعليق في قاعدة البيانات 🚀')
      setCurrentView('auth')
      return
    }
    if (!commentName.trim() || !commentText.trim()) return

    setIsSubmitting(true)
    try {
      const newComment = {
        user_id: session.user.id,
        name: commentName.trim(),
        email: session.user.email,
        role: commentRole.trim() || 'ثانية بكالوريا',
        message: commentText.trim()
      }

      const { error } = await supabase.from('feedbacks').insert([newComment])

      if (error) {
        alert('حدث خطأ أثناء حفظ التعليق، تأكد من إنشاء جدول feedbacks في سوبابيس.')
      } else {
        alert('شكراً لك! تم إرسال تعليقك بنجاح وظهر في القائمة أدناه 🌟')
        setCommentText('')
        setCommentRole('')
        fetchComments()
      }
    } catch {
      alert('حدث خطأ غير متوقع.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRealDictionarySearch = async (e) => {
    e.preventDefault()
    const trimmedQuery = dictQuery.trim()
    if (!trimmedQuery) return
    setIsDictLoading(true)
    setDictResult(null)

    try {
      const results = await searchDictionary(trimmedQuery)

      if (results.length > 0) {
        setDictResult({ type: 'found', data: results[0] })
      } else {
        try {
          await supabase.from('missing_words').insert([{ word: trimmedQuery }])
        } catch (err) {
          console.error('Error saving missing word:', err)
        }

        setDictResult({
          type: 'not_found',
          word: trimmedQuery,
          meaning: `عذراً، الكلمة "${trimmedQuery}" غير موجودة حالياً في المعجم. سيتم إضافتها قريباً بناءً على طلبكم 🚀`
        })
      }
    } catch (err) {
      console.error('Search error:', err)
    } finally {
      setIsDictLoading(false)
    }
  }

  const theme = {
    bg: isDarkMode ? '#030305' : '#f8fafc',
    cardBg: isDarkMode ? '#0a0a10' : '#ffffff',
    text: isDarkMode ? '#f8fafc' : '#0f172a',
    mutedLeadText: isDarkMode
      ? 'rgba(248, 250, 252, 0.72)'
      : 'rgba(15, 23, 42, 0.72)',
    subText: isDarkMode ? '#94a3b8' : '#64748b',
    border: isDarkMode ? '#1f1f2e' : '#e2e8f0',
    headerBg: isDarkMode ? '#08080c' : '#ffffff'
  }

  const userAvatarUrl =
    activeSession?.user?.user_metadata?.avatar_url ||
    activeSession?.user?.user_metadata?.picture ||
    activeSession?.user?.user_metadata?.avatar ||
    null

  const responsiveCss = `
    .tw-app-root, .tw-app-root *, .tw-app-root *::before, .tw-app-root *::after {
      box-sizing: border-box;
    }
    .tw-home-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 36px;
      gap: 12px;
      flex-wrap: wrap;
    }
    .tw-home-logo-title {
      margin: 0;
      font-size: 21px;
      font-weight: 900;
    }
    .tw-home-hero {
      text-align: center;
      padding: 72px 20px 44px 20px;
      position: relative;
    }
    .tw-gemini-glow {
      position: absolute;
      top: 22%;
      left: 50%;
      transform: translateX(-50%);
      width: min(620px, 92vw);
      height: 220px;
      background: radial-gradient(
        ellipse at 25% 50%,
        rgba(66, 133, 244, 0.22) 0%,
        transparent 60%
      ),
      radial-gradient(
        ellipse at 55% 45%,
        rgba(155, 114, 203, 0.22) 0%,
        transparent 62%
      ),
      radial-gradient(
        ellipse at 82% 55%,
        rgba(217, 101, 112, 0.20) 0%,
        transparent 60%
      );
      filter: blur(46px);
      pointer-events: none;
      z-index: 1;
    }
    .tw-home-h1 {
      position: relative;
      z-index: 2;
      font-size: 46px;
      font-weight: 900;
      margin: 0 auto 18px auto;
      max-width: 850px;
      line-height: 1.3;
    }
    .tw-comment-form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .tw-comment-body {
      margin: 8px 0 0 0;
      font-size: 14.5px;
      line-height: 1.65;
      padding-inline-start: 48px;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .tw-comment-card {
      padding: 15px;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
      max-width: 100%;
      touch-action: pan-y;
      overscroll-behavior-x: contain;
    }
    @media (max-width: 768px) {
      .tw-home-header {
        padding: 12px 14px;
        gap: 8px;
      }
      .tw-home-logo-title {
        font-size: 16px;
      }
      .tw-home-hero {
        padding: 44px 14px 30px 14px;
      }
      .tw-gemini-glow {
        top: 18%;
        height: 170px;
        filter: blur(36px);
      }
      .tw-home-h1 {
        font-size: 28px;
        line-height: 1.35;
      }
      .tw-section-card {
        padding: 20px 14px !important;
        border-radius: 16px !important;
      }
      .tw-comment-form-grid {
        grid-template-columns: 1fr;
      }
      .tw-comment-body {
        padding-inline-start: 0;
        font-size: 14px;
      }
    }
  `

  if (currentView === 'dashboard') {
    if (!hasAccess) {
      return (
        <Auth
          onBackToHome={() => setCurrentView('home')}
          onSuccess={() => {
            setIsDemo(localStorage.getItem('timeway_is_demo') === 'true')
            setCurrentView('dashboard')
          }}
        />
      )
    }
    return (
      <div
        className="tw-app-root"
        style={{
          backgroundColor: theme.bg,
          minHeight: '100vh',
          color: theme.text,
          overflowX: 'clip',
          maxWidth: '100%'
        }}
      >
        <BetaBanner dir="rtl" />
        <style>{responsiveCss}</style>
        <div
          style={{
            backgroundColor: theme.cardBg,
            padding: '8px 16px',
            borderBottom: `1px solid ${theme.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap'
          }}
        >
          <button
            onClick={() => setCurrentView('home')}
            style={{
              background: 'none',
              border: 'none',
              color: theme.subText,
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold'
            }}
          >
            🏠 العودة للصفحة الرئيسية
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '12px',
                color: isDemo ? '#fbbf24' : '#10b981',
                overflowWrap: 'anywhere'
              }}
            >
              {isDemo
                ? '⚡ وضع معاينة تجريبية (بدون كلمة مرور)'
                : `مُسجّل دخول كـ ${activeSession?.user?.email}`}
            </span>
            {isDemo && (
              <button
                onClick={handleLogout}
                style={{
                  padding: '4px 10px',
                  borderRadius: '8px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bg,
                  color: theme.text,
                  cursor: 'pointer',
                  fontSize: '11.5px',
                  fontWeight: 'bold'
                }}
              >
                إنهاء التجربة
              </button>
            )}
          </div>
        </div>
        <Dashboard
          session={activeSession}
          isDemo={isDemo}
          onBackToHome={() => setCurrentView('home')}
        />
      </div>
    )
  }

  if (currentView === 'auth') {
    return (
      <Auth
        onBackToHome={() => setCurrentView('home')}
        onSuccess={() => {
          setIsDemo(localStorage.getItem('timeway_is_demo') === 'true')
          try {
            const parsed = JSON.parse(localStorage.getItem('timeway_demo_user') || 'null')
            setDemoUser(parsed)
          } catch {
            setDemoUser(null)
          }
          setCurrentView('dashboard')
        }}
      />
    )
  }

  if (currentView === 'dictionary') {
    return (
      <div
        className="tw-app-root"
        style={{
          minHeight: '100vh',
          backgroundColor: theme.bg,
          color: theme.text,
          fontFamily: 'Cairo, sans-serif',
          padding: '28px 14px',
          overflowX: 'clip'
        }}
        dir="rtl"
      >
        <BetaBanner dir="rtl" />
        <style>{responsiveCss}</style>
        <div
          className="tw-section-card"
          style={{
            maxWidth: '800px',
            margin: '0 auto',
            backgroundColor: theme.cardBg,
            padding: '32px',
            borderRadius: '16px',
            border: `1px solid ${theme.border}`
          }}
        >
          <button
            onClick={() => setCurrentView('home')}
            style={{
              background: 'none',
              border: 'none',
              color: '#60a5fa',
              cursor: 'pointer',
              fontWeight: 'bold',
              marginBottom: '18px'
            }}
          >
            ← العودة للصفحة الرئيسية
          </button>
          <h2 style={{ color: '#8b5cf6', marginBottom: '10px' }}>
            📖 المعجم العربي اللغوي الشامل
          </h2>
          <p style={{ color: theme.subText, fontSize: '14px', marginBottom: '22px' }}>
            ابحث عن معاني الكلمات الفصحى، الجذور، والمضادات والأمثلة التوضيحية بدقة متناهية.
          </p>

          <form
            onSubmit={handleRealDictionarySearch}
            style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}
          >
            <input
              type="text"
              placeholder="اكتب الكلمة للبحث في المعجم..."
              value={dictQuery}
              onChange={(e) => setDictQuery(e.target.value)}
              style={{
                flex: '1 1 200px',
                minWidth: 0,
                padding: '12px 15px',
                borderRadius: '10px',
                backgroundColor: theme.bg,
                color: theme.text,
                border: `1px solid ${theme.border}`,
                fontSize: '15px'
              }}
            />
            <button
              type="submit"
              disabled={isDictLoading}
              style={{
                padding: '12px 24px',
                backgroundColor: '#8b5cf6',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '15px'
              }}
            >
              {isDictLoading ? 'جاري البحث...' : 'بحث لغوي'}
            </button>
          </form>

          {dictResult && (
            <div
              style={{
                padding: '18px',
                backgroundColor: theme.bg,
                borderRadius: '12px',
                border: `1px solid ${theme.border}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                overflowWrap: 'anywhere'
              }}
            >
              {dictResult.type === 'found' && (
                <div>
                  <h3 style={{ color: '#8b5cf6', margin: '0 0 8px 0', fontSize: '20px' }}>
                    📌 {dictResult.data.word}
                  </h3>
                  <p style={{ margin: '0 0 6px 0', fontSize: '15px', lineHeight: '1.6' }}>
                    <strong>المعنى:</strong> {dictResult.data.meaning || dictResult.data.definition}
                  </p>
                  {dictResult.data.root && (
                    <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: '#10b981' }}>
                      <strong>الجذر اللغوي:</strong> {dictResult.data.root}
                    </p>
                  )}
                  {dictResult.data.antonym && (
                    <p style={{ margin: '0 0 6px 0', fontSize: '14px', color: '#ef4444' }}>
                      <strong>المضاد:</strong> {dictResult.data.antonym}
                    </p>
                  )}
                  {dictResult.data.example && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '13px',
                        color: theme.subText,
                        fontStyle: 'italic'
                      }}
                    >
                      <strong>مثال توضيحي:</strong> {dictResult.data.example}
                    </p>
                  )}
                </div>
              )}
              {dictResult.type === 'not_found' && (
                <div>
                  <h3 style={{ color: '#ef4444', margin: '0 0 8px 0' }}>{dictResult.word}</h3>
                  <p style={{ margin: 0, fontSize: '15px', lineHeight: '1.6', color: theme.subText }}>
                    {dictResult.meaning}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className="tw-app-root"
      style={{
        minHeight: '100vh',
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: 'Cairo, sans-serif',
        overflowX: 'clip',
        maxWidth: '100%'
      }}
      dir="rtl"
    >
      <BetaBanner dir="rtl" />
      <style>{responsiveCss}</style>

      <header
        className="tw-home-header"
        style={{
          backgroundColor: theme.headerBg,
          borderBottom: `1px solid ${theme.border}`,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          width: '100%'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div
            style={{
              width: '50px',
              height: '50px',
              padding: '2px',
              borderRadius: '11px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.35)',
              flexShrink: 0,
              overflow: 'hidden'
            }}
          >
            <img
              src="/logo.svg"
              alt="TimeWay Logo"
              style={{ width: '100%', height: '100%', borderRadius: '9px', objectFit: 'cover' }}
            />
          </div>
          <h2
            className="tw-home-logo-title"
            style={{
              background: 'linear-gradient(90deg, #ef4444, #3b82f6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            TimeWay SaaS
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            style={{
              padding: '7px 12px',
              borderRadius: '10px',
              border: `1px solid ${theme.border}`,
              backgroundColor: theme.cardBg,
              color: theme.text,
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 'bold'
            }}
          >
            {isDarkMode ? '☀️ وضع فاتح' : '🌙 وضع غامق'}
          </button>

          {hasAccess ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <div
                onClick={() => setShowProfileModal(true)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid #10b981',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#3b82f6',
                  color: '#fff',
                  fontWeight: 'bold',
                  flexShrink: 0
                }}
                title="اضغط لعرض معلوماتك الشخصية"
              >
                {userAvatarUrl ? (
                  <img
                    src={userAvatarUrl}
                    alt="User Avatar"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span>{(activeSession?.user?.email || 'D').charAt(0).toUpperCase()}</span>
                )}
              </div>

              <button
                onClick={() => setCurrentView('dashboard')}
                style={{
                  padding: '7px 14px',
                  borderRadius: '18px',
                  border: '1px solid #10b981',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  color: '#34d399',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '12.5px'
                }}
              >
                لوحة التحكم
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={handleDirectDemoEntry}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(16, 185, 129, 0.45)',
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  color: '#6ee7b7',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '12.5px'
                }}
              >
                ⚡ تجربة فورية
              </button>
              <button
                onClick={handleStartClick}
                style={{
                  padding: '8px 16px',
                  borderRadius: '10px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: 'transparent',
                  color: theme.text,
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                تسجيل الدخول
              </button>
            </>
          )}
        </div>
      </header>

      {showProfileModal && activeSession && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div
            style={{
              backgroundColor: theme.cardBg,
              border: `1px solid ${theme.border}`,
              borderRadius: '20px',
              padding: '26px',
              width: '100%',
              maxWidth: '400px',
              textAlign: 'center',
              boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
            }}
          >
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                overflow: 'hidden',
                margin: '0 auto 14px auto',
                border: '3px solid #3b82f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#10b981',
                color: '#fff',
                fontSize: '30px',
                fontWeight: 'bold'
              }}
            >
              {userAvatarUrl ? (
                <img
                  src={userAvatarUrl}
                  alt="Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span>{(activeSession.user.email || 'D').charAt(0).toUpperCase()}</span>
              )}
            </div>

            <h3 style={{ margin: '0 0 5px 0', fontSize: '19px', color: theme.text }}>
              {activeSession.user.user_metadata?.full_name || activeSession.user.email.split('@')[0]}
            </h3>
            <p
              style={{
                color: theme.subText,
                fontSize: '13px',
                margin: '0 0 18px 0',
                overflowWrap: 'anywhere'
              }}
            >
              {activeSession.user.email}
            </p>

            <div
              style={{
                backgroundColor: theme.bg,
                padding: '14px',
                borderRadius: '12px',
                border: `1px solid ${theme.border}`,
                textAlign: 'right',
                marginBottom: '18px',
                fontSize: '13.5px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <span style={{ color: theme.text }}>
                👤 <strong>نوع الحساب:</strong> {isDemo ? 'معاينة تجريبية فورية' : 'مسجل عبر النظام السحابي'}
              </span>
              <span style={{ color: theme.text }}>
                🆔 <strong>معرف المستخدم:</strong> {String(activeSession.user.id).substring(0, 8)}...
              </span>
              <span style={{ color: theme.text }}>
                🟢 <strong>حالة الإشعارات:</strong> مفعلة
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleLogout}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {isDemo ? 'إنهاء التجربة' : 'تسجيل الخروج'}
              </button>
              <button
                onClick={() => setShowProfileModal(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: theme.bg,
                  color: theme.text,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '10px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="tw-home-hero">
        <div className="tw-gemini-glow" />

        <span
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'inline-block',
            padding: '6px 14px',
            borderRadius: '20px',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            color: '#f87171',
            fontSize: '12.5px',
            fontWeight: 'bold',
            marginBottom: '18px'
          }}
        >
          ⚡ المنصة الذكية الأولى لإدارة المذاكرة وتنظيم الوقت
        </span>

        <h1 className="tw-home-h1" style={{ color: theme.mutedLeadText }}>
          نظم وقتك، وتابع دروسك بذكاء مع منصة <br />
          <span
            style={{
              background: 'linear-gradient(90deg, #ef4444 0%, #a855f7 50%, #3b82f6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            TimeWay SaaS
          </span>
        </h1>

        <p
          style={{
            position: 'relative',
            zIndex: 2,
            color: theme.subText,
            fontSize: '16px',
            maxWidth: '650px',
            margin: '0 auto 28px auto',
            lineHeight: '1.65'
          }}
        >
          الحل الأمثل لتنظيم الحصص الدراسية، تشغيل منبهات المواعيد، وحل بنوك الأسئلة بأعلى كفاءة.
        </p>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '18px'
          }}
        >
          <button
            onClick={handleStartClick}
            style={{
              padding: '14px 28px',
              borderRadius: '14px',
              border: 'none',
              background: 'linear-gradient(90deg, #ef4444, #3b82f6)',
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '15.5px',
              cursor: 'pointer',
              boxShadow: '0 10px 26px rgba(59, 130, 246, 0.35)'
            }}
          >
            {hasAccess ? 'انتقل إلى لوحة التحكم الآن 🚀' : 'أنشئ حسابك مجاناً الآن 🚀'}
          </button>

          {!hasAccess && (
            <button
              type="button"
              onClick={handleDirectDemoEntry}
              style={{
                padding: '14px 24px',
                borderRadius: '14px',
                border: '1px solid rgba(16, 185, 129, 0.5)',
                backgroundColor: 'rgba(16, 185, 129, 0.14)',
                color: '#6ee7b7',
                fontWeight: 'bold',
                fontSize: '15px',
                cursor: 'pointer'
              }}
            >
              ⚡ دخول تجريبي فوري (بدون كلمة مرور)
            </button>
          )}
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          <button
            onClick={() => setCurrentView('dictionary')}
            style={{
              padding: '13px 24px',
              backgroundColor: theme.cardBg,
              color: '#8b5cf6',
              border: `1px solid ${theme.border}`,
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
            }}
          >
            فتح المعجم العربي اللغوي الشامل 📖
          </button>
        </div>
      </section>

      <section style={{ maxWidth: '900px', margin: '16px auto 44px auto', padding: '0 14px' }}>
        <div
          className="tw-section-card"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`,
            borderRadius: '20px',
            padding: '28px',
            textAlign: 'center',
            boxShadow: '0 15px 30px rgba(0,0,0,0.4)'
          }}
        >
          <h3 style={{ fontSize: '19px', color: '#3b82f6', marginBottom: '10px' }}>
            🔗 البوابة الرسمية للروابط الوزارية والتعليمية
          </h3>
          <p style={{ color: theme.subText, fontSize: '13px', marginBottom: '18px' }}>
            وصول مباشر وسريع لمنصات وزارة التربية والتعليم والكتب الإلكترونية
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <a
              href="https://moe.gov.eg/"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '12px 20px',
                backgroundColor: theme.bg,
                color: '#60a5fa',
                border: `1px solid ${theme.border}`,
                borderRadius: '12px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '13.5px'
              }}
            >
              🌐 موقع وزارة التربية والتعليم الرسمي
            </a>
            <a
              href="https://studentbooks.moe.gov.eg/"
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '12px 20px',
                backgroundColor: theme.bg,
                color: '#34d399',
                border: `1px solid ${theme.border}`,
                borderRadius: '12px',
                textDecoration: 'none',
                fontWeight: 'bold',
                fontSize: '13.5px'
              }}
            >
              📚 منصة التقييمات والكتب الإلكترونية
            </a>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: '900px', margin: '0 auto 50px auto', padding: '0 14px' }}>
        <h3
          style={{
            textAlign: 'center',
            fontSize: '19px',
            color: theme.subText,
            marginBottom: '20px'
          }}
        >
          ماذا تقدم لك منصة TimeWay؟ 👇
        </h3>
        <div
          className="tw-section-card"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`,
            borderRadius: '20px',
            padding: '32px',
            textAlign: 'center',
            boxShadow: '0 20px 40px rgba(0,0,0,0.45)'
          }}
        >
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>
            {activeSlide === 0 ? '📅' : activeSlide === 1 ? '⏱️' : '📝'}
          </div>
          <h3 style={{ fontSize: '22px', color: slides[activeSlide].color, margin: '0 0 10px 0' }}>
            {slides[activeSlide].title}
          </h3>
          <p
            style={{
              color: theme.subText,
              fontSize: '14.5px',
              maxWidth: '500px',
              margin: '0 auto 22px auto'
            }}
          >
            {slides[activeSlide].desc}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: activeSlide === idx ? '#3b82f6' : '#27272a',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          maxWidth: '1000px',
          margin: '0 auto 65px auto',
          padding: '0 14px',
          overflowX: 'clip',
          touchAction: 'pan-y',
          overscrollBehaviorX: 'contain'
        }}
      >
        <div
          className="tw-section-card"
          style={{
            backgroundColor: theme.cardBg,
            border: `1px solid ${theme.border}`,
            borderRadius: '20px',
            padding: '32px',
            maxWidth: '750px',
            margin: '0 auto',
            boxShadow: '0 20px 40px rgba(0,0,0,0.45)',
            overflowX: 'clip'
          }}
        >
          <span
            style={{
              color: '#3b82f6',
              fontWeight: 'bold',
              fontSize: '13px',
              display: 'block',
              textAlign: 'center'
            }}
          >
            مجتمع منصة TimeWay 💬
          </span>
          <h3
            style={{
              margin: '8px 0 8px 0',
              fontSize: '22px',
              color: theme.text,
              textAlign: 'center'
            }}
          >
            شاركنا برأيك، تعليقك، أو طلب تطويرك ✍️
          </h3>
          <p
            style={{
              color: theme.subText,
              fontSize: '13px',
              textAlign: 'center',
              marginBottom: '22px'
            }}
          >
            اكتب تعليقك وسيظهر مباشرة في القائمة أدناه.
          </p>

          <form
            onSubmit={handleSendComment}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '30px' }}
          >
            <div className="tw-comment-form-grid">
              <div style={{ minWidth: 0 }}>
                <label
                  style={{
                    display: 'block',
                    color: theme.subText,
                    fontSize: '12px',
                    marginBottom: '4px'
                  }}
                >
                  اسمك الكريم:
                </label>
                <input
                  type="text"
                  placeholder="اكتب اسمك..."
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: `1px solid ${theme.border}`,
                    backgroundColor: theme.bg,
                    color: theme.text
                  }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <label
                  style={{
                    display: 'block',
                    color: theme.subText,
                    fontSize: '12px',
                    marginBottom: '4px'
                  }}
                >
                  السنة الدراسية / التخصص:
                </label>
                <input
                  type="text"
                  placeholder="مثال: ثانية بكالوريا"
                  value={commentRole}
                  onChange={(e) => setCommentRole(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '10px',
                    border: `1px solid ${theme.border}`,
                    backgroundColor: theme.bg,
                    color: theme.text
                  }}
                />
              </div>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  color: theme.subText,
                  fontSize: '12px',
                  marginBottom: '4px'
                }}
              >
                تعليقك أو مقترحك:
              </label>
              <textarea
                placeholder="اكتب تعليقك هنا..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                required
                rows="3"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bg,
                  color: theme.text,
                  resize: 'vertical'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                padding: '13px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(90deg, #3b82f6, #10b981)',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '15px',
                cursor: 'pointer'
              }}
            >
              {isSubmitting ? 'جاري الإرسال...' : 'إرسال التعليق ونشره 🚀'}
            </button>
          </form>

          <div
            style={{
              borderTop: `1px solid ${theme.border}`,
              paddingTop: '22px',
              overflowX: 'clip',
              touchAction: 'pan-y',
              overscrollBehaviorX: 'contain'
            }}
          >
            <h4 style={{ color: theme.text, fontSize: '17px', marginBottom: '18px' }}>
              📋 قائمة التعليقات والآراء الحية:
            </h4>

            {commentsList.length === 0 ? (
              <p style={{ color: theme.subText, fontSize: '14px', textAlign: 'center' }}>
                لا توجد تعليقات حتى الآن. كن أول المشاركين! 🌟
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  maxHeight: '450px',
                  overflowY: 'auto',
                  overflowX: 'clip',
                  touchAction: 'pan-y',
                  overscrollBehaviorX: 'contain'
                }}
              >
                {commentsList.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="tw-comment-card"
                    style={{
                      backgroundColor: theme.bg,
                      border: `1px solid ${theme.border}`
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '10px',
                        flexWrap: 'wrap',
                        minWidth: 0
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          minWidth: 0,
                          flex: 1
                        }}
                      >
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #3b82f6, #10b981)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            fontSize: '15px',
                            color: '#fff',
                            flexShrink: 0
                          }}
                        >
                          <span>{item.name ? item.name.charAt(0).toUpperCase() : 'U'}</span>
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <h5
                            style={{
                              margin: 0,
                              fontSize: '14.5px',
                              color: theme.text,
                              overflowWrap: 'anywhere'
                            }}
                          >
                            {item.name}
                          </h5>
                          <span
                            style={{
                              fontSize: '12px',
                              color: '#3b82f6',
                              fontWeight: 'bold',
                              display: 'inline-block',
                              marginInlineEnd: '8px'
                            }}
                          >
                            {item.role}
                          </span>
                          {item.email && (
                            <span
                              style={{
                                fontSize: '11px',
                                color: theme.subText,
                                overflowWrap: 'anywhere'
                              }}
                            >
                              ({item.email})
                            </span>
                          )}
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', color: theme.subText, flexShrink: 0 }}>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString('ar-EG')
                          : ''}
                      </span>
                    </div>
                    <p className="tw-comment-body" style={{ color: theme.text }}>
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        style={{
          backgroundColor: isDarkMode ? '#08080e' : '#f1f5f9',
          padding: '44px 16px',
          borderTop: `1px solid ${theme.border}`
        }}
      >
        <div style={{ maxWidth: '750px', margin: '0 auto', textAlign: 'center' }}>
          <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '13px' }}>
            عن المطور والمنصة
          </span>
          <h2 style={{ fontSize: '26px', margin: '10px 0 14px 0' }}>
            مطور برؤية هندسية احترافية 💡
          </h2>
          <p style={{ color: theme.subText, fontSize: '15px', lineHeight: '1.8', margin: '0 auto' }}>
            تم تصميم وبرمجة منصة <strong>TimeWay</strong> بواسطة المطور{' '}
            <strong>Ahmed Alhwety</strong>، خصيصاً لمساعدة الطلاب على تنظيم حياتهم الدراسية بدقة
            تامة وبأحدث تقنيات الويب السحابية (SaaS).
          </p>
        </div>
      </section>

      <footer
        style={{
          backgroundColor: isDarkMode ? '#050508' : '#e2e8f0',
          padding: '32px 16px',
          borderTop: `1px solid ${theme.border}`,
          textAlign: 'center'
        }}
      >
        <h4 style={{ color: theme.text, fontSize: '15.5px', marginBottom: '14px' }}>
          تواصل مباشرة مع مطور المنصة (Ahmed Alhwety) 🌐
        </h4>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '18px',
            marginBottom: '18px',
            flexWrap: 'wrap',
            fontSize: '13.5px'
          }}
        >
          <span style={{ color: theme.subText, overflowWrap: 'anywhere' }}>
            📧 البريد:{' '}
            <a
              href="mailto:ahmedabdelhamid@gmail.com"
              style={{ color: '#3b82f6', textDecoration: 'none' }}
            >
              ahmedabdelhamid@gmail.com
            </a>
          </span>
          <span style={{ color: theme.subText }}>
            💬 واتساب:{' '}
            <a
              href="https://wa.me/01275015529"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#10b981', textDecoration: 'none' }}
            >
              راسلنا على الواتساب
            </a>
          </span>
        </div>
        <p style={{ color: theme.subText, fontSize: '12px', margin: 0 }}>
          جميع الحقوق محفوظة © 2026 منصة TimeWay SaaS تم التطوير بواسطة Ahmed Alhwety.
        </p>
      </footer>
    </div>
  )
}
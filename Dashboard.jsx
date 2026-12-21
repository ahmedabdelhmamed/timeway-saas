import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'

const DEMO_KEYS = {
  tasks: 'timeway_demo_tasks',
  goals: 'timeway_demo_goals',
  schedules: 'timeway_demo_schedules',
  profile: 'timeway_demo_profile'
}

const readDemo = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const writeDemo = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage errors
  }
}

export default function Dashboard({ session, isDemo = false, onBackToHome }) {
  const demoMode = Boolean(
    isDemo || session?.isDemo || session?.user?.id === 'demo-judge-user'
  )

  const [activePage, setActivePage] = useState('tasks')
  const [tasks, setTasks] = useState([])
  const [goals, setGoals] = useState([])
  const [schedules, setSchedules] = useState([])

  const [theme, setTheme] = useState('dark')
  const [lang, setLang] = useState('ar')
  const [selectedTone, setSelectedTone] = useState('chime')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  )

  // حالة نافذة صيانة المساعد الذكي (مقفول مؤقتاً)
  const [isAiMaintenanceOpen, setIsAiMaintenanceOpen] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      if (!mobile) setIsMobileMenuOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // 1. تشغيل إعلانات أدستررا
  useEffect(() => {
    const script1 = document.createElement('script')
    script1.async = true
    script1.setAttribute('data-cfasync', 'false')
    script1.src = 'https://bicea.org/21/0469c1769635e6c212e5c7f04ae8f8d0'
    const container1 = document.getElementById('ad-container-wrapper')
    if (container1 && !container1.hasChildNodes()) {
      container1.appendChild(script1)
    }

    const script2 = document.createElement('script')
    script2.src = 'https://bicea.org/22/1532ad0b8565723318ce695ea949ba0f'
    const adContainer2 = document.getElementById('banner-ad-container-728')
    if (adContainer2 && !adContainer2.hasChildNodes()) {
      window.atOptions = {
        key: '1532ad0b8565723318ce695ea949ba0f',
        format: 'iframe',
        height: 90,
        width: 728,
        params: {}
      }
      adContainer2.appendChild(script2)
    }
  }, [])

  // نظام تدوير الأذكار والحكمة كل 5 دقائق
  const dailyContentList = [
    {
      adhkar:
        '«اللَّهُمَّ رَبَّ السَّمَاوَاتِ السَّبْعِ وَرَبَّ الْعَرْشِ الْعَظِيمِ، رَبَّنَا وَرَبَّ كُلِّ شَيْءٍ... أَعُوذُ بِكَ مِنْ شَرِّ كُلِّ شَيْءٍ أَنْتَ آخِذٌ بِنَاصِيَتِهِ.» 🤲',
      culture:
        '«الوقت كالسيف إن لم تقطعه قطعك. التنظيم الذكي للمذاكرة يقلل الجهد ويضاعف التحصيل الدراسي.» 💡'
    },
    {
      adhkar:
        '«حسبِيَ اللَّهُ لا إِلهَ إِلا هوَ عليهِ توكلتُ وهوَ ربُّ العرشِ العظيمِ» (تُقال 7 مرات صباحاً ومساءً). 📿',
      culture:
        '«الاستمرارية في عمل صغير كل يوم تتفوق على العمل الكبير المتقطع. استمر في تحقيق أهدافك!» 🎯'
    },
    {
      adhkar:
        '«اللهم إنى أسألك العفو والعافية فى الدنيا والآخرة، اللهم إنى أسألك العفو والعافية فى ديني ودنياي وأهلي ومالي.» 🤲',
      culture:
        '«أعظم استثمار هو استثمارك في عقلك وعلمك. كل ساعة مذاكرة تقربك خطوة نحو حلمك!» 🚀'
    },
    {
      adhkar:
        '«يا حي يا قيوم برحمتك أستغيث، اصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين.» 📿',
      culture:
        '«التركيز التام لمدة جلسة بومودورو أفضل بكثير من ساعات طويلة من التشتت المتقطع.» ⏱️'
    }
  ]

  const [contentIndex, setContentIndex] = useState(0)

  useEffect(() => {
    const adhkarInterval = setInterval(() => {
      setContentIndex((prev) => (prev + 1) % dailyContentList.length)
    }, 300000)
    return () => clearInterval(adhkarInterval)
  }, [])

  const currentDailyContent = dailyContentList[contentIndex]

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const t = {
    ar: {
      appName: 'TimeWay SaaS 🚀',
      tasksTab: '📝 المهام اليومية',
      goalsTab: '🎯 الأهداف الكبرى',
      timerTab: '⏱️ مؤقت التركيز والراحة',
      scheduleTab: '📅 التقويم الأسبوعي للحصص',
      knowledgeTab: '💡 الموسوعة المتجددة والأذكار',
      linksTab: '🔗 الروابط والكتب الوزارية',
      settingsTab: '⚙️ الإعدادات والبروفايل',
      logout: demoMode ? 'إنهاء التجربة' : 'تسجيل الخروج',
      totalTasks: 'مهام اليوم',
      completionRate: 'نسبة الإنجاز اليومي',
      goalsCompletionRate: 'نسبة إنجاز الأهداف',
      activeSchedules: 'الحصص المسجلة',
      tasksList: '📝 ما سأنجزه اليوم (تتجدد تلقائياً كل منتصف ليل)',
      taskPlaceholder: 'اكتب مهمتك الدراسية هنا...',
      addTaskBtn: 'إضافة مهمة',
      goalsTitle: '🎯 أهداف المذاكرة الكبرى للسنة الدراسية',
      goalsDesc: 'حدد أهدافك الكبرى وتابع نسبة إنجازها خطوة بخطوة طوال العام!',
      goalPlaceholder: 'اكتب هدفك الدراسي الكبير...',
      addGoalBtn: 'إضافة هدف كبير',
      delete: 'حذف',
      timerTitle: '⏱️ مؤقت المذاكرة ووقت الراحة',
      startFocus: 'ابدأ التركيز 🚀',
      startBreak: 'خذ وقت الراحة ☕',
      pause: 'إيقاف ⏸️',
      reset: 'إعادة ضبط 🔄',
      scheduleTitle: '📅 التقويم الأسبوعي والمنبه الذكي',
      scheduleDesc: 'جدول شبكي أسبوعي متكامل يعرض حصصك ومواعيدك بدقة تامة!',
      lessonName: 'اسم الدرس أو المادة...',
      addLessonBtn: 'إضافة للتقويم',
      settingsTitle: '⚙️ لوحة الإعدادات والبروفايل',
      themeSettings: '🎨 مظهر التطبيق (الثيم)',
      darkMode: 'وضع أسود (Dark)',
      lightMode: 'وضع أبيض (Light)',
      langSettings: '🌐 لغة التطبيق',
      profileSettings: '👤 بيانات الحساب والبروفايل',
      fullName: 'الاسم الكامل:',
      gradeLevel: 'المرحلة الدراسية:',
      avatarUrl: 'رابط صورة البروفايل (Avatar URL):',
      saveProfile: 'حفظ بيانات البروفايل',
      passwordSettings: '🔑 تغيير كلمة المرور',
      newPassword: 'كلمة المرور الجديدة:',
      updatePasswordBtn: 'تحديث الباسورد'
    },
    en: {
      appName: 'TimeWay SaaS 🚀',
      tasksTab: '📝 Daily Tasks',
      goalsTab: '🎯 Major Goals',
      timerTab: '⏱️ Focus & Break Timer',
      scheduleTab: '📅 Weekly Calendar',
      knowledgeTab: '💡 Knowledge & Adhkar',
      linksTab: '🔗 Ministry & Books Links',
      settingsTab: '⚙️ Settings & Profile',
      logout: demoMode ? 'Exit Demo' : 'Sign Out',
      totalTasks: 'Today Tasks',
      completionRate: 'Daily Completion',
      goalsCompletionRate: 'Goals Completion',
      activeSchedules: 'Classes',
      tasksList: '📝 Today’s To-Do',
      taskPlaceholder: 'Write your study task here...',
      addTaskBtn: 'Add Task',
      goalsTitle: '🎯 Major Study Goals',
      goalsDesc: 'Set your major goals and track your progress!',
      goalPlaceholder: 'Write your major study goal...',
      addGoalBtn: 'Add Major Goal',
      delete: 'Delete',
      timerTitle: '⏱️ Flexible Focus & Break Timer',
      startFocus: 'Start Focus 🚀',
      startBreak: 'Start Break ☕',
      pause: 'Pause ⏸️',
      reset: 'Reset 🔄',
      scheduleTitle: '📅 Weekly Calendar & Smart Alarm',
      scheduleDesc: 'A complete grid calendar to manage your classes!',
      lessonName: 'Lesson name...',
      addLessonBtn: 'Add to Calendar',
      settingsTitle: '⚙️ Settings & Profile',
      themeSettings: '🎨 Theme Appearance',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      langSettings: '🌐 Language',
      profileSettings: '👤 Profile Information',
      fullName: 'Full Name:',
      gradeLevel: 'Grade Level:',
      avatarUrl: 'Avatar URL:',
      saveProfile: 'Save Profile',
      passwordSettings: '🔑 Change Password',
      newPassword: 'New Password:',
      updatePasswordBtn: 'Update Password'
    }
  }[lang]

  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newGoalTitle, setNewGoalTitle] = useState('')

  const [newEventName, setNewEventName] = useState('')
  const [newEventDay, setNewEventDay] = useState('الأحد')
  const [newEventHour, setNewEventHour] = useState('04')
  const [newEventMinute, setNewEventMinute] = useState('00')
  const [newEventAmPm, setNewEventAmPm] = useState('مساءً')

  const [profileName, setProfileName] = useState('')
  const [profileGrade, setProfileGrade] = useState('')
  const [profileAvatar, setProfileAvatar] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState('25-5')
  const [isBreakTime, setIsBreakTime] = useState(false)

  useEffect(() => {
    fetchAllData()
  }, [demoMode])

  const fetchAllData = async () => {
    if (demoMode) {
      setTasks(readDemo(DEMO_KEYS.tasks, []))
      setGoals(readDemo(DEMO_KEYS.goals, []))
      setSchedules(readDemo(DEMO_KEYS.schedules, []))
      const prof = readDemo(DEMO_KEYS.profile, {
        full_name: session?.user?.user_metadata?.full_name || 'طالب تجريبي (معاينة)',
        grade_level: session?.user?.user_metadata?.grade_level || 'ثانية بكالوريا',
        avatar_url: session?.user?.user_metadata?.avatar_url || '',
        theme: 'dark',
        language: 'ar'
      })
      setProfileName(prof.full_name || '')
      setProfileGrade(prof.grade_level || '')
      setProfileAvatar(prof.avatar_url || '')
      if (prof.theme) setTheme(prof.theme)
      if (prof.language) setLang(prof.language)
      return
    }

    const todayStr = new Date().toISOString().split('T')[0]
    const { data: taskData } = await supabase
      .from('tasks')
      .select('*')
      .gte('created_at', todayStr + 'T00:00:00')
      .order('created_at', { ascending: false })

    if (taskData) setTasks(taskData)

    const { data: goalData } = await supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: false })
    if (goalData) setGoals(goalData)

    const { data: schedData } = await supabase
      .from('schedules')
      .select('*')
      .order('created_at', { ascending: false })
    if (schedData) setSchedules(schedData)

    const { data: profData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()

    if (profData) {
      setProfileName(profData.full_name || '')
      setProfileGrade(profData.grade_level || '')
      setProfileAvatar(profData.avatar_url || '')
      if (profData.theme) setTheme(profData.theme)
      if (profData.language) setLang(profData.language)
    } else {
      setProfileName('')
      setProfileGrade('')
      setProfileAvatar('')
    }
  }

  const handleThemeChange = async (newTheme) => {
    setTheme(newTheme)
    if (demoMode) {
      const prof = readDemo(DEMO_KEYS.profile, {})
      writeDemo(DEMO_KEYS.profile, { ...prof, theme: newTheme })
      return
    }
    await supabase.from('profiles').upsert({ id: session.user.id, theme: newTheme })
  }

  const handleLangChange = async (newLang) => {
    setLang(newLang)
    if (demoMode) {
      const prof = readDemo(DEMO_KEYS.profile, {})
      writeDemo(DEMO_KEYS.profile, { ...prof, language: newLang })
      return
    }
    await supabase.from('profiles').upsert({ id: session.user.id, language: newLang })
  }

  const handleSignOut = async () => {
    if (demoMode) {
      localStorage.removeItem('timeway_is_demo')
      localStorage.removeItem('timeway_demo_user')
      window.dispatchEvent(new Event('timeway-demo-change'))
      if (onBackToHome) onBackToHome()
      return
    }
    await supabase.auth.signOut()
  }

  const playCustomAlarmTone = (toneType, lessonTitle) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const notes = [523.25, 659.25, 783.99, 1046.5]

      notes.forEach((freq, index) => {
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + index * 0.15)

        gain.gain.setValueAtTime(0, audioCtx.currentTime + index * 0.15)
        gain.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + index * 0.15 + 0.05)
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + index * 0.15 + 0.8)

        osc.connect(gain)
        gain.connect(audioCtx.destination)

        osc.start(audioCtx.currentTime + index * 0.15)
        osc.stop(audioCtx.currentTime + index * 0.15 + 0.8)
      })
    } catch (e) {
      console.log('Audio play error:', e)
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('TimeWay 🔔 تنبيه', { body: lessonTitle })
    }
  }

  useEffect(() => {
    const dayMap = {
      0: 'الأحد',
      1: 'الإثنين',
      2: 'الثلاثاء',
      3: 'الأربعاء',
      4: 'الخميس',
      5: 'الجمعة',
      6: 'السبت'
    }
    const interval = setInterval(() => {
      const now = new Date()
      const currentDay = dayMap[now.getDay()]
      let hours = now.getHours()
      const currentMinutes = now.getMinutes().toString().padStart(2, '0')
      const currentAmPm = hours >= 12 ? 'مساءً' : 'صباحاً'
      hours = hours % 12 || 12
      const currentTimeStr = `${hours.toString().padStart(2, '0')}:${currentMinutes} ${currentAmPm}`

      schedules.forEach((schedule) => {
        if (schedule.day_of_week === currentDay && schedule.event_time === currentTimeStr) {
          playCustomAlarmTone(selectedTone, `حان الآن موعد حصتك: "${schedule.event_name}"!`)
        }
      })
    }, 30000)
    return () => clearInterval(interval)
  }, [schedules, selectedTone])

  useEffect(() => {
    let timer
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false)
      playCustomAlarmTone(
        selectedTone,
        isBreakTime
          ? 'انتهت فترة الراحة! هيا لنعود للمذاكرة 🚀'
          : 'انتهى وقت التركيز! خذ استراحتك الآن ☕'
      )
    }
    return () => clearInterval(timer)
  }, [isRunning, timeLeft, isBreakTime, selectedTone])

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const handleAddTask = async (e) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    if (demoMode) {
      const newTask = {
        id: 'task-' + Date.now(),
        title: newTaskTitle.trim(),
        status: 'pending',
        created_at: new Date().toISOString()
      }
      const next = [newTask, ...tasks]
      setTasks(next)
      writeDemo(DEMO_KEYS.tasks, next)
      setNewTaskTitle('')
      return
    }

    const { error } = await supabase
      .from('tasks')
      .insert([{ user_id: session.user.id, title: newTaskTitle, status: 'pending' }])
    if (!error) {
      setNewTaskTitle('')
      fetchAllData()
    }
  }

  const toggleTaskStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'completed' ? 'pending' : 'completed'

    if (demoMode) {
      const next = tasks.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
      setTasks(next)
      writeDemo(DEMO_KEYS.tasks, next)
      return
    }

    await supabase.from('tasks').update({ status: nextStatus }).eq('id', id)
    fetchAllData()
  }

  const handleDeleteTask = async (id) => {
    if (demoMode) {
      const next = tasks.filter((item) => item.id !== id)
      setTasks(next)
      writeDemo(DEMO_KEYS.tasks, next)
      return
    }
    await supabase.from('tasks').delete().eq('id', id)
    fetchAllData()
  }

  const handleAddGoal = async (e) => {
    e.preventDefault()
    if (!newGoalTitle.trim()) return

    if (demoMode) {
      const newGoal = {
        id: 'goal-' + Date.now(),
        title: newGoalTitle.trim(),
        is_completed: false,
        created_at: new Date().toISOString()
      }
      const next = [newGoal, ...goals]
      setGoals(next)
      writeDemo(DEMO_KEYS.goals, next)
      setNewGoalTitle('')
      return
    }

    const { error } = await supabase
      .from('goals')
      .insert([{ user_id: session.user.id, title: newGoalTitle, is_completed: false }])
    if (!error) {
      setNewGoalTitle('')
      fetchAllData()
    }
  }

  const toggleGoalState = async (id, currentCompleted) => {
    const nextCompleted = !currentCompleted

    if (demoMode) {
      const next = goals.map((item) =>
        item.id === id ? { ...item, is_completed: nextCompleted } : item
      )
      setGoals(next)
      writeDemo(DEMO_KEYS.goals, next)
      return
    }

    await supabase.from('goals').update({ is_completed: nextCompleted }).eq('id', id)
    fetchAllData()
  }

  const handleDeleteGoal = async (id) => {
    if (demoMode) {
      const next = goals.filter((item) => item.id !== id)
      setGoals(next)
      writeDemo(DEMO_KEYS.goals, next)
      return
    }
    await supabase.from('goals').delete().eq('id', id)
    fetchAllData()
  }

  const handleAddSchedule = async (e) => {
    e.preventDefault()
    if (!newEventName.trim()) return
    const formattedTime = `${newEventHour}:${newEventMinute} ${newEventAmPm}`

    if (demoMode) {
      const newSch = {
        id: 'sch-' + Date.now(),
        event_name: newEventName.trim(),
        day_of_week: newEventDay,
        event_time: formattedTime,
        created_at: new Date().toISOString()
      }
      const next = [newSch, ...schedules]
      setSchedules(next)
      writeDemo(DEMO_KEYS.schedules, next)
      setNewEventName('')
      return
    }

    const { error } = await supabase.from('schedules').insert([
      {
        user_id: session.user.id,
        event_name: newEventName,
        day_of_week: newEventDay,
        event_time: formattedTime
      }
    ])
    if (!error) {
      setNewEventName('')
      fetchAllData()
    }
  }

  const handleDeleteSchedule = async (id) => {
    if (demoMode) {
      const next = schedules.filter((item) => item.id !== id)
      setSchedules(next)
      writeDemo(DEMO_KEYS.schedules, next)
      return
    }
    await supabase.from('schedules').delete().eq('id', id)
    fetchAllData()
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault()

    if (demoMode) {
      const prof = readDemo(DEMO_KEYS.profile, {})
      writeDemo(DEMO_KEYS.profile, {
        ...prof,
        full_name: profileName,
        grade_level: profileGrade,
        avatar_url: profileAvatar
      })
      alert('تم حفظ بيانات البروفايل محلياً في وضع التجربة بنجاح! ✅')
      return
    }

    const { error } = await supabase.from('profiles').upsert({
      id: session.user.id,
      full_name: profileName,
      grade_level: profileGrade,
      avatar_url: profileAvatar
    })

    if (!error) {
      alert('تم حفظ وتثبيت بيانات البروفايل بنجاح! ✅')
      fetchAllData()
    } else {
      alert('خطأ في الحفظ: ' + error.message)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (!newPassword.trim()) return
    if (demoMode) {
      alert('تغيير كلمة المرور متاح فقط للحسابات المسجلة (أنت الآن في وضع المعاينة التجريبية) 🔑')
      setNewPassword('')
      return
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (!error) {
      alert('تم تغيير كلمة المرور بنجاح! 🔑')
      setNewPassword('')
    }
  }

  const daysOfWeek = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
  const minuteOptions = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']

  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length
  const progressPercent = tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0

  const completedGoalsCount = goals.filter((g) => g.is_completed === true).length
  const goalsProgressPercent = goals.length > 0 ? Math.round((completedGoalsCount / goals.length) * 100) : 0

  const isDark = theme === 'dark'
  const bgMain = isDark ? '#000000' : '#ffffff'
  const bgCard = isDark ? '#121212' : '#f8fafc'
  const textMain = isDark ? '#f8fafc' : '#0f172a'
  const borderCard = isDark ? '#27272a' : '#e2e8f0'
  const textSub = isDark ? '#a1a1aa' : '#64748b'

  const currentAvatar =
    profileAvatar ||
    session?.user?.user_metadata?.avatar_url ||
    session?.user?.user_metadata?.picture ||
    null

  return (
    <div
      className="tw-dash-root"
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: bgMain,
        color: textMain,
        fontFamily: 'Cairo, sans-serif',
        overflowX: 'clip',
        boxSizing: 'border-box'
      }}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      <style>{`
        .tw-dash-root *, .tw-dash-root *::before, .tw-dash-root *::after {
          box-sizing: border-box;
        }
        .tw-dash-main {
          padding: 28px;
        }
        .tw-dash-header {
          padding: 12px 24px;
        }
        @media (max-width: 768px) {
          .tw-dash-header {
            padding: 10px 14px !important;
            gap: 8px !important;
          }
          .tw-dash-main {
            padding: 16px 14px 90px 14px !important;
          }
          .tw-dash-card-pad {
            padding: 18px 14px !important;
            border-radius: 14px !important;
          }
          .tw-dash-timer-num {
            font-size: 52px !important;
          }
        }
      `}</style>

      {/* الهيدر العلوي */}
      <header
        className="tw-dash-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          backgroundColor: bgCard,
          borderBottom: `1px solid ${borderCard}`,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          width: '100%'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flexWrap: 'wrap' }}>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="القائمة"
            style={{
              background: 'none',
              border: `1px solid ${borderCard}`,
              color: textMain,
              fontSize: '17px',
              padding: '6px 10px',
              borderRadius: '8px',
              cursor: 'pointer',
              lineHeight: 1
            }}
          >
            ☰
          </button>
          <span style={{ fontWeight: 'bold', fontSize: isMobile ? '14px' : '16px', color: '#3b82f6' }}>
            TimeWay SaaS 🚀
          </span>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              padding: '4px 9px',
              borderRadius: '20px',
              backgroundColor: demoMode
                ? 'rgba(245, 158, 11, 0.12)'
                : isOnline
                ? 'rgba(16, 185, 129, 0.1)'
                : 'rgba(239, 68, 68, 0.1)',
              color: demoMode ? '#f59e0b' : isOnline ? '#10b981' : '#ef4444',
              border: `1px solid ${demoMode ? '#f59e0b' : isOnline ? '#10b981' : '#ef4444'}`
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: demoMode ? '#f59e0b' : isOnline ? '#10b981' : '#ef4444',
                display: 'inline-block'
              }}
            />
            <span>{demoMode ? 'وضع التجربة' : isOnline ? 'متصل' : 'غير متصل'}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActivePage('links')}
            style={{
              padding: isMobile ? '6px 10px' : '7px 14px',
              backgroundColor: '#3b82f6',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px'
            }}
          >
            🔗 الروابط الوزارية
          </button>
          <button
            onClick={handleSignOut}
            style={{
              padding: isMobile ? '6px 10px' : '7px 14px',
              backgroundColor: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '12px'
            }}
          >
            {t.logout}
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, position: 'relative', width: '100%' }}>
        {/* خلفية شفافة عند فتح القائمة على الموبايل */}
        {isMobile && isMobileMenuOpen && (
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.55)',
              zIndex: 98
            }}
          />
        )}

        {/* القائمة الجانبية */}
        <aside
          style={{
            width: '270px',
            maxWidth: '85vw',
            backgroundColor: bgCard,
            borderInlineEnd: `1px solid ${borderCard}`,
            display: 'flex',
            flexDirection: 'column',
            padding: '18px',
            position: isMobile ? 'fixed' : 'relative',
            top: isMobile ? '52px' : 0,
            bottom: 0,
            insetInlineStart: 0,
            zIndex: 99,
            overflowY: 'auto',
            transform: isMobile && !isMobileMenuOpen ? 'translateX(100%)' : 'translateX(0)',
            transition: 'transform 0.28s ease'
          }}
        >
          {onBackToHome && (
            <button
              onClick={onBackToHome}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: isDark ? '#18181b' : '#ffffff',
                border: `1px solid ${borderCard}`,
                color: '#60a5fa',
                padding: '8px 12px',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
                marginBottom: '14px'
              }}
            >
              <span>➔</span>
              <span>العودة للرئيسية</span>
            </button>
          )}

          <div
            onClick={() => {
              setActivePage('settings')
              setIsMobileMenuOpen(false)
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '18px',
              padding: '12px',
              backgroundColor: isDark ? '#18181b' : '#ffffff',
              borderRadius: '12px',
              cursor: 'pointer',
              border: `1px solid ${borderCard}`
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                overflow: 'hidden',
                backgroundColor: '#3b82f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 'bold',
                flexShrink: 0
              }}
            >
              {currentAvatar ? (
                <img
                  src={currentAvatar}
                  alt="Profile Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span>{profileName ? profileName.charAt(0).toUpperCase() : 'A'}</span>
              )}
            </div>
            <div style={{ overflow: 'hidden', minWidth: 0 }}>
              <h4
                style={{
                  margin: 0,
                  fontSize: '14px',
                  color: textMain,
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden'
                }}
              >
                {profileName || 'أحمد'}
              </h4>
              <span style={{ fontSize: '11px', color: '#10b981' }}>
                {profileGrade || 'ثانية بكالوريا'}
              </span>
            </div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '7px', flex: 1 }}>
            {[
              { id: 'tasks', label: t.tasksTab, icon: '📋' },
              { id: 'goals', label: t.goalsTab, icon: '🎯' },
              { id: 'timer', label: t.timerTab, icon: '⏱️' },
              { id: 'schedule', label: t.scheduleTab, icon: '📅' },
              { id: 'knowledge', label: t.knowledgeTab, icon: '💡' },
              { id: 'links', label: t.linksTab, icon: '🔗' },
              { id: 'settings', label: t.settingsTab, icon: '⚙️' }
            ].map((page) => (
              <button
                key={page.id}
                onClick={() => {
                  setActivePage(page.id)
                  setIsMobileMenuOpen(false)
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '13.5px',
                  textAlign: lang === 'ar' ? 'right' : 'left',
                  backgroundColor: activePage === page.id ? '#3b82f6' : 'transparent',
                  color: activePage === page.id ? '#fff' : textSub,
                  transition: '0.2s'
                }}
              >
                <span>{page.icon}</span>
                <span>{page.label}</span>
              </button>
            ))}
          </nav>

          {/* إعلان أدستررا الأول تحت القائمة الجانبية */}
          <div
            style={{
              marginTop: '16px',
              paddingTop: '14px',
              borderTop: `1px solid ${borderCard}`,
              textAlign: 'center',
              overflow: 'hidden'
            }}
          >
            <div id="container-0469c1769635e6c212e5c7f04ae8f8d0" />
            <div id="ad-container-wrapper" />
          </div>
        </aside>

        {/* المحتوى الرئيسي */}
        <main
          className="tw-dash-main"
          style={{
            flex: 1,
            minWidth: 0,
            overflowY: 'auto',
            overflowX: 'clip'
          }}
        >
          {/* الإعلان الثاني الجديد (Banner 728x90) */}
          <div
            style={{
              backgroundColor: bgCard,
              padding: '12px',
              borderRadius: '14px',
              border: `1px solid ${borderCard}`,
              marginBottom: '22px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              overflowX: 'auto',
              maxWidth: '100%'
            }}
          >
            <span style={{ fontSize: '10px', color: textSub, marginBottom: '5px' }}>
              إعلان برعاية ممولة
            </span>
            <div id="banner-ad-container-728" />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: '12px',
              marginBottom: '22px'
            }}
          >
            <div
              style={{
                backgroundColor: bgCard,
                padding: '14px 16px',
                borderRadius: '12px',
                border: `1px solid ${borderCard}`
              }}
            >
              <span style={{ color: textSub, fontSize: '12px' }}>{t.totalTasks}</span>
              <h3 style={{ margin: '5px 0 0 0', color: '#3b82f6', fontSize: '21px' }}>
                {tasks.length}
              </h3>
            </div>
            <div
              style={{
                backgroundColor: bgCard,
                padding: '14px 16px',
                borderRadius: '12px',
                border: `1px solid ${borderCard}`
              }}
            >
              <span style={{ color: textSub, fontSize: '12px' }}>{t.completionRate}</span>
              <h3 style={{ margin: '5px 0 0 0', color: '#10b981', fontSize: '21px' }}>
                {progressPercent}%
              </h3>
            </div>
            <div
              style={{
                backgroundColor: bgCard,
                padding: '14px 16px',
                borderRadius: '12px',
                border: `1px solid ${borderCard}`
              }}
            >
              <span style={{ color: textSub, fontSize: '12px' }}>{t.goalsCompletionRate}</span>
              <h3 style={{ margin: '5px 0 0 0', color: '#8b5cf6', fontSize: '21px' }}>
                {goalsProgressPercent}%
              </h3>
            </div>
            <div
              style={{
                backgroundColor: bgCard,
                padding: '14px 16px',
                borderRadius: '12px',
                border: `1px solid ${borderCard}`
              }}
            >
              <span style={{ color: textSub, fontSize: '12px' }}>{t.activeSchedules}</span>
              <h3 style={{ margin: '5px 0 0 0', color: '#f59e0b', fontSize: '21px' }}>
                {schedules.length}
              </h3>
            </div>
          </div>

          {/* 1. صفحة المهام */}
          {activePage === 'tasks' && (
            <div
              className="tw-dash-card-pad"
              style={{
                backgroundColor: bgCard,
                padding: '28px',
                borderRadius: '16px',
                border: `1px solid ${borderCard}`,
                maxWidth: '800px',
                margin: '0 auto'
              }}
            >
              <h3 style={{ marginTop: 0, fontSize: '18px', marginBottom: '18px' }}>{t.tasksList}</h3>
              <form
                onSubmit={handleAddTask}
                style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}
              >
                <input
                  type="text"
                  placeholder={t.taskPlaceholder}
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  style={{
                    flex: '1 1 200px',
                    minWidth: 0,
                    padding: '12px',
                    borderRadius: '10px',
                    border: `1px solid ${borderCard}`,
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    color: textMain,
                    fontSize: '14px'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '12px 22px',
                    backgroundColor: '#3b82f6',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {t.addTaskBtn}
                </button>
              </form>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                {tasks.length === 0 ? (
                  <p style={{ color: textSub, textAlign: 'center', padding: '26px' }}>
                    لا توجد مهام مضافة اليوم 🌙
                  </p>
                ) : (
                  tasks.map((tItem) => (
                    <li
                      key={tItem.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '13px 16px',
                        backgroundColor:
                          tItem.status === 'completed'
                            ? 'rgba(16, 185, 129, 0.1)'
                            : isDark
                            ? '#18181b'
                            : '#ffffff',
                        borderRadius: '10px',
                        border: `1px solid ${borderCard}`
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          minWidth: 0,
                          flex: 1
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={tItem.status === 'completed'}
                          onChange={() => toggleTaskStatus(tItem.id, tItem.status)}
                          style={{
                            width: '19px',
                            height: '19px',
                            cursor: 'pointer',
                            accentColor: '#10b981',
                            flexShrink: 0
                          }}
                        />
                        <span
                          style={{
                            textDecoration: tItem.status === 'completed' ? 'line-through' : 'none',
                            color: tItem.status === 'completed' ? '#10b981' : textMain,
                            fontSize: '14.5px',
                            fontWeight: '600',
                            overflowWrap: 'anywhere'
                          }}
                        >
                          {tItem.title}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteTask(tItem.id)}
                        style={{
                          color: '#ef4444',
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          flexShrink: 0
                        }}
                      >
                        {t.delete}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}

          {/* 2. صفحة الأهداف */}
          {activePage === 'goals' && (
            <div
              className="tw-dash-card-pad"
              style={{
                backgroundColor: bgCard,
                padding: '28px',
                borderRadius: '16px',
                border: `1px solid ${borderCard}`,
                maxWidth: '800px',
                margin: '0 auto'
              }}
            >
              <h3 style={{ margin: '0 0 5px 0', fontSize: '20px', color: '#8b5cf6' }}>
                {t.goalsTitle}
              </h3>
              <p style={{ color: textSub, fontSize: '13px', margin: '0 0 18px 0' }}>{t.goalsDesc}</p>

              <form
                onSubmit={handleAddGoal}
                style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}
              >
                <input
                  type="text"
                  placeholder={t.goalPlaceholder}
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  style={{
                    flex: '1 1 200px',
                    minWidth: 0,
                    padding: '12px',
                    borderRadius: '10px',
                    border: `1px solid ${borderCard}`,
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    color: textMain,
                    fontSize: '14px'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '12px 22px',
                    backgroundColor: '#8b5cf6',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {t.addGoalBtn}
                </button>
              </form>

              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                {goals.map((goal) => (
                  <li
                    key={goal.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '13px 16px',
                      backgroundColor: goal.is_completed
                        ? 'rgba(139, 92, 246, 0.1)'
                        : isDark
                        ? '#18181b'
                        : '#ffffff',
                      borderRadius: '10px',
                      border: `1px solid ${borderCard}`
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        minWidth: 0,
                        flex: 1
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={!!goal.is_completed}
                        onChange={() => toggleGoalState(goal.id, goal.is_completed)}
                        style={{
                          width: '19px',
                          height: '19px',
                          cursor: 'pointer',
                          accentColor: '#8b5cf6',
                          flexShrink: 0
                        }}
                      />
                      <span
                        style={{
                          textDecoration: goal.is_completed ? 'line-through' : 'none',
                          color: goal.is_completed ? '#8b5cf6' : textMain,
                          fontSize: '14.5px',
                          fontWeight: '600',
                          overflowWrap: 'anywhere'
                        }}
                      >
                        🎯 {goal.title}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      style={{
                        color: '#ef4444',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        flexShrink: 0
                      }}
                    >
                      {t.delete}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 3. المؤقت */}
          {activePage === 'timer' && (
            <div
              className="tw-dash-card-pad"
              style={{
                backgroundColor: bgCard,
                padding: '32px 24px',
                borderRadius: '16px',
                border: `1px solid ${borderCard}`,
                textAlign: 'center',
                maxWidth: '650px',
                margin: '0 auto'
              }}
            >
              <h3 style={{ marginTop: 0, marginBottom: '18px' }}>{t.timerTitle}</h3>

              <div style={{ marginBottom: '14px' }}>
                <span
                  style={{
                    fontSize: '13px',
                    color: isBreakTime ? '#10b981' : '#3b82f6',
                    fontWeight: 'bold',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    backgroundColor: isBreakTime
                      ? 'rgba(16, 185, 129, 0.1)'
                      : 'rgba(59, 130, 246, 0.1)'
                  }}
                >
                  {isBreakTime ? '☕ وضع الراحة والاسترخاء' : '🚀 وضع التركيز والمذاكرة العميق'}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '8px',
                  marginBottom: '20px',
                  flexWrap: 'wrap'
                }}
              >
                {[
                  { id: '25-5', label: '25 دقيقة تركيز', focusTime: 25 * 60 },
                  { id: '30-10', label: '30 دقيقة تركيز', focusTime: 30 * 60 },
                  { id: '50-10', label: '50 دقيقة تركيز', focusTime: 50 * 60 },
                  { id: '60-15', label: 'ساعة تركيز', focusTime: 60 * 60 }
                ].map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setSelectedPreset(preset.id)
                      setIsBreakTime(false)
                      setTimeLeft(preset.focusTime)
                      setIsRunning(false)
                    }}
                    style={{
                      padding: '8px 13px',
                      borderRadius: '20px',
                      border: `1px solid ${borderCard}`,
                      backgroundColor:
                        selectedPreset === preset.id && !isBreakTime
                          ? '#3b82f6'
                          : isDark
                          ? '#18181b'
                          : '#ffffff',
                      color: selectedPreset === preset.id && !isBreakTime ? '#fff' : textMain,
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '22px' }}>
                <button
                  onClick={() => {
                    setIsBreakTime(true)
                    const breakTimes = {
                      '25-5': 5 * 60,
                      '30-10': 10 * 60,
                      '50-10': 10 * 60,
                      '60-15': 15 * 60
                    }
                    setTimeLeft(breakTimes[selectedPreset] || 5 * 60)
                    setIsRunning(true)
                  }}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '15px',
                    border: '1px solid #10b981',
                    backgroundColor: isBreakTime ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                    color: isBreakTime ? '#fff' : '#10b981',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  ☕ ابدأ وقت الراحة الآن
                </button>
              </div>

              <div
                className="tw-dash-timer-num"
                style={{
                  fontSize: '68px',
                  fontWeight: '900',
                  fontFamily: 'monospace',
                  color: isBreakTime ? '#10b981' : '#3b82f6',
                  marginBottom: '26px'
                }}
              >
                {formatTime(timeLeft)}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setIsRunning(!isRunning)}
                  style={{
                    padding: '12px 26px',
                    backgroundColor: isRunning ? '#ef4444' : '#10b981',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    fontSize: '15px',
                    cursor: 'pointer'
                  }}
                >
                  {isRunning ? t.pause : t.startFocus}
                </button>
                <button
                  onClick={() => {
                    setIsRunning(false)
                    setIsBreakTime(false)
                    const times = {
                      '25-5': 25 * 60,
                      '30-10': 30 * 60,
                      '50-10': 50 * 60,
                      '60-15': 60 * 60
                    }
                    setTimeLeft(times[selectedPreset] || 25 * 60)
                  }}
                  style={{
                    padding: '12px 22px',
                    backgroundColor: isDark ? '#27272a' : '#e2e8f0',
                    color: textMain,
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  {t.reset}
                </button>
              </div>
            </div>
          )}

          {/* 4. التقويم الأسبوعي */}
          {activePage === 'schedule' && (
            <div
              className="tw-dash-card-pad"
              style={{
                backgroundColor: bgCard,
                padding: '28px',
                borderRadius: '16px',
                border: `1px solid ${borderCard}`,
                maxWidth: '920px',
                margin: '0 auto'
              }}
            >
              <h3 style={{ margin: '0 0 5px 0', fontSize: '20px', color: '#3b82f6' }}>
                {t.scheduleTitle}
              </h3>
              <p style={{ color: textSub, fontSize: '13px', margin: '0 0 18px 0' }}>
                {t.scheduleDesc}
              </p>

              <form
                onSubmit={handleAddSchedule}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                  gap: '10px',
                  marginBottom: '22px'
                }}
              >
                <input
                  type="text"
                  placeholder={t.lessonName}
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${borderCard}`,
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    color: textMain,
                    fontSize: '14px',
                    minWidth: 0
                  }}
                />

                <select
                  value={newEventDay}
                  onChange={(e) => setNewEventDay(e.target.value)}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    border: `1px solid ${borderCard}`,
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    color: textMain,
                    minWidth: 0
                  }}
                >
                  {daysOfWeek.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'flex', gap: '5px', minWidth: 0 }}>
                  <select
                    value={newEventHour}
                    onChange={(e) => setNewEventHour(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 6px',
                      borderRadius: '8px',
                      border: `1px solid ${borderCard}`,
                      backgroundColor: isDark ? '#18181b' : '#ffffff',
                      color: textMain,
                      minWidth: 0
                    }}
                  >
                    {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map(
                      (h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      )
                    )}
                  </select>
                  <select
                    value={newEventMinute}
                    onChange={(e) => setNewEventMinute(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 6px',
                      borderRadius: '8px',
                      border: `1px solid ${borderCard}`,
                      backgroundColor: isDark ? '#18181b' : '#ffffff',
                      color: textMain,
                      minWidth: 0
                    }}
                  >
                    {minuteOptions.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newEventAmPm}
                    onChange={(e) => setNewEventAmPm(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 6px',
                      borderRadius: '8px',
                      border: `1px solid ${borderCard}`,
                      backgroundColor: isDark ? '#18181b' : '#ffffff',
                      color: textMain,
                      minWidth: 0
                    }}
                  >
                    <option value="صباحاً">ص</option>
                    <option value="مساءً">م</option>
                  </select>
                </div>

                <button
                  type="submit"
                  style={{
                    padding: '10px 18px',
                    backgroundColor: '#3b82f6',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {t.addLessonBtn}
                </button>
              </form>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '12px'
                }}
              >
                {daysOfWeek.map((day) => {
                  const daySchedules = schedules.filter((s) => s.day_of_week === day)
                  return (
                    <div
                      key={day}
                      style={{
                        backgroundColor: isDark ? '#18181b' : '#ffffff',
                        padding: '14px',
                        borderRadius: '12px',
                        border: `1px solid ${borderCard}`,
                        minWidth: 0
                      }}
                    >
                      <h4
                        style={{
                          margin: '0 0 10px 0',
                          color: '#3b82f6',
                          borderBottom: `1px solid ${borderCard}`,
                          paddingBottom: '8px'
                        }}
                      >
                        {day}
                      </h4>
                      {daySchedules.map((sch) => (
                        <div
                          key={sch.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                            backgroundColor: isDark ? '#27272a' : '#f1f5f9',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            fontSize: '13px',
                            marginBottom: '6px'
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <span
                              style={{
                                fontWeight: 'bold',
                                display: 'block',
                                overflowWrap: 'anywhere'
                              }}
                            >
                              {sch.event_name}
                            </span>
                            <span style={{ fontSize: '11px', color: textSub }}>
                              ⏰ {sch.event_time}
                            </span>
                          </div>
                          <button
                            onClick={() => handleDeleteSchedule(sch.id)}
                            style={{
                              color: '#ef4444',
                              border: 'none',
                              background: 'none',
                              cursor: 'pointer',
                              fontSize: '12px',
                              flexShrink: 0
                            }}
                          >
                            {t.delete}
                          </button>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* 5. الموسوعة والأذكار */}
          {activePage === 'knowledge' && (
            <div
              className="tw-dash-card-pad"
              style={{
                backgroundColor: bgCard,
                padding: '28px',
                borderRadius: '16px',
                border: `1px solid ${borderCard}`,
                maxWidth: '800px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px'
              }}
            >
              <div
                style={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  padding: '22px',
                  borderRadius: '14px',
                  border: `1px solid ${borderCard}`
                }}
              >
                <h4 style={{ margin: '0 0 10px 0', color: '#10b981' }}>
                  📿 الأذكار المتجددة (تتغير تلقائياً كل 5 دقائق)
                </h4>
                <p style={{ fontSize: '15.5px', lineHeight: '1.8', margin: 0, color: textMain }}>
                  {currentDailyContent.adhkar}
                </p>
              </div>

              <div
                style={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  padding: '22px',
                  borderRadius: '14px',
                  border: `1px solid ${borderCard}`
                }}
              >
                <h4 style={{ margin: '0 0 10px 0', color: '#f59e0b' }}>
                  💡 الحكمة والتطوير الذاتي
                </h4>
                <p style={{ fontSize: '15.5px', lineHeight: '1.8', margin: 0, color: textMain }}>
                  {currentDailyContent.culture}
                </p>
              </div>
            </div>
          )}

          {/* 6. الروابط الوزارية الخارجية */}
          {activePage === 'links' && (
            <div
              className="tw-dash-card-pad"
              style={{
                backgroundColor: bgCard,
                padding: '28px',
                borderRadius: '16px',
                border: `1px solid ${borderCard}`,
                maxWidth: '800px',
                margin: '0 auto',
                textAlign: 'center'
              }}
            >
              <h3 style={{ color: '#3b82f6', marginTop: 0, marginBottom: '10px' }}>
                🔗 البوابة الرسمية للروابط الوزارية والتعليمية
              </h3>
              <p style={{ color: textSub, fontSize: '13px', marginBottom: '22px' }}>
                روابط مباشرة ومخصصة لجميع الطلاب للوصول للمنصات الرسمية للوزارة والتعليم
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <a
                  href="https://moe.gov.eg"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '14px',
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    color: '#60a5fa',
                    border: `1px solid ${borderCard}`,
                    borderRadius: '12px',
                    textDecoration: 'none',
                    fontWeight: 'bold',
                    fontSize: '14.5px'
                  }}
                >
                  🌐 موقع وزارة التربية والتعليم الرسمي
                </a>
                <a
                  href="https://studentbooks.moe.gov.eg/"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '14px',
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    color: '#34d399',
                    border: `1px solid ${borderCard}`,
                    borderRadius: '12px',
                    textDecoration: 'none',
                    fontWeight: 'bold',
                    fontSize: '14.5px'
                  }}
                >
                  📚 منصة التقييمات والكتب الإلكترونية
                </a>
                <a
                  href="https://www.ekb.eg"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '14px',
                    backgroundColor: isDark ? '#18181b' : '#ffffff',
                    color: '#a855f7',
                    border: `1px solid ${borderCard}`,
                    borderRadius: '12px',
                    textDecoration: 'none',
                    fontWeight: 'bold',
                    fontSize: '14.5px'
                  }}
                >
                  🎓 بنك المعرفة المصري (EKB) التعليمي الرسمي
                </a>
              </div>
            </div>
          )}

          {/* 7. لوحة الإعدادات */}
          {activePage === 'settings' && (
            <div
              className="tw-dash-card-pad"
              style={{
                backgroundColor: bgCard,
                padding: '28px',
                borderRadius: '16px',
                border: `1px solid ${borderCard}`,
                maxWidth: '800px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}
            >
              <h3 style={{ margin: 0, color: '#3b82f6' }}>{t.settingsTitle}</h3>

              <div
                style={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  padding: '18px',
                  borderRadius: '12px',
                  border: `1px solid ${borderCard}`
                }}
              >
                <h4 style={{ margin: '0 0 12px 0' }}>{t.themeSettings}</h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleThemeChange('dark')}
                    style={{
                      padding: '10px 18px',
                      backgroundColor: theme === 'dark' ? '#3b82f6' : 'transparent',
                      color: theme === 'dark' ? '#fff' : textMain,
                      border: `1px solid ${borderCard}`,
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    {t.darkMode}
                  </button>
                  <button
                    onClick={() => handleThemeChange('light')}
                    style={{
                      padding: '10px 18px',
                      backgroundColor: theme === 'light' ? '#3b82f6' : 'transparent',
                      color: theme === 'light' ? '#fff' : textMain,
                      border: `1px solid ${borderCard}`,
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    {t.lightMode}
                  </button>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  padding: '18px',
                  borderRadius: '12px',
                  border: `1px solid ${borderCard}`
                }}
              >
                <h4 style={{ margin: '0 0 12px 0' }}>{t.langSettings}</h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleLangChange('ar')}
                    style={{
                      padding: '10px 18px',
                      backgroundColor: lang === 'ar' ? '#3b82f6' : 'transparent',
                      color: lang === 'ar' ? '#fff' : textMain,
                      border: `1px solid ${borderCard}`,
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    العربية 🇸🇦
                  </button>
                  <button
                    onClick={() => handleLangChange('en')}
                    style={{
                      padding: '10px 18px',
                      backgroundColor: lang === 'en' ? '#3b82f6' : 'transparent',
                      color: lang === 'en' ? '#fff' : textMain,
                      border: `1px solid ${borderCard}`,
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    English 🇺🇸
                  </button>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  padding: '18px',
                  borderRadius: '12px',
                  border: `1px solid ${borderCard}`
                }}
              >
                <h4 style={{ margin: '0 0 14px 0', color: '#3b82f6' }}>
                  🎵 إعدادات النغمات والمنبهات الصوتية
                </h4>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '16px'
                  }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13px',
                        marginBottom: '8px',
                        color: textSub
                      }}
                    >
                      اختر نغمة التنبيه المفضلة:
                    </label>
                    <select
                      value={selectedTone}
                      onChange={(e) => setSelectedTone(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        backgroundColor: bgMain,
                        color: textMain,
                        border: `1px solid ${borderCard}`
                      }}
                    >
                      <option value="chime">🔔 هادئ (الافتراضي)</option>
                      <option value="bell">🛎️ جرس ناعم</option>
                      <option value="piano">🎹 بيانو راقي</option>
                      {localStorage.getItem('timeway_custom_audio_name') && (
                        <option value="custom">
                          🎵 {localStorage.getItem('timeway_custom_audio_name')} (نغمتي الخاصة)
                        </option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '13px',
                        marginBottom: '8px',
                        color: textSub
                      }}
                    >
                      اختر نغمة من جهازك/هاتفك:
                    </label>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => {
                        const file = e.target.files[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = function (uploadEvent) {
                            const base64Audio = uploadEvent.target.result
                            localStorage.setItem('timeway_custom_audio_base64', base64Audio)
                            localStorage.setItem('timeway_custom_audio_name', file.name)
                            alert(`تم حفظ وتعيين النغمة "${file.name}" بنجاح! 🎵`)
                            window.location.reload()
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                      style={{ fontSize: '12px', color: textSub, maxWidth: '100%' }}
                    />
                  </div>
                </div>
              </div>

              <div
                style={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  padding: '18px',
                  borderRadius: '12px',
                  border: `1px solid ${borderCard}`
                }}
              >
                <h4 style={{ margin: '0 0 14px 0' }}>{t.profileSettings}</h4>
                <form
                  onSubmit={handleUpdateProfile}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        marginBottom: '4px',
                        color: textSub
                      }}
                    >
                      الاسم الكامل:
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: `1px solid ${borderCard}`,
                        backgroundColor: bgMain,
                        color: textMain
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        marginBottom: '4px',
                        color: textSub
                      }}
                    >
                      المرحلة الدراسية:
                    </label>
                    <input
                      type="text"
                      value={profileGrade}
                      onChange={(e) => setProfileGrade(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: `1px solid ${borderCard}`,
                        backgroundColor: bgMain,
                        color: textMain
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        marginBottom: '4px',
                        color: textSub
                      }}
                    >
                      رابط صورة البروفايل (Avatar URL):
                    </label>
                    <input
                      type="text"
                      value={profileAvatar}
                      onChange={(e) => setProfileAvatar(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '8px',
                        border: `1px solid ${borderCard}`,
                        backgroundColor: bgMain,
                        color: textMain
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    style={{
                      padding: '11px',
                      backgroundColor: '#10b981',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {t.saveProfile}
                  </button>
                </form>
              </div>

              <div
                style={{
                  backgroundColor: isDark ? '#18181b' : '#ffffff',
                  padding: '18px',
                  borderRadius: '12px',
                  border: `1px solid ${borderCard}`
                }}
              >
                <h4 style={{ margin: '0 0 14px 0' }}>{t.passwordSettings}</h4>
                <form
                  onSubmit={handleUpdatePassword}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  <input
                    type="password"
                    placeholder={t.newPassword}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: `1px solid ${borderCard}`,
                      backgroundColor: bgMain,
                      color: textMain
                    }}
                  />
                  <button
                    type="submit"
                    style={{
                      padding: '11px',
                      backgroundColor: '#3b82f6',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {t.updatePasswordBtn}
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* زر الذكاء الاصطناعي العائم (مقفول مؤقتاً بنافذة جاري الصيانة) */}
      <div
        style={{
          position: 'fixed',
          bottom: isMobile ? '16px' : '24px',
          left: isMobile ? '16px' : '24px',
          zIndex: 1000
        }}
      >
        {isAiMaintenanceOpen ? (
          <div
            style={{
              width: isMobile ? 'min(330px, calc(100vw - 32px))' : '335px',
              backgroundColor: bgCard,
              border: `1px solid ${borderCard}`,
              borderRadius: '16px',
              boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                backgroundColor: '#1e293b',
                color: '#fff',
                padding: '11px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontWeight: 'bold',
                fontSize: '14px',
                borderBottom: `1px solid ${borderCard}`
              }}
            >
              <span>🔒 TimeWay AI</span>
              <button
                type="button"
                onClick={() => setIsAiMaintenanceOpen(false)}
                aria-label="إغلاق"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#cbd5e1',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                ✖
              </button>
            </div>

            <div
              style={{
                padding: '22px 18px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(245, 158, 11, 0.14)',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px'
                }}
              >
                🔒
              </div>
              <h4 style={{ margin: 0, fontSize: '16px', color: '#f59e0b' }}>
                جاري الصيانة 🛠️
              </h4>
              <p
                style={{
                  margin: 0,
                  fontSize: '13px',
                  color: textSub,
                  lineHeight: '1.65'
                }}
              >
                مساعد <strong style={{ color: textMain }}>TimeWay AI</strong> متوقف مؤقتاً للصيانة والتطوير، وسيكون مفتوحاً قريباً.
              </p>
              <button
                type="button"
                onClick={() => setIsAiMaintenanceOpen(false)}
                style={{
                  marginTop: '4px',
                  padding: '8px 18px',
                  borderRadius: '9px',
                  border: 'none',
                  backgroundColor: '#3b82f6',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                حسناً
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsAiMaintenanceOpen(true)}
            aria-label="TimeWay AI - جاري الصيانة"
            title="TimeWay AI — جاري الصيانة (سيكون مفتوحاً قريباً)"
            style={{
              position: 'relative',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: isDark ? '#18181b' : '#f1f5f9',
              color: textMain,
              border: `1.5px solid ${borderCard}`,
              fontSize: '23px',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0.92
            }}
          >
            <span>🤖</span>
            <span
              style={{
                position: 'absolute',
                top: '-3px',
                right: '-3px',
                width: '21px',
                height: '21px',
                borderRadius: '50%',
                backgroundColor: '#f59e0b',
                color: '#000',
                fontSize: '11px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                boxShadow: '0 2px 6px rgba(0,0,0,0.35)'
              }}
            >
              🔒
            </span>
          </button>
        )}
      </div>
    </div>
  )
}
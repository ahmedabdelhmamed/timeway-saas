import { useState } from 'react'

export default function QuizSection({ isDark, textMain, textSub, borderCard, bgCard }) {
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState(null)

  // بنك الأسئلة التجريبي للمواد (يمكن ربطه لاحقاً بقاعدة بيانات Supabase)
  const questionBank = {
    physics: [
      {
        question: 'ما هو وحدة قياس الشحنة الكهربائية في النظام الدولي للوحدات؟',
        options: ['الفولت', 'الأمبير', 'الكولوم', 'الأوم'],
        correct: 2
      },
      {
        question: 'في قانون أوم، شدة التيار تتناسب طردياً مع:',
        options: ['المقاومة', 'فرق الجهد', 'الزمن', 'السعة'],
        correct: 1
      }
    ],
    chemistry: [
      {
        question: 'ما هو العدد الذري لعنصر الهيدروجين؟',
        options: ['1', '2', '6', '8'],
        correct: 0
      },
      {
        question: 'الغاز الذي يشتعل بفرقعة هو غاز:',
        options: ['الأكسجين', 'النيتروجين', 'الهيدروجين', 'ثاني أكسيد الكربون'],
        correct: 2
      }
    ]
  }

  const subjects = [
    { id: 'physics', name: '⚡ الفيزياء (أسئلة الباب الأول)', count: 2, color: '#3b82f6' },
    { id: 'chemistry', name: '🧪 الكيمياء (أسئلة الباب الأول)', count: 2, color: '#ef4444' }
  ]

  const handleSelectSubject = (subId) => {
    setSelectedSubject(subId)
    setCurrentQuestionIndex(0)
    setScore(0)
    setShowResult(false)
    setSelectedAnswer(null)
  }

  const handleAnswerClick = (optionIndex) => {
    setSelectedAnswer(optionIndex)
    const questions = questionBank[selectedSubject]
    
    if (optionIndex === questions[currentQuestionIndex].correct) {
      setScore(score + 1)
    }

    setTimeout(() => {
      setSelectedAnswer(null)
      if (currentQuestionIndex + 1 < questions.length) {
        setCurrentQuestionIndex(currentQuestionIndex + 1)
      } else {
        setShowResult(true)
      }
    }, 600)
  }

  return (
    <div style={{ backgroundColor: bgCard, padding: '30px', borderRadius: '16px', border: `1px solid ${borderCard}`, maxWidth: '800px', margin: '0 auto' }}>
      <h3 style={{ marginTop: 0, fontSize: '20px', color: '#3b82f6', marginBottom: '10px' }}>🎯 بنك الأسئلة والامتحانات التجريبية</h3>
      <p style={{ color: textSub, fontSize: '14px', marginBottom: '25px' }}>اختر المادة وابدأ اختبار قدراتك بمعرفة فورية للنتيجة والتصحيح التلقائي.</p>

      {!selectedSubject ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
          {subjects.map(sub => (
            <div key={sub.id} onClick={() => handleSelectSubject(sub.id)} style={{ backgroundColor: isDark ? '#18181b' : '#ffffff', padding: '20px', borderRadius: '12px', border: `1px solid ${borderCard}`, borderInlineStart: `5px solid ${sub.color}`, cursor: 'pointer', transition: '0.2s' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: textMain }}>{sub.name}</h4>
              <span style={{ fontSize: '12px', color: textSub }}>عدد الأسئلة المتاحة: {sub.count} أسئلة</span>
            </div>
          ))}
        </div>
      ) : showResult ? (
        <div style={{ textAlign: 'center', padding: '30px' }}>
          <h2 style={{ color: '#10b981', fontSize: '24px', marginBottom: '10px' }}>🎉 انقر الاختبار بنجاح!</h2>
          <p style={{ fontSize: '18px', color: textMain, marginBottom: '20px' }}>
            نتيجتك هي: <strong style={{ color: '#3b82f6' }}>{score}</strong> من <strong style={{ color: '#3b82f6' }}>{questionBank[selectedSubject].length}</strong>
          </p>
          <button onClick={() => setSelectedSubject(null)} style={{ padding: '10px 24px', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
            اختيار مادة أخرى 🔄
          </button>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '13px', color: textSub }}>
            <span>السؤال {currentQuestionIndex + 1} من {questionBank[selectedSubject].length}</span>
            <span>الدرجة الحالية: {score}</span>
          </div>

          <h4 style={{ fontSize: '18px', color: textMain, marginBottom: '20px', lineHeight: '1.6' }}>
            {questionBank[selectedSubject][currentQuestionIndex].question}
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {questionBank[selectedSubject][currentQuestionIndex].options.map((opt, idx) => (
              <button 
                key={idx} 
                onClick={() => handleAnswerClick(idx)} 
                style={{ 
                  padding: '14px 18px', 
                  borderRadius: '10px', 
                  border: `1px solid ${borderCard}`, 
                  backgroundColor: selectedAnswer === idx ? (idx === questionBank[selectedSubject][currentQuestionIndex].correct ? '#10b981' : '#ef4444') : (isDark ? '#18181b' : '#ffffff'), 
                  color: selectedAnswer === idx ? '#fff' : textMain, 
                  textAlign: 'right', 
                  fontWeight: 'bold', 
                  cursor: 'pointer',
                  transition: '0.2s' 
                }}
              >
                {opt}
              </button>
            ))}
          </div>

          <button onClick={() => setSelectedSubject(null)} style={{ marginTop: '20px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
            ← إلغاء والعودة للمواد
          </button>
        </div>
      )}
    </div>
  )
}
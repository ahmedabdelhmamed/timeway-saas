import { useState } from 'react'

export default function KnowledgeHub({ onBackToDashboard, onBackToHome }) {
  const [activeTab, setActiveTab] = useState('adhkar')

  const todayIndex = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24))

  // أذكار الصباح والمساء والتحصين كاملة ومفصلة
  const completeAdhkar = [
    { 
      title: '☀️ آية الكرسي (سيد الحفظ والتحصين)', 
      desc: '«اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تأخذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ ما في السماوات وَمَا فِي الْأَرْضِ...» تُقرا بيقين تام للبركة وحفظ النفس.' 
    },
    { 
      title: '🌅 أذكار الصباح والمساء الأساسية', 
      desc: '«أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير. رب أسألك خير ما في هذا اليوم وخير ما بعده».' 
    },
    { 
      title: '🛡️ سيد الاستغفار', 
      desc: '«اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ وأبوء بذنبي فاغفر لي فانه لا يغفر الذنوب إلا أنت».' 
    },
    { 
      title: '🌿 دعاء التحصين الشامل', 
      desc: '«بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم» (تُقال ثلاث مرات صباحاً ومساءً).' 
    },
    { 
      title: '🤲 التسبيح والتهليل المباركة', 
      desc: '«سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته» (تُقال ثلاث مرات).' 
    }
  ]

  // معلومات عامة هادفة وقيمة (عن مصر، التاريخ، العلوم، والإنتاجية)
  const smartKnowledge = [
    { 
      category: '🇪🇬 عن مصرنا الحبيبة وتاريخها العريق', 
      title: 'مصر مهبط الحضارات والتاريخ', 
      desc: 'تعتبر مصر واحدة من أقدم العهود الحضارية في تاريخ البشرية، حيث نشأت حضارة الوادي على نيلها العظيم، وساهمت في إثراء العلوم والفنون الإنسانية عبر التاريخ.' 
    },
    { 
      category: '💻 التكنولوجيا والبرمجة الحديثة', 
      title: 'قوة لغة JavaScript وتأثيرها العالمي', 
      desc: 'لغة البرمجة التي تدير واجهات الويب وتجعل التطبيقات تفاعلية وذكية، وهي الأساس الذي بُنيت عليه منصة TimeWay التي تبرمجها بنفسك اليوم.' 
    },
    { 
      category: '🌍 جغرافيا واستراتيجية', 
      title: 'موقع مصر الفريد كملتقى للقارات', 
      desc: 'تربط مصر بين قارتي إفريقيا وآسيا، وتتحكم في قناة السويس، مما يجعلها الشريان التجاري الأهم عالمياً لنقل البضائع والطاقة.' 
    },
    { 
      category: '🧠 علم النفس والتركيز الدراسي', 
      title: 'استراتيجية التركيز والذاكرة بعيدة المدى', 
      desc: 'أثبتت الدراسات أن أخذ استراحة قصيرة مدتها 5 دقائق بعد كل 25 دقيقة مذاكرة يعيد شحن طاقة الدماغ ويمنع النسيان المتراكم.' 
    }
  ]

  const dailyFact = smartKnowledge[todayIndex % smartKnowledge.length]

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#09090b', color: '#f8fafc', padding: '30px', fontFamily: 'Cairo, sans-serif' }} dir="rtl">
      
      {/* الهيدر */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '1px solid #27272a', paddingBottom: '15px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', color: '#3b82f6' }}>💡 موسوعة المعرفة والأذكار المباركة</h1>
          <p style={{ color: '#a1a1aa', fontSize: '13px', margin: '5px 0 0 0' }}>حصنك الروحي اليومي وموسوعة المعرفة والثقافة الهادفة المتجددة يومياً</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          {onBackToDashboard && (
            <button onClick={onBackToDashboard} style={{ padding: '10px 16px', backgroundColor: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              رجوع لوحة التحكم ↩️
            </button>
          )}
          {onBackToHome && (
            <button onClick={onBackToHome} style={{ padding: '10px 16px', backgroundColor: '#18181b', border: '1px solid #27272a', color: '#60a5fa', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              الرئيسية 🏠
            </button>
          )}
        </div>
      </div>

      {/* بطاقة معلومة اليوم المتجددة تلقائياً */}
      <div style={{ backgroundColor: '#121212', padding: '24px', borderRadius: '16px', border: '1px solid #3b82f6', marginBottom: '30px', background: 'linear-gradient(135deg, #121212 0%, #1e1b4b 100%)' }}>
        <span style={{ fontSize: '12px', backgroundColor: '#3b82f6', color: '#fff', padding: '4px 10px', borderRadius: '20px', fontWeight: 'bold' }}>✨ معلومة وثقافة اليوم المتجددة</span>
        <h2 style={{ margin: '12px 0 8px 0', fontSize: '20px', color: '#60a5fa' }}>{dailyFact.title}</h2>
        <span style={{ display: 'block', fontSize: '12px', color: '#10b981', marginBottom: '8px' }}>{dailyFact.category}</span>
        <p style={{ margin: 0, color: '#e2e8f0', fontSize: '15px', lineHeight: '1.7' }}>{dailyFact.desc}</p>
      </div>

      {/* التابات */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('adhkar')} style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', fontWeight: 'bold', cursor: 'pointer', backgroundColor: activeTab === 'adhkar' ? '#10b981' : '#18181b', color: '#fff' }}>
          🤲 أذكار الصباح والمساء والتحصين الكاملة
        </button>
        <button onClick={() => setActiveTab('knowledge')} style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', fontWeight: 'bold', cursor: 'pointer', backgroundColor: activeTab === 'knowledge' ? '#3b82f6' : '#18181b', color: '#fff' }}>
          📚 موسوعة المعرفة والثقافة العامة الهادفة
        </button>
      </div>

      {/* العرض */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {(activeTab === 'adhkar' ? completeAdhkar : smartKnowledge).map((item, index) => (
          <div key={index} style={{ backgroundColor: '#121212', padding: '20px', borderRadius: '14px', border: '1px solid #27272a', borderInlineStart: `5px solid ${activeTab === 'adhkar' ? '#10b981' : '#3b82f6'}` }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '18px', color: '#f8fafc' }}>{item.title}</h3>
            <p style={{ margin: 0, color: '#a1a1aa', fontSize: '14px', lineHeight: '1.6' }}>{item.desc || item.category}</p>
          </div>
        ))}
      </div>

    </div>
  )
}
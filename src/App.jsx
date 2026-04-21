import React, { useState, useEffect } from 'react';
import { poemsData, themes, gradeLabels } from './data/poems';
import './App.css';

// 星星评分组件
const StarRating = ({ stars, maxStars = 3 }) => (
  <div className="star-rating">
    {[...Array(maxStars)].map((_, i) => (
      <span key={i} className={`star ${i < stars ? 'filled' : ''}`}>★</span>
    ))}
  </div>
);

// 古诗卡片组件
const PoemCard = ({ poem, onClick, learned }) => (
  <div className={`poem-card ${learned ? 'learned' : ''}`} onClick={() => onClick(poem)}>
    <div className="poem-card-header">
      <span className="poem-badge">{poem.badge}</span>
      {learned && <span className="learned-badge">已学</span>}
    </div>
    <h3 className="poem-title">{poem.title}</h3>
    <p className="poem-author">{poem.author}</p>
    <p className="poem-preview">{poem.content.split('\n')[0]}</p>
    <div className="poem-difficulty">
      <StarRating stars={poem.difficulty} />
    </div>
  </div>
);

// 主题卡片组件
const ThemeCard = ({ theme, onClick }) => (
  <div className="theme-card" onClick={() => onClick(theme)}>
    <span className="theme-icon">{theme.icon}</span>
    <span className="theme-name">{theme.name}</span>
  </div>
);

// 年级选择组件
const GradeSelector = ({ selected, onChange }) => (
  <div className="grade-selector">
    {gradeLabels.map((g) => (
      <button
        key={`${g.grade}-${g.semester}`}
        className={`grade-btn ${selected?.grade === g.grade && selected?.semester === g.semester ? 'active' : ''}`}
        onClick={() => onChange({ grade: g.grade, semester: g.semester })}
      >
        {g.label}
      </button>
    ))}
  </div>
);

// 首页
const HomePage = ({ onNavigate, onSelectPoem, learnedPoems }) => {
  const [view, setView] = useState('home'); // home, grade, theme
  const [selectedGrade, setSelectedGrade] = useState(null);

  const filteredPoems = selectedGrade
    ? poemsData.filter(p => p.grade === selectedGrade.grade && p.semester === selectedGrade.semester)
    : poemsData;

  return (
    <div className="page home-page">
      <header className="app-header">
        <h1 className="app-title">📜 诗韵童年</h1>
        <p className="app-subtitle">品味经典 · 传承文化</p>
      </header>

      <div className="nav-tabs">
        <button className={`nav-tab ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')}>
          🏠 首页
        </button>
        <button className={`nav-tab ${view === 'grade' ? 'active' : ''}`} onClick={() => setView('grade')}>
          📚 年级
        </button>
        <button className={`nav-tab ${view === 'theme' ? 'active' : ''}`} onClick={() => setView('theme')}>
          🏷️ 主题
        </button>
      </div>

      {view === 'home' && (
        <div className="home-content">
          <div className="stats-card">
            <div className="stat">
              <span className="stat-number">{learnedPoems.size}</span>
              <span className="stat-label">已学习</span>
            </div>
            <div className="stat">
              <span className="stat-number">{poemsData.length}</span>
              <span className="stat-label">总篇目</span>
            </div>
            <div className="stat">
              <span className="stat-number">{Math.round((learnedPoems.size / poemsData.length) * 100)}%</span>
              <span className="stat-label">完成度</span>
            </div>
          </div>

          <div className="section">
            <h2 className="section-title">🌟 推荐学习</h2>
            <div className="poem-grid">
              {poemsData.slice(0, 4).map(poem => (
                <PoemCard
                  key={poem.id}
                  poem={poem}
                  onClick={onSelectPoem}
                  learned={learnedPoems.has(poem.id)}
                />
              ))}
            </div>
          </div>

          <div className="section">
            <h2 className="section-title">🎯 主题分类</h2>
            <div className="theme-grid">
              {themes.slice(0, 6).map(theme => (
                <ThemeCard key={theme.name} theme={theme} onClick={() => {}} />
              ))}
            </div>
          </div>
        </div>
      )}

      {view === 'grade' && (
        <div className="grade-content">
          <GradeSelector selected={selectedGrade} onChange={setSelectedGrade} />
          <div className="poem-grid">
            {(selectedGrade ? filteredPoems : poemsData).map(poem => (
              <PoemCard
                key={poem.id}
                poem={poem}
                onClick={onSelectPoem}
                learned={learnedPoems.has(poem.id)}
              />
            ))}
          </div>
        </div>
      )}

      {view === 'theme' && (
        <div className="theme-content">
          <div className="theme-list">
            {themes.map(theme => {
              const themePoems = poemsData.filter(p => p.theme.includes(theme.name));
              return (
                <div key={theme.name} className="theme-section">
                  <h3 className="theme-section-title" style={{ color: theme.color }}>
                    {theme.icon} {theme.name} ({themePoems.length})
                  </h3>
                  <div className="poem-grid compact">
                    {themePoems.map(poem => (
                      <PoemCard
                        key={poem.id}
                        poem={poem}
                        onClick={onSelectPoem}
                        learned={learnedPoems.has(poem.id)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// 古诗学习页面
const PoemPage = ({ poem, onBack, onMarkLearned, isLearned }) => {
  const [showTranslation, setShowTranslation] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [selected, setSelected] = useState(null);

  const quizOptions = [
    { id: 1, text: poem.author.split('·')[0] },
    { id: 2, text: '唐代其他诗人' },
    { id: 3, text: '宋代诗人' },
    { id: 4, text: '清代诗人' }
  ];

  return (
    <div className="page poem-page">
      <button className="back-btn" onClick={onBack}>← 返回</button>
      
      <div className="poem-container">
        <div className="poem-header">
          <span className="poem-badge-large">{poem.badge}</span>
          <h1 className="poem-title-large">{poem.title}</h1>
          <p className="poem-author-large">{poem.author}</p>
        </div>

        <div className="poem-content-box">
          {poem.content.split('\n').map((line, i) => (
            <p key={i} className="poem-line">{line}</p>
          ))}
        </div>

        <div className="poem-info">
          <div className="info-item">
            <span className="info-label">难度</span>
            <StarRating stars={poem.difficulty} />
          </div>
          <div className="info-item">
            <span className="info-label">年级</span>
            <span className="info-value">一年级{poem.semester === '上' ? '上' : '下'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">主题</span>
            <span className="info-value">{poem.theme.join('、')}</span>
          </div>
        </div>

        <button 
          className="translate-btn"
          onClick={() => setShowTranslation(!showTranslation)}
        >
          {showTranslation ? '🔒 隐藏译文' : '💡 查看译文'}
        </button>

        {showTranslation && (
          <div className="translation-box">
            <h3>📖 诗意解读</h3>
            <p>{poem.translation}</p>
          </div>
        )}

        <div className="quiz-section">
          <h3>📝 小测验</h3>
          <p className="quiz-question">《{poem.title}》的作者是谁？</p>
          <div className="quiz-options">
            {quizOptions.map(opt => (
              <button
                key={opt.id}
                className={`quiz-option ${selected === opt.id ? 'selected' : ''} ${selected && opt.id === 1 ? 'correct' : ''}`}
                onClick={() => setSelected(opt.id)}
              >
                {opt.text}
              </button>
            ))}
          </div>
          {selected && (
            <p className="quiz-result">
              {selected === 1 ? '🎉 回答正确！' : '😅 再想想吧～'}
            </p>
          )}
        </div>

        {!isLearned && (
          <button className="learn-btn" onClick={() => onMarkLearned(poem.id)}>
            ⭐ 完成学习
          </button>
        )}

        {isLearned && (
          <div className="learned-banner">
            🎊 已完成学习！
          </div>
        )}
      </div>
    </div>
  );
};

// 成就页面
const AchievementPage = ({ learnedPoems, onBack }) => {
  const achievements = [
    { id: 'first', name: '初学诗人', desc: '学习第一首古诗', icon: '🌱', check: learnedPoems.size >= 1 },
    { id: 'five', name: '小有成果', desc: '学习5首古诗', icon: '🌿', check: learnedPoems.size >= 5 },
    { id: 'ten', name: '诗词小达人', desc: '学习10首古诗', icon: '📚', check: learnedPoems.size >= 10 },
    { id: 'twenty', name: '诗词高手', desc: '学习20首古诗', icon: '🏆', check: learnedPoems.size >= 20 },
    { id: 'half', name: '半壁江山', desc: '完成50%', icon: '⭐', check: learnedPoems.size >= poemsData.length * 0.5 },
    { id: 'all', name: '诗韵满堂', desc: '完成全部学习', icon: '👑', check: learnedPoems.size >= poemsData.length },
  ];

  return (
    <div className="page achievement-page">
      <button className="back-btn" onClick={onBack}>← 返回</button>
      
      <div className="achievement-header">
        <h1>🏅 我的成就</h1>
        <p>已获得 {achievements.filter(a => a.check).length} / {achievements.length} 个成就</p>
      </div>

      <div className="achievement-grid">
        {achievements.map(ach => (
          <div key={ach.id} className={`achievement-card ${ach.check ? 'unlocked' : 'locked'}`}>
            <span className="achievement-icon">{ach.icon}</span>
            <h4>{ach.name}</h4>
            <p>{ach.desc}</p>
            {ach.check && <span className="unlocked-badge">已解锁</span>}
          </div>
        ))}
      </div>

      <div className="progress-section">
        <h3>📊 学习进度</h3>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${(learnedPoems.size / poemsData.length) * 100}%` }}
          />
        </div>
        <p className="progress-text">
          {learnedPoems.size} / {poemsData.length} 首
        </p>
      </div>
    </div>
  );
};

// 主应用
function App() {
  const [currentPage, setCurrentPage] = useState('home'); // home, poem, achievement
  const [selectedPoem, setSelectedPoem] = useState(null);
  const [learnedPoems, setLearnedPoems] = useState(new Set());

  useEffect(() => {
    const saved = localStorage.getItem('learnedPoems');
    if (saved) {
      setLearnedPoems(new Set(JSON.parse(saved)));
    }
  }, []);

  const handleMarkLearned = (poemId) => {
    const newSet = new Set(learnedPoems);
    newSet.add(poemId);
    setLearnedPoems(newSet);
    localStorage.setItem('learnedPoems', JSON.stringify([...newSet]));
  };

  const handleSelectPoem = (poem) => {
    setSelectedPoem(poem);
    setCurrentPage('poem');
  };

  return (
    <div className="app">
      {currentPage === 'home' && (
        <HomePage 
          onNavigate={setCurrentPage}
          onSelectPoem={handleSelectPoem}
          learnedPoems={learnedPoems}
        />
      )}

      {currentPage === 'poem' && selectedPoem && (
        <PoemPage 
          poem={selectedPoem}
          onBack={() => setCurrentPage('home')}
          onMarkLearned={handleMarkLearned}
          isLearned={learnedPoems.has(selectedPoem.id)}
        />
      )}

      {currentPage === 'achievement' && (
        <AchievementPage 
          learnedPoems={learnedPoems}
          onBack={() => setCurrentPage('home')}
        />
      )}

      <nav className="bottom-nav">
        <button 
          className={`nav-item ${currentPage === 'home' ? 'active' : ''}`}
          onClick={() => setCurrentPage('home')}
        >
          <span className="nav-icon">🏠</span>
          <span className="nav-text">首页</span>
        </button>
        <button 
          className={`nav-item ${currentPage === 'achievement' ? 'active' : ''}`}
          onClick={() => setCurrentPage('achievement')}
        >
          <span className="nav-icon">🏆</span>
          <span className="nav-text">成就</span>
        </button>
      </nav>
    </div>
  );
}

export default App;

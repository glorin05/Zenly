import React, { useState } from 'react';
import {
  BarChart3, Calendar, Clock, Home, Play, ChevronRight, ChevronLeft,
  Filter, Moon, Sun, Zap, Heart, Brain, AlertCircle, CheckCircle, Lightbulb,
} from 'lucide-react';

// ============================================================================
// ZENLY SLEEP INTELLIGENCE ENGINE (BACKEND LOGIC)
// ============================================================================

const calculateZenlySleepScore = (sleepData) => {
  const { duration = 7, qualityRating = 3, interruptions = 1, feelingAfterWake = 'neutral' } = sleepData;

  let baseScore = 50;

  // Duration Score (0-30)
  let durationScore;
  if (duration < 5) durationScore = 0;
  else if (duration <= 6) durationScore = 8;
  else if (duration <= 8) durationScore = 30;
  else durationScore = Math.min(28, 20 + (duration - 8) * 4);

  // Quality Score (0-20)
  let qualityScore = (qualityRating / 5) * 20;
  if (qualityRating <= 2) qualityScore -= 10;
  if (interruptions > 2) qualityScore -= 8;
  qualityScore = Math.max(0, qualityScore);

  // Recovery Score (0-10)
  let recoveryScore;
  if (feelingAfterWake === 'good') recoveryScore = 10;
  else if (feelingAfterWake === 'neutral') recoveryScore = 5;
  else if (feelingAfterWake === 'tired') recoveryScore = 2;
  else recoveryScore = 0;

  // Consistency Score (0-20)
  const consistencyScore = 20;

  let finalScore = baseScore + durationScore + qualityScore + recoveryScore + consistencyScore;
  finalScore = Math.max(0, Math.min(100, finalScore));

  // Status
  let status;
  if (finalScore >= 80) status = 'Excellent';
  else if (finalScore >= 60) status = 'Good';
  else if (finalScore >= 40) status = 'Average';
  else status = 'Poor';

  // Issues
  const issues = [];
  if (duration < 6) issues.push('Insufficient sleep duration');
  if (qualityRating <= 2) issues.push('Low sleep quality detected');
  if (interruptions > 2) issues.push('Frequent sleep interruptions');
  if (feelingAfterWake === 'exhausted' || feelingAfterWake === 'tired')
    issues.push('Poor recovery noticed');

  // Positives
  const positives = [];
  if (duration >= 7) positives.push('Good sleep duration');
  if (qualityRating >= 4) positives.push('High sleep quality');
  if (interruptions === 0) positives.push('Uninterrupted sleep');
  if (feelingAfterWake === 'good') positives.push('Refreshed upon waking');

  // Suggestions
  const suggestions = [];
  if (duration < 7) suggestions.push('Aim for 7-8 hours of sleep nightly');
  if (qualityRating <= 2) suggestions.push('Establish a consistent bedtime routine');
  if (interruptions > 1) suggestions.push('Optimize your sleep environment');
  if (feelingAfterWake !== 'good') suggestions.push('Reduce caffeine intake');

  return {
    sleep_score: Math.round(finalScore),
    status,
    issues,
    positives,
    suggestions,
    breakdown: { duration: durationScore, quality: qualityScore, recovery: recoveryScore, consistency: consistencyScore },
  };
};

// ============================================================================
// DATA
// ============================================================================

const SAMPLE_SLEEP_DATA = {
  duration: 8.25,
  qualityRating: 4,
  interruptions: 0,
  feelingAfterWake: 'good',
  sleepStart: '22:15',
  wakeTime: '06:15',
};

const SLEEP_HISTORY = [
  { date: '25 Jan', duration: 7.5, score: 75, quality: 4 },
  { date: '24 Jan', duration: 6.2, score: 58, quality: 2 },
  { date: '23 Jan', duration: 8, score: 82, quality: 4 },
];

// ============================================================================
// MAIN APP
// ============================================================================

export default function ZenlySleepApp() {
  const [currentScreen, setCurrentScreen] = useState('overview');
  const [sleepData, setSleepData] = useState(SAMPLE_SLEEP_DATA);
  const [selectedDate, setSelectedDate] = useState(25);
  const [timerMinutes, setTimerMinutes] = useState(480);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const analysis = calculateZenlySleepScore(sleepData);

  const colors = {
    deepBrown: '#432C23',
    softOrange: '#FB923C',
    mutedPurple: '#B8A4FF',
    emerald: '#34D399',
    lightBg: '#FDFBF7',
    darkBg: '#1a1a1a',
  };

  // ============================================================================
  // SCREENS
  // ============================================================================

  const OverviewScreen = () => (
    <div className="bg-gradient-to-b from-gray-900 to-gray-800 min-h-screen p-6 text-white">
      <div className="max-w-md mx-auto">
        <h1 className="text-4xl font-bold mb-2">Sleep Quality</h1>
        <p className="text-gray-400 mb-8">Zenly Intelligence Hub</p>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Zap, label: 'Score', action: 'score' },
            { icon: BarChart3, label: 'Dashboard', action: 'dashboard' },
            { icon: Calendar, label: 'History', action: 'history' },
            { icon: Moon, label: 'Start Sleep', action: 'start' },
            { icon: Clock, label: 'Schedule', action: 'schedule' },
            { icon: Sun, label: 'Good Night', action: 'goodnight' },
            { icon: Brain, label: 'Insights', action: 'insights' },
            { icon: Heart, label: 'Result', action: 'result' },
          ].map((item, i) => (
            <button
              key={i}
              onClick={() => setCurrentScreen(item.action)}
              className="bg-gray-700 hover:bg-gray-600 p-4 rounded-3xl text-center transition"
            >
              <item.icon className="w-6 h-6 mx-auto mb-2" />
              <p className="text-xs font-semibold">{item.label}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const ScorePage = () => (
    <div className="bg-gradient-to-b from-purple-100 to-blue-50 min-h-screen p-6 flex items-center justify-center">
      <div className="max-w-md w-full">
        <button onClick={() => setCurrentScreen('overview')} className="mb-6">
          <ChevronLeft className="w-6 h-6" style={{ color: colors.deepBrown }} />
        </button>
        <div className="bg-white rounded-3xl p-8 text-center shadow-lg">
          <h2 className="text-2xl font-bold mb-8" style={{ color: colors.deepBrown }}>Your Sleep Score</h2>
          <svg width="200" height="200" viewBox="0 0 200 200" className="mx-auto mb-8">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#e5e7eb" strokeWidth="8" />
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke={colors.mutedPurple}
              strokeWidth="8"
              strokeDasharray={`${(analysis.sleep_score / 100) * 565} 565`}
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
            />
            <text x="100" y="100" textAnchor="middle" dy="0.3em" className="text-4xl font-bold" fill={colors.deepBrown}>
              {analysis.sleep_score}
            </text>
          </svg>
          <p className="text-2xl font-bold mb-6" style={{ color: colors.softOrange }}>You are {analysis.status}</p>
          <div className="grid grid-cols-2 gap-3 mt-6 text-sm">
            {[
              { label: 'Duration', value: Math.round(analysis.breakdown.duration) },
              { label: 'Quality', value: Math.round(analysis.breakdown.quality) },
              { label: 'Recovery', value: Math.round(analysis.breakdown.recovery) },
              { label: 'Consistency', value: Math.round(analysis.breakdown.consistency) },
            ].map((item, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-3 text-center">
                <div className="font-bold" style={{ color: colors.deepBrown }}>{item.value}</div>
                <div className="text-gray-500 text-xs">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const DashboardScreen = () => (
    <div className="bg-gradient-to-b from-blue-50 to-emerald-50 min-h-screen p-6">
      <div className="max-w-md mx-auto">
        <button onClick={() => setCurrentScreen('overview')} className="mb-6">
          <ChevronLeft className="w-6 h-6" style={{ color: colors.deepBrown }} />
        </button>
        <h2 className="text-2xl font-bold mb-8" style={{ color: colors.deepBrown }}>Sleep Stages</h2>
        <div className="bg-white rounded-3xl p-8 shadow-lg">
          <svg width="100%" height="200" viewBox="0 0 300 200" className="mb-6">
            <circle cx="150" cy="100" r="70" fill="none" stroke="#e5e7eb" strokeWidth="25" />
            <circle cx="150" cy="100" r="70" fill="none" stroke={colors.emerald} strokeWidth="25" strokeDasharray="55 280" transform="rotate(0 150 100)" />
            <circle cx="150" cy="100" r="70" fill="none" stroke={colors.softOrange} strokeWidth="25" strokeDasharray="50 280" transform="rotate(90 150 100)" />
            <circle cx="150" cy="100" r="70" fill="none" stroke={colors.mutedPurple} strokeWidth="25" strokeDasharray="45 280" transform="rotate(180 150 100)" />
            <text x="150" y="110" textAnchor="middle" className="text-sm font-bold" fill={colors.deepBrown}>Cycle</text>
          </svg>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Deep Sleep', pct: '25%', color: colors.emerald },
              { label: 'REM Sleep', pct: '22%', color: colors.softOrange },
              { label: 'Light Sleep', pct: '20%', color: colors.mutedPurple },
              { label: 'Awake', pct: '16%', color: '#d1d5db' },
            ].map((stage, i) => (
              <div key={i} className="text-sm">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stage.color }}></div>
                  <span className="font-semibold" style={{ color: colors.deepBrown }}>{stage.label}</span>
                </div>
                <p className="text-gray-500 text-xs">{stage.pct}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const HistoryScreen = () => (
    <div className="bg-white min-h-screen p-6">
      <div className="max-w-md mx-auto">
        <button onClick={() => setCurrentScreen('overview')} className="mb-6">
          <ChevronLeft className="w-6 h-6" style={{ color: colors.deepBrown }} />
        </button>
        <h2 className="text-2xl font-bold mb-6" style={{ color: colors.deepBrown }}>January 2025</h2>
        <div className="bg-gray-50 rounded-2xl p-4 mb-8">
          <div className="grid grid-cols-7 gap-2 text-center text-xs mb-3">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => <div key={i} className="font-bold text-gray-600">{day}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((date) => (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className="py-2 rounded-lg font-semibold text-xs transition"
                style={{ backgroundColor: selectedDate === date ? colors.emerald : '#f3f4f6', color: selectedDate === date ? 'white' : '#374151' }}
              >
                {date}
              </button>
            ))}
          </div>
        </div>
        <h3 className="text-lg font-bold mb-4" style={{ color: colors.deepBrown }}>Sleep Logs</h3>
        {SLEEP_HISTORY.map((log, i) => (
          <div key={i} className="p-4 rounded-2xl text-white mb-3" style={{ background: `linear-gradient(135deg, ${colors.deepBrown} 0%, ${colors.softOrange} 100%)` }}>
            <div className="flex justify-between">
              <div>
                <p className="font-bold">{log.date}</p>
                <p className="text-sm opacity-90">{log.duration}h</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{log.score}</p>
                <p className="text-xs opacity-90">Score</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const StartSleepingScreen = () => (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.deepBrown }}>
      <div className="max-w-md mx-auto w-full text-center relative">
        <button onClick={() => setCurrentScreen('overview')} className="absolute top-6 left-6 text-white opacity-60">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-4xl font-bold text-white mb-4">Ready to Sleep?</h1>
        <p className="text-gray-300 mb-16">Enter your zen mode</p>
        <style>{`@keyframes pulse { 0%, 100% { transform: scale(1); opacity: 0.3; } 50% { transform: scale(1.15); opacity: 0.15; } }`}</style>
        <div className="relative w-40 h-40 mx-auto mb-16">
          <div className="absolute inset-0 rounded-full opacity-30 animate-pulse" style={{ backgroundColor: colors.softOrange, animation: 'pulse 2s ease-in-out infinite' }}></div>
          <button className="absolute inset-0 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: colors.softOrange }}>
            <Play className="w-12 h-12" />
          </button>
        </div>
        <p className="text-white text-lg font-semibold">Tap to start your sleep</p>
      </div>
    </div>
  );

  const ScheduleSetupScreen = () => (
    <div className="bg-gradient-to-b from-amber-50 to-orange-50 min-h-screen p-6">
      <div className="max-w-md mx-auto">
        <button onClick={() => setCurrentScreen('overview')} className="mb-6">
          <ChevronLeft className="w-6 h-6" style={{ color: colors.deepBrown }} />
        </button>
        <h2 className="text-2xl font-bold mb-8" style={{ color: colors.deepBrown }}>Set Sleep Schedule</h2>
        <div className="bg-white rounded-3xl p-6 shadow-lg space-y-4">
          <input
            type="time"
            value={sleepData.sleepStart}
            onChange={(e) => setSleepData({ ...sleepData, sleepStart: e.target.value })}
            className="w-full p-4 border-2 rounded-2xl font-semibold"
            style={{ borderColor: colors.mutedPurple }}
          />
          <input
            type="time"
            value={sleepData.wakeTime}
            onChange={(e) => setSleepData({ ...sleepData, wakeTime: e.target.value })}
            className="w-full p-4 border-2 rounded-2xl font-semibold"
            style={{ borderColor: colors.mutedPurple }}
          />
          <div className="pt-4">
            <label className="text-sm font-semibold mb-3 block">Repeat Days</label>
            <div className="flex gap-2 flex-wrap">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                <button key={i} className="px-3 py-1 rounded-full text-xs font-semibold text-white" style={{ backgroundColor: colors.mutedPurple }}>
                  {day}
                </button>
              ))}
            </div>
          </div>
          <button className="w-full py-3 rounded-2xl text-white font-bold mt-6" style={{ backgroundColor: colors.softOrange }}>
            Set Sleep Schedule
          </button>
        </div>
      </div>
    </div>
  );

  const GoodNightScreen = () => (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.deepBrown }}>
      <div className="max-w-md mx-auto w-full text-center">
        <button onClick={() => setCurrentScreen('overview')} className="absolute top-6 left-6 text-white opacity-60">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-3xl font-bold text-white mb-2">Good Night</h1>
        <p className="text-gray-300 mb-12">Sleep countdown</p>
        <div className="bg-gray-800 rounded-3xl p-12 mb-8">
          <p className="text-gray-400 text-sm mb-2">Current Time</p>
          <p className="text-5xl font-bold text-white mb-8">23:45</p>
          <p className="text-gray-400 text-sm mb-2">Sleep Duration</p>
          <p className="text-3xl font-bold" style={{ color: colors.softOrange }}>8h 15m</p>
        </div>
        <button
          onClick={() => setCurrentScreen('overview')}
          className="w-full py-3 rounded-2xl text-white font-bold"
          style={{ backgroundColor: colors.softOrange }}
        >
          Start Sleep Mode
        </button>
      </div>
    </div>
  );

  const WakeUpScreen = () => (
    <div className="bg-gradient-to-b from-yellow-100 to-orange-100 min-h-screen flex items-center justify-center">
      <div className="max-w-md mx-auto w-full text-center">
        <h1 className="text-4xl font-bold mb-2" style={{ color: colors.deepBrown }}>Good Morning!</h1>
        <p className="text-gray-600 mb-12">Time to wake up</p>
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <Sun className="w-20 h-20 mx-auto mb-6" style={{ color: colors.softOrange }} />
          <p className="text-2xl font-bold mb-4" style={{ color: colors.deepBrown }}>06:15</p>
          <p className="text-gray-600 mb-6">Swipe up to dismiss</p>
          <div className="bg-gray-200 rounded-full h-1">
            <div className="bg-gradient-to-r h-1 rounded-full" style={{ background: `linear-gradient(90deg, ${colors.softOrange}, ${colors.emerald})`, width: '30%' }}></div>
          </div>
        </div>
      </div>
    </div>
  );

  const ResultPage = () => (
    <div className="bg-white min-h-screen p-6">
      <div className="max-w-md mx-auto">
        <button onClick={() => setCurrentScreen('overview')} className="mb-6">
          <ChevronLeft className="w-6 h-6" style={{ color: colors.deepBrown }} />
        </button>
        <h2 className="text-2xl font-bold mb-8" style={{ color: colors.deepBrown }}>Sleep Summary</h2>
        <div className="space-y-6">
          <div className="bg-gradient-to-br rounded-3xl p-6 text-white" style={{ background: `linear-gradient(135deg, ${colors.mutedPurple}, ${colors.emerald})` }}>
            <p className="text-sm opacity-90 mb-2">Sleep Score</p>
            <p className="text-4xl font-bold">{analysis.sleep_score}/100</p>
            <p className="text-sm opacity-90 mt-2">{analysis.status}</p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: Moon, label: 'Duration', value: `${sleepData.duration}h` },
              { icon: Heart, label: 'Quality', value: `${sleepData.qualityRating}/5` },
              { icon: Zap, label: 'Recovery', value: analysis.breakdown.recovery.toFixed(0) },
            ].map((item, i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-4 text-center">
                <item.icon className="w-6 h-6 mx-auto mb-2" style={{ color: colors.softOrange }} />
                <p className="text-xs text-gray-600 mb-1">{item.label}</p>
                <p className="text-lg font-bold" style={{ color: colors.deepBrown }}>{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const InsightsScreen = () => (
    <div className="bg-gradient-to-b from-purple-50 to-blue-50 min-h-screen p-6">
      <div className="max-w-md mx-auto">
        <button onClick={() => setCurrentScreen('overview')} className="mb-6">
          <ChevronLeft className="w-6 h-6" style={{ color: colors.deepBrown }} />
        </button>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold" style={{ color: colors.deepBrown }}>Sleep Insights</h2>
          <button className="p-2 rounded-full" style={{ backgroundColor: colors.mutedPurple }}>
            <Filter className="w-5 h-5 text-white" />
          </button>
        </div>

        {analysis.issues.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" style={{ color: colors.softOrange }} />
              <span style={{ color: colors.deepBrown }}>Issues</span>
            </h3>
            {analysis.issues.map((issue, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 mb-2 border-l-4" style={{ borderColor: colors.softOrange }}>
                <p className="text-sm font-semibold" style={{ color: colors.deepBrown }}>{issue}</p>
              </div>
            ))}
          </div>
        )}

        {analysis.positives.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" style={{ color: colors.emerald }} />
              <span style={{ color: colors.deepBrown }}>Positives</span>
            </h3>
            {analysis.positives.map((positive, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 mb-2 border-l-4" style={{ borderColor: colors.emerald }}>
                <p className="text-sm font-semibold" style={{ color: colors.deepBrown }}>{positive}</p>
              </div>
            ))}
          </div>
        )}

        {analysis.suggestions.length > 0 && (
          <div>
            <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Lightbulb className="w-5 h-5" style={{ color: colors.mutedPurple }} />
              <span style={{ color: colors.deepBrown }}>Suggestions</span>
            </h3>
            {analysis.suggestions.map((suggestion, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 mb-2 border-l-4" style={{ borderColor: colors.mutedPurple }}>
                <p className="text-sm font-semibold" style={{ color: colors.deepBrown }}>{suggestion}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  const screenMap = {
    overview: OverviewScreen,
    score: ScorePage,
    dashboard: DashboardScreen,
    history: HistoryScreen,
    start: StartSleepingScreen,
    schedule: ScheduleSetupScreen,
    goodnight: GoodNightScreen,
    wakeup: WakeUpScreen,
    result: ResultPage,
    insights: InsightsScreen,
  };

  const Screen = screenMap[currentScreen] || OverviewScreen;

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center p-4">
      {/* Phone Frame */}
      <div className="flex items-center justify-center">
        <div className="bg-black rounded-3xl shadow-2xl overflow-hidden" style={{ width: '375px', height: '812px' }}>
          {/* Phone Notch */}
          <div className="bg-black h-8 flex items-center justify-between px-6 text-white text-xs">
            <span>9:41</span>
            <div className="flex gap-1">
              <span>📶</span>
              <span>📡</span>
              <span>🔋</span>
            </div>
          </div>

          {/* Screen Content */}
          <div className="w-full h-[728px] overflow-y-auto bg-white">
            <Screen />
          </div>
        </div>
      </div>
    </div>
  );
}

```react
import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Sparkles,
  Users,
  Code2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Plus,
  Trash2,
  Clock,
  Sun,
  Sunset,
  Moon,
  Coffee,
  Plane,
  CheckCircle2,
  Info,
  X,
  Database,
  Server,
  Layers,
  Copy,
  Check,
  Wand2
} from 'lucide-react';

// --- SHIFT CONFIGURATION & CONSTANTS ---
const SHIFT_TYPES = {
  M: {
    code: 'M',
    label: 'Morning',
    time: '06:00 - 14:00',
    endHour: 14,
    startHour: 6,
    bg: 'bg-sky-500/15',
    border: 'border-sky-500/40',
    text: 'text-sky-400',
    badgeBg: 'bg-sky-500',
    icon: Sun
  },
  E: {
    code: 'E',
    label: 'Evening',
    time: '14:00 - 22:00',
    endHour: 22,
    startHour: 14,
    bg: 'bg-indigo-500/15',
    border: 'border-indigo-500/40',
    text: 'text-indigo-400',
    badgeBg: 'bg-indigo-500',
    icon: Sunset
  },
  N: {
    code: 'N',
    label: 'Night',
    time: '22:00 - 06:00',
    endHour: 6,
    startHour: 22,
    bg: 'bg-purple-500/15',
    border: 'border-purple-500/40',
    text: 'text-purple-400',
    badgeBg: 'bg-purple-500',
    icon: Moon
  },
  OFF: {
    code: 'OFF',
    label: 'Day Off',
    time: 'Rest Day',
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/40',
    text: 'text-emerald-400',
    badgeBg: 'bg-emerald-500',
    icon: Coffee
  },
  HOL: {
    code: 'HOL',
    label: 'Holiday',
    time: 'Paid Leave',
    bg: 'bg-rose-500/15',
    border: 'border-rose-500/40',
    text: 'text-rose-400',
    badgeBg: 'bg-rose-500',
    icon: Plane
  }
};

const SHIFT_CYCLE_ORDER = ['M', 'E', 'N', 'OFF', 'HOL'];

const PRESET_PATTERNS = [
  {
    id: 'golden-demo',
    name: 'Golden Break Showcase',
    desc: 'Includes M → OFF → N sequences',
    pattern: ['M', 'M', 'OFF', 'N', 'N', 'OFF', 'OFF', 'E', 'E', 'M', 'OFF', 'OFF', 'N', 'N']
  },
  {
    id: '4-on-2-off',
    name: '4-On / 2-Off Rotating',
    desc: '2M, 2N, 2OFF continuous rotation',
    pattern: ['M', 'M', 'N', 'N', 'OFF', 'OFF']
  },
  {
    id: '5-on-2-off',
    name: '5-On / 2-Off Standard',
    desc: 'Weekdays M/E/N with 2 days off',
    pattern: ['M', 'M', 'E', 'N', 'N', 'OFF', 'OFF']
  },
  {
    id: 'continental',
    name: 'Continental Shift (2-2-3)',
    desc: 'Rapid M → N transitions with breaks',
    pattern: ['M', 'M', 'OFF', 'OFF', 'N', 'N', 'N', 'OFF', 'OFF', 'M', 'M', 'OFF', 'OFF', 'OFF']
  }
];

const INITIAL_FRIENDS = [
  {
    id: 'f1',
    name: 'Alex Rivera',
    role: 'ER Nurse (12h/8h)',
    avatarColor: 'bg-cyan-500',
    offDays: [3, 4, 10, 11, 12, 18, 19, 24, 25, 31]
  },
  {
    id: 'f2',
    name: 'Priya Sharma',
    role: 'Cloud Ops Engineer',
    avatarColor: 'bg-fuchsia-500',
    offDays: [3, 6, 7, 11, 12, 13, 14, 20, 21, 25, 28]
  },
  {
    id: 'f3',
    name: 'Sam Chen',
    role: 'Air Traffic Controller',
    avatarColor: 'bg-amber-500',
    offDays: [3, 4, 8, 9, 11, 12, 16, 17, 25, 26, 30]
  }
];

// --- HELPER FUNCTIONS ---
function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

function formatMonthYear(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
}

function getShortDayName(year, month, day) {
  return new Date(year, month, day).toLocaleDateString('en-US', { weekday: 'short' });
}

// Generate initial realistic schedule for a given month length
function generateInitialSchedule(daysCount, pattern = PRESET_PATTERNS[0].pattern) {
  const schedule = {};
  for (let d = 1; d <= daysCount; d++) {
    schedule[d] = pattern[(d - 1) % pattern.length];
  }
  return schedule;
}

// --- MAIN COMPONENT ---
export default function App() {
  // Current Calendar State (Default to Dec 2026 or current date)
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 11, 1));
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = useMemo(() => getDaysInMonth(year, month), [year, month]);
  const firstDayWeekday = useMemo(() => getFirstDayOfMonth(year, month), [year, month]);

  // User Shift Schedule State keyed by "YYYY-MM"
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
  const [schedulesByMonth, setSchedulesByMonth] = useState(() => ({
    '2026-12': generateInitialSchedule(31, PRESET_PATTERNS[0].pattern)
  }));

  // Ensure current month always has a schedule initialized
  const currentSchedule = useMemo(() => {
    if (schedulesByMonth[monthKey]) return schedulesByMonth[monthKey];
    return generateInitialSchedule(daysInMonth, PRESET_PATTERNS[0].pattern);
  }, [schedulesByMonth, monthKey, daysInMonth]);

  // Pattern Generator State
  const [selectedPreset, setSelectedPreset] = useState('golden-demo');
  const [customPatternInput, setCustomPatternInput] = useState('M, OFF, N, N, OFF, OFF');
  const [patternOffset, setPatternOffset] = useState(0);

  // Navigation Tab State: 'shifts' | 'group'
  const [activeTab, setActiveTab] = useState('shifts');

  // Group Sync State
  const [friends, setFriends] = useState(INITIAL_FRIENDS);
  const [newFriendName, setNewFriendName] = useState('');
  const [newFriendRole, setNewFriendRole] = useState('');
  const [selectedFriendsIds, setSelectedFriendsIds] = useState(['f1', 'f2', 'f3']);

  // Backend Blueprint Modal State
  const [isBlueprintOpen, setIsBlueprintOpen] = useState(false);
  const [blueprintTab, setBlueprintTab] = useState('live-json');
  const [copiedCode, setCopiedCode] = useState(false);

  // Toast Notification State (No alert() allowed)
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  };

  // --- HANDLERS ---
  const handlePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleCycleDayShift = (day) => {
    const currentShift = currentSchedule[day] || 'OFF';
    const nextIdx = (SHIFT_CYCLE_ORDER.indexOf(currentShift) + 1) % SHIFT_CYCLE_ORDER.length;
    const nextShift = SHIFT_CYCLE_ORDER[nextIdx];

    setSchedulesByMonth((prev) => ({
      ...prev,
      [monthKey]: {
        ...currentSchedule,
        [day]: nextShift
      }
    }));
  };

  const applyPatternToMonth = (patternArray) => {
    if (!patternArray || patternArray.length === 0) return;
    const newMonthSchedule = {};
    for (let d = 1; d <= daysInMonth; d++) {
      const idx = (d - 1 + patternOffset) % patternArray.length;
      newMonthSchedule[d] = patternArray[idx];
    }
    setSchedulesByMonth((prev) => ({
      ...prev,
      [monthKey]: newMonthSchedule
    }));
    showToast(`Applied ${patternArray.length}-day rotation pattern to ${formatMonthYear(year, month)}`);
  };

  const handleApplyPreset = () => {
    if (selectedPreset === 'custom') {
      const tokens = customPatternInput
        .toUpperCase()
        .split(/[\s,->/]+/)
        .map((t) => t.trim())
        .filter((t) => SHIFT_CYCLE_ORDER.includes(t));

      if (tokens.length === 0) {
        showToast('Invalid pattern. Use M, E, N, OFF, or HOL separated by commas.');
        return;
      }
      applyPatternToMonth(tokens);
    } else {
      const preset = PRESET_PATTERNS.find((p) => p.id === selectedPreset);
      if (preset) applyPatternToMonth(preset.pattern);
    }
  };

  // --- GOLDEN BREAK DETECTOR (CORE LOGIC) ---
  // Detects sequences: [M] -> [1 or more consecutive OFF/HOL] -> [N]
  const goldenBreaks = useMemo(() => {
    const breaks = [];
    const goldenDaySet = new Set();
    const boundaryBeforeSet = new Set();
    const boundaryAfterSet = new Set();

    let d = 1;
    while (d <= daysInMonth) {
      if (currentSchedule[d] === 'M') {
        // Look ahead for consecutive OFF / HOL days
        let offDays = [];
        let cursor = d + 1;
        while (
          cursor <= daysInMonth &&
          (currentSchedule[cursor] === 'OFF' || currentSchedule[cursor] === 'HOL')
        ) {
          offDays.push(cursor);
          cursor++;
        }

        // Check if the day immediately after the off block is a Night shift ('N')
        if (offDays.length > 0 && cursor <= daysInMonth && currentSchedule[cursor] === 'N') {
          // Calculate exact consecutive hours off:
          // Morning ends at 14:00 on Day `d` -> 10 hours left on Day `d`
          // + 24 hours * number of full OFF/HOL days
          // + Night starts at 22:00 on Day `cursor` -> 22 hours on Day `cursor`
          const totalHoursOff = 10 + offDays.length * 24 + 22;

          offDays.forEach((od) => goldenDaySet.add(od));
          boundaryBeforeSet.add(d);
          boundaryAfterSet.add(cursor);

          breaks.push({
            id: `gb-${d}-${cursor}`,
            morningDay: d,
            offDays,
            nightDay: cursor,
            totalHoursOff,
            daysSpan: offDays.length
          });

          // Jump cursor forward so we don't double-process
          d = cursor;
          continue;
        }
      }
      d++;
    }

    return {
      list: breaks,
      goldenDaySet,
      boundaryBeforeSet,
      boundaryAfterSet
    };
  }, [currentSchedule, daysInMonth]);

  // --- SHIFT STATS SUMMARY ---
  const shiftStats = useMemo(() => {
    const counts = { M: 0, E: 0, N: 0, OFF: 0, HOL: 0 };
    for (let d = 1; d <= daysInMonth; d++) {
      const s = currentSchedule[d] || 'OFF';
      counts[s] = (counts[s] || 0) + 1;
    }
    return counts;
  }, [currentSchedule, daysInMonth]);

  // --- GROUP SYNC CALCULATIONS ---
  const activeFriends = useMemo(
    () => friends.filter((f) => selectedFriendsIds.includes(f.id)),
    [friends, selectedFriendsIds]
  );

  const groupSyncAnalysis = useMemo(() => {
    const dayAnalysis = [];
    const totalParticipants = 1 + activeFriends.length; // User + active friends

    for (let d = 1; d <= daysInMonth; d++) {
      const userShift = currentSchedule[d] || 'OFF';
      const isUserFree = userShift === 'OFF' || userShift === 'HOL';
      const isUserGolden = goldenBreaks.goldenDaySet.has(d);

      const freeFriends = activeFriends.filter((f) => f.offDays.includes(d));
      const busyFriends = activeFriends.filter((f) => !f.offDays.includes(d));

      const freeCount = (isUserFree ? 1 : 0) + freeFriends.length;
      const ratio = totalParticipants > 0 ? freeCount / totalParticipants : 0;

      dayAnalysis.push({
        day: d,
        userShift,
        isUserFree,
        isUserGolden,
        freeFriends,
        busyFriends,
        freeCount,
        totalParticipants,
        ratio,
        isPerfectMatch: isUserFree && freeFriends.length === activeFriends.length && activeFriends.length > 0
      });
    }

    const perfectDates = dayAnalysis.filter((item) => item.isPerfectMatch);
    const highSyncDates = dayAnalysis.filter(
      (item) => !item.isPerfectMatch && item.isUserFree && item.ratio >= 0.75
    );

    return {
      days: dayAnalysis,
      perfectDates,
      highSyncDates
    };
  }, [daysInMonth, currentSchedule, activeFriends, goldenBreaks]);

  // Toggle Friend Off-Day in Shared Matrix
  const toggleFriendOffDay = (friendId, day) => {
    setFriends((prev) =>
      prev.map((friend) => {
        if (friend.id !== friendId) return friend;
        const exists = friend.offDays.includes(day);
        return {
          ...friend,
          offDays: exists
            ? friend.offDays.filter((d) => d !== day)
            : [...friend.offDays, day].sort((a, b) => a - b)
        };
      })
    );
  };

  const handleAddFriend = (e) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    const colors = ['bg-teal-500', 'bg-pink-500', 'bg-blue-500', 'bg-lime-500', 'bg-orange-500'];
    const randomColor = colors[friends.length % colors.length];
    const newId = `f-${Date.now()}`;
    // Pre-populate a few weekend-ish days for convenience
    const defaultOffs = [4, 5, 11, 12, 18, 19, 25, 26].filter((d) => d <= daysInMonth);

    const newFriend = {
      id: newId,
      name: newFriendName.trim(),
      role: newFriendRole.trim() || 'Team Member',
      avatarColor: randomColor,
      offDays: defaultOffs
    };

    setFriends((prev) => [...prev, newFriend]);
    setSelectedFriendsIds((prev) => [...prev, newId]);
    setNewFriendName('');
    setNewFriendRole('');
    showToast(`Added ${newFriend.name} to your sync group!`);
  };

  const handleRemoveFriend = (id) => {
    setFriends((prev) => prev.filter((f) => f.id !== id));
    setSelectedFriendsIds((prev) => prev.filter((fid) => fid !== id));
  };

  const toggleFriendSelection = (id) => {
    setSelectedFriendsIds((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
  };

  const handleCopyBlueprint = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // --- BLUEPRINT SNIPPETS ---
  const livePayloadJson = useMemo(() => {
    return JSON.stringify(
      {
        month: monthKey,
        userId: 'usr_98421_alex',
        shiftSummary: shiftStats,
        detectedGoldenBreaks: goldenBreaks.list,
        groupSync: {
          activeMembers: ['You', ...activeFriends.map((f) => f.name)],
          perfectOverlapDates: groupSyncAnalysis.perfectDates.map((d) => `${monthKey}-${String(d.day).padStart(2, '0')}`)
        },
        dailyShifts: currentSchedule
      },
      null,
      2
    );
  }, [monthKey, shiftStats, goldenBreaks.list, activeFriends, groupSyncAnalysis.perfectDates, currentSchedule]);

  const postgresSchemaSql = `-- PostgreSQL / Supabase Schema for ShiftSync Pro
CREATE TYPE shift_code AS ENUM ('M', 'E', 'N', 'OFF', 'HOL');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role_title TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE shift_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  shift_date DATE NOT NULL,
  shift_type shift_code NOT NULL DEFAULT 'OFF',
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, shift_date)
);

CREATE TABLE sync_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  invite_code VARCHAR(8) UNIQUE NOT NULL,
  created_by UUID REFERENCES users(id)
);

CREATE TABLE sync_group_members (
  group_id UUID REFERENCES sync_groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, user_id)
);

-- Index for fast monthly group availability queries
CREATE INDEX idx_shift_entries_date ON shift_entries(shift_date, shift_type);`;

  const restApiBlueprint = `// Node.js / Express + Golden Break Detection Endpoint
// GET /api/v1/shifts/:year/:month/golden-breaks

export async function detectGoldenBreaks(req, res) {
  const { userId } = req.auth;
  const { year, month } = req.params;

  // 1. Fetch ordered shifts for the requested month
  const shifts = await db.query(
    \`SELECT shift_date, shift_type FROM shift_entries 
     WHERE user_id = $1 AND EXTRACT(YEAR FROM shift_date) = $2 
     AND EXTRACT(MONTH FROM shift_date) = $3 ORDER BY shift_date ASC\`,
    [userId, year, month]
  );

  // 2. Scan for [M] -> [OFF/HOL...] -> [N] sequence
  const goldenBreaks = [];
  for (let i = 0; i < shifts.length; i++) {
    if (shifts[i].shift_type === 'M') {
      let offDays = [];
      let cursor = i + 1;
      while (cursor < shifts.length && ['OFF', 'HOL'].includes(shifts[cursor].shift_type)) {
        offDays.push(shifts[cursor].shift_date);
        cursor++;
      }
      if (offDays.length > 0 && cursor < shifts.length && shifts[cursor].shift_type === 'N') {
        goldenBreaks.push({
          morningDate: shifts[i].shift_date,
          offDates: offDays,
          nightDate: shifts[cursor].shift_date,
          consecutiveHoursOff: 10 + (offDays.length * 24) + 22
        });
      }
    }
  }

  return res.json({ month: \`\${year}-\${month}\`, goldenBreaks });
}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-slate-900 border border-amber-500/40 text-slate-100 px-4 py-3 rounded-xl shadow-2xl shadow-amber-500/10 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">ShiftSync</h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  Golden Break Engine
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Shift Rotation Optimizer & Group Holiday Matcher
              </p>
            </div>
          </div>

          {/* Center Tab Switcher */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('shifts')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'shifts'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarIcon className="w-4 h-4 text-amber-400" />
              <span>My Shifts & Golden Breaks</span>
              {goldenBreaks.list.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs font-bold bg-amber-500 text-slate-950">
                  {goldenBreaks.list.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('group')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'group'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Group Holiday Sync</span>
              {groupSyncAnalysis.perfectDates.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-xs font-bold bg-emerald-500 text-slate-950">
                  {groupSyncAnalysis.perfectDates.length}
                </span>
              )}
            </button>
          </div>

          {/* Backend Blueprint Trigger */}
          <button
            onClick={() => setIsBlueprintOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs sm:text-sm font-medium t

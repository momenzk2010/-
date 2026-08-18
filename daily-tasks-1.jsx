import React, { useState, useEffect, useCallback } from "react";
import {
  Star, Plus, Trash2, Sunrise, Sun, CloudSun, Sunset, Moon, Check,
  Smile, User, RefreshCw,
} from "lucide-react";

const PRAYERS = [
  { key: "fajr", label: "الفجر", icon: Sunrise, color: "#A8D8FF", glow: "#DCEEFF" },
  { key: "dhuhr", label: "الظهر", icon: Sun, color: "#FFD966", glow: "#FFF3D0" },
  { key: "asr", label: "العصر", icon: CloudSun, color: "#FFB562", glow: "#FFE4C7" },
  { key: "maghrib", label: "المغرب", icon: Sunset, color: "#FF8FA3", glow: "#FFE0E6" },
  { key: "isha", label: "العشاء", icon: Moon, color: "#8E7CC3", glow: "#E5DEF5" },
];

const SUBJECTS = [
  { key: "arabic", label: "اللغة العربية", emoji: "📗" },
  { key: "math", label: "الرياضيات", emoji: "🔢" },
  { key: "english", label: "اللغة الإنجليزية", emoji: "🔤" },
  { key: "science", label: "العلوم", emoji: "🔬" },
  { key: "islamic", label: "التربية الإسلامية", emoji: "🕌" },
  { key: "other", label: "أخرى", emoji: "✏️" },
];

const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MONTH_NAMES = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

function dateKey(d) {
  return `day:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function emptyDay() {
  return {
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    homework: [],
    rating: 0,
    note: "",
  };
}

function completionRatio(day) {
  const prayerDone = Object.values(day.prayers).filter(Boolean).length;
  const hwTotal = day.homework.length;
  const hwDone = day.homework.filter((h) => h.done).length;
  const totalTasks = 5 + hwTotal;
  const doneTasks = prayerDone + hwDone;
  if (totalTasks === 0) return 0;
  return doneTasks / totalTasks;
}

function SunMascot({ ratio, size = 96 }) {
  const happy = ratio >= 0.99;
  const mid = ratio >= 0.5;
  const rays = 12;
  const faceColor = happy ? "#FF9F43" : mid ? "#FFC93C" : "#FFD97D";

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-full transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${faceColor}55 0%, transparent 70%)`,
          transform: `scale(${1 + ratio * 0.6})`,
        }}
      />
      <svg viewBox="0 0 100 100" className="w-full h-full relative">
        {Array.from({ length: rays }).map((_, i) => {
          const angle = (i / rays) * 2 * Math.PI;
          const inner = 34;
          const outer = happy ? 46 : 42;
          const x1 = 50 + inner * Math.cos(angle);
          const y1 = 50 + inner * Math.sin(angle);
          const x2 = 50 + outer * Math.cos(angle);
          const y2 = 50 + outer * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={faceColor}
              strokeWidth="4"
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          );
        })}
        <circle cx="50" cy="50" r="30" fill={faceColor} className="transition-all duration-500" />
        <circle cx="41" cy="47" r="3.2" fill="#2D3142" />
        <circle cx="59" cy="47" r="3.2" fill="#2D3142" />
        {happy ? (
          <path d="M38 58 Q50 72 62 58" stroke="#2D3142" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        ) : mid ? (
          <path d="M40 60 Q50 66 60 60" stroke="#2D3142" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        ) : (
          <line x1="41" y1="61" x2="59" y2="61" stroke="#2D3142" strokeWidth="3.5" strokeLinecap="round" />
        )}
        {happy && (
          <>
            <circle cx="32" cy="55" r="3.5" fill="#FF6F61" opacity="0.5" />
            <circle cx="68" cy="55" r="3.5" fill="#FF6F61" opacity="0.5" />
          </>
        )}
      </svg>
    </div>
  );
}

function WeekStrip({ week }) {
  return (
    <div className="flex justify-between gap-1.5 px-1" dir="rtl">
      {week.map((w) => {
        const emoji = w.ratio >= 0.99 ? "💐" : w.ratio > 0 ? "🌱" : "⚪";
        return (
          <div key={w.label} className="flex flex-col items-center gap-1 flex-1">
            <span className="text-lg">{emoji}</span>
            <span className="text-[11px] text-[#8A8D9F] font-medium">{w.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function SwitchRoleButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 text-[11px] font-semibold text-[#8A8D9F] hover:text-[#FF6F61] transition-colors"
    >
      <RefreshCw size={12} />
      تبديل المستخدم
    </button>
  );
}

function RoleSelect({ onSelect }) {
  return (
    <div
      dir="rtl"
      className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFF6E9] to-[#EAF7FF] px-4"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&family=Cairo:wght@400;600;700&display=swap');
        .font-display { font-family: 'Baloo Bhaijaan 2', 'Cairo', sans-serif; }
      `}</style>
      <div className="max-w-sm w-full text-center space-y-6">
        <SunMascot ratio={0.7} size={110} />
        <div>
          <h1 className="font-display text-2xl font-bold text-[#2D3142] mb-1">مين بيستخدم التطبيق؟</h1>
          <p className="text-sm text-[#8A8D9F]">اختر حسابك عشان نظبطلك الصفحة المناسبة</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onSelect("child")}
            className="bg-white rounded-3xl shadow-sm p-5 flex flex-col items-center gap-2 border-2 border-transparent hover:border-[#FFD966] active:scale-95 transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#FFF3D0] flex items-center justify-center">
              <Smile size={28} color="#FF9F43" strokeWidth={2} />
            </div>
            <span className="font-display font-bold text-[#2D3142]">أنا الطفل</span>
          </button>
          <button
            onClick={() => onSelect("parent")}
            className="bg-white rounded-3xl shadow-sm p-5 flex flex-col items-center gap-2 border-2 border-transparent hover:border-[#9B72CF] active:scale-95 transition-all"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#E5DEF5] flex items-center justify-center">
              <User size={28} color="#9B72CF" strokeWidth={2} />
            </div>
            <span className="font-display font-bold text-[#2D3142]">أنا الوالد</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState(undefined); // undefined = loading, null = pick, 'child' | 'parent'
  const [loading, setLoading] = useState(true);
  const [day, setDay] = useState(emptyDay());
  const [today] = useState(() => new Date());
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherText, setOtherText] = useState("");
  const [week, setWeek] = useState([]);
  const [saveState, setSaveState] = useState("idle");
  const [childName, setChildName] = useState("");
  const [editingName, setEditingName] = useState(false);

  const key = dateKey(today);

  const loadRole = useCallback(async () => {
    try {
      const res = await window.storage.get("profile:role", false);
      setRole(res && res.value ? res.value : null);
    } catch (e) {
      setRole(null);
    }
  }, []);

  const loadDay = useCallback(async () => {
    setLoading(true);
    try {
      const res = await window.storage.get(key, true);
      setDay(res && res.value ? JSON.parse(res.value) : emptyDay());
    } catch (e) {
      setDay(emptyDay());
    }
    setLoading(false);
  }, [key]);

  const loadName = useCallback(async () => {
    try {
      const res = await window.storage.get("profile:childName", true);
      if (res && res.value) setChildName(res.value);
    } catch (e) {
      /* no name saved yet */
    }
  }, []);

  const loadWeek = useCallback(async () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const label = DAY_NAMES[d.getDay()].slice(0, 3);
      try {
        const res = await window.storage.get(dateKey(d), true);
        const val = res && res.value ? JSON.parse(res.value) : emptyDay();
        days.push({ label, ratio: completionRatio(val) });
      } catch (e) {
        days.push({ label, ratio: 0 });
      }
    }
    setWeek(days);
  }, [today]);

  useEffect(() => {
    loadRole();
    loadDay();
    loadName();
    loadWeek();
  }, [loadRole, loadDay, loadName, loadWeek]);

  // light polling so the parent and child pages stay in sync while both are open
  useEffect(() => {
    const id = setInterval(() => {
      loadDay();
      loadWeek();
      loadName();
    }, 4000);
    return () => clearInterval(id);
  }, [loadDay, loadWeek, loadName]);

  const selectRole = async (r) => {
    setRole(r);
    try {
      await window.storage.set("profile:role", r, false);
    } catch (e) {
      /* best effort */
    }
  };

  const persist = useCallback(
    async (nextDay) => {
      setSaveState("saving");
      try {
        await window.storage.set(key, JSON.stringify(nextDay), true);
        setSaveState("saved");
        setTimeout(() => setSaveState("idle"), 1200);
        loadWeek();
      } catch (e) {
        setSaveState("idle");
      }
    },
    [key, loadWeek]
  );

  const togglePrayer = (pKey) => {
    const next = { ...day, prayers: { ...day.prayers, [pKey]: !day.prayers[pKey] } };
    setDay(next);
    persist(next);
  };

  const addSubject = (subject) => {
    if (subject.key === "other") {
      setShowOtherInput(true);
      return;
    }
    if (day.homework.some((h) => h.subjectKey === subject.key)) return;
    const next = {
      ...day,
      homework: [
        ...day.homework,
        { id: Date.now().toString(), subjectKey: subject.key, text: subject.label, emoji: subject.emoji, done: false },
      ],
    };
    setDay(next);
    persist(next);
  };

  const addOtherSubject = () => {
    const text = otherText.trim();
    if (!text) return;
    const next = {
      ...day,
      homework: [
        ...day.homework,
        { id: Date.now().toString(), subjectKey: "other", text, emoji: "✏️", done: false },
      ],
    };
    setDay(next);
    setOtherText("");
    setShowOtherInput(false);
    persist(next);
  };

  const toggleHomework = (id) => {
    const next = {
      ...day,
      homework: day.homework.map((h) => (h.id === id ? { ...h, done: !h.done } : h)),
    };
    setDay(next);
    persist(next);
  };

  const removeHomework = (id) => {
    const next = { ...day, homework: day.homework.filter((h) => h.id !== id) };
    setDay(next);
    persist(next);
  };

  const setRating = (stars) => {
    const next = { ...day, rating: stars };
    setDay(next);
    persist(next);
  };

  const setNote = (text) => setDay({ ...day, note: text });
  const saveNote = () => persist(day);

  const saveChildName = async () => {
    setEditingName(false);
    try {
      await window.storage.set("profile:childName", childName.trim(), true);
    } catch (e) {
      /* best effort */
    }
  };

  const ratio = completionRatio(day);
  const dayBadgeEarned = ratio >= 0.999;
  const weekBadgeEarned = week.length === 7 && week.every((w) => w.ratio >= 0.999);
  const dateLabel = `${DAY_NAMES[today.getDay()]}، ${today.getDate()} ${MONTH_NAMES[today.getMonth()]}`;

  const ratingMessages = {
    0: "بانتظار تقييم ماما 💫",
    1: "غداً سيكون يوماً أفضل 💪",
    2: "شوي شوي، تقدر أحسن 🌤️",
    3: "أداء جيد جداً! 👍",
    4: "ممتاز! أنت مجتهد 🌟",
    5: "رائع جداً! أنت بطل اليوم 🏆",
  };

  if (role === undefined || loading) {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFF6E9] to-[#EAF7FF]">
        <div className="text-[#2D3142] font-medium">...جاري التحميل</div>
      </div>
    );
  }

  if (role === null) {
    return <RoleSelect onSelect={selectRole} />;
  }

  const prayersDoneCount = Object.values(day.prayers).filter(Boolean).length;
  const hwDoneCount = day.homework.filter((h) => h.done).length;

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-b from-[#FFF6E9] to-[#EAF7FF] px-4 py-6"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&family=Cairo:wght@400;600;700&display=swap');
        .font-display { font-family: 'Baloo Bhaijaan 2', 'Cairo', sans-serif; }
      `}</style>

      <div className="max-w-md mx-auto space-y-5">
        <div className="flex justify-between items-center px-1">
          <span className="text-[11px] font-semibold text-[#8A8D9F]">
            {role === "child" ? "صفحة الطفل" : "صفحة الوالد"}
          </span>
          <SwitchRoleButton onClick={() => setRole(null)} />
        </div>

        {/* Header */}
        <div className="bg-white rounded-3xl shadow-sm p-5 flex items-center gap-4">
          <SunMascot ratio={ratio} />
          <div className="flex-1 min-w-0">
            {role === "child" ? (
              editingName ? (
                <input
                  autoFocus
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  onBlur={saveChildName}
                  onKeyDown={(e) => e.key === "Enter" && saveChildName()}
                  placeholder="اكتب اسمك"
                  className="font-display text-xl font-bold text-[#2D3142] bg-[#FFF6E9] rounded-xl px-2 py-1 w-full outline-none border-2 border-[#FFD966]"
                />
              ) : (
                <button onClick={() => setEditingName(true)} className="text-right block w-full">
                  <h1 className="font-display text-xl font-bold text-[#2D3142] truncate">
                    {childName ? `مرحباً يا ${childName}! 🌟` : "مرحباً يا بطل! 🌟"}
                  </h1>
                </button>
              )
            ) : (
              <h1 className="font-display text-xl font-bold text-[#2D3142] truncate">
                {childName ? `متابعة ${childName} 👀` : "متابعة يومك مع طفلك 👀"}
              </h1>
            )}
            <p className="text-sm text-[#8A8D9F] mt-0.5">{dateLabel}</p>
          </div>
        </div>

        {/* Daily badge */}
        {dayBadgeEarned && (
          <div className="bg-gradient-to-l from-[#FFD966] to-[#FF9F43] rounded-3xl shadow-sm p-4 flex items-center gap-3">
            <span className="text-3xl">🎖️</span>
            <div>
              <p className="font-display font-bold text-white text-base">شارة اليوم!</p>
              <p className="text-white text-xs opacity-90">
                {role === "child" ? "خلصت كل مهامك اليوم، أنت بطل حقيقي" : "طفلك خلّص كل مهامه اليوم"}
              </p>
            </div>
          </div>
        )}

        {/* Prayers */}
        <div className="bg-white rounded-3xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-[#2D3142]">صلواتي اليوم 🕌</h2>
            {role === "parent" && (
              <span className="text-xs font-semibold text-[#8A8D9F]">{prayersDoneCount} / 5</span>
            )}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {PRAYERS.map((p) => {
              const Icon = p.icon;
              const done = day.prayers[p.key];
              const interactive = role === "child";
              return (
                <button
                  key={p.key}
                  onClick={interactive ? () => togglePrayer(p.key) : undefined}
                  disabled={!interactive}
                  className="flex flex-col items-center gap-1.5 group disabled:cursor-default"
                  aria-pressed={done}
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 relative"
                    style={{
                      backgroundColor: done ? p.color : p.glow,
                      transform: done && interactive ? "scale(1.05)" : "scale(1)",
                      boxShadow: done ? `0 4px 12px ${p.color}88` : "none",
                    }}
                  >
                    <Icon size={20} color={done ? "#fff" : "#8A8D9F"} strokeWidth={2.2} />
                    {done && (
                      <div className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-[#4ECDC4] flex items-center justify-center border-2 border-white">
                        <Check size={11} color="#fff" strokeWidth={3.5} />
                      </div>
                    )}
                  </div>
                  <span className="text-[11px] font-semibold text-[#2D3142]">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Homework */}
        <div className="bg-white rounded-3xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-lg font-bold text-[#2D3142]">واجباتي المدرسية 📚</h2>
            {role === "parent" && day.homework.length > 0 && (
              <span className="text-xs font-semibold text-[#8A8D9F]">{hwDoneCount} / {day.homework.length}</span>
            )}
          </div>

          {role === "child" && (
            <>
              <p className="text-sm text-[#8A8D9F] mb-4">اختر المادة اللي عندك فيها واجب</p>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {SUBJECTS.map((s) => {
                  const added = day.homework.some((h) => h.subjectKey === s.key);
                  return (
                    <button
                      key={s.key}
                      onClick={() => addSubject(s)}
                      disabled={added && s.key !== "other"}
                      className="flex flex-col items-center gap-1 rounded-2xl py-2.5 px-1 transition-all active:scale-95 disabled:active:scale-100"
                      style={{
                        backgroundColor: added && s.key !== "other" ? "#EAFBF9" : "#F7F7FA",
                        border: added && s.key !== "other" ? "2px solid #4ECDC4" : "2px solid transparent",
                        opacity: added && s.key !== "other" ? 0.7 : 1,
                      }}
                    >
                      <span className="text-xl">{s.emoji}</span>
                      <span className="text-[11px] font-semibold text-[#2D3142] text-center leading-tight">{s.label}</span>
                      {added && s.key !== "other" && <Check size={12} color="#4ECDC4" strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>

              {showOtherInput && (
                <div className="flex gap-2 mb-4">
                  <input
                    autoFocus
                    value={otherText}
                    onChange={(e) => setOtherText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addOtherSubject()}
                    placeholder="اسم المادة..."
                    className="flex-1 rounded-2xl px-4 py-2.5 text-sm bg-[#F7F7FA] outline-none border-2 border-[#FFD966] transition-colors"
                  />
                  <button
                    onClick={addOtherSubject}
                    className="w-10 h-10 rounded-2xl bg-[#FF6F61] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                  >
                    <Plus size={20} color="#fff" strokeWidth={2.5} />
                  </button>
                </div>
              )}
            </>
          )}

          {day.homework.length === 0 ? (
            <p className="text-sm text-[#8A8D9F] mt-1">
              {role === "child" ? "لا توجد واجبات بعد. اختر مادة من فوق!" : "ما أضاف طفلك أي واجب لهسا."}
            </p>
          ) : (
            <div className="space-y-2 mt-1">
              {day.homework.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors"
                  style={{ backgroundColor: h.done ? "#EAFBF9" : "#F7F7FA" }}
                >
                  <button
                    onClick={role === "child" ? () => toggleHomework(h.id) : undefined}
                    disabled={role !== "child"}
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors disabled:cursor-default"
                    style={{ backgroundColor: h.done ? "#4ECDC4" : "#fff", border: h.done ? "none" : "2px solid #D9DAE3" }}
                  >
                    {h.done && <Check size={14} color="#fff" strokeWidth={3.5} />}
                  </button>
                  <span className="text-base shrink-0">{h.emoji}</span>
                  <span
                    className={`flex-1 text-sm font-medium ${h.done ? "text-[#8A8D9F] line-through" : "text-[#2D3142]"}`}
                  >
                    {h.done ? `تم إنجاز ${h.text} ✅` : h.text}
                  </span>
                  <button onClick={() => removeHomework(h.id)} className="text-[#D9DAE3] hover:text-[#FF6F61] transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rating */}
        {role === "parent" ? (
          <div className="bg-white rounded-3xl shadow-sm p-5">
            <h2 className="font-display text-lg font-bold text-[#2D3142] mb-1">تقييم ماما ⭐</h2>
            <p className="text-sm text-[#8A8D9F] mb-4">كيف كان أداء طفلك اليوم؟</p>

            <div className="flex justify-center gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setRating(n)} className="active:scale-90 transition-transform">
                  <Star
                    size={34}
                    color={n <= day.rating ? "#FFC93C" : "#E4E4EC"}
                    fill={n <= day.rating ? "#FFC93C" : "none"}
                    strokeWidth={1.8}
                  />
                </button>
              ))}
            </div>

            <p className="text-center text-sm font-semibold text-[#9B72CF] mb-4">{ratingMessages[day.rating]}</p>

            <textarea
              value={day.note}
              onChange={(e) => setNote(e.target.value)}
              onBlur={saveNote}
              placeholder="اكتبي ملاحظة لطفلك (اختياري)..."
              rows={2}
              className="w-full rounded-2xl px-4 py-3 text-sm bg-[#F7F7FA] outline-none border-2 border-transparent focus:border-[#9B72CF] transition-colors resize-none"
            />

            <div className="text-left mt-2 h-4">
              <span className="text-xs text-[#8A8D9F]">
                {saveState === "saving" ? "...جاري الحفظ" : saveState === "saved" ? "تم الحفظ ✓" : ""}
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-sm p-5">
            <h2 className="font-display text-lg font-bold text-[#2D3142] mb-1">تقييم ماما ⭐</h2>
            <div className="flex justify-center gap-2 my-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={30}
                  color={n <= day.rating ? "#FFC93C" : "#E4E4EC"}
                  fill={n <= day.rating ? "#FFC93C" : "none"}
                  strokeWidth={1.8}
                />
              ))}
            </div>
            <p className="text-center text-sm font-semibold text-[#9B72CF]">{ratingMessages[day.rating]}</p>
            {day.note && (
              <p className="text-center text-sm text-[#2D3142] bg-[#F7F7FA] rounded-2xl px-4 py-3 mt-3">{day.note}</p>
            )}
          </div>
        )}

        {/* Week overview */}
        <div className="bg-white rounded-3xl shadow-sm p-5">
          <h2 className="font-display text-base font-bold text-[#2D3142] mb-3">حديقتي الأسبوعية 🌸</h2>
          <WeekStrip week={week} />
          {weekBadgeEarned && (
            <div className="mt-4 bg-gradient-to-l from-[#9B72CF] to-[#FF6F61] rounded-2xl p-4 flex items-center gap-3">
              <span className="text-3xl">🏆</span>
              <div>
                <p className="font-display font-bold text-white text-base">بطل الأسبوع!</p>
                <p className="text-white text-xs opacity-90">أسبوع كامل من الإنجاز، فخورين فيك</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

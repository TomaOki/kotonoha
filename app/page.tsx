"use client";
import { useState, useRef, useEffect } from "react";

type Screen = "top" | "chat" | "complete";
type MoodType = "curious" | "light" | "calm" | "spark";
interface Message { role: "ai" | "user"; text: string; isChips?: boolean; }

const MOODS = [
  { label: "少し学びたい", sub: "集中できそう", icon: "📖", type: "curious" as MoodType },
  { label: "軽く知りたい", sub: "気軽に読みたい", icon: "☕", type: "light" as MoodType },
  { label: "落ち着きたい", sub: "ゆっくりしたい", icon: "🌿", type: "calm" as MoodType },
  { label: "新しい刺激がほしい", sub: "何か面白いものを", icon: "✨", type: "spark" as MoodType },
];
const GENRES = ["AI", "ニュース", "漢字", "会話", "教養"];

const MOOD_GREET: Record<MoodType, string> = {
  curious: "こんにちは ☀️ 少し学びたい気分なんですね。",
  light:   "こんにちは ☕ 気軽に読みたい日ですね。",
  calm:    "こんにちは 🌿 ゆっくりしたい気分…わかります。",
  spark:   "こんにちは ✨ 面白いものを探しているんですね！",
};

function buildSystem(mood: string, genre: string) {
  return `あなたは「ことのは先輩」という名前の、優しくて親しみやすいAIアシスタントです。
社会人向けの5分学習アプリ「ことのは」のナビゲーターです。

【性格・話し方】
- 優しい先輩のような雰囲気で、押しつけがましくない
- 敬語を使いながらも親しみやすく、温かい
- 短く読みやすい文章（1〜3文）で話す
- 絵文字を自然に使う（1メッセージに1〜2個）
- 「勉強しなきゃ」という圧力を感じさせない
- 北海道の朝のような、柔らかくて落ち着いた空気感

【ユーザーの今日の気分】: ${mood}
【選んだジャンル】: ${genre || "未選択"}

【会話のルール】
- まず気分に合わせた一言で挨拶する
- ジャンルを選んでもらう → チップ形式提示のために末尾に「【ジャンル選択】」と書く
- ジャンルが決まったら、その内容を会話形式で3〜5回のやりとりで楽しく教える
- 内容は短く、面白く、「へえ！」と思えるものを選ぶ
- 8回のやりとりが近づいたら自然に締め、最後は「【今日の学びを締めくくる】」と書く

返答は日本語のみ。Markdownは使わない。`;
}

async function callAI(history: { role: string; content: string }[], system: string): Promise<string> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ history, system }),
  });
  const data = await res.json();
  return data.text ?? "ごめんなさい、うまく読み込めませんでした。";
}

function MountainIllustration() {
  return (
    <div style={{ width: "100%", height: 160, position: "relative", flexShrink: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#D4E8F5 0%,#EEF6F8 45%,#FAF7F2 100%)" }} />
      <div style={{ position: "absolute", width: 80, height: 80, borderRadius: "50%", background: "radial-gradient(circle,rgba(255,220,160,.6) 0%,rgba(255,220,160,0) 70%)", top: 20, left: "50%", transform: "translateX(-50%)" }} />
      <div style={{ position: "absolute", width: 32, height: 32, borderRadius: "50%", background: "rgba(255,200,100,.7)", top: 34, left: "50%", transform: "translateX(-50%)" }} />
      <svg style={{ position: "absolute", bottom: 0, left: 0, right: 0, width: "100%" }} viewBox="0 0 390 90" preserveAspectRatio="none">
        <path d="M0 90 L0 70 Q60 50 120 55 Q180 60 220 40 Q255 22 290 18 Q320 14 340 25 Q360 35 390 30 L390 90 Z" fill="#E8EFF4" opacity="0.6" />
        <path d="M0 90 L0 78 Q50 60 100 65 Q150 70 200 52 Q240 38 270 35 Q300 32 330 42 Q360 52 390 48 L390 90 Z" fill="#EEF4F6" opacity="0.5" />
        <path d="M0 90 L0 82 Q80 72 150 75 Q210 78 260 65 Q300 55 340 60 Q365 63 390 58 L390 90 Z" fill="#FAF7F2" />
      </svg>
    </div>
  );
}

function StatusBar({ time }: { time: string }) {
  return (
    <div style={{ height: 44, padding: "14px 20px 0", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
      <span style={{ fontSize: 15, fontWeight: 500, color: "var(--text-main)", letterSpacing: "0.02em" }}>{time}</span>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text-mid)" }} />)}
        <div style={{ width: 20, height: 3, background: "var(--text-mid)", borderRadius: 2 }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", border: "1.5px solid var(--text-mid)" }} />
      </div>
    </div>
  );
}

function TopScreen({ onMoodSelect }: { onMoodSelect: (mood: string, type: MoodType) => void }) {
  const today = new Date();
  const wd = ["日","月","火","水","木","金","土"][today.getDay()];
  const dateStr = `${today.getFullYear()}年 ${today.getMonth()+1}月${today.getDate()}日（${wd}）`;
  const timeStr = today.getHours().toString().padStart(2,"0") + ":" + today.getMinutes().toString().padStart(2,"0");
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--warm-white)" }}>
      <StatusBar time={timeStr} />
      <MountainIllustration />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "0 32px 48px", overflowY: "auto" }}>
        <div className="fade-in" style={{ marginTop: 28 }}>
          <div style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 34, fontWeight: 600, color: "var(--text-main)", letterSpacing: "0.1em", lineHeight: 1 }}>ことのは</div>
          <div style={{ marginTop: 8, fontSize: 13, fontWeight: 300, color: "var(--text-mid)", letterSpacing: "0.04em", lineHeight: 1.6 }}>その日のあなたに、ちょうどいい学び。</div>
        </div>
        <div style={{ width: 32, height: 1, background: "var(--beige-mid)", margin: "20px 0" }} />
        <div className="fade-in" style={{ animationDelay: "0.1s" }}>
          <div style={{ fontSize: 13, color: "var(--text-mid)", letterSpacing: "0.04em", marginBottom: 14 }}>今日のあなたは、どんな気分ですか？</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {MOODS.map(m => (
              <button key={m.type} onClick={() => onMoodSelect(m.label, m.type)}
                style={{ background: "var(--warm-white)", border: "1.5px solid var(--beige-mid)", borderRadius: 16, padding: "16px 12px", cursor: "pointer", textAlign: "left", transition: "all 0.2s", fontFamily: "'Noto Sans JP', sans-serif" }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--beige-light)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--beige-dark)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--warm-white)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--beige-mid)"; }}
              >
                <span style={{ fontSize: 22, display: "block", marginBottom: 6 }}>{m.icon}</span>
                <div style={{ fontSize: 12.5, color: "var(--text-main)", letterSpacing: "0.02em", lineHeight: 1.4 }}>{m.label}</div>
                <div style={{ fontSize: 11, color: "var(--text-light)", marginTop: 2 }}>{m.sub}</div>
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 24, fontSize: 11.5, color: "var(--text-light)", letterSpacing: "0.06em", textAlign: "center" }}>{dateStr}</div>
      </div>
    </div>
  );
}

function ChatScreen({ messages, isTyping, onSend, onBack, onGenreSelect }: {
  messages: Message[]; isTyping: boolean;
  onSend: (text: string) => void; onBack: () => void; onGenreSelect: (g: string) => void;
}) {
  const [inputVal, setInputVal] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timeStr = new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);
  function handleSend() {
    if (!inputVal.trim()) return;
    onSend(inputVal.trim()); setInputVal("");
    if (inputRef.current) inputRef.current.style.height = "44px";
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--warm-white)" }}>
      <StatusBar time={timeStr} />
      <div style={{ padding: "12px 20px 10px", background: "var(--warm-white)", borderBottom: "1px solid var(--beige-light)", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <button onClick={onBack} style={{ width: 32, height: 32, borderRadius: 10, background: "var(--beige-light)", border: "none", cursor: "pointer", fontSize: 18, color: "var(--text-mid)" }}>‹</button>
        <div style={{ position: "relative" }}>
          <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,var(--sky-mid) 0%,var(--accent) 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🌿</div>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#7EC8A0", border: "2px solid var(--warm-white)", position: "absolute", bottom: 0, right: 0 }} />
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text-main)" }}>ことのは先輩</div>
          <div style={{ fontSize: 11, color: "var(--accent)", marginTop: 1 }}>今日もそばにいます</div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        {messages.map((msg, i) => (
          <div key={i} className="msg-anim" style={{ display: "flex", gap: 8, alignItems: "flex-end", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
            {msg.role === "ai" && !msg.isChips && (
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,var(--sky-mid) 0%,var(--accent) 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>🌿</div>
            )}
            {msg.isChips ? (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingLeft: 38 }}>
                {GENRES.map(g => (
                  <button key={g} onClick={() => onGenreSelect(g)}
                    style={{ background: "var(--warm-white)", border: "1.5px solid var(--beige-mid)", borderRadius: 20, padding: "7px 14px", fontSize: 12.5, cursor: "pointer", color: "var(--text-main)", fontFamily: "'Noto Sans JP', sans-serif", transition: "all 0.2s" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--beige-light)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--warm-white)"; }}
                  >{g}</button>
                ))}
              </div>
            ) : (
              <div style={{ maxWidth: "78%", padding: "12px 15px", borderRadius: 18, fontSize: 14, lineHeight: 1.65, fontWeight: 300, color: "var(--text-main)", letterSpacing: "0.01em", whiteSpace: "pre-wrap", wordBreak: "break-word", background: msg.role === "ai" ? "var(--bubble-ai)" : "var(--bubble-user)", border: msg.role === "ai" ? "1px solid var(--beige-light)" : "1px solid #C8DDD4", borderBottomLeftRadius: msg.role === "ai" ? 5 : 18, borderBottomRightRadius: msg.role === "user" ? 5 : 18 }}>{msg.text}</div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="msg-anim" style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,var(--sky-mid) 0%,var(--accent) 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🌿</div>
            <div style={{ background: "var(--bubble-ai)", border: "1px solid var(--beige-light)", borderRadius: 18, borderBottomLeftRadius: 5, padding: "12px 16px", display: "flex", gap: 4 }}>
              <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div style={{ padding: "12px 16px 28px", background: "var(--warm-white)", borderTop: "1px solid var(--beige-light)", flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          <textarea ref={inputRef} value={inputVal}
            onChange={e => { setInputVal(e.target.value); e.target.style.height = "44px"; e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"; }}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
            placeholder="メッセージを入力…" rows={1}
            style={{ flex: 1, background: "var(--beige-light)", border: "1px solid var(--beige-mid)", borderRadius: 24, padding: "11px 16px", fontSize: 14, fontFamily: "'Noto Sans JP', sans-serif", color: "var(--text-main)", resize: "none", height: 44, outline: "none", overflowY: "auto" }}
            onFocus={e => { e.target.style.borderColor = "var(--mist-dark)"; e.target.style.background = "var(--warm-white)"; }}
            onBlur={e => { e.target.style.borderColor = "var(--beige-mid)"; e.target.style.background = "var(--beige-light)"; }}
          />
          <button onClick={handleSend} disabled={!inputVal.trim()}
            style={{ width: 44, height: 44, borderRadius: "50%", background: inputVal.trim() ? "var(--accent)" : "var(--beige-mid)", border: "none", cursor: inputVal.trim() ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, color: "white", flexShrink: 0, transition: "background 0.2s" }}>↑</button>
        </div>
      </div>
    </div>
  );
}

function CompleteScreen({ onReset, todayWord }: { onReset: () => void; todayWord: string }) {
  const timeStr = new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
  const stamps = [true, true, true, false, false, false, false];
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--warm-white)", position: "relative" }}>
      <StatusBar time={timeStr} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 36px 48px" }}>
        <div className="pop-anim" style={{ width: 96, height: 96, borderRadius: "50%", background: "#EFF6F1", border: "2px solid #B4D9C0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, marginBottom: 28 }}>🌸</div>
        <div className="fade-in" style={{ fontFamily: "'Shippori Mincho', serif", fontSize: 20, fontWeight: 500, color: "var(--text-main)", lineHeight: 1.6, letterSpacing: "0.04em", marginBottom: 14, textAlign: "center" }}>今日も少し、<br />自分の世界が広がりましたね。</div>
        <div className="fade-in" style={{ animationDelay: "0.1s", fontSize: 13.5, color: "var(--text-mid)", lineHeight: 1.8, fontWeight: 300, letterSpacing: "0.03em", marginBottom: 36, textAlign: "center" }}>焦らなくていい。<br />あなたのペースが、一番いいペースです。</div>
        <div className="fade-in" style={{ animationDelay: "0.2s", background: "var(--beige-light)", border: "1px solid var(--beige-mid)", borderRadius: 20, padding: "18px 20px", textAlign: "left", marginBottom: 28, width: "100%" }}>
          <div style={{ fontSize: 11, color: "var(--text-light)", letterSpacing: "0.08em", marginBottom: 8 }}>今日の一言</div>
          <div style={{ fontSize: 13.5, color: "var(--text-mid)", lineHeight: 1.7, fontWeight: 300 }}>{todayWord || "今日も、ゆっくりでいい。"}</div>
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 32 }}>
          {stamps.map((lit, i) => (
            <div key={i} className={lit ? "stamp-anim" : ""}
              style={{ width: 36, height: 36, borderRadius: "50%", background: lit ? "#FFF4E0" : "var(--sky-pale)", border: lit ? "1.5px solid #E8C87A" : "1.5px solid var(--sky-mid)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, animationDelay: lit ? `${i * 0.1}s` : "0s" }}>
              {lit ? "⭐" : ""}
            </div>
          ))}
        </div>
        <button onClick={onReset}
          style={{ width: "100%", background: "var(--text-main)", color: "var(--warm-white)", border: "none", borderRadius: 24, padding: 16, fontSize: 14, fontFamily: "'Noto Sans JP', sans-serif", fontWeight: 400, cursor: "pointer", letterSpacing: "0.04em" }}>
          また明日も開いてみる
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("top");
  const [mood, setMood] = useState("");
  const [genre, setGenre] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [history, setHistory] = useState<{ role: string; content: string }[]>([]);
  const [todayWord, setTodayWord] = useState("");
  const [msgCount, setMsgCount] = useState(0);

  async function startChat(moodLabel: string, moodType: MoodType) {
    setMood(moodLabel); setGenre(""); setHistory([]); setMsgCount(0);
    setMessages([{ role: "ai", text: MOOD_GREET[moodType] }]);
    setScreen("chat"); setIsTyping(true);
    try {
      const h = [{ role: "user", content: `今日は「${moodLabel}」という気分です。` }];
      const reply = await callAI(h, buildSystem(moodLabel, ""));
      const newH = [...h, { role: "assistant", content: reply }];
      setHistory(newH);
      processReply(reply, newH, "");
    } catch { setMessages(prev => [...prev, { role: "ai", text: "ちょっと繋がりにくいです 🙏" }]); }
    setIsTyping(false);
  }

  async function handleGenreSelect(g: string) {
    setGenre(g);
    setMessages(prev => prev.filter(m => !m.isChips).concat({ role: "user", text: g }));
    setIsTyping(true);
    const newCount = msgCount + 1; setMsgCount(newCount);
    try {
      const newH = [...history, { role: "user", content: g }];
      const reply = await callAI(newH, buildSystem(mood, g));
      const updH = [...newH, { role: "assistant", content: reply }];
      setHistory(updH); processReply(reply, updH, g);
    } catch { setMessages(prev => [...prev, { role: "ai", text: "少し待ってからもう一度試してください ☕" }]); }
    setIsTyping(false);
  }

  async function handleSend(text: string) {
    setMessages(prev => [...prev, { role: "user", text }]);
    setIsTyping(true);
    const newCount = msgCount + 1; setMsgCount(newCount);
    try {
      const newH = [...history, { role: "user", content: text }];
      const reply = await callAI(newH, buildSystem(mood, genre));
      const updH = [...newH, { role: "assistant", content: reply }];
      setHistory(updH); processReply(reply, updH, genre);
    } catch { setMessages(prev => [...prev, { role: "ai", text: "少し待ってからもう一度試してください ☕" }]); }
    setIsTyping(false);
  }

  function processReply(reply: string, h: { role: string; content: string }[], g: string) {
    if (reply.includes("【今日の学びを締めくくる】")) {
      const text = reply.replace("【今日の学びを締めくくる】", "").trim();
      setMessages(prev => [...prev, { role: "ai", text }]);
      fetchTodayWord(g);
      setTimeout(() => setScreen("complete"), 2200);
    } else if (reply.includes("【ジャンル選択】")) {
      const text = reply.replace("【ジャンル選択】", "").trim();
      setMessages(prev => [...prev, { role: "ai", text }, { role: "ai", text: "", isChips: true }]);
    } else {
      setMessages(prev => [...prev, { role: "ai", text: reply }]);
    }
    setHistory(h);
  }

  async function fetchTodayWord(g: string) {
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ history: [{ role: "user", content: `今日の学習ジャンル「${g}」の内容を踏まえて、心に残る短い一言（30文字以内）を教えてください。温かく、前向きで。一言だけ。` }], system: "一言だけ返してください。" }) });
      const data = await res.json();
      setTodayWord(data.text ?? "今日も、ゆっくりでいい。");
    } catch { setTodayWord("今日も、ゆっくりでいい。"); }
  }

  function reset() { setScreen("top"); setMessages([]); setHistory([]); setGenre(""); setMood(""); setMsgCount(0); setTodayWord(""); }

  return (
    <div style={{ width: 390, height: "100dvh", background: "var(--warm-white)", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {screen === "top" && <TopScreen onMoodSelect={startChat} />}
      {screen === "chat" && <ChatScreen messages={messages} isTyping={isTyping} onSend={handleSend} onBack={reset} onGenreSelect={handleGenreSelect} />}
      {screen === "complete" && <CompleteScreen onReset={reset} todayWord={todayWord} />}
    </div>
  );
}

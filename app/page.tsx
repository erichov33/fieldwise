"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type UserInfo = {
  name: string;
  crop: string;
  location: string;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  topic?: string;
  imageBase64?: string | null;
  sources?: string[];
};

const TOPICS = [
  "Planting",
  "Fertilizer",
  "Pest Control",
  "Harvest",
  "Weather",
  "Market Prices",
  "Soil",
];

export default function Page() {
  const [mode, setMode] = useState<"advisor" | "standards" | "resources">("advisor");
  const [user, setUser] = useState<UserInfo>({ name: "", crop: "", location: "" });
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [topic, setTopic] = useState<string | undefined>();
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // AgriStandard training state
  const [buyer, setBuyer] = useState<"Shoprite" | "Woolworths" | "Export">("Shoprite");
  const [cropType, setCropType] = useState<"Leafy Greens" | "Tomatoes" | "Herbs">("Leafy Greens");
  const [lessons, setLessons] = useState<Array<{ title: string; text: string; image?: string }>>([]);
  const [checklist, setChecklist] = useState<string[]>([]);
  const [lessonIndex, setLessonIndex] = useState<number>(0);
  const [badges, setBadges] = useState<
    Array<{ id: string; badgeName: string; buyer: string; crop: string; qrUrl: string; issuedAt: string; validUntil: string }>
  >([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canAsk = useMemo(() => !!user.name.trim() && !!user.location.trim(), [user]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("agri_badges");
      if (saved) setBadges(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("agri_badges", JSON.stringify(badges));
    } catch {}
  }, [badges]);

  const handleImageUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async () => {
    if (!input.trim() && !imageBase64 && !topic) return;
    if (!canAsk) {
      alert("Please fill in Name and Location first.");
      return;
    }
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim() || (topic ? `Request: ${topic}` : ""),
      topic,
      imageBase64,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.content,
          topic,
          imageBase64,
          user,
        }),
      });
      const data = await res.json();
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.reply,
        topic,
        imageBase64: null,
        sources: data.sources || [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setImageBase64(null);
      setTopic(undefined);
    } catch (e) {
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "I couldn't reach the advisor right now. Please check your connection and try again.",
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setLoading(false);
    }
  };

  const askWeather = async () => {
    if (!user.location.trim()) {
      alert("Please fill in Location first.");
      return;
    }
    setTopic("Weather");
    setInput("What's the current weather and 3-day outlook?");
  };

  const askMarket = async () => {
    if (!user.crop.trim()) {
      alert("Please fill in Crop first.");
      return;
    }
    setTopic("Market Prices");
    setInput(`Current market price trends for ${user.crop}?`);
  };

  const askSoil = async () => {
    if (!user.crop.trim()) {
      alert("Please fill in Crop first.");
      return;
    }
    setTopic("Soil");
    setInput(`Soil and fertilizer guidance for ${user.crop}.`);
  };

  // Standards training helpers
  const loadModule = async () => {
    const res = await fetch(`/api/standards?buyer=${encodeURIComponent(buyer)}&crop=${encodeURIComponent(cropType)}`);
    const data = await res.json();
    if (data?.lessons) {
      setLessons(data.lessons);
      setChecklist(data.checklist || []);
      setLessonIndex(0);
    }
  };

  const downloadChecklist = () => {
    const content = [`Buyer: ${buyer}`, `Crop: ${cropType}`, "", "Checklist:", ...checklist.map((c, i) => `${i + 1}. ${c}`)].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${buyer}-${cropType}-checklist.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const issueBadge = async () => {
    const res = await fetch("/api/badge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ buyer, crop: cropType, traineeName: user.name || "Farmer" }),
    });
    const data = await res.json();
    setBadges((prev) => [
      ...prev,
      {
        id: data.id,
        badgeName: data.badgeName,
        buyer: data.buyer,
        crop: data.crop,
        qrUrl: data.qrUrl,
        issuedAt: data.issuedAt,
        validUntil: data.validUntil,
      },
    ]);
    alert(`Badge issued: ${data.badgeName}`);
  };

  return (
    <div className="space-y-3">
      {/* Welcome / Mode switch */}
      <section className="bg-white rounded-lg border p-3 space-y-2">
        <h2 className="text-sm font-semibold">Welcome</h2>
        <p className="text-xs text-[#5a5a5a]">Choose a path:</p>
        <div className="flex gap-2">
          <button
            className={`px-3 py-2 rounded text-sm border ${mode === "advisor" ? "bg-[#0a7c2f] text-white" : "bg-[#f5fdf8] text-[#0a7c2f] border-[#86c79f]"}`}
            onClick={() => setMode("advisor")}
          >
            Ask the AI Advisor
          </button>
          <button
            className={`px-3 py-2 rounded text-sm border ${mode === "standards" ? "bg-[#0a7c2f] text-white" : "bg-[#f5fdf8] text-[#0a7c2f] border-[#86c79f]"}`}
            onClick={() => setMode("standards")}
          >
            Train for Retail Standards
          </button>
          <button
            className={`px-3 py-2 rounded text-sm border ${mode === "resources" ? "bg-[#0a7c2f] text-white" : "bg-[#f5fdf8] text-[#0a7c2f] border-[#86c79f]"}`}
            onClick={() => setMode("resources")}
          >
            Resource Library
          </button>
        </div>
      </section>

      {/* Shared user info */}
      <section className="bg-white rounded-lg border p-3 space-y-2">
        <h2 className="text-sm font-semibold">Your Info</h2>
        <div className="grid grid-cols-1 gap-2">
          <input
            className="border rounded p-2 text-sm"
            placeholder="Name"
            value={user.name}
            onChange={(e) => setUser((u) => ({ ...u, name: e.target.value }))}
          />
          <input
            className="border rounded p-2 text-sm"
            placeholder="Crop (e.g., Maize)"
            value={user.crop}
            onChange={(e) => setUser((u) => ({ ...u, crop: e.target.value }))}
          />
          <input
            className="border rounded p-2 text-sm"
            placeholder="Location (town/city)"
            value={user.location}
            onChange={(e) => setUser((u) => ({ ...u, location: e.target.value }))}
          />
        </div>
        <p className="text-xs text-[#5a5a5a]">Data is stored locally on your device for this session.</p>
      </section>

      {/* Advisor mode */}
      {mode === "advisor" && (
        <>
          {/* Quick replies */}
          <section className="bg-white rounded-lg border p-3">
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  className={`px-3 py-2 rounded text-sm border ${t === topic ? "bg-[#0a7c2f] text-white" : "bg-[#f5fdf8] text-[#0a7c2f] border-[#86c79f]"}`}
                  onClick={() => {
                    if (t === "Weather") askWeather();
                    else if (t === "Market Prices") askMarket();
                    else if (t === "Soil") askSoil();
                    else {
                      setTopic(t);
                      setInput(`Guidance on ${t.toLowerCase()} for ${user.crop || "my crop"}.`);
                    }
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>

          {/* Chat window */}
          <section className="bg-white rounded-lg border p-3 space-y-3">
            <div className="space-y-2">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-2 rounded ${m.role === "user" ? "bg-[#eef8f0] border border-[#bfe3cb]" : "bg-[#f8f8f8] border"}`}
                >
                  {m.imageBase64 && <img src={m.imageBase64} alt="Uploaded" className="rounded mb-2 max-h-40" />}
                  <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs font-semibold">Sources</p>
                      <ul className="text-xs list-disc ml-4">
                        {m.sources.map((s) => (
                          <li key={s}>
                            <a className="underline" href={s} target="_blank" rel="noreferrer">
                              {s}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
              {loading && <p className="text-xs text-[#5a5a5a]">Thinking…</p>}
            </div>

            {/* Composer */}
            <div className="flex items-center gap-2">
              <input
                className="flex-1 border rounded p-2 text-sm"
                placeholder="Ask a question…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
              <button
                className="px-3 py-2 rounded text-sm border bg-[#0a7c2f] text-white"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload Photo
              </button>
              <button
                className="px-3 py-2 rounded text-sm border bg-[#0a7c2f] text-white"
                onClick={sendMessage}
              >
                Send
              </button>
            </div>
          </section>
        </>
      )}

      {/* Standards training mode */}
      {mode === "standards" && (
        <>
          <section className="bg-white rounded-lg border p-3 space-y-3">
            <h2 className="text-sm font-semibold">AgriStandard: Buyer Standards Micro-Training</h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                className="border rounded p-2 text-sm"
                value={buyer}
                onChange={(e) => setBuyer(e.target.value as any)}
              >
                <option>Shoprite</option>
                <option>Woolworths</option>
                <option>Export</option>
              </select>
              <select
                className="border rounded p-2 text-sm"
                value={cropType}
                onChange={(e) => setCropType(e.target.value as any)}
              >
                <option>Leafy Greens</option>
                <option>Tomatoes</option>
                <option>Herbs</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-2 rounded text-sm border bg-[#0a7c2f] text-white" onClick={loadModule}>
                Start / Load Module
              </button>
              <button className="px-3 py-2 rounded text-sm border" onClick={downloadChecklist} disabled={!checklist.length}>
                Download Checklist
              </button>
            </div>

            {/* Lessons */}
            {lessons.length > 0 ? (
              <div className="mt-3">
                <p className="text-xs text-[#5a5a5a]">
                  Lesson {lessonIndex + 1} of {lessons.length}
                </p>
                <div className="p-2 rounded bg-[#f8f8f8] border">
                  {lessons[lessonIndex]?.image && (
                    <img src={lessons[lessonIndex]?.image!} alt="Lesson" className="rounded mb-2 max-h-40" />
                  )}
                  <p className="text-sm font-semibold">{lessons[lessonIndex]?.title}</p>
                  <p className="text-sm mt-1">{lessons[lessonIndex]?.text}</p>
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    className="px-3 py-2 rounded text-sm border"
                    onClick={() => setLessonIndex((i) => Math.max(0, i - 1))}
                  >
                    Prev
                  </button>
                  <button
                    className="px-3 py-2 rounded text-sm border bg-[#0a7c2f] text-white"
                    onClick={() => {
                      if (lessonIndex + 1 < lessons.length) {
                        setLessonIndex((i) => i + 1);
                      } else {
                        issueBadge();
                      }
                    }}
                  >
                    {lessonIndex + 1 < lessons.length ? "Next" : "Complete & Issue Badge"}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#5a5a5a]">Load a module to begin micro-training.</p>
            )}
          </section>

          {/* Issued badges */}
          <section className="bg-white rounded-lg border p-3 space-y-2">
            <h3 className="text-sm font-semibold">Issued Badges (this device)</h3>
            {badges.length === 0 && <p className="text-xs text-[#5a5a5a]">No badges yet.</p>}
            {badges.map((b) => (
              <div key={b.id} className="p-2 rounded bg-[#f8f8f8] border flex items-center gap-3">
                <img src={b.qrUrl} alt="QR" className="h-16 w-16 rounded" />
                <div className="text-xs">
                  <p className="font-semibold">{b.badgeName}</p>
                  <p>ID: {b.id}</p>
                  <p>Valid: {new Date(b.issuedAt).toLocaleDateString()} → {new Date(b.validUntil).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </section>
        </>
      )}

      {/* Resource library */}
      {mode === "resources" && (
        <section className="bg-white rounded-lg border p-3 space-y-2">
          <h2 className="text-sm font-semibold">Resource Library</h2>
          <p className="text-xs text-[#5a5a5a]">Browse best-practice guides and buyer standards.</p>
          <ResourceList />
        </section>
      )}
    </div>
  );
}

function ResourceList() {
  const [items, setItems] = useState<any>(null);
  useEffect(() => {
    (async () => {
      const res = await fetch("/api/kb");
      const data = await res.json();
      setItems(data);
    })();
  }, []);
  if (!items) return <p className="text-xs text-[#5a5a5a]">Loading resources…</p>;
  return (
    <div className="space-y-3">
      <section className="fw-card fw-card-lg space-y-2">
        <p className="fw-section-title">Best Practices</p>
        {Object.entries(items.bestPractices || {}).map(([k, v]: any) => (
          <div key={k} className="p-2 rounded bg-[#f8f8f8] border">
            <p className="text-sm font-semibold">{v.title}</p>
            <p className="text-sm mt-1">{v.text}</p>
          </div>
        ))}
      </section>
      <section className="fw-card fw-card-lg space-y-2">
        <p className="fw-section-title">Buyer Modules</p>
        {(items.index?.modules || []).map((m: any, i: number) => (
          <div key={i} className="p-2 rounded bg-[#f8f8f8] border flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">
                {m.buyer} — {m.crop}
              </p>
              <p className="text-xs text-[#5a5a5a]">{m.lessons} lessons</p>
            </div>
            <a
              className="px-3 py-2 rounded text-sm border bg-[#0a7c2f] text-white"
              href="#"
              onClick={(e) => e.preventDefault()}
            >
              View
            </a>
          </div>
        ))}
      </section>
    </div>
  );
}
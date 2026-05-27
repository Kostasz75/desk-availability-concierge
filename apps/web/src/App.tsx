import type { CSSProperties, ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { Activity, Bot, Building2, CalendarCheck2, Cpu, MapPin, MessageCircle, Radar, RefreshCw, Sparkles, SunMedium, Waves } from "lucide-react";

type DeskStatus = "free" | "reserved" | "occupied" | "conflict";
type LedStatus = "green" | "blue" | "red" | "purple";

type Desk = {
  id: string;
  name: string;
  zone: string;
  floor: string;
  x: number;
  y: number;
  seats: number;
  nearWindow: boolean;
  quiet: boolean;
  equipment: string[];
  occupied: boolean;
  reservedBy: string | null;
  reservedUntil: string | null;
  lastSensorAt: string;
  status: DeskStatus;
  ledStatus: LedStatus;
  availabilityScore: number;
};

type Summary = {
  total: number;
  free: number;
  occupied: number;
  reserved: number;
  conflicts: number;
};

type ChatMessage = {
  role: "assistant" | "user";
  text: string;
};

type MapBox = {
  label: string;
  className?: string;
  style: CSSProperties;
};

type FloorLayout = {
  id: string;
  floor: string;
  title: string;
  subtitle: string;
  accent: string;
  areas: string[];
  boxes: MapBox[];
  labels: MapBox[];
};

const apiBase = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

const floorLayouts: FloorLayout[] = [
  {
    id: "floor-4",
    floor: "The southern hemisphere (Floor 4)",
    title: "The southern hemisphere",
    subtitle: "Floor 4 · HR, board game room, blue sprint zones, and south green zone",
    accent: "green",
    areas: ["Sprint row", "North blue zone", "East pods", "South green zone", "Service row"],
    boxes: [
      { label: "South green boundary", className: "green-dashed", style: { left: "9%", top: "73%", width: "83%", height: "20%" } },
      { label: "North blue boundary", className: "blue-dashed", style: { left: "37%", top: "7%", width: "58%", height: "18%" } },
      { label: "Jaroslav / Vytautas", className: "side-room", style: { left: "94%", top: "37%", width: "5%", height: "22%" } },
    ],
    labels: [
      { label: "WC", style: { left: "5%", top: "25%", width: "10%", height: "12%" } },
      { label: "WC", style: { left: "5%", top: "58%", width: "10%", height: "12%" } },
      { label: "HR", style: { left: "18%", top: "42%", width: "9%", height: "15%" } },
      { label: "🦎🌵 Terrarium", className: "terrarium", style: { left: "28%", top: "42%", width: "19%", height: "15%" } },
      { label: "🦎🌵 Terrarium", className: "terrarium", style: { left: "53%", top: "42%", width: "24%", height: "15%" } },
      { label: "Board game room 🧠", style: { left: "1%", top: "74%", width: "8%", height: "17%" } },
      { label: "⚽ 🏓", className: "icons", style: { left: "51%", top: "67%", width: "10%", height: "6%" } },
    ],
  },
  {
    id: "floor-5",
    floor: "The northern hemisphere (Floor 5)",
    title: "The northern hemisphere",
    subtitle: "Floor 5 · library, gaming room, comms, terrariums, and orange zones",
    accent: "orange",
    areas: ["West row", "North orange zone", "East pods", "South orange zone", "South row"],
    boxes: [
      { label: "North orange boundary", className: "orange-dashed", style: { left: "55%", top: "6%", width: "43%", height: "21%" } },
      { label: "South orange boundary", className: "orange-dashed", style: { left: "35%", top: "76%", width: "63%", height: "17%" } },
      { label: "West flex area", className: "gray-dashed", style: { left: "7%", top: "6%", width: "38%", height: "17%" } },
      { label: "Gaming stretch", className: "gray-dashed", style: { left: "7%", top: "76%", width: "26%", height: "17%" } },
    ],
    labels: [
      { label: "The library 📚", style: { left: "1%", top: "8%", width: "5%", height: "18%" } },
      { label: "WC", style: { left: "2%", top: "28%", width: "10%", height: "14%" } },
      { label: "WC", style: { left: "2%", top: "57%", width: "10%", height: "14%" } },
      { label: "Comms", style: { left: "16%", top: "42%", width: "8%", height: "12%" } },
      { label: "Comms + Ops", style: { left: "16%", top: "54%", width: "8%", height: "12%" } },
      { label: "🦎🌵 Terrarium", className: "terrarium", style: { left: "24%", top: "42%", width: "22%", height: "21%" } },
      { label: "🦎🌵 Terrarium", className: "terrarium", style: { left: "50%", top: "42%", width: "27%", height: "21%" } },
      { label: "Gaming room 🕹️", style: { left: "1%", top: "76%", width: "6%", height: "15%" } },
    ],
  },
  {
    id: "floor-6",
    floor: "No man's land (Floor 6)",
    title: "No man's land",
    subtitle: "Floor 6 · gym, grill area, basketball court, reception, and larger rooms",
    accent: "cyan",
    areas: ["Main hall", "Reception cluster", "North west room"],
    boxes: [
      { label: "Basketball court 🏀", className: "green-dashed amenity", style: { left: "30%", top: "10%", width: "14%", height: "16%" } },
      { label: "Grill area 🔥", className: "green-dashed amenity", style: { left: "64%", top: "10%", width: "15%", height: "16%" } },
      { label: "Outdoor terrace", className: "terrace", style: { left: "1%", top: "2%", width: "98%", height: "36%" } },
    ],
    labels: [
      { label: "Ferrari 603 (35 seats)", style: { left: "9%", top: "42%", width: "15%", height: "15%" } },
      { label: "Reception", style: { left: "26%", top: "61%", width: "11%", height: "13%" } },
      { label: "Aston Martin 602 (12 seats)", style: { left: "21%", top: "69%", width: "18%", height: "15%" } },
      { label: "Grand Prix 601", style: { left: "70%", top: "65%", width: "14%", height: "14%" } },
      { label: "Gym 🏋️", style: { left: "6%", top: "69%", width: "12%", height: "15%" } },
      { label: "🦎🌵 Terrarium", className: "terrarium", style: { left: "25%", top: "43%", width: "22%", height: "18%" } },
      { label: "🦎🌵 Terrarium", className: "terrarium", style: { left: "49%", top: "43%", width: "30%", height: "18%" } },
    ],
  },
];

const statusCopy: Record<DeskStatus, { label: string; hint: string }> = {
  free: { label: "Free", hint: "Ready now" },
  reserved: { label: "Reserved", hint: "Held for teammate" },
  occupied: { label: "Occupied", hint: "Sensor sees activity" },
  conflict: { label: "Conflict", hint: "Reserved + occupied" },
};

const ledCopy: Record<LedStatus, string> = {
  green: "Green LED",
  blue: "Blue LED",
  red: "Red LED",
  purple: "Purple LED",
};

const quickPrompts = [
  "Find me a free desk on floor 5",
  "Reserve a quiet desk on floor 4",
  "Which desks are occupied in the northern hemisphere?",
];

export default function App() {
  const [desks, setDesks] = useState<Desk[]>([]);
  const [summary, setSummary] = useState<Summary>({ total: 0, free: 0, occupied: 0, reserved: 0, conflicts: 0 });
  const [selectedDeskId, setSelectedDeskId] = useState("F5-509");
  const [selectedFloor, setSelectedFloor] = useState(floorLayouts[1].floor);
  const [zone, setZone] = useState("All areas");
  const [nearWindowOnly, setNearWindowOnly] = useState(false);
  const [quietOnly, setQuietOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("Find me a free desk on floor 5");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi — I can help find and reserve desks across the Cognizant Vilnius office plan: Floor 4, Floor 5, and Floor 6.",
    },
  ]);

  useEffect(() => {
    void loadDesks();
    const interval = window.setInterval(() => void loadDesks(false), 5000);
    return () => window.clearInterval(interval);
  }, []);

  const currentLayout = floorLayouts.find((floor) => floor.floor === selectedFloor) ?? floorLayouts[1];
  const floorDesks = useMemo(() => desks.filter((desk) => desk.floor === selectedFloor), [desks, selectedFloor]);
  const floorSummary = useMemo(() => summarize(floorDesks), [floorDesks]);
  const floorSeats = useMemo(() => floorDesks.reduce((total, desk) => total + desk.seats, 0), [floorDesks]);
  const areaInsights = useMemo(() => currentLayout.areas.map((area) => {
    const areaDesks = floorDesks.filter((desk) => desk.zone === area);
    const counts = summarize(areaDesks);
    const best = areaDesks.filter((desk) => desk.status === "free").sort((a, b) => b.availabilityScore - a.availabilityScore)[0] ?? null;

    return {
      area,
      ...counts,
      seats: areaDesks.reduce((total, desk) => total + desk.seats, 0),
      best,
    };
  }), [currentLayout.areas, floorDesks]);
  const filteredDesks = useMemo(() => {
    return floorDesks.filter((desk) => {
      if (zone !== "All areas" && desk.zone !== zone) return false;
      if (nearWindowOnly && !desk.nearWindow) return false;
      if (quietOnly && !desk.quiet) return false;
      return true;
    });
  }, [floorDesks, nearWindowOnly, quietOnly, zone]);

  const selectedDesk = desks.find((desk) => desk.id === selectedDeskId) ?? floorDesks[0] ?? desks[0];
  const bestDesk = useMemo(() => filteredDesks.filter((desk) => desk.status === "free").sort((a, b) => b.availabilityScore - a.availabilityScore)[0], [filteredDesks]);

  useEffect(() => {
    if (!floorDesks.length) return;
    if (!floorDesks.some((desk) => desk.id === selectedDeskId)) {
      setSelectedDeskId(floorDesks[0].id);
    }
  }, [floorDesks, selectedDeskId]);

  async function loadDesks(showLoader = true) {
    if (showLoader) setLoading(true);

    try {
      const response = await fetch(`${apiBase}/api/desks`);
      const data = (await response.json()) as { desks: Desk[]; summary: Summary };
      setDesks(data.desks);
      setSummary(data.summary);

      if (!data.desks.some((desk) => desk.id === selectedDeskId) && data.desks[0]) {
        setSelectedDeskId(data.desks[0].id);
      }
    } finally {
      if (showLoader) setLoading(false);
    }
  }

  async function reserveDesk(deskId: string) {
    setActionLoading(`reserve-${deskId}`);

    try {
      const response = await fetch(`${apiBase}/api/desks/${deskId}/reserve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user: "Cognizant Guest", minutes: 45 }),
      });

      if (!response.ok) {
        setMessages((current) => [...current, { role: "assistant", text: "That Cognizant desk is no longer available. The live sensor state changed." }]);
        return;
      }

      await loadDesks(false);
      setSelectedDeskId(deskId);
      setMessages((current) => [...current, { role: "assistant", text: `Reserved ${deskId} for 45 minutes. Its LED changed to reserved mode.` }]);
    } finally {
      setActionLoading(null);
    }
  }

  async function clearReservation(deskId: string) {
    setActionLoading(`clear-${deskId}`);

    try {
      await fetch(`${apiBase}/api/desks/${deskId}/reservation`, { method: "DELETE" });
      await loadDesks(false);
    } finally {
      setActionLoading(null);
    }
  }

  async function toggleSensor(desk: Desk) {
    setActionLoading(`sensor-${desk.id}`);

    try {
      await fetch(`${apiBase}/api/desks/${desk.id}/sensor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occupied: !desk.occupied }),
      });
      await loadDesks(false);
    } finally {
      setActionLoading(null);
    }
  }

  async function randomizeSensors() {
    setActionLoading("randomize");

    try {
      const response = await fetch(`${apiBase}/api/simulate/randomize`, { method: "POST" });
      const data = (await response.json()) as { desks: Desk[]; summary: Summary };
      setDesks(data.desks);
      setSummary(data.summary);
    } finally {
      setActionLoading(null);
    }
  }

  async function sendMessage(event?: { preventDefault: () => void }, prompt = chatInput) {
    event?.preventDefault();
    const message = prompt.trim();

    if (!message) return;

    setChatInput("");
    setMessages((current) => [...current, { role: "user", text: message }]);
    setActionLoading("chat");

    try {
      const response = await fetch(`${apiBase}/api/concierge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, user: "Cognizant Guest" }),
      });
      const data = (await response.json()) as { reply: string; recommendedDesk: Desk | null };

      if (data.recommendedDesk) {
        setSelectedDeskId(data.recommendedDesk.id);
        setSelectedFloor(data.recommendedDesk.floor);
        setZone("All areas");
      }

      setMessages((current) => [...current, { role: "assistant", text: data.reply }]);
      await loadDesks(false);
    } finally {
      setActionLoading(null);
    }
  }

  function chooseFloor(floor: string) {
    setSelectedFloor(floor);
    setZone("All areas");
  }

  return (
    <main className="app-shell">
      <div className="orb orb-one" />
      <div className="orb orb-two" />

      <section className="hero-panel glass-card">
        <div>
          <div className="brand-mark"><span>Cognizant</span><i>Vilnius office plan</i></div>
          <div className="eyebrow"><Sparkles size={16} /> Sensor-powered workplace concierge</div>
          <h1>Cognizant desk availability across Floors 4, 5, and 6.</h1>
          <p>
            Updated to the provided Vilnius office layout: Southern Hemisphere, Northern Hemisphere, and No man's land. Simulated sensors are connected now; ESP32/KY-032 devices can call the same API later.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => bestDesk && void reserveDesk(bestDesk.id)} disabled={!bestDesk || Boolean(actionLoading)}>
              <CalendarCheck2 size={18} /> Reserve best on this floor
            </button>
            <button className="ghost-button" onClick={() => void randomizeSensors()} disabled={Boolean(actionLoading)}>
              <RefreshCw size={18} className={actionLoading === "randomize" ? "spin" : ""} /> Simulate Cognizant sensors
            </button>
          </div>
        </div>

        <div className="signal-card">
          <div className="signal-ring"><Radar size={38} /></div>
          <span>Live Cognizant sensor health</span>
          <strong>{summary.free}/{summary.total} desks open</strong>
          <small>{floorSummary.free}/{floorSummary.total} open on selected floor · Auto-refreshing every 5 seconds</small>
        </div>
      </section>

      <section className="floor-tabs">
        {floorLayouts.map((floor) => {
          const counts = summarize(desks.filter((desk) => desk.floor === floor.floor));
          return (
            <button key={floor.id} className={`${floor.accent} ${selectedFloor === floor.floor ? "active" : ""}`} onClick={() => chooseFloor(floor.floor)}>
              <Building2 size={18} />
              <span>{floor.title}</span>
              <strong>{counts.free}/{counts.total} free</strong>
            </button>
          );
        })}
      </section>

      <section className="stats-grid">
        <StatCard icon={<Activity />} label="Free" value={floorSummary.free} tone="free" />
        <StatCard icon={<Cpu />} label="Occupied" value={floorSummary.occupied} tone="occupied" />
        <StatCard icon={<CalendarCheck2 />} label="Reserved" value={floorSummary.reserved} tone="reserved" />
        <StatCard icon={<Waves />} label="Conflicts" value={floorSummary.conflicts} tone="conflict" />
      </section>

      <section className="workspace-grid">
        <div className="map-panel glass-card">
          <div className="panel-header">
            <div>
              <span className="eyebrow"><MapPin size={15} /> Cognizant Vilnius</span>
              <h2>{currentLayout.title}</h2>
              <p>{currentLayout.subtitle}</p>
            </div>
            <div className="legend">
              {Object.entries(statusCopy).map(([status, copy]) => (
                <span key={status}><i className={`dot ${status}`} />{copy.label}</span>
              ))}
            </div>
          </div>

          <div className="filters">
            {["All areas", ...currentLayout.areas].map((item) => (
              <button key={item} className={zone === item ? "active" : ""} onClick={() => setZone(item)}>{item}</button>
            ))}
            <button className={nearWindowOnly ? "active" : ""} onClick={() => setNearWindowOnly((value) => !value)}><SunMedium size={15} /> Window side</button>
            <button className={quietOnly ? "active" : ""} onClick={() => setQuietOnly((value) => !value)}>Quiet</button>
          </div>

          <div className="floor-insights">
            <div className="floor-insight-summary">
              <span>Mapped from your office plan</span>
              <strong>{floorSummary.free}/{floorSummary.total} available</strong>
              <small>{floorDesks.length} desk groups · {floorSeats} seats modeled · {currentLayout.areas.length} areas</small>
            </div>
            <div className="area-grid">
              {areaInsights.map((area) => (
                <button key={area.area} className={zone === area.area ? "active" : ""} onClick={() => setZone(area.area)}>
                  <span>{area.area}</span>
                  <strong>{area.free}/{area.total} free</strong>
                  <small>{area.seats} seats · {area.best ? `Best: ${area.best.name}` : "No free desks"}</small>
                </button>
              ))}
            </div>
          </div>

          <div className={`office-map ${currentLayout.id}`} aria-busy={loading}>
            <div className="compass">N<br /><span>W ✣ E</span><br />S</div>
            <div className="floor-shell" />
            {currentLayout.boxes.map((box) => <MapLabel key={box.label} box={box} kind="box" />)}
            {currentLayout.labels.map((label) => <MapLabel key={label.label} box={label} kind="label" />)}
            {filteredDesks.map((desk) => (
              <button
                key={desk.id}
                className={`desk-pin ${desk.status} ${desk.id === selectedDesk?.id ? "selected" : ""}`}
                style={{ left: `${desk.x}%`, top: `${desk.y}%` }}
                onClick={() => setSelectedDeskId(desk.id)}
                aria-label={`${desk.name} ${desk.id} is ${desk.status}`}
              >
                <span className="pulse" />
                <strong>{desk.name}</strong>
                <small>{desk.id.replace("F", "")}</small>
              </button>
            ))}
          </div>
        </div>

        <aside className="detail-panel glass-card">
          {selectedDesk ? (
            <>
              <div className="desk-hero">
                <div>
                  <span className="eyebrow">Selected Cognizant space</span>
                  <h2>{selectedDesk.name}</h2>
                  <p>{selectedDesk.id} · {selectedDesk.zone} · {selectedDesk.floor}</p>
                </div>
                <div className={`status-badge ${selectedDesk.status}`}>
                  {statusCopy[selectedDesk.status].label}
                </div>
              </div>

              <div className="score-card">
                <span>Availability match</span>
                <strong>{selectedDesk.availabilityScore}%</strong>
                <div><i style={{ width: `${selectedDesk.availabilityScore}%` }} /></div>
              </div>

              <div className="detail-list">
                <div><span>Sensor</span><strong>{selectedDesk.occupied ? "Occupied" : "Clear"}</strong></div>
                <div><span>LED</span><strong>{ledCopy[selectedDesk.ledStatus]}</strong></div>
                <div><span>Seats</span><strong>{selectedDesk.seats}</strong></div>
                <div><span>Reserved by</span><strong>{selectedDesk.reservedBy ?? "Nobody"}</strong></div>
                <div><span>Last sensor ping</span><strong>{timeAgo(selectedDesk.lastSensorAt)}</strong></div>
              </div>

              <div className="chips">
                {selectedDesk.nearWindow && <span>Window side</span>}
                {selectedDesk.quiet && <span>Quiet zone</span>}
                {selectedDesk.equipment.map((item) => <span key={item}>{item}</span>)}
              </div>

              <div className="detail-actions">
                <button className="primary-button" onClick={() => void reserveDesk(selectedDesk.id)} disabled={selectedDesk.status !== "free" || Boolean(actionLoading)}>
                  Reserve Cognizant desk
                </button>
                <button className="ghost-button" onClick={() => void toggleSensor(selectedDesk)} disabled={Boolean(actionLoading)}>
                  Toggle sensor
                </button>
                {selectedDesk.reservedBy && (
                  <button className="text-button" onClick={() => void clearReservation(selectedDesk.id)} disabled={Boolean(actionLoading)}>
                    Clear reservation
                  </button>
                )}
              </div>
            </>
          ) : (
            <p>No desk selected.</p>
          )}
        </aside>
      </section>

      <section className="concierge-panel glass-card">
        <div className="panel-header">
          <div>
            <span className="eyebrow"><Bot size={16} /> Cognizant concierge agent</span>
            <h2>Ask for the right Vilnius desk</h2>
          </div>
          <span className="live-pill"><i /> API connected</span>
        </div>

        <div className="chat-layout">
          <div className="chat-window">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`message ${message.role}`}>
                {message.role === "assistant" && <MessageCircle size={16} />}
                <p>{message.text}</p>
              </div>
            ))}
          </div>

          <div className="prompt-column">
            {quickPrompts.map((prompt) => (
              <button key={prompt} onClick={() => void sendMessage(undefined, prompt)} disabled={Boolean(actionLoading)}>{prompt}</button>
            ))}
          </div>
        </div>

        <form className="chat-form" onSubmit={(event) => void sendMessage(event)}>
          <input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Try: Reserve a quiet desk on floor 4" />
          <button className="primary-button" disabled={Boolean(actionLoading)}>{actionLoading === "chat" ? "Thinking..." : "Ask concierge"}</button>
        </form>
      </section>
    </main>
  );
}

function MapLabel({ box, kind }: { box: MapBox; kind: "box" | "label" }) {
  return <div className={`${kind === "box" ? "layout-box" : "map-label"} ${box.className ?? ""}`} style={box.style}>{box.label}</div>;
}

function StatCard({ icon, label, value, tone }: { icon: ReactNode; label: string; value: number; tone: DeskStatus }) {
  return (
    <article className={`stat-card ${tone}`}>
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function summarize(items: Desk[]): Summary {
  return {
    total: items.length,
    free: items.filter((desk) => desk.status === "free").length,
    occupied: items.filter((desk) => desk.status === "occupied").length,
    reserved: items.filter((desk) => desk.status === "reserved").length,
    conflicts: items.filter((desk) => desk.status === "conflict").length,
  };
}

function timeAgo(value: string) {
  const seconds = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  return `${minutes}m ago`;
}

import { useState, useEffect, useRef } from "react";

const FONT = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Syne:wght@400;500;600;700;800&display=swap');
`;

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --bg: #0a0a0b;
  --panel: #111114;
  --border: #1e1e24;
  --border2: #2a2a33;
  --accent: #f97316;
  --accent2: #fb923c;
  --accent-dim: rgba(249,115,22,0.12);
  --accent-glow: rgba(249,115,22,0.25);
  --green: #22d3a5;
  --green-dim: rgba(34,211,165,0.12);
  --blue: #60a5fa;
  --blue-dim: rgba(96,165,250,0.12);
  --purple: #a78bfa;
  --purple-dim: rgba(167,139,250,0.12);
  --red: #f87171;
  --red-dim: rgba(248,113,113,0.12);
  --yellow: #fbbf24;
  --text: #e2e2e8;
  --text2: #8888a0;
  --text3: #44445a;
  --mono: 'Space Mono', monospace;
  --sans: 'Syne', sans-serif;
}
body { background: var(--bg); color: var(--text); font-family: var(--sans); overflow: hidden; }
.app { display: grid; grid-template-columns: 220px 1fr; grid-template-rows: 48px 1fr; height: 100vh; }

/* TOPBAR */
.topbar {
  grid-column: 1/-1;
  background: var(--panel);
  border-bottom: 1px solid var(--border);
  display: flex; align-items: center;
  padding: 0 18px; gap: 12px;
}
.logo { font-family: var(--mono); font-size: 13px; color: var(--accent); letter-spacing: 0.05em; font-weight: 700; }
.logo span { color: var(--text2); }
.topbar-right { margin-left: auto; display: flex; align-items: center; gap: 16px; }
.cost-pill {
  font-family: var(--mono); font-size: 11px;
  background: var(--accent-dim); border: 1px solid var(--accent);
  color: var(--accent); padding: 3px 10px; border-radius: 3px;
}
.status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--green); box-shadow: 0 0 6px var(--green); animation: pulse 2s infinite; }
@keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.4 } }
.avatar { width: 28px; height: 28px; border-radius: 50%; background: linear-gradient(135deg,#f97316,#a78bfa); display:flex;align-items:center;justify-content:center; font-size:11px;font-weight:700; }

/* SIDEBAR */
.sidebar {
  background: var(--panel);
  border-right: 1px solid var(--border);
  display: flex; flex-direction: column;
  overflow: hidden;
}
.sidebar-section { padding: 14px 12px 6px; font-size:10px; font-family:var(--mono); color:var(--text3); letter-spacing:0.12em; text-transform:uppercase; }
.proj-item {
  margin: 2px 8px; padding: 8px 10px; border-radius: 5px;
  cursor: pointer; transition: all 0.15s;
  display: flex; align-items: center; gap: 9px;
}
.proj-item:hover { background: var(--border); }
.proj-item.active { background: var(--accent-dim); border: 1px solid rgba(249,115,22,0.3); }
.proj-icon { width: 22px; height: 22px; border-radius: 4px; display:flex;align-items:center;justify-content:center; font-size:11px; flex-shrink:0; }
.proj-info { overflow: hidden; }
.proj-name { font-size:12px; font-weight:600; white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
.proj-meta { font-size:10px; font-family:var(--mono); color:var(--text2); }
.proj-status { width:6px;height:6px;border-radius:50%;margin-left:auto;flex-shrink:0; }
.new-proj {
  margin: 8px; padding: 8px; border-radius: 5px; border: 1px dashed var(--border2);
  font-size:11px; color:var(--text2); display:flex;align-items:center;gap:6px;cursor:pointer;
  transition: all 0.15s;
}
.new-proj:hover { border-color:var(--accent); color:var(--accent); }
.sidebar-footer { margin-top:auto; border-top: 1px solid var(--border); padding:10px; }
.mem-bar-wrap { display:flex;align-items:center;gap:8px;font-size:10px;font-family:var(--mono);color:var(--text2); margin-bottom:6px; }
.mem-bar { flex:1; height:3px; background:var(--border2); border-radius:2px; overflow:hidden; }
.mem-fill { height:100%; border-radius:2px; background:linear-gradient(90deg,var(--accent),var(--yellow)); transition:width 0.5s; }

/* MAIN */
.main { overflow-y:auto; overflow-x:hidden; display:flex;flex-direction:column;gap:0; }
.main::-webkit-scrollbar { width:4px; }
.main::-webkit-scrollbar-track { background:transparent; }
.main::-webkit-scrollbar-thumb { background:var(--border2); border-radius:2px; }

.main-header { padding: 20px 22px 0; display:flex;align-items:flex-start;gap:14px; }
.proj-badge { 
  padding: 6px 12px; border-radius:4px; font-size:11px; font-family:var(--mono);
  font-weight:700; letter-spacing:0.05em;
}
.proj-title { font-family:var(--sans); font-size:20px; font-weight:800; }
.proj-desc { font-size:12px; color:var(--text2); margin-top:3px; font-family:var(--mono); }
.header-right { margin-left:auto; display:flex;gap:8px; }
.btn {
  padding:6px 12px; border-radius:4px; font-size:11px; font-family:var(--mono);
  cursor:pointer; border:1px solid var(--border2); background:transparent; color:var(--text2);
  transition:all 0.15s; letter-spacing:0.03em;
}
.btn:hover { border-color:var(--accent); color:var(--accent); }
.btn.primary { background:var(--accent); border-color:var(--accent); color:#000; font-weight:700; }
.btn.primary:hover { background:var(--accent2); }

/* GRID */
.grid-2 { display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:16px 22px; }
.grid-3 { display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;padding:0 22px; }
.grid-main { display:grid;grid-template-columns:1fr 340px;gap:14px;padding:0 22px 22px; }

/* STAT CARDS */
.stat-card {
  background:var(--panel); border:1px solid var(--border); border-radius:8px;
  padding:14px 16px; position:relative; overflow:hidden;
}
.stat-card::before {
  content:''; position:absolute; top:0;left:0;right:0;height:2px;
  background:var(--card-color,var(--accent));
}
.stat-label { font-size:10px;font-family:var(--mono);color:var(--text2);letter-spacing:0.08em;text-transform:uppercase;margin-bottom:6px; }
.stat-value { font-size:24px;font-weight:800;font-family:var(--mono);color:var(--text); }
.stat-value span { font-size:13px;font-weight:400;color:var(--text2); }
.stat-sub { font-size:10px;color:var(--text2);font-family:var(--mono);margin-top:4px; }
.stat-delta { 
  position:absolute;top:14px;right:14px;font-size:10px;font-family:var(--mono);
  padding:2px 6px;border-radius:3px;
}
.delta-up { background:var(--green-dim);color:var(--green); }
.delta-dn { background:var(--red-dim);color:var(--red); }

/* TOKEN CHART */
.chart-card { background:var(--panel); border:1px solid var(--border); border-radius:8px; padding:16px; }
.card-title { font-size:11px;font-family:var(--mono);font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--text2);margin-bottom:14px; display:flex;align-items:center;gap:8px; }
.card-title-accent { color:var(--accent); }
.bar-row { display:flex;align-items:center;gap:10px;margin-bottom:9px; }
.bar-label { font-size:10px;font-family:var(--mono);color:var(--text2);width:90px;flex-shrink:0;text-align:right; }
.bar-track { flex:1;height:8px;background:var(--border);border-radius:2px;overflow:hidden;position:relative; }
.bar-fill { height:100%;border-radius:2px;transition:width 0.8s cubic-bezier(.16,1,.3,1); }
.bar-val { font-size:10px;font-family:var(--mono);color:var(--text2);width:56px;text-align:right;flex-shrink:0; }

/* AGENTS */
.agent-card {
  background:var(--panel); border:1px solid var(--border); border-radius:8px;
  padding:13px 15px; display:flex;align-items:flex-start;gap:12px;
  transition:border-color 0.2s;
}
.agent-card:hover { border-color:var(--border2); }
.agent-card.running { border-left: 2px solid var(--green); }
.agent-card.idle { border-left: 2px solid var(--border2); }
.agent-card.queued { border-left: 2px solid var(--yellow); }
.agent-avatar { 
  width:36px;height:36px;border-radius:6px;display:flex;align-items:center;justify-content:center;
  font-size:16px;flex-shrink:0;
}
.agent-name { font-size:13px;font-weight:700; }
.agent-model { font-size:10px;font-family:var(--mono);color:var(--text2);margin-top:1px; }
.agent-task { font-size:11px;font-family:var(--mono);color:var(--text2);margin-top:6px;line-height:1.4;background:var(--border);padding:6px 8px;border-radius:4px; }
.agent-status-badge {
  margin-left:auto;font-size:9px;font-family:var(--mono);font-weight:700;
  padding:3px 7px;border-radius:3px;letter-spacing:0.05em;flex-shrink:0;
}
.badge-running { background:var(--green-dim);color:var(--green); }
.badge-idle { background:var(--border);color:var(--text3); }
.badge-queued { background:rgba(251,191,36,0.12);color:var(--yellow); }
.agent-progress { margin-top:8px; }
.progress-track { height:2px;background:var(--border);border-radius:1px;overflow:hidden; }
.progress-fill { height:100%;border-radius:1px;background:var(--green);transition:width 0.4s; animation:scan 2s linear infinite; }
@keyframes scan { 0%{filter:brightness(1)} 50%{filter:brightness(1.4)} 100%{filter:brightness(1)} }

/* MEMORY PANEL */
.mem-panel { background:var(--panel);border:1px solid var(--border);border-radius:8px;padding:16px;display:flex;flex-direction:column;gap:10px; }
.mem-entry {
  border:1px solid var(--border); border-radius:6px; padding:10px 12px;
  font-size:11px; font-family:var(--mono); line-height:1.5;
  position:relative; cursor:pointer; transition:border-color 0.15s;
}
.mem-entry:hover { border-color:var(--border2); }
.mem-entry .mem-tag {
  font-size:9px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;
  padding:2px 6px;border-radius:2px;margin-bottom:5px;display:inline-block;
}
.mem-entry .mem-age { position:absolute;top:10px;right:10px;font-size:9px;color:var(--text3); }
.mem-entry .mem-text { color:var(--text2); }
.mem-entry .mem-text strong { color:var(--text); }
.mem-add { border:1px dashed var(--border2);border-radius:6px;padding:10px;font-size:11px;font-family:var(--mono);color:var(--text3);text-align:center;cursor:pointer;transition:all 0.15s; }
.mem-add:hover { border-color:var(--accent);color:var(--accent); }

/* LOG */
.log-card { background:var(--panel);border:1px solid var(--border);border-radius:8px;padding:0;overflow:hidden; }
.log-header { padding:12px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px; }
.log-body { padding:10px 14px;font-family:var(--mono);font-size:11px;line-height:1.8;max-height:180px;overflow-y:auto; }
.log-body::-webkit-scrollbar{width:3px}
.log-body::-webkit-scrollbar-thumb{background:var(--border2)}
.log-line { display:flex;gap:10px; }
.log-time { color:var(--text3);flex-shrink:0;width:52px; }
.log-level { flex-shrink:0;width:48px;font-weight:700; }
.log-msg { color:var(--text2); }
.lv-info { color:var(--blue); }
.lv-ok { color:var(--green); }
.lv-warn { color:var(--yellow); }
.lv-agent { color:var(--purple); }

/* MODEL PIE PLACEHOLDER */
.donut-wrap { display:flex;align-items:center;gap:16px; }
.donut { position:relative;width:80px;height:80px;flex-shrink:0; }
.donut svg { transform:rotate(-90deg); }
.donut-legend { display:flex;flex-direction:column;gap:5px;flex:1; }
.legend-row { display:flex;align-items:center;gap:7px;font-size:10px;font-family:var(--mono);color:var(--text2); }
.legend-dot { width:8px;height:8px;border-radius:50%;flex-shrink:0; }
.legend-pct { margin-left:auto;color:var(--text); }

/* MINI SPARKLINE */
.sparkline { display:flex;align-items:flex-end;gap:2px;height:28px; }
.spark-bar { width:4px;border-radius:1px;background:var(--accent);opacity:0.6;transition:height 0.4s; }
.spark-bar:last-child { opacity:1; }

/* TABS */
.tabs { display:flex;gap:0;border-bottom:1px solid var(--border);padding:0 22px;margin-top:16px; }
.tab { 
  padding:8px 14px;font-size:11px;font-family:var(--mono);cursor:pointer;
  border-bottom:2px solid transparent;margin-bottom:-1px;color:var(--text2);transition:all 0.15s;
}
.tab.active { color:var(--accent);border-bottom-color:var(--accent); }
.tab:hover { color:var(--text); }
`;

const PROJECTS = [
  { id: 1, name: "mario / RUDRA", icon: "🤖", color: "#f97316", status: "active", agents: 3, desc: "Autonomous rover nav stack", model: "opus-4", tokens: "1.2M" },
  { id: 2, name: "GeneROOT", icon: "🧬", color: "#22d3a5", status: "active", agents: 2, desc: "RAMTools GSoC contributions", model: "sonnet-4", tokens: "840K" },
  { id: 3, name: "Personal OS", icon: "⚡", color: "#a78bfa", status: "idle", agents: 1, desc: "Habit & fitness tracking", model: "haiku-4", tokens: "120K" },
  { id: 4, name: "ClaudeOS Build", icon: "🛠", color: "#60a5fa", status: "building", agents: 4, desc: "This very project", model: "sonnet-4", tokens: "380K" },
];

const AGENTS = [
  { id: 1, name: "Navigator", icon: "🗺️", model: "claude-opus-4", status: "running", task: "Reviewing YASMIN FSM PR #7 — validating state transition graph against mission spec...", progress: 67, color: "#22d3a5" },
  { id: 2, name: "Coder", icon: "💻", model: "claude-sonnet-4", status: "running", task: "Implementing nav.cpp bug fix P1-03: incorrect costmap bounds in obstacle avoidance loop", progress: 34, color: "#60a5fa" },
  { id: 3, name: "Reviewer", icon: "🔍", model: "claude-haiku-4", status: "queued", task: "Waiting for Coder agent output — will run diff analysis + PR description draft", progress: 0, color: "#fbbf24" },
  { id: 4, name: "Summarizer", icon: "📝", model: "claude-haiku-4", status: "idle", task: "Last run: Compressed 14K context → 890 tokens for long-term memory store", progress: 100, color: "#8888a0" },
];

const MEMORIES = [
  { tag: "ARCHITECTURE", tagColor: "#f97316", tagBg: "rgba(249,115,22,0.12)", text: "<strong>FSM design:</strong> localization & mapping are NOT states. Only: IDLE → INIT → AUTONOMOUS → MANUAL_OVERRIDE → FAULT", age: "2d ago" },
  { tag: "BUG", tagColor: "#f87171", tagBg: "rgba(248,113,113,0.12)", text: "<strong>P0-01:</strong> stella_vslam init race condition in mario.cpp:L142 — fixed in PR #3", age: "3d ago" },
  { tag: "CONTEXT", tagColor: "#60a5fa", tagBg: "rgba(96,165,250,0.12)", text: "<strong>PR workflow:</strong> branch from upstream/main, small reviewable PRs, minimal purposeful inline comments only", age: "5d ago" },
  { tag: "PERSON", tagColor: "#a78bfa", tagBg: "rgba(167,139,250,0.12)", text: "<strong>Yasharth (bhaiya)</strong> is senior on RUDRA. Communication via WhatsApp. Prefers small diffs.", age: "1w ago" },
];

const LOGS = [
  { time: "14:32:01", level: "AGENT", lvClass: "lv-agent", msg: "Navigator → fetched PR #7 diff (1,840 tokens)" },
  { time: "14:31:58", level: "OK", lvClass: "lv-ok", msg: "Memory compression: 18K → 1.1K tokens saved" },
  { time: "14:31:44", level: "INFO", lvClass: "lv-info", msg: "Coder agent resumed task on nav.cpp P1-03" },
  { time: "14:30:12", level: "WARN", lvClass: "lv-warn", msg: "Context window at 71% — compression queued" },
  { time: "14:29:55", level: "OK", lvClass: "lv-ok", msg: "PR #6 merged upstream by Yasharth" },
  { time: "14:28:30", level: "AGENT", lvClass: "lv-agent", msg: "Reviewer queued — awaiting Coder completion" },
  { time: "14:27:10", level: "INFO", lvClass: "lv-info", msg: "Session started — loaded 4 memory entries" },
];

const MODEL_DIST = [
  { name: "opus-4", pct: 38, color: "#f97316", tokens: "892K" },
  { name: "sonnet-4", pct: 44, color: "#60a5fa", tokens: "1.03M" },
  { name: "haiku-4", pct: 18, color: "#a78bfa", tokens: "423K" },
];

const SPARK = [12, 19, 8, 24, 31, 18, 42, 28, 37, 55, 48, 62, 44, 71, 58];

function Donut({ data }) {
  const r = 32, cx = 40, cy = 40, circ = 2 * Math.PI * r;
  let offset = 0;
  const segments = data.map(d => {
    const len = (d.pct / 100) * circ;
    const seg = { ...d, offset, len };
    offset += len + 1;
    return seg;
  });
  return (
    <div className="donut-wrap">
      <div className="donut">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e1e24" strokeWidth="10" />
          {segments.map((s, i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="none"
              stroke={s.color} strokeWidth="10"
              strokeDasharray={`${s.len} ${circ - s.len}`}
              strokeDashoffset={-s.offset}
            />
          ))}
        </svg>
      </div>
      <div className="donut-legend">
        {data.map((d, i) => (
          <div key={i} className="legend-row">
            <div className="legend-dot" style={{ background: d.color }} />
            <span>{d.name}</span>
            <span className="legend-pct">{d.tokens}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [activeProject, setActiveProject] = useState(1);
  const [activeTab, setActiveTab] = useState("overview");
  const [tick, setTick] = useState(0);
  const [memoriesState, setMemoriesState] = useState(MEMORIES);
  const [memLoading, setMemLoading] = useState(false);
  const [agentsState, setAgentsState] = useState(AGENTS);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const sseConnectedRef = useRef(false);
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  const [agentLogs, setAgentLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const logsIntervalRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setTick(x => x + 1), 2000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    async function load() {
      setMemLoading(true);
      try {
        const res = await fetch('/api/memories');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length) setMemoriesState(data);
        }
      } catch (e) {
        console.warn('failed to load memories', e);
      } finally {
        setMemLoading(false);
      }
    }
    async function loadAgents() {
      setAgentsLoading(true);
      try {
        const res = await fetch('/api/agents');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setAgentsState(data);
        }
      } catch (e) {
        console.warn('failed to load agents', e);
      } finally {
        setAgentsLoading(false);
      }
    }

    load();
    loadAgents();
  }, []);

  // Subscribe to SSE agent updates
  useEffect(() => {
    let es;
    try {
      es = new EventSource('/api/agents/stream');
      es.onmessage = (ev) => {
        try {
          const d = JSON.parse(ev.data);
          if (d && (d.type === 'agents_snapshot' || d.type === 'agents_update')) {
            setAgentsState(d.agents || []);
            sseConnectedRef.current = true;
          }
        } catch (e) { console.warn('sse parse', e); }
      };
      es.onopen = () => { sseConnectedRef.current = true; };
      es.onerror = (e) => {
        // reconnect handled by browser; just log and mark disconnected
        sseConnectedRef.current = false;
      };
    } catch (e) {
      console.warn('EventSource not available', e);
    }
    return () => { if (es) es.close(); };
  }, []);

  // Polling fallback when SSE isn't connected
  useEffect(() => {
    const iv = setInterval(async () => {
      if (sseConnectedRef.current) return;
      try {
        const res = await fetch('/api/agents');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) setAgentsState(data);
        }
      } catch (e) { /* ignore */ }
    }, 8000);
    return () => clearInterval(iv);
  }, []);

  // Agent logs fetcher and polling while a selected agent is open
  async function fetchAgentLogs(agentId) {
    if (!agentId) return;
    setLogsLoading(true);
    try {
      const res = await fetch(`/api/agents/${agentId}/logs`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setAgentLogs(data);
      }
    } catch (e) {
      console.warn('fetchAgentLogs', e);
    } finally {
      setLogsLoading(false);
    }
  }

  useEffect(() => {
    if (!selectedAgentId) {
      if (logsIntervalRef.current) {
        clearInterval(logsIntervalRef.current);
        logsIntervalRef.current = null;
      }
      setAgentLogs([]);
      return;
    }

    // Try SSE subscription for logs first
    let esLogs = null;
    let sseFailed = false;
    try {
      esLogs = new EventSource(`/api/agents/${selectedAgentId}/stream`);
      esLogs.onmessage = (ev) => {
        try {
          const d = JSON.parse(ev.data);
          if (!d) return;
          if (d.type === 'logs_snapshot') {
            setAgentLogs(d.logs || []);
          } else if (d.type === 'logs_new') {
            setAgentLogs(prev => [...prev, ...(d.logs || [])]);
          } else if (d.type === 'logs_update') {
            setAgentLogs(d.logs || []);
          }
        } catch (e) { console.warn('sse logs parse', e); }
      };
      esLogs.onopen = () => { /* connected */ };
      esLogs.onerror = () => {
        // SSE errored; fallback to polling
        sseFailed = true;
        try { esLogs.close(); } catch (e) {}
        esLogs = null;
        if (!logsIntervalRef.current) logsIntervalRef.current = setInterval(() => fetchAgentLogs(selectedAgentId), 2000);
      };
    } catch (e) {
      sseFailed = true;
    }

    // If SSE couldn't start, use polling fallback
    if (sseFailed) {
      if (!logsIntervalRef.current) logsIntervalRef.current = setInterval(() => fetchAgentLogs(selectedAgentId), 2000);
    }

    // Fetch initial logs immediately
    fetchAgentLogs(selectedAgentId);

    return () => {
      if (esLogs) try { esLogs.close(); } catch (e) {}
      if (logsIntervalRef.current) {
        clearInterval(logsIntervalRef.current);
        logsIntervalRef.current = null;
      }
    };
  }, [selectedAgentId]);

  async function handleAddMemory() {
    const tag = window.prompt('Memory tag (e.g. BUG, ARCHITECTURE)', 'CONTEXT');
    if (!tag) return;
    const text = window.prompt('Memory text');
    if (text === null) return;
    try {
      const res = await fetch('/api/memories', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tag, text, project_id: activeProject })
      });
      if (res.ok) {
        const created = await res.json();
        setMemoriesState(prev => [created, ...prev]);
        setActiveTab('memory');
      } else {
        const err = await res.json().catch(() => ({}));
        alert('Failed to create memory: ' + (err.error || res.statusText));
      }
    } catch (e) {
      alert('Failed to create memory');
    }
  }

  async function handleSpawnAgent() {
    const name = window.prompt('Agent name', 'New Agent');
    if (!name) return;
    const model = window.prompt('Model', 'sonnet-4');
    if (!model) return;
    const task = window.prompt('Initial task (optional)', '');
    try {
      const res = await fetch('/api/agents', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, model, project_id: activeProject, task })
      });
      if (res.ok) {
        const created = await res.json();
        setAgentsState(prev => [created, ...prev]);
        setActiveTab('agents');
      } else {
        const err = await res.json().catch(() => ({}));
        alert('Failed to spawn agent: ' + (err.error || res.statusText));
      }
    } catch (e) {
      alert('Failed to spawn agent');
    }
  }

  const proj = PROJECTS.find(p => p.id === activeProject);
  const progress1 = 67 + (tick % 3);
  const progress2 = 34 + (tick % 5);

  return (
    <>
      <style>{FONT}{CSS}</style>
      <div className="app">
        {/* TOPBAR */}
        <div className="topbar">
          <div className="logo">CLAUDE<span>OS</span></div>
          <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 4px" }} />
          <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--text2)" }}>project management layer</div>
          <div className="topbar-right">
            <div className="cost-pill">$4.82 today · $31.40 / mo</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontFamily: "var(--mono)", color: "var(--text2)" }}>
              <div className="status-dot" /> {agentsState.length} agents live
            </div>
            <div className="avatar">S</div>
          </div>
        </div>

        {/* SIDEBAR */}
        <div className="sidebar">
          <div className="sidebar-section">Projects</div>
          {PROJECTS.map(p => (
            <div key={p.id} className={`proj-item ${activeProject === p.id ? "active" : ""}`} onClick={() => setActiveProject(p.id)}>
              <div className="proj-icon" style={{ background: p.color + "22" }}>{p.icon}</div>
              <div className="proj-info">
                <div className="proj-name">{p.name}</div>
                <div className="proj-meta">{p.agents} agents · {p.tokens}</div>
              </div>
              <div className="proj-status" style={{ background: p.status === "active" ? "var(--green)" : p.status === "building" ? "var(--yellow)" : "var(--border2)" }} />
            </div>
          ))}
          <div className="new-proj">
            <span style={{ fontSize: 14 }}>＋</span> New Project
          </div>
          <div className="sidebar-footer">
            <div className="mem-bar-wrap">
              <span>Global Memory</span>
              <span style={{ marginLeft: "auto" }}>2.3K / 8K keys</span>
            </div>
            <div className="mem-bar"><div className="mem-fill" style={{ width: "29%" }} /></div>
            <div className="mem-bar-wrap" style={{ marginTop: 8 }}>
              <span>Token Budget</span>
              <span style={{ marginLeft: "auto" }}>2.34M / 10M</span>
            </div>
            <div className="mem-bar"><div className="mem-fill" style={{ width: "23%", background: "linear-gradient(90deg,#22d3a5,#60a5fa)" }} /></div>
          </div>
        </div>

        {/* MAIN */}
        <div className="main">
          {/* Header */}
          <div className="main-header">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <div className="proj-badge" style={{ background: proj.color + "22", color: proj.color }}>
                  {proj.icon} {proj.model}
                </div>
              </div>
              <div className="proj-title">{proj.name}</div>
              <div className="proj-desc">{proj.desc}</div>
            </div>
            <div className="header-right">
              <button className="btn" onClick={handleAddMemory}>+ Memory</button>
              <button className="btn" onClick={handleSpawnAgent}>Spawn Agent</button>
              <button className="btn primary">▶ Run All</button>
            </div>
          </div>

          {/* TABS */}
          <div className="tabs">
            {["overview", "agents", "memory", "logs"].map(t => (
              <div key={t} className={`tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
                {t}
              </div>
            ))}
          </div>

          {activeTab === "agents" && (
            <div style={{ padding: "16px 22px" }}>
              <div className="card-title" style={{ marginBottom: 0 }}><span className="card-title-accent">◈</span> Agent Roster — {proj.name}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 14, marginTop: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(agentsState || AGENTS).map(a => (
                    <div key={a.id} className={`agent-card ${a.status}`}>
                      <div className="agent-avatar" style={{ background: a.color + "22", fontSize: 20 }}>{a.icon}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="agent-name">{a.name}</div>
                          <div className="agent-model">{a.model}</div>
                          <div className={`agent-status-badge badge-${a.status}`} style={{ marginLeft: "auto" }}>{a.status}</div>
                        </div>
                        <div className="agent-task">{a.task}</div>
                        {a.status === "running" && (
                          <div className="agent-progress" style={{ marginTop: 8 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontFamily: "var(--mono)", color: "var(--text2)", marginBottom: 4 }}>
                              <span>progress</span><span>{a.id === 1 ? progress1 : progress2}%</span>
                            </div>
                            <div className="progress-track" style={{ height: 4 }}>
                              <div className="progress-fill" style={{ width: `${a.id === 1 ? progress1 : progress2}%`, background: a.color }} />
                            </div>
                          </div>
                        )}
                        <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                          <button className="btn" onClick={() => setSelectedAgentId(a.id)}>View logs</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div className="log-card">
                    <div className="log-header">
                      <div className="card-title" style={{ margin: 0 }}><span className="card-title-accent">◈</span> Agent Logs</div>
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                        {selectedAgentId && <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text2)' }}>Agent #{selectedAgentId}</div>}
                        <button className="btn" onClick={() => setSelectedAgentId(null)}>Close</button>
                      </div>
                    </div>
                    <div className="log-body" style={{ maxHeight: 360 }}>
                      {!selectedAgentId && <div style={{ fontFamily: 'var(--mono)', color: 'var(--text2)' }}>Select an agent to view logs.</div>}
                      {selectedAgentId && logsLoading && <div style={{ fontFamily: 'var(--mono)', color: 'var(--text2)' }}>Loading logs…</div>}
                      {selectedAgentId && !logsLoading && agentLogs.map((l, i) => (
                        <div key={i} className="log-line">
                          <span className="log-time">{l.created_at ? new Date(l.created_at).toLocaleTimeString() : ''}</span>
                          <span className={`log-level ${l.level === 'info' ? 'lv-info' : l.level === 'error' ? 'lv-warn' : 'lv-agent'}`.trim()}>{l.level.toUpperCase()}</span>
                          <span className="log-msg">{l.msg}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
                    <div key={i} className="bar-row">
                      <div className="bar-label">{m.name}</div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${m.pct}%`, background: m.color }} />
                      </div>
                      <div className="bar-val">{m.tokens}</div>
                    </div>
                  ))}
                  <div style={{ marginTop: 12 }}>
                    <Donut data={MODEL_DIST} />
                  </div>
                </div>

                {/* TOKEN OVER TIME */}
                <div className="chart-card">
                  <div className="card-title"><span className="card-title-accent">◈</span> Daily Token Spend (7d)</div>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 60 }}>
                    {[180, 240, 95, 320, 410, 280, 520].map((h, i) => (
                      <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                        <div style={{ width: "100%", height: `${(h / 520) * 52}px`, background: i === 6 ? "var(--accent)" : "var(--border2)", borderRadius: "2px 2px 0 0", transition: "height 0.4s" }} />
                        <div style={{ fontSize: 9, fontFamily: "var(--mono)", color: "var(--text3)" }}>
                          {["M", "T", "W", "T", "F", "S", "S"][i]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT COL: agents preview + log */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="chart-card">
                  <div className="card-title"><span className="card-title-accent">◈</span> Active Agents</div>
                  {(agentsState || AGENTS).slice(0, 2).map(a => (
                    <div key={a.id} className={`agent-card ${a.status}`} style={{ marginBottom: 8 }}>
                      <div className="agent-avatar" style={{ background: a.color + "22" }}>{a.icon}</div>
                      <div style={{ flex: 1, overflow: "hidden" }}>
                        <div style={{ display: "flex", alignItems: "center" }}>
                          <div className="agent-name">{a.name}</div>
                          <div className={`agent-status-badge badge-${a.status}`} style={{ marginLeft: "auto" }}>{a.status}</div>
                        </div>
                        <div className="agent-model">{a.model}</div>
                        {a.status === "running" && (
                          <div className="agent-progress">
                            <div className="progress-track">
                              <div className="progress-fill" style={{ width: `${a.id === 1 ? progress1 : progress2}%`, background: a.color }} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <button className="btn" style={{ width: "100%", textAlign: "center" }} onClick={() => setActiveTab("agents")}>
                    view all agents →
                  </button>
                </div>
                <div className="log-card">
                  <div className="log-header">
                    <div className="card-title" style={{ margin: 0 }}><span className="card-title-accent">◈</span> Live Log</div>
                    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, fontSize: 10, fontFamily: "var(--mono)", color: "var(--green)" }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", animation: "pulse 1s infinite" }} />
                      streaming
                    </div>
                  </div>
                  <div className="log-body">
                    {LOGS.slice(0, 5).map((l, i) => (
                      <div key={i} className="log-line">
                        <span className="log-time">{l.time}</span>
                        <span className={`log-level ${l.lvClass}`}>{l.level}</span>
                        <span className="log-msg">{l.msg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>}

          {activeTab === "agents" && (
            <div style={{ padding: "16px 22px", display: "flex", flexDirection: "column", gap: 10 }}>
              <div className="card-title" style={{ marginBottom: 0 }}><span className="card-title-accent">◈</span> Agent Roster — {proj.name}</div>
                  {(agentsState || AGENTS).map(a => (
                <div key={a.id} className={`agent-card ${a.status}`}>
                  <div className="agent-avatar" style={{ background: a.color + "22", fontSize: 20 }}>{a.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="agent-name">{a.name}</div>
                      <div className="agent-model">{a.model}</div>
                      <div className={`agent-status-badge badge-${a.status}`} style={{ marginLeft: "auto" }}>{a.status}</div>
                    </div>
                    <div className="agent-task">{a.task}</div>
                    {a.status === "running" && (
                      <div className="agent-progress" style={{ marginTop: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontFamily: "var(--mono)", color: "var(--text2)", marginBottom: 4 }}>
                          <span>progress</span><span>{a.id === 1 ? progress1 : progress2}%</span>
                        </div>
                        <div className="progress-track" style={{ height: 4 }}>
                          <div className="progress-fill" style={{ width: `${a.id === 1 ? progress1 : progress2}%`, background: a.color }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "memory" && (
            <div style={{ padding: "16px 22px" }}>
              <div className="card-title" style={{ marginBottom: 14 }}><span className="card-title-accent">◈</span> Project Memory Store — {memoriesState.length} entries</div>
              <div className="mem-panel">
                {memLoading && <div style={{ color: 'var(--text2)', fontFamily: 'var(--mono)' }}>Loading…</div>}
                {!memLoading && memoriesState.map((m) => (
                  <div key={m.id || m.tag + m.text} className="mem-entry">
                    <div className="mem-tag" style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }}>{m.tag}</div>
                    <div className="mem-age">{m.created_at ? new Date(m.created_at).toLocaleString() : ''}</div>
                    <div className="mem-text" dangerouslySetInnerHTML={{ __html: m.text }} />
                  </div>
                ))}
                <div className="mem-add">＋ Pin new memory entry</div>
              </div>
            </div>
          )}

          {activeTab === "logs" && (
            <div style={{ padding: "16px 22px" }}>
              <div className="log-card" style={{ maxHeight: "none" }}>
                <div className="log-header">
                  <div className="card-title" style={{ margin: 0 }}><span className="card-title-accent">◈</span> Full Event Log</div>
                  <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                    <button className="btn">Export</button>
                    <button className="btn">Clear</button>
                  </div>
                </div>
                <div className="log-body" style={{ maxHeight: 400 }}>
                  {LOGS.map((l, i) => (
                    <div key={i} className="log-line">
                      <span className="log-time">{l.time}</span>
                      <span className={`log-level ${l.lvClass}`}>{l.level}</span>
                      <span className="log-msg">{l.msg}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

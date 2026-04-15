import { useState, useEffect } from "react";

const genId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const todayStr = () => new Date().toISOString().split("T")[0];
const formatRp = (n) => {
  if (n === null || n === undefined || isNaN(n)) return "-";
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
};
const tradingDays = (dateStr) => {
  if (!dateStr) return 0;
  const start = new Date(dateStr);
  const now = new Date();
  let days = 0;
  const cur = new Date(start);
  cur.setDate(cur.getDate() + 1);
  while (cur <= now) {
    const d = cur.getDay();
    if (d !== 0 && d !== 6) days++;
    cur.setDate(cur.getDate() + 1);
  }
  return days;
};

const store = {
  async get(key) {
    try {
      const r = localStorage.getItem(key);
      return r ? JSON.parse(r) : null;
    } catch {
      return null;
    }
  },
  async set(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error(e);
    }
  },
};

const BG = "#07111d";
const CARD = "#0d1f30";
const BORDER = "#162840";
const GREEN = "#10b981";
const GREEN_DIM = "#052e1c";
const RED = "#ef4444";
const RED_DIM = "#2d0808";
const AMBER = "#f59e0b";
const AMBER_DIM = "#2d1a00";
const TEXT = "#dde7f0";
const DIM = "#4a6278";
const MID = "#7a99b0";
const BLUE = "#3b82f6";

const inp = {
  background: "#050f1a",
  border: `1px solid ${BORDER}`,
  borderRadius: "10px",
  padding: "13px 14px",
  color: TEXT,
  fontSize: "15px",
  width: "100%",
  boxSizing: "border-box",
  outline: "none",
  fontFamily: "monospace",
  WebkitAppearance: "none",
};
const lbl = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "0.1em",
  color: DIM,
  textTransform: "uppercase",
  marginBottom: "5px",
};
const card = {
  background: CARD,
  border: `1px solid ${BORDER}`,
  borderRadius: "14px",
  padding: "16px",
  marginBottom: "12px",
};
const row = { display: "flex", gap: "8px" };
const col = { flex: 1 };
const btn = (bg, color) => ({
  background: bg,
  color,
  border: "none",
  borderRadius: "10px",
  padding: "13px 16px",
  fontSize: "14px",
  fontWeight: 700,
  cursor: "pointer",
  width: "100%",
});
const badge = (color) => {
  const map = {
    green: [GREEN_DIM, GREEN],
    red: [RED_DIM, RED],
    amber: [AMBER_DIM, AMBER],
    blue: ["#0c1f40", BLUE],
  };
  const [bg, fg] = map[color] || map.blue;
  return {
    background: bg,
    color: fg,
    borderRadius: "6px",
    padding: "3px 9px",
    fontSize: "11px",
    fontWeight: 700,
    display: "inline-block",
  };
};

function Label({ children }) {
  return <div style={lbl}>{children}</div>;
}
function Card({ children, style }) {
  return <div style={{ ...card, ...style }}>{children}</div>;
}
function Btn({ children, color = "green", onClick, style }) {
  const colors = {
    green: [GREEN, "#fff"],
    red: [RED, "#fff"],
    ghost: ["transparent", MID],
    amber: [AMBER, "#000"],
  };
  const [bg, fg] = colors[color] || colors.green;
  return (
    <button
      style={{
        ...btn(bg, fg),
        border: color === "ghost" ? `1px solid ${BORDER}` : "none",
        ...style,
      }}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: "12px" }}>
      {label && <Label>{label}</Label>}
      <input style={inp} {...props} />
    </div>
  );
}

// ───── TAB BAR ─────
function TabBar({ tab, setTab, openCount }) {
  const tabs = [
    { id: "konteks", icon: "◈", label: "Konteks" },
    { id: "screening", icon: "⊕", label: "Screening" },
    { id: "setup", icon: "◎", label: "Setup" },
    {
      id: "posisi",
      icon: "◆",
      label: openCount > 0 ? `Posisi(${openCount})` : "Posisi",
    },
    { id: "jurnal", icon: "≡", label: "Jurnal" },
    { id: "review", icon: "▲", label: "Review" },
  ];
  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "#050f1a",
        borderTop: `1px solid ${BORDER}`,
        display: "flex",
        zIndex: 100,
      }}
    >
      {tabs.map((t) => (
        <div
          key={t.id}
          onClick={() => setTab(t.id)}
          style={{
            flex: 1,
            padding: "10px 2px 12px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "3px",
            cursor: "pointer",
            borderTop:
              tab === t.id ? `2px solid ${GREEN}` : "2px solid transparent",
          }}
        >
          <span style={{ fontSize: "16px", color: tab === t.id ? GREEN : DIM }}>
            {t.icon}
          </span>
          <span
            style={{
              fontSize: "9px",
              color: tab === t.id ? GREEN : DIM,
              fontWeight: tab === t.id ? 700 : 400,
              letterSpacing: "0.03em",
            }}
          >
            {t.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ───── KONTEKS ─────
function KonteksTab({ market, saveMarket, settings, saveSettings }) {
  const [editM, setEditM] = useState(false);
  const [editS, setEditS] = useState(false);
  const [mf, setMf] = useState(market);
  const [sf, setSf] = useState(settings);
  const [checks, setChecks] = useState([false, false, false, false, false]);

  const ihsg = parseFloat(market.ihsg);
  const ma20 = parseFloat(market.ma20);
  let sig = null,
    sigC = null,
    sigT = "";
  if (ihsg && ma20) {
    if (ihsg > ma20 * 1.005) {
      sig = "BULLISH";
      sigC = "green";
      sigT = "Boleh cari setup buy ✅";
    } else if (ihsg < ma20 * 0.99) {
      sig = "BEARISH";
      sigC = "red";
      sigT = "Kurangi frekuensi atau skip dulu ⛔";
    } else {
      sig = "NETRAL";
      sigC = "amber";
      sigT = "Hati-hati, pilih setup sangat selektif ⚠️";
    }
  }

  const checkItems = [
    "IHSG sudah dicek (di atas/bawah MA20)",
    "Kalender ekonomi minggu ini sudah dicek",
    "Tidak ada FOMC/BI Rate/Lapkeu besok",
    "Posisi aktif tidak lebih dari 2",
    "Siap eksekusi sesuai plan, bukan emosi",
  ];

  return (
    <div style={{ padding: "16px", paddingBottom: "90px" }}>
      <div style={{ marginBottom: "18px" }}>
        <div
          style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.5px" }}
        >
          Konteks Pasar
        </div>
        <div style={{ fontSize: "13px", color: DIM }}>
          Cek ini sebelum apapun, setiap hari
        </div>
      </div>

      <Card
        style={{
          borderColor:
            sigC === "green"
              ? "#0a3d26"
              : sigC === "red"
              ? "#3d0a0a"
              : sigC === "amber"
              ? "#3d2a00"
              : BORDER,
        }}
      >
        <Label>Signal IHSG Hari Ini</Label>
        {sig ? (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                margin: "10px 0",
              }}
            >
              <div style={{ fontSize: "36px" }}>
                {sigC === "green" ? "🟢" : sigC === "red" ? "🔴" : "🟡"}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "26px",
                    fontWeight: 800,
                    color:
                      sigC === "green" ? GREEN : sigC === "red" ? RED : AMBER,
                  }}
                >
                  {sig}
                </div>
                <div style={{ fontSize: "13px", color: MID, marginTop: "2px" }}>
                  {sigT}
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                gap: "16px",
                borderTop: `1px solid ${BORDER}`,
                paddingTop: "12px",
                flexWrap: "wrap",
              }}
            >
              {[
                ["IHSG", formatRp(ihsg)],
                ["MA20", formatRp(ma20)],
                ["Jarak", `${(((ihsg - ma20) / ma20) * 100).toFixed(2)}%`],
              ].map(([l, v], i) => (
                <div key={i}>
                  <Label>{l}</Label>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: "15px",
                      fontWeight: 600,
                    }}
                  >
                    {v}
                  </div>
                </div>
              ))}
            </div>
            {market.notes && (
              <div
                style={{
                  marginTop: "10px",
                  fontSize: "13px",
                  color: MID,
                  fontStyle: "italic",
                  borderTop: `1px solid ${BORDER}`,
                  paddingTop: "8px",
                }}
              >
                {market.notes}
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              color: DIM,
              fontSize: "14px",
              marginTop: "8px",
              padding: "12px 0",
            }}
          >
            Masukkan data IHSG untuk melihat signal kondisi pasar hari ini.
          </div>
        )}
      </Card>

      {editM ? (
        <Card>
          <div style={{ fontWeight: 700, marginBottom: "14px" }}>
            Update Data IHSG
          </div>
          <Input
            label="Tanggal"
            type="date"
            value={mf.date}
            onChange={(e) => setMf({ ...mf, date: e.target.value })}
          />
          <div style={row}>
            <div style={col}>
              <Input
                label="Harga IHSG"
                type="number"
                placeholder="7250"
                value={mf.ihsg}
                onChange={(e) => setMf({ ...mf, ihsg: e.target.value })}
              />
            </div>
            <div style={col}>
              <Input
                label="MA20 IHSG"
                type="number"
                placeholder="7100"
                value={mf.ma20}
                onChange={(e) => setMf({ ...mf, ma20: e.target.value })}
              />
            </div>
          </div>
          <Input
            label="Catatan Pasar"
            placeholder="Kondisi, berita penting..."
            value={mf.notes}
            onChange={(e) => setMf({ ...mf, notes: e.target.value })}
          />
          <div style={row}>
            <Btn
              onClick={async () => {
                await saveMarket(mf);
                setEditM(false);
              }}
            >
              Simpan
            </Btn>
            <Btn color="ghost" onClick={() => setEditM(false)}>
              Batal
            </Btn>
          </div>
        </Card>
      ) : (
        <Btn
          color="ghost"
          onClick={() => {
            setMf(market);
            setEditM(true);
          }}
        >
          ✏️ Update Data IHSG
        </Btn>
      )}

      <div style={{ marginTop: "20px" }}>
        <div
          style={{ fontSize: "17px", fontWeight: 700, marginBottom: "12px" }}
        >
          ⚙️ Pengaturan Modal
        </div>
        {editS ? (
          <Card>
            <div style={row}>
              <div style={col}>
                <Input
                  label="Total Modal (Rp)"
                  type="number"
                  value={sf.totalModal}
                  onChange={(e) =>
                    setSf({ ...sf, totalModal: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
              <div style={col}>
                <Input
                  label="Max Risk %"
                  type="number"
                  step="0.5"
                  value={sf.maxRisk}
                  onChange={(e) =>
                    setSf({ ...sf, maxRisk: parseFloat(e.target.value) || 2 })
                  }
                />
              </div>
            </div>
            <div style={row}>
              <Btn
                onClick={async () => {
                  await saveSettings(sf);
                  setEditS(false);
                }}
              >
                Simpan
              </Btn>
              <Btn color="ghost" onClick={() => setEditS(false)}>
                Batal
              </Btn>
            </div>
          </Card>
        ) : (
          <Card>
            <div style={row}>
              <div style={col}>
                <Label>Total Modal</Label>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "16px",
                    fontWeight: 700,
                  }}
                >
                  Rp {formatRp(settings.totalModal)}
                </div>
              </div>
              <div style={col}>
                <Label>Max Risk/Trade</Label>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "16px",
                    fontWeight: 700,
                    color: AMBER,
                  }}
                >
                  {settings.maxRisk}% · Rp{" "}
                  {formatRp((settings.totalModal * settings.maxRisk) / 100)}
                </div>
              </div>
            </div>
            <div style={{ marginTop: "12px" }}>
              <Btn
                color="ghost"
                onClick={() => {
                  setSf(settings);
                  setEditS(true);
                }}
              >
                Edit Modal
              </Btn>
            </div>
          </Card>
        )}
      </div>

      <div style={{ marginTop: "20px" }}>
        <div
          style={{ fontSize: "17px", fontWeight: 700, marginBottom: "12px" }}
        >
          ✅ Checklist Harian
        </div>
        <Card>
          {checkItems.map((item, i) => (
            <div
              key={i}
              onClick={() => {
                const n = [...checks];
                n[i] = !n[i];
                setChecks(n);
              }}
              style={{
                display: "flex",
                gap: "12px",
                alignItems: "flex-start",
                padding: "11px 0",
                borderBottom: i < 4 ? `1px solid ${BORDER}` : "none",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: "20px",
                  height: "20px",
                  border: `2px solid ${checks[i] ? GREEN : BORDER}`,
                  borderRadius: "5px",
                  background: checks[i] ? GREEN : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: "1px",
                }}
              >
                {checks[i] && (
                  <span style={{ color: "#fff", fontSize: "12px" }}>✓</span>
                )}
              </div>
              <span
                style={{
                  fontSize: "14px",
                  color: checks[i] ? TEXT : MID,
                  lineHeight: "1.4",
                }}
              >
                {item}
              </span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ───── SCREENING ─────
function ScreeningTab({ candidates, saveCandidates }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({
    ticker: "",
    price: "",
    ma20: "",
    volToday: "",
    volAvg: "",
    notes: "",
  });

  const add = async () => {
    if (!f.ticker || !f.price || !f.ma20) return;
    const price = parseFloat(f.price),
      ma20 = parseFloat(f.ma20);
    const volToday = parseFloat(f.volToday) || 0,
      volAvg = parseFloat(f.volAvg) || 0;
    const volRatio = volAvg > 0 ? volToday / volAvg : null;
    const passPrice = price > 500,
      passMa = price > ma20;
    const passVol = volRatio === null || volRatio >= 1.5;
    const pass = passPrice && passMa && passVol;
    const c = {
      id: genId(),
      ticker: f.ticker.toUpperCase(),
      price,
      ma20,
      volToday,
      volAvg,
      volRatio,
      notes: f.notes,
      date: todayStr(),
      pass,
      passPrice,
      passMa,
      passVol,
    };
    await saveCandidates([c, ...candidates]);
    setF({
      ticker: "",
      price: "",
      ma20: "",
      volToday: "",
      volAvg: "",
      notes: "",
    });
    setShowForm(false);
  };

  const remove = async (id) =>
    saveCandidates(candidates.filter((c) => c.id !== id));

  return (
    <div style={{ padding: "16px", paddingBottom: "90px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "18px",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 800,
              letterSpacing: "-0.5px",
            }}
          >
            Screening
          </div>
          <div style={{ fontSize: "13px", color: DIM }}>
            Filter kandidat · malam sebelum trading
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: GREEN,
            color: "#fff",
            border: "none",
            borderRadius: "10px",
            padding: "10px 18px",
            fontSize: "14px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          + Tambah
        </button>
      </div>

      {showForm && (
        <Card style={{ borderColor: BLUE + "40" }}>
          <div style={{ fontWeight: 700, marginBottom: "14px", color: TEXT }}>
            Tambah Kandidat Saham
          </div>
          <Input
            label="Kode Saham"
            placeholder="BBCA"
            value={f.ticker}
            onChange={(e) => setF({ ...f, ticker: e.target.value })}
          />
          <div style={row}>
            <div style={col}>
              <Input
                label="Harga Saat Ini"
                type="number"
                placeholder="9500"
                value={f.price}
                onChange={(e) => setF({ ...f, price: e.target.value })}
              />
            </div>
            <div style={col}>
              <Input
                label="MA20 Daily"
                type="number"
                placeholder="9200"
                value={f.ma20}
                onChange={(e) => setF({ ...f, ma20: e.target.value })}
              />
            </div>
          </div>
          <div style={row}>
            <div style={col}>
              <Input
                label="Volume Hari Ini (jt)"
                type="number"
                placeholder="150"
                value={f.volToday}
                onChange={(e) => setF({ ...f, volToday: e.target.value })}
              />
            </div>
            <div style={col}>
              <Input
                label="Volume Avg 20D (jt)"
                type="number"
                placeholder="80"
                value={f.volAvg}
                onChange={(e) => setF({ ...f, volAvg: e.target.value })}
              />
            </div>
          </div>
          <Input
            label="Catatan Setup"
            placeholder="Pullback ke support, candle reversal, RSI 40..."
            value={f.notes}
            onChange={(e) => setF({ ...f, notes: e.target.value })}
          />
          <div style={row}>
            <Btn onClick={add}>Tambah Kandidat</Btn>
            <Btn color="ghost" onClick={() => setShowForm(false)}>
              Batal
            </Btn>
          </div>
        </Card>
      )}

      <div
        style={{
          ...card,
          background: "#050f1a",
          marginBottom: "16px",
          padding: "12px 14px",
        }}
      >
        <div style={{ fontSize: "12px", color: DIM }}>
          Filter wajib lulus:{" "}
          <span style={{ color: MID }}>Harga &gt; Rp500</span> ·{" "}
          <span style={{ color: MID }}>Di atas MA20</span> ·{" "}
          <span style={{ color: MID }}>Volume ≥ 1.5× rata-rata</span>
        </div>
      </div>

      {candidates.length === 0 ? (
        <div style={{ textAlign: "center", color: DIM, padding: "50px 20px" }}>
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>🔍</div>
          <div style={{ fontSize: "15px" }}>Belum ada kandidat</div>
          <div style={{ fontSize: "13px", marginTop: "6px" }}>
            Tambah saham untuk discreening malam ini
          </div>
        </div>
      ) : (
        candidates.map((c) => (
          <Card key={c.id} style={{ borderColor: c.pass ? "#0a3d26" : BORDER }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "10px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "20px",
                    fontWeight: 800,
                    letterSpacing: "1px",
                  }}
                >
                  {c.ticker}
                </div>
                <span style={badge(c.pass ? "green" : "red")}>
                  {c.pass ? "LULUS" : "GAGAL"}
                </span>
              </div>
              <button
                onClick={() => remove(c.id)}
                style={{
                  background: "none",
                  border: "none",
                  color: DIM,
                  cursor: "pointer",
                  fontSize: "18px",
                  padding: "0 4px",
                }}
              >
                ×
              </button>
            </div>
            <div
              style={{
                display: "flex",
                gap: "12px",
                flexWrap: "wrap",
                marginBottom: "10px",
              }}
            >
              {[
                ["Harga", `Rp ${formatRp(c.price)}`],
                ["MA20", `Rp ${formatRp(c.ma20)}`],
                [
                  "Vol Ratio",
                  c.volRatio !== null ? `${c.volRatio.toFixed(1)}×` : "-",
                ],
              ].map(([l, v], i) => (
                <div key={i}>
                  <Label>{l}</Label>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: "14px",
                      color:
                        l === "Vol Ratio"
                          ? c.volRatio >= 1.5
                            ? GREEN
                            : RED
                          : TEXT,
                    }}
                  >
                    {v}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                display: "flex",
                gap: "10px",
                fontSize: "12px",
                flexWrap: "wrap",
              }}
            >
              <span>{c.passPrice ? "✅" : "❌"} &gt;Rp500</span>
              <span>{c.passMa ? "✅" : "❌"} Di atas MA20</span>
              <span>{c.passVol ? "✅" : "❌"} Vol ≥1.5×</span>
            </div>
            {c.notes && (
              <div
                style={{
                  marginTop: "10px",
                  fontSize: "13px",
                  color: MID,
                  fontStyle: "italic",
                  borderTop: `1px solid ${BORDER}`,
                  paddingTop: "8px",
                }}
              >
                {c.notes}
              </div>
            )}
            <div style={{ fontSize: "11px", color: DIM, marginTop: "6px" }}>
              {c.date}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

// ───── SETUP ─────
function SetupTab({ settings, onOpen }) {
  const [f, setF] = useState({
    ticker: "",
    entry: "",
    sl: "",
    tp: "",
    notes: "",
  });
  const [opened, setOpened] = useState(false);

  const entry = parseFloat(f.entry),
    sl = parseFloat(f.sl),
    tp = parseFloat(f.tp);
  let calc = null;
  if (entry > 0 && sl > 0 && tp > 0 && sl < entry && tp > entry) {
    const slPct = ((entry - sl) / entry) * 100;
    const tpPct = ((tp - entry) / entry) * 100;
    const rr = tpPct / slPct;
    const riskRp = (settings.totalModal * settings.maxRisk) / 100;
    const modalNeeded = riskRp / (slPct / 100);
    const lots = Math.floor(modalNeeded / (entry * 100));
    const actualModal = lots * entry * 100;
    calc = { slPct, tpPct, rr, riskRp, lots, actualModal };
  }

  const rrOk = calc && calc.rr >= 2;
  const inputError = entry && sl && tp && (sl >= entry || tp <= entry);

  const handleOpen = async () => {
    if (!calc || !f.ticker || !rrOk) return;
    await onOpen(f, calc);
    setF({ ticker: "", entry: "", sl: "", tp: "", notes: "" });
    setOpened(true);
    setTimeout(() => setOpened(false), 3000);
  };

  return (
    <div style={{ padding: "16px", paddingBottom: "90px" }}>
      <div style={{ marginBottom: "18px" }}>
        <div
          style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.5px" }}
        >
          Setup Trade
        </div>
        <div style={{ fontSize: "13px", color: DIM }}>
          Hitung semua sebelum eksekusi
        </div>
      </div>

      <Card>
        <Input
          label="Kode Saham"
          placeholder="BBCA"
          value={f.ticker}
          onChange={(e) => setF({ ...f, ticker: e.target.value.toUpperCase() })}
        />
        <Input
          label="Harga Entry (Rp)"
          type="number"
          placeholder="9500"
          value={f.entry}
          onChange={(e) => setF({ ...f, entry: e.target.value })}
        />
        <div style={row}>
          <div style={col}>
            <div style={{ marginBottom: "12px" }}>
              <Label>Stop Loss (Rp)</Label>
              <input
                style={{
                  ...inp,
                  borderColor: sl && entry && sl >= entry ? RED : BORDER,
                }}
                type="number"
                placeholder="9200"
                value={f.sl}
                onChange={(e) => setF({ ...f, sl: e.target.value })}
              />
            </div>
          </div>
          <div style={col}>
            <div style={{ marginBottom: "12px" }}>
              <Label>Take Profit (Rp)</Label>
              <input
                style={{
                  ...inp,
                  borderColor: tp && entry && tp <= entry ? RED : BORDER,
                }}
                type="number"
                placeholder="10100"
                value={f.tp}
                onChange={(e) => setF({ ...f, tp: e.target.value })}
              />
            </div>
          </div>
        </div>
        <Input
          label="Alasan / Catatan Setup"
          placeholder="Pullback ke S1, hammer candle, RSI 42..."
          value={f.notes}
          onChange={(e) => setF({ ...f, notes: e.target.value })}
        />
      </Card>

      {inputError && (
        <Card
          style={{
            background: RED_DIM,
            borderColor: RED + "40",
            marginBottom: "12px",
          }}
        >
          <div style={{ fontSize: "13px", color: RED }}>
            ⚠️ Pastikan: SL &lt; Entry &lt; TP dan semua angka valid
          </div>
        </Card>
      )}

      {calc && (
        <Card style={{ borderColor: rrOk ? "#0a3d26" : RED_DIM }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "14px",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "16px" }}>
              Hasil Kalkulasi
            </div>
            <span style={badge(rrOk ? "green" : "red")}>
              {rrOk ? "✅ R:R LAYAK" : "❌ TIDAK LAYAK"}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
              marginBottom: "14px",
            }}
          >
            {[
              ["Risk/Trade", `Rp ${formatRp(calc.riskRp)}`, RED],
              [
                "Risk : Reward",
                `1 : ${calc.rr.toFixed(2)}`,
                rrOk ? GREEN : RED,
              ],
              ["Jarak SL", `${calc.slPct.toFixed(2)}%`, RED],
              ["Jarak TP", `${calc.tpPct.toFixed(2)}%`, GREEN],
              ["Jumlah Lot", `${formatRp(calc.lots)} lot`, TEXT],
              ["Modal Dipakai", `Rp ${formatRp(calc.actualModal)}`, TEXT],
            ].map(([l, v, c], i) => (
              <div
                key={i}
                style={{
                  background: "#050f1a",
                  borderRadius: "10px",
                  padding: "10px 12px",
                }}
              >
                <Label>{l}</Label>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "15px",
                    fontWeight: 700,
                    color: c,
                  }}
                >
                  {v}
                </div>
              </div>
            ))}
          </div>

          {!rrOk && (
            <div
              style={{
                background: RED_DIM,
                borderRadius: "8px",
                padding: "12px",
                marginBottom: "12px",
                fontSize: "13px",
                color: RED,
                lineHeight: "1.5",
              }}
            >
              R:R saat ini 1:{calc.rr.toFixed(2)} — di bawah minimum 1:2.
              Pindahkan TP lebih jauh atau pilih setup lain.
            </div>
          )}

          {rrOk && f.ticker && (
            <Btn onClick={handleOpen}>🚀 Buka Posisi {f.ticker}</Btn>
          )}

          {opened && (
            <div
              style={{
                marginTop: "10px",
                background: GREEN_DIM,
                borderRadius: "8px",
                padding: "10px",
                fontSize: "13px",
                color: GREEN,
                textAlign: "center",
              }}
            >
              ✅ Posisi {f.ticker} berhasil dibuka! Cek tab Posisi.
            </div>
          )}
        </Card>
      )}

      <Card style={{ background: "#050f1a" }}>
        <div
          style={{ fontWeight: 700, fontSize: "14px", marginBottom: "10px" }}
        >
          📌 Panduan Cepat
        </div>
        {[
          ["SL", "3–5% di bawah level support terdekat yang clear"],
          ["TP", "Di area resistance terdekat, minimal 2× jarak SL"],
          ["R:R", "Wajib ≥ 1:2 sebelum eksekusi — jika kurang, skip"],
          ["Lot", "Dihitung dari risiko maksimal, bukan dari modal total"],
        ].map(([k, v], i) => (
          <div
            key={i}
            style={{
              display: "flex",
              gap: "10px",
              padding: "9px 0",
              borderBottom: i < 3 ? `1px solid ${BORDER}` : "none",
            }}
          >
            <span
              style={{
                fontFamily: "monospace",
                color: GREEN,
                fontWeight: 700,
                minWidth: "36px",
                fontSize: "13px",
              }}
            >
              {k}
            </span>
            <span style={{ fontSize: "13px", color: MID, lineHeight: "1.4" }}>
              {v}
            </span>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ───── POSISI AKTIF ─────
function PosisiTab({ trades, saveTrades }) {
  const [exitModal, setExitModal] = useState(null);
  const [exitPrice, setExitPrice] = useState("");
  const [exitNote, setExitNote] = useState("");

  const open = trades.filter((t) => t.status === "open");

  const close = async (trade, exitType, priceOverride) => {
    let price;
    if (exitType === "tp") price = trade.tp;
    else if (exitType === "sl") price = trade.sl;
    else price = parseFloat(priceOverride || exitPrice);
    if (!price) return;
    const pl = (price - trade.entry) * trade.lots * 100;
    const plPct = ((price - trade.entry) / trade.entry) * 100;
    const updated = trades.map((t) =>
      t.id === trade.id
        ? {
            ...t,
            exitDate: todayStr(),
            exitPrice: price,
            status: "closed",
            pl,
            plPct,
            exitType,
            emotionNote: exitNote,
          }
        : t
    );
    await saveTrades(updated);
    setExitModal(null);
    setExitPrice("");
    setExitNote("");
  };

  return (
    <div style={{ padding: "16px", paddingBottom: "90px" }}>
      <div style={{ marginBottom: "18px" }}>
        <div
          style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.5px" }}
        >
          Posisi Aktif
        </div>
        <div style={{ fontSize: "13px", color: DIM }}>
          {open.length} posisi terbuka
        </div>
      </div>

      {open.length > 2 && (
        <Card
          style={{
            background: AMBER_DIM,
            borderColor: AMBER + "40",
            marginBottom: "14px",
          }}
        >
          <div style={{ color: AMBER, fontSize: "13px", lineHeight: "1.5" }}>
            ⚠️ Posisi melebihi batas 2. Perhatian terbagi = eksekusi tidak
            optimal. Pertimbangkan close salah satu.
          </div>
        </Card>
      )}

      {open.length === 0 ? (
        <div style={{ textAlign: "center", color: DIM, padding: "50px 20px" }}>
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>📈</div>
          <div style={{ fontSize: "15px" }}>Tidak ada posisi aktif</div>
          <div style={{ fontSize: "13px", marginTop: "6px" }}>
            Setup trade dulu di tab Setup
          </div>
        </div>
      ) : (
        open.map((trade) => {
          const days = tradingDays(trade.entryDate);
          const dayNum = days + 1;
          const timeWarn = dayNum >= 4;
          const timeAlert = dayNum >= 5;
          return (
            <Card
              key={trade.id}
              style={{
                borderColor: timeAlert
                  ? AMBER
                  : timeWarn
                  ? AMBER + "60"
                  : BORDER,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "12px",
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: "22px",
                      fontWeight: 800,
                      letterSpacing: "1px",
                    }}
                  >
                    {trade.ticker}
                  </div>
                  <div
                    style={{ fontSize: "12px", color: DIM, marginTop: "2px" }}
                  >
                    Masuk: {trade.entryDate}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span
                    style={badge(
                      timeAlert ? "amber" : timeWarn ? "amber" : "green"
                    )}
                  >
                    {timeAlert ? "⏰ " : ""}Hari ke-{dayNum}
                  </span>
                  {timeAlert && (
                    <div
                      style={{
                        fontSize: "11px",
                        color: AMBER,
                        marginTop: "4px",
                      }}
                    >
                      → Time stop hari ini!
                    </div>
                  )}
                  {timeWarn && !timeAlert && (
                    <div
                      style={{
                        fontSize: "11px",
                        color: AMBER,
                        marginTop: "4px",
                      }}
                    >
                      Bersiap time stop besok
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "6px",
                  marginBottom: "12px",
                }}
              >
                {[
                  ["Entry", formatRp(trade.entry), TEXT, CARD],
                  ["SL", formatRp(trade.sl), RED, RED_DIM],
                  ["TP", formatRp(trade.tp), GREEN, GREEN_DIM],
                ].map(([l, v, c, bg]) => (
                  <div
                    key={l}
                    style={{
                      background: bg,
                      border: `1px solid ${c}20`,
                      borderRadius: "8px",
                      padding: "9px 10px",
                    }}
                  >
                    <Label>{l}</Label>
                    <div
                      style={{
                        fontFamily: "monospace",
                        fontSize: "14px",
                        fontWeight: 700,
                        color: c,
                      }}
                    >
                      {v}
                    </div>
                  </div>
                ))}
              </div>

              <div
                style={{
                  fontSize: "12px",
                  color: MID,
                  marginBottom: "12px",
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <span>{trade.lots} lot</span>
                <span>·</span>
                <span>Modal Rp {formatRp(trade.modal)}</span>
                <span>·</span>
                <span>R:R 1:{trade.rr?.toFixed(1)}</span>
                <span>·</span>
                <span>Risk Rp {formatRp(trade.riskRp)}</span>
              </div>

              {trade.notes && (
                <div
                  style={{
                    fontSize: "13px",
                    color: MID,
                    fontStyle: "italic",
                    marginBottom: "12px",
                    paddingBottom: "10px",
                    borderBottom: `1px solid ${BORDER}`,
                  }}
                >
                  {trade.notes}
                </div>
              )}

              <div>
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: DIM,
                    textTransform: "uppercase",
                    marginBottom: "8px",
                  }}
                >
                  Tutup Posisi
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px",
                  }}
                >
                  <button
                    onClick={() => close(trade, "tp")}
                    style={{
                      background: GREEN_DIM,
                      color: GREEN,
                      border: `1px solid ${GREEN}30`,
                      borderRadius: "9px",
                      padding: "11px",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ✅ Hit TP
                  </button>
                  <button
                    onClick={() => close(trade, "sl")}
                    style={{
                      background: RED_DIM,
                      color: RED,
                      border: `1px solid ${RED}30`,
                      borderRadius: "9px",
                      padding: "11px",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    🛑 Hit SL
                  </button>
                  <button
                    onClick={() => close(trade, "time", trade.entry)}
                    style={{
                      background: AMBER_DIM,
                      color: AMBER,
                      border: `1px solid ${AMBER}30`,
                      borderRadius: "9px",
                      padding: "11px",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ⏱ Time Stop
                  </button>
                  <button
                    onClick={() => {
                      setExitModal(trade);
                      setExitPrice("");
                      setExitNote("");
                    }}
                    style={{
                      background: "#050f1a",
                      color: MID,
                      border: `1px solid ${BORDER}`,
                      borderRadius: "9px",
                      padding: "11px",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    📝 Manual
                  </button>
                </div>
              </div>
            </Card>
          );
        })
      )}

      {exitModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.85)",
            display: "flex",
            alignItems: "flex-end",
            zIndex: 200,
          }}
          onClick={(e) => e.target === e.currentTarget && setExitModal(null)}
        >
          <div
            style={{
              background: CARD,
              borderRadius: "20px 20px 0 0",
              border: `1px solid ${BORDER}`,
              padding: "24px 20px",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                fontWeight: 800,
                fontSize: "18px",
                marginBottom: "18px",
              }}
            >
              Exit Manual — {exitModal.ticker}
            </div>
            <Input
              label="Harga Exit (Rp)"
              type="number"
              placeholder="Masukkan harga keluar..."
              value={exitPrice}
              onChange={(e) => setExitPrice(e.target.value)}
            />
            <Input
              label="Catatan Emosi / Alasan Exit"
              placeholder="Kenapa keluar di harga ini?"
              value={exitNote}
              onChange={(e) => setExitNote(e.target.value)}
            />
            <div style={row}>
              <Btn onClick={() => close(exitModal, "manual")}>
                Konfirmasi Exit
              </Btn>
              <Btn color="ghost" onClick={() => setExitModal(null)}>
                Batal
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ───── JURNAL ─────
function JurnalTab({ trades }) {
  const closed = [...trades.filter((t) => t.status === "closed")].sort(
    (a, b) => new Date(b.exitDate) - new Date(a.exitDate)
  );
  const exitLabel = {
    tp: "✅ Hit TP",
    sl: "🛑 Hit SL",
    time: "⏱ Time Stop",
    manual: "📝 Manual",
  };

  return (
    <div style={{ padding: "16px", paddingBottom: "90px" }}>
      <div style={{ marginBottom: "18px" }}>
        <div
          style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.5px" }}
        >
          Jurnal Trading
        </div>
        <div style={{ fontSize: "13px", color: DIM }}>
          {closed.length} trade tercatat
        </div>
      </div>

      {closed.length === 0 ? (
        <div style={{ textAlign: "center", color: DIM, padding: "50px 20px" }}>
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>📓</div>
          <div style={{ fontSize: "15px" }}>Belum ada trade selesai</div>
          <div style={{ fontSize: "13px", marginTop: "6px" }}>
            Setiap exit akan otomatis tercatat di sini
          </div>
        </div>
      ) : (
        closed.map((t) => (
          <Card
            key={t.id}
            style={{
              borderColor: t.pl > 0 ? "#0a3d26" : t.pl < 0 ? RED_DIM : BORDER,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "10px",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "20px",
                    fontWeight: 800,
                    letterSpacing: "1px",
                  }}
                >
                  {t.ticker}
                </div>
                <div style={{ fontSize: "12px", color: DIM, marginTop: "2px" }}>
                  {t.entryDate} → {t.exitDate}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "20px",
                    fontWeight: 800,
                    color: t.pl > 0 ? GREEN : RED,
                  }}
                >
                  {t.pl > 0 ? "+" : ""}Rp {formatRp(t.pl)}
                </div>
                <div
                  style={{ fontSize: "12px", color: t.pl > 0 ? GREEN : RED }}
                >
                  {t.plPct > 0 ? "+" : ""}
                  {t.plPct?.toFixed(2)}%
                </div>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr 1fr",
                gap: "8px",
                marginBottom: "10px",
              }}
            >
              {[
                ["Entry", formatRp(t.entry)],
                ["Exit", formatRp(t.exitPrice)],
                ["Lot", t.lots],
                ["R:R", `1:${t.rr?.toFixed(1)}`],
              ].map(([l, v]) => (
                <div key={l}>
                  <Label>{l}</Label>
                  <div style={{ fontFamily: "monospace", fontSize: "13px" }}>
                    {v}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <span style={badge(t.pl > 0 ? "green" : "red")}>
                {t.pl > 0 ? "PROFIT" : "LOSS"}
              </span>
              <span style={{ fontSize: "12px", color: MID }}>
                {exitLabel[t.exitType] || "-"}
              </span>
            </div>

            {t.notes && (
              <div
                style={{
                  fontSize: "12px",
                  color: MID,
                  fontStyle: "italic",
                  marginTop: "8px",
                  borderTop: `1px solid ${BORDER}`,
                  paddingTop: "8px",
                }}
              >
                📋 {t.notes}
              </div>
            )}
            {t.emotionNote && (
              <div style={{ fontSize: "12px", color: AMBER, marginTop: "6px" }}>
                🧠 {t.emotionNote}
              </div>
            )}
          </Card>
        ))
      )}
    </div>
  );
}

// ───── REVIEW ─────
function ReviewTab({ trades }) {
  const closed = trades.filter((t) => t.status === "closed");

  if (closed.length === 0)
    return (
      <div
        style={{
          padding: "16px",
          paddingBottom: "90px",
          textAlign: "center",
          paddingTop: "60px",
        }}
      >
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>📋</div>
        <div style={{ fontSize: "16px", fontWeight: 700, marginBottom: "6px" }}>
          Review & Analisa
        </div>
        <div style={{ color: DIM, fontSize: "14px" }}>
          Data muncul setelah ada trade yang selesai
        </div>
      </div>
    );

  const wins = closed.filter((t) => t.pl > 0);
  const losses = closed.filter((t) => t.pl <= 0);
  const totalPL = closed.reduce((s, t) => s + (t.pl || 0), 0);
  const winRate = (wins.length / closed.length) * 100;
  const avgWinPct =
    wins.length > 0
      ? wins.reduce((s, t) => s + (t.plPct || 0), 0) / wins.length
      : 0;
  const avgLossPct =
    losses.length > 0
      ? Math.abs(losses.reduce((s, t) => s + (t.plPct || 0), 0) / losses.length)
      : 0;
  const expectancy =
    (winRate / 100) * avgWinPct - (1 - winRate / 100) * avgLossPct;
  const byType = {
    tp: closed.filter((t) => t.exitType === "tp").length,
    sl: closed.filter((t) => t.exitType === "sl").length,
    time: closed.filter((t) => t.exitType === "time").length,
    manual: closed.filter((t) => t.exitType === "manual").length,
  };

  const cumSorted = [...closed].sort(
    (a, b) => new Date(a.exitDate) - new Date(b.exitDate)
  );
  let cum = 0;
  const series = cumSorted.map((t) => {
    cum += t.pl || 0;
    return cum;
  });
  const maxV = Math.max(...series, 0),
    minV = Math.min(...series, 0);
  const range = maxV - minV || 1;
  const W = 300,
    H = 80;
  const pts = series
    .map(
      (v, i) =>
        `${(i / (series.length - 1 || 1)) * W},${
          H - ((v - minV) / range) * (H - 4) - 2
        }`
    )
    .join(" ");
  const zeroY = H - ((0 - minV) / range) * (H - 4) - 2;

  const insights = [];
  if (winRate < 40)
    insights.push({
      c: RED,
      t: `Win rate ${winRate.toFixed(
        0
      )}% — rendah. Evaluasi kualitas setup, mungkin entry terlalu agresif.`,
    });
  if (byType.sl > byType.tp)
    insights.push({
      c: RED,
      t: `Hit SL (${byType.sl}×) lebih sering dari TP (${byType.tp}×). Evaluasi apakah SL terlalu ketat atau level support kurang valid.`,
    });
  if (byType.time > closed.length * 0.4)
    insights.push({
      c: AMBER,
      t: `Time stop sering terjadi (${byType.time}×). Kemungkinan market sideways — jadi lebih selektif dalam pilih setup.`,
    });
  if (expectancy > 0)
    insights.push({
      c: GREEN,
      t: `Expectancy positif (+${expectancy.toFixed(
        2
      )}%). Sistem ini menguntungkan jika dieksekusi konsisten.`,
    });
  if (expectancy <= 0)
    insights.push({
      c: RED,
      t: `Expectancy negatif (${expectancy.toFixed(
        2
      )}%). Evaluasi strategi sebelum lanjut dengan uang nyata.`,
    });
  if (winRate >= 50 && totalPL > 0)
    insights.push({
      c: GREEN,
      t: "Sistem berjalan baik. Pertahankan disiplin dan manajemen risiko.",
    });

  return (
    <div style={{ padding: "16px", paddingBottom: "90px" }}>
      <div style={{ marginBottom: "18px" }}>
        <div
          style={{ fontSize: "22px", fontWeight: 800, letterSpacing: "-0.5px" }}
        >
          Review & Analisa
        </div>
        <div style={{ fontSize: "13px", color: DIM }}>
          {closed.length} trade · All time
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
          marginBottom: "14px",
        }}
      >
        {[
          [
            "Total P&L",
            `${totalPL > 0 ? "+" : ""}Rp ${formatRp(totalPL)}`,
            totalPL > 0 ? GREEN : RED,
          ],
          ["Win Rate", `${winRate.toFixed(1)}%`, winRate >= 50 ? GREEN : RED],
          ["Total Trade", closed.length, TEXT],
          [
            "Expectancy",
            `${expectancy > 0 ? "+" : ""}${expectancy.toFixed(2)}%`,
            expectancy > 0 ? GREEN : RED,
          ],
        ].map(([l, v, c]) => (
          <Card key={l} style={{ marginBottom: 0, textAlign: "center" }}>
            <Label>{l}</Label>
            <div
              style={{
                fontFamily: "monospace",
                fontSize: "17px",
                fontWeight: 800,
                color: c,
                marginTop: "4px",
              }}
            >
              {v}
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div style={{ fontWeight: 700, marginBottom: "12px" }}>
          Breakdown Win/Loss
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr 1fr",
            gap: "8px",
          }}
        >
          {[
            ["Profit", wins.length, GREEN],
            ["Loss", losses.length, RED],
            ["Avg Profit", `+${avgWinPct.toFixed(1)}%`, GREEN],
            ["Avg Loss", `-${avgLossPct.toFixed(1)}%`, RED],
          ].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <Label>{l}</Label>
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: "16px",
                  fontWeight: 800,
                  color: c,
                }}
              >
                {v}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {series.length > 1 && (
        <Card>
          <div style={{ fontWeight: 700, marginBottom: "12px" }}>
            Grafik Ekuitas
          </div>
          <svg
            width="100%"
            viewBox={`0 0 ${W} ${H}`}
            style={{ display: "block" }}
          >
            <line
              x1="0"
              y1={zeroY}
              x2={W}
              y2={zeroY}
              stroke={BORDER}
              strokeWidth="1"
              strokeDasharray="4,3"
            />
            <polyline
              points={pts}
              fill="none"
              stroke={totalPL >= 0 ? GREEN : RED}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {series.map((v, i) => (
              <circle
                key={i}
                cx={(i / (series.length - 1 || 1)) * W}
                cy={H - ((v - minV) / range) * (H - 4) - 2}
                r="3"
                fill={v >= 0 ? GREEN : RED}
              />
            ))}
          </svg>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "11px",
              color: DIM,
              marginTop: "6px",
            }}
          >
            <span>{cumSorted[0]?.exitDate}</span>
            <span>{cumSorted[cumSorted.length - 1]?.exitDate}</span>
          </div>
        </Card>
      )}

      <Card>
        <div style={{ fontWeight: 700, marginBottom: "12px" }}>Pola Exit</div>
        {[
          ["✅ Hit TP", byType.tp, GREEN],
          ["🛑 Hit SL", byType.sl, RED],
          ["⏱ Time Stop", byType.time, AMBER],
          ["📝 Manual", byType.manual, MID],
        ].map(([l, n, c], i, arr) => (
          <div
            key={l}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "9px 0",
              borderBottom: i < arr.length - 1 ? `1px solid ${BORDER}` : "none",
            }}
          >
            <span style={{ fontSize: "14px" }}>{l}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  height: "5px",
                  width: `${
                    closed.length > 0 ? (n / closed.length) * 70 : 0
                  }px`,
                  background: c,
                  borderRadius: "3px",
                  minWidth: "0px",
                  transition: "width 0.3s",
                }}
              />
              <span
                style={{
                  fontFamily: "monospace",
                  color: c,
                  fontSize: "15px",
                  fontWeight: 700,
                  minWidth: "20px",
                  textAlign: "right",
                }}
              >
                {n}
              </span>
            </div>
          </div>
        ))}
      </Card>

      {insights.length > 0 && (
        <Card style={{ background: "#050f1a" }}>
          <div
            style={{ fontWeight: 700, fontSize: "14px", marginBottom: "12px" }}
          >
            💡 Insight Otomatis
          </div>
          {insights.map((ins, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: "10px",
                padding: "8px 0",
                borderBottom:
                  i < insights.length - 1 ? `1px solid ${BORDER}` : "none",
              }}
            >
              <div
                style={{
                  width: "4px",
                  borderRadius: "2px",
                  background: ins.c,
                  flexShrink: 0,
                }}
              />
              <div style={{ fontSize: "13px", color: MID, lineHeight: "1.5" }}>
                {ins.t}
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

// ───── MAIN ─────
export default function App() {
  const [tab, setTab] = useState("konteks");
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState({
    totalModal: 10000000,
    maxRisk: 2,
  });
  const [market, setMarket] = useState({
    ihsg: "",
    ma20: "",
    date: todayStr(),
    notes: "",
  });
  const [candidates, setCandidates] = useState([]);
  const [trades, setTrades] = useState([]);

  useEffect(() => {
    (async () => {
      const s = await store.get("tp_settings");
      const m = await store.get("tp_market");
      const c = await store.get("tp_candidates");
      const t = await store.get("tp_trades");
      if (s) setSettings(s);
      if (m) setMarket(m);
      if (c) setCandidates(c);
      if (t) setTrades(t);
      setLoaded(true);
    })();
  }, []);

  const saveSettings = async (d) => {
    setSettings(d);
    await store.set("tp_settings", d);
  };
  const saveMarket = async (d) => {
    setMarket(d);
    await store.set("tp_market", d);
  };
  const saveCandidates = async (d) => {
    setCandidates(d);
    await store.set("tp_candidates", d);
  };
  const saveTrades = async (d) => {
    setTrades(d);
    await store.set("tp_trades", d);
  };

  const handleOpen = async (form, calc) => {
    const trade = {
      id: genId(),
      ticker: form.ticker,
      entry: parseFloat(form.entry),
      sl: parseFloat(form.sl),
      tp: parseFloat(form.tp),
      lots: calc.lots,
      modal: calc.actualModal,
      riskRp: calc.riskRp,
      rr: calc.rr,
      slPct: calc.slPct,
      tpPct: calc.tpPct,
      entryDate: todayStr(),
      status: "open",
      notes: form.notes,
      exitDate: null,
      exitPrice: null,
      pl: null,
      plPct: null,
      exitType: null,
      emotionNote: "",
    };
    const next = [trade, ...trades];
    await saveTrades(next);
    setTab("posisi");
  };

  const openCount = trades.filter((t) => t.status === "open").length;

  if (!loaded)
    return (
      <div
        style={{
          background: BG,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
        }}
      >
        <div
          style={{
            fontFamily: "monospace",
            fontSize: "22px",
            fontWeight: 800,
            color: GREEN,
            letterSpacing: "2px",
          }}
        >
          TRADEPLAN
        </div>
        <div style={{ fontSize: "13px", color: DIM }}>Memuat data...</div>
      </div>
    );

  return (
    <div
      style={{
        background: BG,
        minHeight: "100vh",
        fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif",
        color: TEXT,
        paddingBottom: "80px",
      }}
    >
      <div
        style={{
          background: CARD,
          borderBottom: `1px solid ${BORDER}`,
          padding: "14px 16px 12px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "sticky",
          top: 0,
          zIndex: 50,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: "17px",
              fontWeight: 800,
              letterSpacing: "2px",
              color: GREEN,
            }}
          >
            TRADEPLAN
          </div>
          <div style={{ fontSize: "11px", color: DIM, marginTop: "1px" }}>
            Framework Swing Trading IDX · Rule-Based
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "12px", color: MID }}>
            {new Date().toLocaleDateString("id-ID", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </div>
          <div
            style={{
              fontSize: "11px",
              color: openCount > 0 ? GREEN : DIM,
              marginTop: "2px",
            }}
          >
            {openCount > 0 ? `● ${openCount} posisi aktif` : "○ No position"}
          </div>
        </div>
      </div>

      {tab === "konteks" && (
        <KonteksTab
          market={market}
          saveMarket={saveMarket}
          settings={settings}
          saveSettings={saveSettings}
        />
      )}
      {tab === "screening" && (
        <ScreeningTab candidates={candidates} saveCandidates={saveCandidates} />
      )}
      {tab === "setup" && <SetupTab settings={settings} onOpen={handleOpen} />}
      {tab === "posisi" && (
        <PosisiTab trades={trades} saveTrades={saveTrades} />
      )}
      {tab === "jurnal" && <JurnalTab trades={trades} />}
      {tab === "review" && <ReviewTab trades={trades} />}

      <TabBar tab={tab} setTab={setTab} openCount={openCount} />
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import {
  Search, Plus, Check, X, Clock, Package, MessageSquare,
  ChevronRight, Pin as PinIcon, Trash2, Send, ClipboardList
} from "lucide-react";

/* ---------------------------------------------------------
   DESIGN TOKENS — library card-catalog / corkboard notice
   board. Warm cork + manila + stamped due-date red.
--------------------------------------------------------- */
const C = {
  cork: "#8C6239",
  corkDark: "#6E4C2A",
  corkDeep: "#5B3E23",
  manila: "#E7CE93",
  manilaEdge: "#D2B064",
  paper: "#FBF7EE",
  paperEdge: "#E9DFC7",
  pine: "#26332A",
  ink: "#3A3226",
  stamp: "#AE3A34",
  stampDark: "#8C2E29",
  sage: "#54724F",
  sageDark: "#3B5238",
  brass: "#B4915A",
  brassLight: "#D8B87C",
  muted: "#7A6C52",
};

const HEAD = "'Special Elite', 'Courier New', monospace";
const BODY = "'Libre Franklin', 'Helvetica Neue', sans-serif";

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Special+Elite&family=Libre+Franklin:wght@400;500;600;700;800&display=swap');`;

/* ---------------------------------------------------------
   DEMO CAMPUS DIRECTORY (simulated other students)
--------------------------------------------------------- */
const CLASSMATES = [
  { owner: "Maya R.", initials: "MR" },
  { owner: "Jordan K.", initials: "JK" },
  { owner: "Priya N.", initials: "PN" },
  { owner: "Sam O.", initials: "SO" },
  { owner: "Alex T.", initials: "AT" },
];

const SEED_LISTINGS = [
  { id: "l1", name: "TI-84 Plus Calculator", category: "Electronics", desc: "Graphing calculator, works great, comes with a case.", owner: "Maya R.", initials: "MR", availableFrom: "2026-07-09", availableTo: "2026-07-22", status: "available" },
  { id: "l2", name: "Organic Chemistry Textbook", category: "Books", desc: "5th edition, some highlighting in ch. 1-3.", owner: "Jordan K.", initials: "JK", availableFrom: "2026-07-10", availableTo: "2026-08-01", status: "available" },
  { id: "l3", name: "Mini Fridge (3.2 cu ft)", category: "Dorm", desc: "Quiet, fits under a lofted bed.", owner: "Priya N.", initials: "PN", availableFrom: "2026-07-15", availableTo: "2026-07-30", status: "available" },
  { id: "l4", name: "DSLR Camera + 50mm lens", category: "Electronics", desc: "Canon body, good for a weekend project.", owner: "Sam O.", initials: "SO", availableFrom: "2026-07-09", availableTo: "2026-07-14", status: "available" },
  { id: "l5", name: "2-Person Tent", category: "Outdoor", desc: "Used twice, easy setup, includes rainfly.", owner: "Alex T.", initials: "AT", availableFrom: "2026-07-18", availableTo: "2026-07-25", status: "available" },
  { id: "l6", name: "Stand Mixer", category: "Kitchen", desc: "5-quart, great for a bake sale or dorm baking night.", owner: "Maya R.", initials: "MR", availableFrom: "2026-07-11", availableTo: "2026-07-20", status: "available" },
  { id: "l7", name: "Extension Cord + Power Strip", category: "Dorm", desc: "25ft, surge protected.", owner: "Jordan K.", initials: "JK", availableFrom: "2026-07-09", availableTo: "2026-08-05", status: "available" },
  { id: "l8", name: "Board Game Bundle", category: "Fun", desc: "Catan, Codenames, and a deck of cards.", owner: "Priya N.", initials: "PN", availableFrom: "2026-07-12", availableTo: "2026-07-19", status: "available" },
];

const CATEGORIES = ["All", "Electronics", "Books", "Dorm", "Kitchen", "Outdoor", "Fun", "Tools", "Other"];

/* ---------------------------------------------------------
   HELPERS
--------------------------------------------------------- */
function hashRotate(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100;
  return (h % 5) - 2; // -2..2 deg
}

function fmtDate(d) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// Local version: persists to the browser's localStorage instead of the
// Claude-artifact-only window.storage API, so this runs in any React app.
function loadKey(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function saveKey(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore (e.g. storage disabled or full) */
  }
}

/* ---------------------------------------------------------
   SMALL UI PIECES
--------------------------------------------------------- */
function Pin({ color = C.brass }) {
  return (
    <div
      style={{
        width: 14,
        height: 14,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 30%, ${C.brassLight}, ${color} 70%)`,
        boxShadow: "0 2px 3px rgba(0,0,0,0.45)",
        position: "absolute",
        top: -7,
        left: "50%",
        transform: "translateX(-50%)",
        border: "1px solid rgba(0,0,0,0.2)",
      }}
    />
  );
}

function Stamp({ children, color = C.stamp }) {
  return (
    <span
      style={{
        fontFamily: HEAD,
        fontSize: 11,
        letterSpacing: 1,
        color,
        border: `2px solid ${color}`,
        borderRadius: 3,
        padding: "2px 7px",
        display: "inline-block",
        transform: "rotate(-3deg)",
        textTransform: "uppercase",
        opacity: 0.9,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function Card({ id, children, style }) {
  const rot = hashRotate(id);
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: "relative",
        background: C.paper,
        border: `1px solid ${C.paperEdge}`,
        borderRadius: 3,
        padding: "20px 16px 16px",
        boxShadow: hover
          ? "0 10px 18px rgba(30,20,5,0.28)"
          : "0 4px 8px rgba(30,20,5,0.22)",
        transform: hover ? "rotate(0deg) translateY(-3px)" : `rotate(${rot}deg)`,
        transition: "transform 0.18s ease, box-shadow 0.18s ease",
        ...style,
      }}
    >
      <Pin />
      {children}
    </div>
  );
}

function TabButton({ active, onClick, children, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: HEAD,
        fontSize: 13,
        letterSpacing: 0.5,
        textTransform: "uppercase",
        padding: "10px 18px",
        background: active ? C.manila : "transparent",
        color: active ? C.ink : "#EFE3C6",
        border: "none",
        borderBottom: active ? `3px solid ${C.stamp}` : "3px solid transparent",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 7,
        transition: "all 0.15s ease",
        borderRadius: "4px 4px 0 0",
      }}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

function PrimaryButton({ children, onClick, icon: Icon, disabled, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        fontFamily: BODY,
        fontWeight: 700,
        fontSize: 13.5,
        color: "#FCF6E8",
        background: disabled ? "#9AA997" : C.sage,
        border: "none",
        borderRadius: 4,
        padding: "9px 16px",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        boxShadow: disabled ? "none" : "0 2px 0 " + C.sageDark,
        transition: "transform 0.1s ease",
        ...style,
      }}
      onMouseDown={(e) => !disabled && (e.currentTarget.style.transform = "translateY(2px)")}
      onMouseUp={(e) => !disabled && (e.currentTarget.style.transform = "translateY(0)")}
    >
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, icon: Icon, tone = "default" }) {
  const color = tone === "danger" ? C.stamp : C.pine;
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: BODY,
        fontWeight: 600,
        fontSize: 13,
        color,
        background: "transparent",
        border: `1.5px solid ${color}`,
        borderRadius: 4,
        padding: "7px 13px",
        cursor: "pointer",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
      }}
    >
      {Icon && <Icon size={13} />}
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      <span style={{ fontFamily: BODY, fontWeight: 600, fontSize: 12.5, color: C.muted, textTransform: "uppercase", letterSpacing: 0.4 }}>
        {label}
      </span>
      <div style={{ marginTop: 5 }}>{children}</div>
    </label>
  );
}

const inputStyle = {
  width: "100%",
  fontFamily: BODY,
  fontSize: 14,
  color: C.ink,
  background: "#fff",
  border: `1.5px solid ${C.paperEdge}`,
  borderRadius: 4,
  padding: "8px 10px",
  outline: "none",
  boxSizing: "border-box",
};

/* ---------------------------------------------------------
   REQUEST MODAL
--------------------------------------------------------- */
function RequestModal({ item, onClose, onSubmit }) {
  const [from, setFrom] = useState(item.availableFrom);
  const [to, setTo] = useState(item.availableTo);
  const [note, setNote] = useState("");

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(20,14,6,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: C.paper, borderRadius: 6, padding: 24, width: 380,
          maxWidth: "100%", boxShadow: "0 20px 50px rgba(0,0,0,0.4)", border: `1px solid ${C.paperEdge}`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontFamily: HEAD, fontSize: 12, color: C.muted, textTransform: "uppercase" }}>Request to borrow</div>
            <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 18, color: C.ink, marginTop: 2 }}>{item.name}</div>
            <div style={{ fontFamily: BODY, fontSize: 12.5, color: C.muted, marginTop: 2 }}>from {item.owner}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="From">
              <input type="date" value={from} min={item.availableFrom} max={item.availableTo}
                onChange={(e) => setFrom(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="Until">
              <input type="date" value={to} min={from} max={item.availableTo}
                onChange={(e) => setTo(e.target.value)} style={inputStyle} />
            </Field>
          </div>
          <Field label="Note (optional)">
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. I just need it for a Saturday exam prep session"
              style={{ ...inputStyle, resize: "none", fontFamily: BODY }} />
          </Field>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
          <GhostButton onClick={onClose}>Cancel</GhostButton>
          <PrimaryButton icon={Send} onClick={() => onSubmit({ from, to, note })}>Send request</PrimaryButton>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   ITEM CARD (browse)
--------------------------------------------------------- */
function ListingCard({ item, onRequest, requestedAlready }) {
  return (
    <Card id={item.id}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div>
          <div style={{ fontFamily: HEAD, fontSize: 10.5, color: C.muted, textTransform: "uppercase", letterSpacing: 0.6 }}>{item.category}</div>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 16, color: C.ink, marginTop: 3, lineHeight: 1.25 }}>{item.name}</div>
        </div>
        <div
          style={{
            width: 30, height: 30, borderRadius: "50%", background: C.manila, color: C.corkDeep,
            display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontSize: 11, flexShrink: 0,
            border: `1px solid ${C.manilaEdge}`,
          }}
          title={item.owner}
        >
          {item.initials}
        </div>
      </div>

      <p style={{ fontFamily: BODY, fontSize: 13, color: C.ink, opacity: 0.85, marginTop: 8, lineHeight: 1.45 }}>{item.desc}</p>

      <div style={{ marginTop: 12, borderTop: `1px dashed ${C.paperEdge}`, paddingTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: BODY, fontSize: 12, color: C.muted }}>
          Lender: <strong style={{ color: C.ink }}>{item.owner}</strong>
        </div>
        <Stamp color={C.sageDark}>Free {fmtDate(item.availableFrom)}–{fmtDate(item.availableTo)}</Stamp>
      </div>

      <div style={{ marginTop: 12 }}>
        {requestedAlready ? (
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 12.5, color: C.muted, display: "flex", alignItems: "center", gap: 6 }}>
            <Clock size={13} /> Request already sent
          </div>
        ) : (
          <PrimaryButton icon={Send} onClick={() => onRequest(item)} style={{ width: "100%", justifyContent: "center" }}>
            Request to borrow
          </PrimaryButton>
        )}
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------
   MAIN APP
--------------------------------------------------------- */
export default function App() {
  const [tab, setTab] = useState("browse");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [loaded, setLoaded] = useState(false);

  const [myItems, setMyItems] = useState([]);
  const [myWants, setMyWants] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);

  const [modalItem, setModalItem] = useState(null);
  const [toast, setToast] = useState(null);
  const timers = useRef([]);

  // ---- load persisted state once ----
  useEffect(() => {
    setMyItems(loadKey("borrow-my-items", []));
    setMyWants(loadKey("borrow-my-wants", []));
    setSentRequests(loadKey("borrow-sent-requests", []));
    setIncomingRequests(
      loadKey("borrow-incoming-requests", [
        { id: uid(), itemName: "Mini Fridge (3.2 cu ft)", requester: "Priya N.", initials: "PN", from: "2026-07-16", to: "2026-07-22", note: "Moving into a new room, mine broke!", status: "pending", forSeed: true },
      ])
    );
    setLoaded(true);
    return () => timers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => { if (loaded) saveKey("borrow-my-items", myItems); }, [myItems, loaded]);
  useEffect(() => { if (loaded) saveKey("borrow-my-wants", myWants); }, [myWants, loaded]);
  useEffect(() => { if (loaded) saveKey("borrow-sent-requests", sentRequests); }, [sentRequests, loaded]);
  useEffect(() => { if (loaded) saveKey("borrow-incoming-requests", incomingRequests); }, [incomingRequests, loaded]);

  function showToast(text) {
    setToast(text);
    const t = setTimeout(() => setToast(null), 2800);
    timers.current.push(t);
  }

  const allListings = [...SEED_LISTINGS.filter((s) => !myItems.find((m) => m.claimedSeed === s.id)), ...myItems.filter((m) => m.mine)];

  const visibleListings = allListings.filter((it) => {
    const matchQ = query.trim() === "" || it.name.toLowerCase().includes(query.toLowerCase()) || it.desc.toLowerCase().includes(query.toLowerCase());
    const matchC = category === "All" || it.category === category;
    return matchQ && matchC && it.status !== "hidden";
  });

  function handleRequest(item) {
    setModalItem(item);
  }

  function submitRequest({ from, to, note }) {
    const req = {
      id: uid(),
      itemId: modalItem.id,
      itemName: modalItem.name,
      owner: modalItem.owner,
      from, to, note,
      status: "pending",
    };
    setSentRequests((prev) => [req, ...prev]);
    setModalItem(null);
    showToast(`Request sent to ${modalItem.owner} — pinned to the board.`);

    // Simulate the classmate responding after a short delay
    const delay = 2600 + Math.random() * 2200;
    const t = setTimeout(() => {
      const accept = Math.random() < 0.75;
      setSentRequests((prev) =>
        prev.map((r) => (r.id === req.id ? { ...r, status: accept ? "accepted" : "declined" } : r))
      );
      showToast(`${modalItem.owner} ${accept ? "accepted" : "declined"} your request for "${modalItem.name}".`);
    }, delay);
    timers.current.push(t);
  }

  function respondIncoming(id, accept) {
    setIncomingRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: accept ? "accepted" : "declined" } : r))
    );
  }

  function removeWant(id) {
    setMyWants((prev) => prev.filter((w) => w.id !== id));
  }

  function addWant(want) {
    setMyWants((prev) => [{ id: uid(), status: "open", ...want }, ...prev]);
    showToast("Posted to the want board.");
  }

  function addListing(listing) {
    setMyItems((prev) => [{ id: uid(), mine: true, status: "available", ...listing }, ...prev]);
    showToast("Your item is pinned to the board.");
    setTab("mine");
  }

  function removeListing(id) {
    setMyItems((prev) => prev.filter((i) => i.id !== id));
  }

  const requestedIds = new Set(sentRequests.map((r) => r.itemId));

  return (
    <div style={{ fontFamily: BODY, minHeight: "100%", background: `linear-gradient(180deg, ${C.corkDark}, ${C.cork})`, position: "relative" }}>
      <style>{`
        ${FONT_IMPORT}
        .cork-texture {
          background-image:
            radial-gradient(circle at 20% 30%, rgba(0,0,0,0.10) 0, transparent 3px),
            radial-gradient(circle at 60% 70%, rgba(0,0,0,0.08) 0, transparent 2.5px),
            radial-gradient(circle at 85% 20%, rgba(0,0,0,0.09) 0, transparent 2px),
            radial-gradient(circle at 40% 85%, rgba(0,0,0,0.07) 0, transparent 2.5px),
            radial-gradient(circle at 10% 65%, rgba(0,0,0,0.08) 0, transparent 2px);
          background-size: 140px 140px;
        }
        input[type=date]::-webkit-calendar-picker-indicator { cursor: pointer; }
        ::selection { background: ${C.brassLight}; }
      `}</style>

      {/* header */}
      <div className="cork-texture" style={{ padding: "26px 24px 18px", borderBottom: `3px solid ${C.corkDeep}` }}>
        <div style={{ maxWidth: 980, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, ${C.brassLight}, ${C.brass} 70%)`, boxShadow: "0 3px 5px rgba(0,0,0,0.4)", border: "1px solid rgba(0,0,0,0.25)" }} />
            <div>
              <div style={{ fontFamily: HEAD, color: "#F3E6C4", fontSize: 22, letterSpacing: 1 }}>THE BORROW BOARD</div>
              <div style={{ fontFamily: BODY, color: "#D9C89B", fontSize: 12.5, marginTop: -2 }}>Campus lending, card-catalog style — borrow it, don't buy it.</div>
            </div>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div style={{ background: C.corkDeep, borderBottom: `1px solid rgba(0,0,0,0.3)` }}>
        <div style={{ maxWidth: 980, margin: "0 auto", display: "flex", gap: 4, padding: "0 20px" }}>
          <TabButton active={tab === "browse"} onClick={() => setTab("browse")} icon={Search}>Browse</TabButton>
          <TabButton active={tab === "want"} onClick={() => setTab("want")} icon={ClipboardList}>Post a want</TabButton>
          <TabButton active={tab === "mine"} onClick={() => setTab("mine")} icon={Package}>
            My listings
            {incomingRequests.some((r) => r.status === "pending") && (
              <span style={{ background: C.stamp, color: "#fff", borderRadius: 10, fontSize: 10, padding: "1px 6px", fontFamily: BODY, fontWeight: 700 }}>
                {incomingRequests.filter((r) => r.status === "pending").length}
              </span>
            )}
          </TabButton>
        </div>
      </div>

      {/* content */}
      <div className="cork-texture" style={{ padding: "26px 20px 60px", minHeight: 500 }}>
        <div style={{ maxWidth: 980, margin: "0 auto" }}>

          {tab === "browse" && (
            <>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20, alignItems: "center" }}>
                <div style={{ position: "relative", flex: "1 1 240px" }}>
                  <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: C.muted }} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search the board — calculator, tent, mixer…"
                    style={{ ...inputStyle, paddingLeft: 32, background: C.paper }}
                  />
                </div>
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ ...inputStyle, background: C.paper, width: 160 }}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {visibleListings.length === 0 ? (
                <EmptyNote text="No items pinned here yet. Try a different search, or check back soon." />
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 22 }}>
                  {visibleListings.map((item) => (
                    <ListingCard key={item.id} item={item} onRequest={handleRequest} requestedAlready={requestedIds.has(item.id)} />
                  ))}
                </div>
              )}

              {sentRequests.length > 0 && (
                <div style={{ marginTop: 40 }}>
                  <SectionTitle>Your sent requests</SectionTitle>
                  <RequestList requests={sentRequests} />
                </div>
              )}
            </>
          )}

          {tab === "want" && (
            <WantTab
              myWants={myWants}
              onAdd={addWant}
              onRemove={removeWant}
              allListings={allListings}
              onRequest={handleRequest}
              requestedIds={requestedIds}
            />
          )}

          {tab === "mine" && (
            <MineTab
              myItems={myItems}
              onAdd={addListing}
              onRemove={removeListing}
              incomingRequests={incomingRequests}
              onRespond={respondIncoming}
            />
          )}
        </div>
      </div>

      {modalItem && <RequestModal item={modalItem} onClose={() => setModalItem(null)} onSubmit={submitRequest} />}

      {toast && (
        <div style={{
          position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)",
          background: C.pine, color: "#F3E6C4", padding: "11px 20px", borderRadius: 5,
          fontFamily: BODY, fontSize: 13.5, fontWeight: 600, boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
          zIndex: 60, display: "flex", alignItems: "center", gap: 8, maxWidth: "90vw",
        }}>
          <PinIcon size={14} color={C.brassLight} /> {toast}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   SECTIONS
--------------------------------------------------------- */
function SectionTitle({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
      <div style={{ fontFamily: HEAD, fontSize: 14, color: "#F3E6C4", textTransform: "uppercase", letterSpacing: 0.8 }}>{children}</div>
      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.15)" }} />
    </div>
  );
}

function EmptyNote({ text }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.06)", border: "1px dashed rgba(255,255,255,0.25)", borderRadius: 6, padding: 22, textAlign: "center", color: "#E7D9B7", fontFamily: BODY, fontSize: 13.5 }}>
      {text}
    </div>
  );
}

function statusStamp(status) {
  if (status === "accepted") return <Stamp color={C.sageDark}>Accepted</Stamp>;
  if (status === "declined") return <Stamp color={C.stamp}>Declined</Stamp>;
  return <Stamp color={C.brass}>Pending</Stamp>;
}

function RequestList({ requests }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {requests.map((r) => (
        <div key={r.id} style={{ background: C.paper, borderRadius: 5, padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, border: `1px solid ${C.paperEdge}` }}>
          <div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 14, color: C.ink }}>{r.itemName}</div>
            <div style={{ fontFamily: BODY, fontSize: 12.5, color: C.muted, marginTop: 2 }}>
              from {r.owner} · {fmtDate(r.from)}–{fmtDate(r.to)}{r.note ? ` · "${r.note}"` : ""}
            </div>
          </div>
          {statusStamp(r.status)}
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------
   WANT TAB
--------------------------------------------------------- */
function WantTab({ myWants, onAdd, onRemove, allListings, onRequest, requestedIds }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [neededBy, setNeededBy] = useState("");
  const [note, setNote] = useState("");

  function submit() {
    if (!name.trim()) return;
    onAdd({ name: name.trim(), category, neededBy, note });
    setName(""); setNote(""); setNeededBy("");
  }

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(260px, 1fr) 2fr", gap: 24, alignItems: "start" }}>
        <Card id="want-form" style={{ position: "sticky", top: 20 }}>
          <div style={{ fontFamily: HEAD, fontSize: 13, color: C.muted, textTransform: "uppercase", letterSpacing: 0.6 }}>New request card</div>
          <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 17, color: C.ink, marginTop: 2, marginBottom: 14 }}>What do you need?</div>

          <Field label="Item">
            <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Scientific calculator" />
          </Field>
          <Field label="Category">
            <select style={inputStyle} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Needed by">
            <input type="date" style={inputStyle} value={neededBy} onChange={(e) => setNeededBy(e.target.value)} />
          </Field>
          <Field label="Note (optional)">
            <textarea rows={2} style={{ ...inputStyle, resize: "none" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any details that help a lender say yes" />
          </Field>
          <PrimaryButton icon={Plus} onClick={submit} disabled={!name.trim()} style={{ width: "100%", justifyContent: "center", marginTop: 4 }}>
            Post to the want board
          </PrimaryButton>
        </Card>

        <div>
          {myWants.length > 0 && (
            <div style={{ marginBottom: 30 }}>
              <SectionTitle>Your open wants</SectionTitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {myWants.map((w) => {
                  const matches = allListings.filter(
                    (it) => it.category === w.category || it.name.toLowerCase().includes(w.name.toLowerCase()) || w.name.toLowerCase().includes(it.name.toLowerCase().split(" ")[0])
                  );
                  return (
                    <div key={w.id} style={{ background: C.paper, borderRadius: 5, padding: 14, border: `1px solid ${C.paperEdge}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 15, color: C.ink }}>{w.name}</div>
                          <div style={{ fontFamily: BODY, fontSize: 12, color: C.muted, marginTop: 2 }}>
                            {w.category}{w.neededBy ? ` · needed by ${fmtDate(w.neededBy)}` : ""}
                          </div>
                        </div>
                        <button onClick={() => onRemove(w.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }} title="Remove want">
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div style={{ marginTop: 10 }}>
                        {matches.length === 0 ? (
                          <div style={{ fontFamily: BODY, fontSize: 12.5, color: C.muted, display: "flex", alignItems: "center", gap: 6 }}>
                            <Clock size={13} /> No matches on the board yet — we'll keep this posted.
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <div style={{ fontFamily: HEAD, fontSize: 10.5, color: C.sageDark, textTransform: "uppercase", letterSpacing: 0.5 }}>
                              {matches.length} match{matches.length > 1 ? "es" : ""} found
                            </div>
                            {matches.map((m) => (
                              <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: C.manila, borderRadius: 4, padding: "8px 10px" }}>
                                <div style={{ fontFamily: BODY, fontSize: 13, color: C.ink }}>
                                  <strong>{m.name}</strong> — {m.owner} <span style={{ color: C.corkDeep }}>({fmtDate(m.availableFrom)}–{fmtDate(m.availableTo)})</span>
                                </div>
                                {requestedIds.has(m.id) ? (
                                  <span style={{ fontFamily: BODY, fontSize: 12, color: C.muted }}>Sent</span>
                                ) : (
                                  <button onClick={() => onRequest(m)} style={{ background: C.sage, color: "#fff", border: "none", borderRadius: 4, padding: "5px 10px", fontFamily: BODY, fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                                    <Send size={11} /> Request
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {myWants.length === 0 && <EmptyNote text="No wants posted yet — fill out the card to ask the board for something." />}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   MINE TAB
--------------------------------------------------------- */
function MineTab({ myItems, onAdd, onRemove, incomingRequests, onRespond }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [desc, setDesc] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [initials, setInitials] = useState("ME");

  function submit() {
    if (!name.trim() || !from || !to) return;
    onAdd({ name: name.trim(), category, desc: desc.trim() || "No description added.", owner: "You", initials, availableFrom: from, availableTo: to });
    setName(""); setDesc(""); setFrom(""); setTo("");
  }

  const mine = myItems.filter((i) => i.mine);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(260px, 1fr) 2fr", gap: 24, alignItems: "start" }}>
      <Card id="lend-form" style={{ position: "sticky", top: 20 }}>
        <div style={{ fontFamily: HEAD, fontSize: 13, color: C.muted, textTransform: "uppercase", letterSpacing: 0.6 }}>New listing card</div>
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 17, color: C.ink, marginTop: 2, marginBottom: 14 }}>Lend something out</div>

        <Field label="Item"><input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bike pump" /></Field>
        <Field label="Category">
          <select style={inputStyle} value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Description"><textarea rows={2} style={{ ...inputStyle, resize: "none" }} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Condition, extras, pickup notes" /></Field>
        <div style={{ display: "flex", gap: 10 }}>
          <Field label="Available from"><input type="date" style={inputStyle} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label="Until"><input type="date" style={inputStyle} value={to} min={from} onChange={(e) => setTo(e.target.value)} /></Field>
        </div>
        <PrimaryButton icon={Plus} onClick={submit} disabled={!name.trim() || !from || !to} style={{ width: "100%", justifyContent: "center", marginTop: 4 }}>
          Pin to the board
        </PrimaryButton>
      </Card>

      <div>
        <SectionTitle>Requests for your items</SectionTitle>
        {incomingRequests.length === 0 ? (
          <EmptyNote text="No one has requested your items yet." />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 30 }}>
            {incomingRequests.map((r) => (
              <div key={r.id} style={{ background: C.paper, borderRadius: 5, padding: "12px 16px", border: `1px solid ${C.paperEdge}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 14, color: C.ink }}>{r.itemName}</div>
                  <div style={{ fontFamily: BODY, fontSize: 12.5, color: C.muted, marginTop: 2 }}>
                    {r.requester} wants it {fmtDate(r.from)}–{fmtDate(r.to)}{r.note ? ` · "${r.note}"` : ""}
                  </div>
                </div>
                {r.status === "pending" ? (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => onRespond(r.id, true)} style={{ background: C.sage, color: "#fff", border: "none", borderRadius: 4, padding: "6px 12px", fontFamily: BODY, fontWeight: 700, fontSize: 12.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                      <Check size={13} /> Accept
                    </button>
                    <button onClick={() => onRespond(r.id, false)} style={{ background: "transparent", color: C.stamp, border: `1.5px solid ${C.stamp}`, borderRadius: 4, padding: "6px 12px", fontFamily: BODY, fontWeight: 700, fontSize: 12.5, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                      <X size={13} /> Decline
                    </button>
                  </div>
                ) : statusStamp(r.status)}
              </div>
            ))}
          </div>
        )}

        <SectionTitle>Items you're lending</SectionTitle>
        {mine.length === 0 ? (
          <EmptyNote text="You haven't pinned anything to lend yet." />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 }}>
            {mine.map((item) => (
              <Card key={item.id} id={item.id}>
                <div style={{ fontFamily: HEAD, fontSize: 10.5, color: C.muted, textTransform: "uppercase" }}>{item.category}</div>
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 15.5, color: C.ink, marginTop: 3 }}>{item.name}</div>
                <p style={{ fontFamily: BODY, fontSize: 12.5, color: C.ink, opacity: 0.8, marginTop: 6 }}>{item.desc}</p>
                <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Stamp color={C.sageDark}>{fmtDate(item.availableFrom)}–{fmtDate(item.availableTo)}</Stamp>
                  <button onClick={() => onRemove(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.muted }} title="Remove listing">
                    <Trash2 size={15} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

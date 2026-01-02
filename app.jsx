const { useState } = React;

function generateRecommendations(profile, userQuestion) {
  const recs = [];
  const notes = [];

  const size = Number(profile.floorArea) || 0;
  const occupants = Number(profile.occupants) || 0;
  const elecBill = Number(profile.electricityBill) || 0;
  const heatingHours = Number(profile.heatingHours) || 0;
  const thermostat = Number(profile.thermostat) || 0;

  const billPerM2 = size > 0 ? elecBill / size : null;
  const hasLargeHome = size >= 120;
  const hasManyOccupants = occupants >= 4;

  if (profile.lighting === "halogen") {
    recs.push({
      type: "lighting",
      text:
        "Try switching your main rooms to LED bulbs. This can often cut lighting electricity use noticeably and lower your overall bill over the year.",
      impact: "Medium impact • Low cost",
    });
  } else if (profile.lighting === "mixed") {
    recs.push({
      type: "lighting",
      text:
        "You already use some LEDs. Focus on replacing the most frequently used halogen or incandescent bulbs first to get the biggest savings.",
      impact: "Low–medium impact • Gradual cost",
    });
  }

  if (heatingHours >= 8 || thermostat >= 21) {
    recs.push({
      type: "heating",
      text:
        "Your heating schedule or thermostat setting looks on the higher side. Reducing the setpoint by around 1°C and trimming daily heating time by 1–2 hours can meaningfully cut annual heating energy.",
      impact: "High impact • No cost",
    });
  }

  if (profile.standbyDevices === "many") {
    recs.push({
      type: "standby",
      text:
        "You mentioned several devices left on standby. Using power strips or turning devices fully off overnight can reduce your base electricity load.",
      impact: "Low–medium impact • No cost",
    });
  }

  if (profile.dryerUse === "often") {
    recs.push({
      type: "laundry",
      text:
        "Frequent tumble-dryer use adds up. When possible, switch a few loads per week to line-drying or lower-heat cycles to reduce electricity use.",
      impact: "Medium impact • No cost",
    });
  }

  if (billPerM2 && billPerM2 > 1.5) {
    recs.push({
      type: "intensity",
      text:
        "Your monthly electricity spend per square metre looks above a simple typical range. It may be worth checking for draughts, poor insulation, or older appliances that run for long hours.",
      impact: "High impact • May require investment",
    });
  }

  if (hasLargeHome) {
    notes.push(
      "Because your home is relatively large, focusing on heating, insulation, and lighting in the largest spaces will usually have the biggest impact."
    );
  }

  if (hasManyOccupants) {
    notes.push(
      "With several people in the home, habits around heating, hot water, and device usage matter a lot—small changes from everyone can add up."
    );
  }

  if (recs.length === 0) {
    recs.push({
      type: "general",
      text:
        "Your answers do not show any single obvious issue, so start with simple habits: avoid heating empty rooms, close doors, use LEDs where possible, and turn devices fully off when not in use.",
      impact: "General guidance",
    });
  }

  const headline = (() => {
    let savingRange = "5–15%";
    if (recs.some(r => r.type === "heating")) savingRange = "8–20%";
    else if (recs.some(r => r.type === "lighting" || r.type === "standby"))
      savingRange = "5–10%";
    return `Based on your answers, there is likely room to reduce your annual energy use by roughly ${savingRange} through a mix of heating changes, lighting upgrades and habits.`;
  })();

  return {
    headline,
    recs,
    notes,
    answerToQuestion:
      userQuestion && userQuestion.trim().length > 0
        ? `Here are a few suggestions tailored to your situation that relate to your question: “${userQuestion.trim()}”. Focus first on changes that cost little but affect things you use every day, such as heating schedules, lighting, and standby devices.`
        : null,
  };
}

function IntakeForm({ profile, setProfile, onAnalyze, loading }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onAnalyze();
  };

  return (
    <div className="panel">
      <div className="panel-title">
        <div className="panel-title-text">Your home profile</div>
        <span className="tiny-pill">Step 1 · Input</span>
      </div>
      <p className="panel-subtitle">
        Add a few quick details about your home and energy use. EcoHome will use this to tailor suggestions.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">
              Home type<span>*</span>
            </label>
            <select
              name="homeType"
              value={profile.homeType}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select type</option>
              <option value="flat">Flat / Apartment</option>
              <option value="terraced">Terraced house</option>
              <option value="semi">Semi-detached</option>
              <option value="detached">Detached</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              Floor area (m²)<span>*</span>
            </label>
            <input
              type="number"
              min="10"
              name="floorArea"
              value={profile.floorArea}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. 80"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Occupants<span>*</span>
            </label>
            <input
              type="number"
              min="1"
              name="occupants"
              value={profile.occupants}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. 3"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Main heating type<span>*</span>
            </label>
            <select
              name="heatingType"
              value={profile.heatingType}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select heating</option>
              <option value="gas">Gas boiler / central</option>
              <option value="electric">Electric heaters</option>
              <option value="heatpump">Heat pump</option>
              <option value="district">District heating</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              Thermostat setpoint (°C)
            </label>
            <input
              type="number"
              name="thermostat"
              value={profile.thermostat}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. 20"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Heating hours per day
            </label>
            <input
              type="number"
              name="heatingHours"
              value={profile.heatingHours}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. 6"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Lighting type<span>*</span>
            </label>
            <select
              name="lighting"
              value={profile.lighting}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select lighting</option>
              <option value="led">Mostly LED / very efficient</option>
              <option value="mixed">Mix of LED and older bulbs</option>
              <option value="halogen">Mostly halogen/incandescent</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              Standby devices<span>*</span>
            </label>
            <select
              name="standbyDevices"
              value={profile.standbyDevices}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select option</option>
              <option value="few">Very few left on</option>
              <option value="some">Some TVs, consoles, chargers</option>
              <option value="many">Many always-on devices</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              Tumble dryer use<span>*</span>
            </label>
            <select
              name="dryerUse"
              value={profile.dryerUse}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select option</option>
              <option value="rare">Rarely</option>
              <option value="sometimes">Sometimes</option>
              <option value="often">Often / most loads</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">
              Monthly electricity bill (in your currency)
            </label>
            <input
              type="number"
              name="electricityBill"
              value={profile.electricityBill}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. 80"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Monthly gas / heating bill
            </label>
            <input
              type="number"
              name="gasBill"
              value={profile.gasBill}
              onChange={handleChange}
              className="form-input"
              placeholder="e.g. 60"
            />
          </div>

          <div className="form-group form-row-full">
            <label className="form-label">
              Anything specific you want to improve?
            </label>
            <textarea
              name="goal"
              value={profile.goal}
              onChange={handleChange}
              className="form-textarea"
              placeholder="For example: 'lower my winter bills', 'use less electricity in the evening', or 'reduce emissions as much as possible'."
            />
          </div>
        </div>

        <div className="form-footer">
          <p className="hint">
            Your details stay in this session only. Use rough numbers if you are unsure.
          </p>
          <button type="submit" className="btn-primary" disabled={loading}>
            <span className="btn-icon">🌱</span>
            {loading ? "Analysing..." : "Analyse with EcoHome"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Chat({ profile, messages, setMessages, loading, setLoading }) {
  const [input, setInput] = React.useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    setTimeout(() => {
      const rec = generateRecommendations(profile, input);
      const parts = [];

      if (rec.answerToQuestion) parts.push(rec.answerToQuestion);
      if (rec.headline) parts.push(rec.headline);

      rec.recs.forEach((r) =>
        parts.push(`• ${r.text} (${r.impact})`)
      );

      if (rec.notes.length > 0) {
        parts.push(
          "Extra context: " +
            rec.notes.join(" ")
        );
      }

      const assistantMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: parts.join("\n\n"),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setLoading(false);
    }, 400);

    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="panel">
      <div className="chat-shell">
        <div className="chat-header">
          <div className="chat-header-left">
            <div className="chat-avatar">🌿</div>
            <div>
              <div className="chat-title">EcoHome Coach</div>
              <div className="chat-status">
                {loading ? "Analysing your profile..." : "Ask how to lower bills and live more efficiently."}
              </div>
            </div>
          </div>
          <span className="tiny-pill">{messages.length} messages</span>
        </div>
        <div className="chat-body">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={
                "chat-message " + (msg.role === "user" ? "user" : "assistant")
              }
            >
              <div className="bubble">
                {msg.content.split("\n").map((line, idx) => (
                  <p key={idx} style={{ margin: idx === 0 ? 0 : "6px 0 0 0" }}>
                    {line}
                  </p>
                ))}
                {msg.role === "assistant" && (
                  <div className="bubble-meta">
                    <span className="badge">Energy insight</span>
                    <span>Estimated only</span>
                  </div>
                )}
              </div>
            </div>
          ))}
          {messages.length === 0 && (
            <div className="bubble" style={{ maxWidth: "100%", opacity: 0.95 }}>
              <strong>Welcome to EcoHome.</strong> After filling in your home profile, try asking:
              <br />
              <br />
              “Where are my biggest savings?” or “How can I cut winter heating costs without major renovations?”
            </div>
          )}
        </div>
        <div className="chat-footer">
          <div className="input-row">
            <input
              className="chat-input"
              placeholder="Ask a question about your energy use or how to save..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className="btn-icon-only"
              onClick={handleSend}
              disabled={loading}
              title="Send"
            >
              ➤
            </button>
          </div>
          <div className="chat-footer-hint">
            <span>Suggestions are indicative and not a replacement for professional energy advice.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [profile, setProfile] = useState({
    homeType: "",
    floorArea: "",
    occupants: "",
    heatingType: "",
    thermostat: "",
    heatingHours: "",
    lighting: "",
    standbyDevices: "",
    dryerUse: "",
    electricityBill: "",
    gasBill: "",
    goal: "",
  });

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      content:
        "Welcome to EcoHome. Once you fill in your home details on the left, ask any question about your energy use here and I will tailor suggestions for you.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const handleAnalyze = () => {
    setLoading(true);

    setTimeout(() => {
      const rec = generateRecommendations(profile, profile.goal);
      const lines = [];

      if (rec.headline) lines.push(rec.headline);
      rec.recs.forEach((r) => lines.push(`• ${r.text} (${r.impact})`));
      if (rec.notes.length > 0) {
        lines.push("Extra context: " + rec.notes.join(" "));
      }

      const assistantMessage = {
        id: Date.now(),
        role: "assistant",
        content: lines.join("\n\n"),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setLoading(false);
    }, 450);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-logo">
            <div className="brand-inner">EH</div>
          </div>
          <div className="brand-text">
            <div className="brand-name">EcoHome</div>
            <div className="brand-tagline">
              Calm, clear guidance to make your home more efficient.
            </div>
          </div>
        </div>
        <div className="pill">
          <span className="pill-dot" />
          Prototype · Local only
        </div>
      </header>
      <main className="app-body">
        <IntakeForm
          profile={profile}
          setProfile={setProfile}
          onAnalyze={handleAnalyze}
          loading={loading}
        />
        <Chat
          profile={profile}
          messages={messages}
          setMessages={setMessages}
          loading={loading}
          setLoading={setLoading}
        />
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);

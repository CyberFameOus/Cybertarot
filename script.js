document.addEventListener("DOMContentLoaded", () => {
  let cards = [];

  // Fetch Tarot Cards
  fetch("cards.json")
    .then((r) => r.json())
    .then((data) => {
      cards = data;
    })
    .catch((err) => console.error("Failed to load cards.json:", err));

  async function getAIReading(prompt) {
    try {
      const response = await fetch("http://localhost:3000/api/ai-tarot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const data = await response.json();
      return data.reading || "The AI couldn’t generate a reading this time.";
    } catch (err) {
      console.error("Error fetching AI reading:", err);
      return "Failed to get AI reading. Try again.";
    }
  }

  // Elements
  const startBtn = document.getElementById("startReading");
  const cardSpread = document.getElementById("cardSpread");
  const readingText = document.getElementById("readingText");
  const questionInput = document.getElementById("questionInput");
  const moodSelector = document.getElementById("moodSelector");
  const readingType = document.getElementById("readingType");
  const readingSection = document.getElementById("readingSection");
  const zodiacSelector = document.getElementById("zodiacSelector");
  const timeframeSelector = document.getElementById("timeframeSelector");
  const menuBtn = document.getElementById("menuBtn");
  const sideMenu = document.getElementById("sideMenu");
  const closeMenu = document.getElementById("closeMenu");

  // Hamburger menu
  menuBtn?.addEventListener("click", () => (sideMenu.style.width = "250px"));
  closeMenu?.addEventListener("click", () => (sideMenu.style.width = "0"));

  // =====================
  // Helpers
  // =====================
  const sampleUnique = (arr, n) => {
    const pool = arr.slice();
    const out = [];
    while (out.length < n && pool.length) {
      const i = Math.floor(Math.random() * pool.length);
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  };

  const formatReading = (text) =>
    (text || "").replace(/^The\s+\w+(?:\s+\w+)?\s+(upright|reversed)\s*/i, "").trim();
  const flow = (s) => (s || "").replace(/\s+/g, " ").replace(/\s*\.$/, "").trim();

  const affirmations = {
    love: ["Open your heart fully today.", "Notice subtle gestures of affection."],
    finance: ["Small steps compound to abundance.", "Focus on clarity in spending."],
    clarity: ["Listen to your inner voice.", "Take one step at a time."],
    intuition: ["Signs surround you.", "Trust the subtle hints."],
    spirituality: ["Align with your ritual.", "Your higher self guides you."]
  };

  const intros = {
    love: "Matters of the heart thread through these cards:",
    finance: "This spread traces the flow of resources and choices:",
    person: "These cards reflect the energy between you and them:",
    general: "The story your cards weave today is this:"
  };

  const outros = {
    love: "Follow the pull of connection with awareness; let love teach as it flows.",
    finance: "Practical steps woven with intuition will guide your prosperity.",
    person: "This connection evolves as you balance what you feel and what you know.",
    general: "Take these insights as signals — let them guide your next move."
  };

  const moods = {
    love: "The emotional current here points toward tenderness, passion, or lessons of the heart.",
    finance: "Practical currents push you to balance gain with grounded choices.",
    intuition: "Subtle signals and inner knowing shape the reading beneath the surface.",
    spirituality: "A higher rhythm runs under these cards, calling you to align with ritual and trust.",
    clarity: "The cards strip back noise and point toward clean next steps."
  };

  function meaningFor(card, upright, type) {
    const byType = card?.[type];
    const typed = byType?.[upright ? "upright" : "reversed"];
    if (typed) return flow(formatReading(typed));
    const generic = upright ? card?.upright : card?.reversed;
    return flow(formatReading(generic || card?.meaning || "The message whispers — pay attention to subtle signs."));
  }

  const rolesByType = {
    person: ["Their thoughts about you", "Their feelings", "Their intentions", "What blocks them", "Where this is heading"],
    love: ["Current vibe", "Desire/need", "Hidden factor", "Advice", "Outcome"],
    finance: ["Current status", "Opportunity", "Challenge", "Advice", "Outcome"],
    general: ["Theme", "Support", "Challenge", "Advice", "Trajectory"]
  };

  const zodiacNotes = {
    aries: "Bold moves favor fresh starts.",
    taurus: "Steady choices compound over time.",
    gemini: "Flexibility and clear messaging matter now.",
    cancer: "Protect your energy; nurture what grows.",
    leo: "Lead with confidence, not ego.",
    virgo: "Refine the details; systems set you free.",
    libra: "Seek balance and fair exchange.",
    scorpio: "Transform by cutting dead weight.",
    sagittarius: "Aim high; expand your range.",
    capricorn: "Discipline and long-game thinking pay off.",
    aquarius: "Innovate; step outside the norm.",
    pisces: "Trust dreams and compassion to guide next steps."
  };

  function getNarrators(type, mood) {
    const base = {
      person: [
        (m) => `They keep circling back to you — ${m}`,
        (m) => `Beneath the surface, ${m}`,
        (m) => `What they want but don't say: ${m}`,
        (m) => `What stalls them: ${m}`,
        (m) => `Trajectory: ${m}`
      ],
      love: [
        (m) => `The current vibe: ${m}`,
        (m) => `Desire or need: ${m}`,
        (m) => `Hidden influence: ${m}`,
        (m) => `Guidance: ${m}`,
        (m) => `Outcome: ${m}`
      ],
      finance: [
        (m) => `Your current financial state shows ${m}`,
        (m) => `An opening appears through ${m}`,
        (m) => `The main constraint is ${m}`,
        (m) => `Strategy calls for ${m}`,
        (m) => `Projected trajectory: ${m}`
      ],
      general: [
        (m) => `The theme at play is ${m}`,
        (m) => `Support arises from ${m}`,
        (m) => `The challenge here is ${m}`,
        (m) => `Advice points toward ${m}`,
        (m) => `Likely trajectory: ${m}`
      ]
    };

    const overlays = {
      clarity: (line) => line.replace(/whispers|calls for|suggests/gi, (m) => ({ whispers: "states", "calls for": "requires", suggests: "indicates" }[m.toLowerCase()] || m)),
      finance: (line) => line.replace(/guidance|vibe|beneath the surface/gi, (m) => ({ guidance: "budget advice", vibe: "current cash flow", "beneath the surface": "under the numbers" }[m.toLowerCase()] || m)),
      love: (line) => line.replace(/constraint|strategy/gi, (m) => ({ constraint: "tender hesitation", strategy: "heart-led action" }[m.toLowerCase()] || m)),
      intuition: (line) => line.replace(/state|advice|challenge/gi, (m) => ({ state: "current energy", advice: "oracle hint", challenge: "veil" }[m.toLowerCase()] || m)),
      spirituality: (line) => line.replace(/state|trajectory|outcome|advice/gi, (m) => ({ state: "lesson", trajectory: "soul path", outcome: "karmic result", advice: "spiritual guidance" }[m.toLowerCase()] || m))
    };

    const narrs = base[type] || base.general;
    const applyOverlay = overlays[mood] || ((s) => s);

    return narrs.map((fn) => (meaning) => applyOverlay(fn(meaning)));
  }

  function display5CardSpread(type = "general", mood = "clarity", question = "") {
    if (!cards.length) return alert("Cards are still loading… try again in a second.");
    if (!cardSpread || !readingText) return console.warn("Missing #cardSpread or #readingText in DOM.");

    readingSection?.classList.remove("hidden");
    cardSpread.innerHTML = "";
    readingText.innerHTML = "";

    const selected = sampleUnique(cards, 5).map((card) => ({
      card,
      upright: Math.random() < 0.8
    }));

    selected.forEach(({ card, upright }) => {
      const wrap = document.createElement("div");
      wrap.className = "tarot-card";
      wrap.innerHTML = `
        <img src="${card.image}" alt="${card.name}" class="${upright ? "" : "reversed"}">
        <p style="margin-top:6px;font-size:14px;">${card.name} ${upright ? "(Upright)" : "(Reversed)"}</p>
      `;
      cardSpread.appendChild(wrap);
    });

    if (window.gsap) {
      gsap.from("#cardSpread .tarot-card", {
        opacity: 0,
        y: 20,
        rotation: -5,
        stagger: 0.06,
        duration: 0.5,
        ease: "power2.out"
      });
    }

    const q = question.trim() || "No question asked";
    const intro = intros[type] || intros.general;
    const outro = outros[type] || outros.general;
    const moodNote = moods[mood] || "";
    const timeframe = timeframeSelector?.value || "Daily";
    const zodiac = (zodiacSelector?.value || "Not selected").toLowerCase();
    const roles = rolesByType[type] || rolesByType.general;
    const narrators = getNarrators(type, mood);

    const roleLines = selected.map(({ card, upright }, i) => {
      const meaning = meaningFor(card, upright, type);
      return `<p><strong>${roles[i]}:</strong> ${meaning}.</p>`;
    }).join("");

    const story = selected.map(({ card, upright }, i) => {
      const m = meaningFor(card, upright, type);
      return narrators[i] ? narrators[i](m) : m;
    }).join(". ") + ".";

    const pool = affirmations[mood] || ["Breathe. Choose the next true step."];
    const affirmation = pool[Math.floor(Math.random() * pool.length)];
    const zodiacLine = zodiacNotes[zodiac] || "";

    readingText.innerHTML = `
      <h3>Your Reading</h3>
      <p><strong>Question:</strong> ${q}</p>
      <p><strong>Type:</strong> ${type} • <strong>Mood:</strong> ${mood}</p>
      <p><strong>Zodiac:</strong> ${zodiac || "Not selected"} • <strong>Timeframe:</strong> ${timeframe}</p>
      <p><strong>${intro}</strong></p>
      <p>${moodNote} ${zodiacLine ? `Zodiac lens: ${zodiacLine}` : ""}</p>
      ${roleLines}
      <p>${story}</p>
      <p>💫 Affirmation: ${affirmation}</p>
      <p>${outro}</p>
    `;
  }

  startBtn?.addEventListener("click", async () => {
    const type = (readingType?.value || "general").toLowerCase();
    const mood = (moodSelector?.value || "clarity").toLowerCase();
    const question = questionInput?.value || "No question asked";
    const zodiac = (zodiacSelector?.value || "Not selected").toLowerCase();
    const timeframe = timeframeSelector?.value || "Daily";

    // Display local spread
    display5CardSpread(type, mood, question);

    // Pick 5 cards for AI reading
    const selectedCards = sampleUnique(cards, 5).map(c => c.name);
    const prompt = `
      Tarot reading for a ${type} question.
      Mood: ${mood}, Zodiac: ${zodiac}, Timeframe: ${timeframe}.
      Question: ${question}
      Cards drawn: ${selectedCards.join(", ")}
      Please give a mystical, clear, and detailed tarot reading.
    `;

    const aiReading = await getAIReading(prompt);
    readingText.innerHTML += `<h3>Your AI Tarot Reading</h3><p>${aiReading}</p>`;
  });
});

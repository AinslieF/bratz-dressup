import { useEffect, useMemo, useState } from "react";
import "./App.css";

import defaultBg from "./assets/items/images/default-bg.jpg";
import dollCard from "./assets/items/images/doll-card.png";
import dollVideo from "./assets/items/images/doll_animated.mp4";
import pupVideo from "./assets/items/images/pup_animated.mp4";

import look1 from "./assets/voice/look1.m4a";
import look2 from "./assets/voice/look2.m4a";
import look3 from "./assets/voice/look3.m4a";
import look4 from "./assets/voice/look4.m4a";
import look5 from "./assets/voice/look5.m4a";
import look6 from "./assets/voice/look6.m4a";
import look7 from "./assets/voice/look7.m4a";

import {
  Shirt,
  Sparkles,
  House,
  Camera,
  ShoppingBag,
} from "lucide-react";

import { categories, wardrobe, lookBackgrounds } from "./data/wardrobe";

const EMPTY_SELECTIONS = {
  tops: null,
  bottoms: null,
  outerwear: null,
  shoes: null,
  accessories: null,
};

const LOOK_LINES = [
  "Cute and totally chic.",
  "Okay, she is serving.",
  "Love this whole vibe.",
  "This look is major.",
  "Glam all the way.",
  "Obsessed with this fit.",
  "She looks iconic.",
];

const LOOK_VOICES = [
  look1,
  look2,
  look3,
  look4,
  look5,
  look6,
  look7,
];

let currentAudio = null;

export default function App() {
  const [activeCategory, setActiveCategory] = useState("tops");
  const [activeLook, setActiveLook] = useState(null);
  const [selectedItems, setSelectedItems] = useState(EMPTY_SELECTIONS);
  const [chatInput, setChatInput] = useState("");
  const [chatMessage, setChatMessage] = useState("");
  const [activeTab, setActiveTab] = useState("wardrobe");
  const [showPreview, setShowPreview] = useState(false);
  const [savedLooks, setSavedLooks] = useState([]);

  useEffect(() => {
    if ("speechSynthesis" in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        console.log("Available voices:", voices.map((v) => v.name));
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const getBestVoice = () => {
    if (!("speechSynthesis" in window)) return null;

    const voices = window.speechSynthesis.getVoices();

    const ava =
      voices.find((v) => v.name === "Ava (Premium)") ||
      voices.find((v) => v.name === "Ava") ||
      voices.find((v) => v.name.toLowerCase().includes("ava"));

    if (ava) return ava;

    return (
      voices.find((v) => v.name.toLowerCase().includes("samantha")) ||
      voices.find((v) => v.lang.startsWith("en")) ||
      voices[0] ||
      null
    );
  };

  const speak = (text) => {
    if (!("speechSynthesis" in window)) return;

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = getBestVoice();

    if (voice) {
      utterance.voice = voice;
      console.log("Using voice:", voice.name);
    }

    utterance.pitch = 1.08;
    utterance.rate = 0.82;
    utterance.volume = 0.82;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const visibleItems = useMemo(
    () => wardrobe[activeCategory] ?? [],
    [activeCategory]
  );

  const selectedPreviewItems = useMemo(
    () => Object.values(selectedItems).filter(Boolean),
    [selectedItems]
  );

  const currentLookImage =
    activeLook !== null && lookBackgrounds[activeLook]
      ? lookBackgrounds[activeLook]
      : null;

  const handleItemClick = (item) => {
    setSelectedItems((prev) => {
      const current = prev[activeCategory];

      if (current?.id === item.id) {
        return { ...prev, [activeCategory]: null };
      }

      return { ...prev, [activeCategory]: item };
    });
  };

  const handleLookClick = (index) => {
    const nextLook = lookBackgrounds[index];

    if (!nextLook) {
      setChatMessage(`Look ${index + 1} is missing.`);
      speak("Oops.");
      return;
    }

    setActiveLook(index);

    const line = LOOK_LINES[index] || "Fabulous look.";
    setChatMessage(line);

    const audioSrc = LOOK_VOICES[index];

    if (audioSrc) {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }

      currentAudio = new Audio(audioSrc);
      currentAudio.play().catch((error) => {
        console.log("Audio play failed:", error);
      });
    } else {
      speak(line);
    }
  };

  const handleResetLook = () => {
    setActiveLook(null);
    setChatMessage("Back to default.");
    speak("Back to default.");
  };

  const handleClearAll = () => {
    setSelectedItems(EMPTY_SELECTIONS);
    setActiveLook(null);
    setChatInput("");
    setChatMessage("Everything cleared.");
    speak("Everything cleared.");
  };

  const handleRandomize = () => {
    const randomSelections = {};

    for (const category of Object.keys(wardrobe)) {
      const items = wardrobe[category];
      if (!items || items.length === 0) {
        randomSelections[category] = null;
        continue;
      }

      const randomIndex = Math.floor(Math.random() * items.length);
      randomSelections[category] = items[randomIndex];
    }

    setSelectedItems(randomSelections);
    setActiveLook(null);
    setChatMessage("Randomized the fit ✧");
    speak("Randomized the fit.");
  };

  const handlePreview = () => {
    setChatMessage("Previewing all looks.");
    speak("Previewing all looks.");
    setShowPreview(true);
  };

  const handleSaveLook = () => {
    const hasItems = Object.values(selectedItems).some(Boolean);

    if (!hasItems) {
      setChatMessage("Pick some items first.");
      speak("Pick some items first.");
      return;
    }

    const newLook = {
      id: Date.now(),
      items: { ...selectedItems },
    };

    setSavedLooks((prev) => [newLook, ...prev]);
    setChatMessage("Look saved.");
    speak("Look saved.");
  };

  const handleSendChat = () => {
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const normalized = trimmed.toLowerCase();

    if (normalized === "reset" || normalized === "default") {
      handleResetLook();
      setChatInput("");
      return;
    }

    if (normalized === "clear") {
      handleClearAll();
      setChatInput("");
      return;
    }

    if (normalized === "random" || normalized === "randomize") {
      handleRandomize();
      setChatInput("");
      return;
    }

    if (normalized === "preview") {
      handlePreview();
      setChatInput("");
      return;
    }

    if (normalized === "save") {
      handleSaveLook();
      setChatInput("");
      return;
    }

    setChatMessage(trimmed);
    setChatInput("");
  };

  return (
    <div className="app" style={{ backgroundImage: `url(${defaultBg})` }}>
      <div className="screen">
        {activeTab === "wardrobe" && (
          <>
            <div className="closet-shell">
              <div className="title-block">
                <h1 className="fashion-title">
                  FASHION
                  <br />
                  <span className="second-line">STUDIO</span>
                </h1>
              </div>

              <div className="category-strip">
                {categories.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    className={`category-pill ${
                      activeCategory === cat.key ? "category-pill-active" : ""
                    }`}
                    onClick={() => setActiveCategory(cat.key)}
                  >
                    <span className="category-icon">{cat.icon}</span>
                    <span className="category-text">{cat.label}</span>
                  </button>
                ))}
              </div>

              <div className="closet-grid">
                {visibleItems.map((item) => {
                  const isSelected =
                    selectedItems[activeCategory]?.id === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`closet-card ${
                        isSelected ? "closet-card-selected" : ""
                      }`}
                      onClick={() => handleItemClick(item)}
                    >
                      <img
                        src={item.image}
                        className="closet-item-image"
                        alt={item.id}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="dashboard-top">
                <div className="my-doll-card">
                  <img
                    src={dollCard}
                    alt="My Doll"
                    className="my-doll-thumb"
                  />

                  <div className="my-doll-info">
                    <div className="my-doll-header">
                      <span className="my-doll-title">My Doll ✎</span>
                      <span className="my-doll-heart">♡</span>
                    </div>

                    <div className="my-doll-subtitle">
                      Fierce. Trendy. Unstoppable.
                    </div>

                    <div className="my-doll-progress">
                      <div className="my-doll-progress-fill" />
                    </div>
                  </div>
                </div>

                <div className="action-stack">
                  <button
                    type="button"
                    className="top-action-btn"
                    onClick={handlePreview}
                  >
                    <span className="top-action-icon">👁</span>
                    <span>PREVIEW</span>
                  </button>

                  <button
                    type="button"
                    className="top-action-btn"
                    onClick={handleSaveLook}
                  >
                    <span className="top-action-icon">♡</span>
                    <span>SAVE LOOK</span>
                  </button>

                  <button
                    type="button"
                    className="top-action-btn wide-action-btn"
                    onClick={handleRandomize}
                  >
                    <span className="top-action-icon">🔀</span>
                    <span>RANDOMIZE</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="doll-stage">
              <div className="brand-title-wrap">
                <h1 className="brand-title">Bratz</h1>
                <div className="mix-match-title">MIX &amp; MATCH</div>
              </div>

              <div className="doll-area">
                {currentLookImage ? (
                  <img
                    key={currentLookImage}
                    src={currentLookImage}
                    alt={`Look ${activeLook + 1}`}
                    className="look-background-image"
                  />
                ) : (
                  <video className="doll-video" autoPlay loop muted playsInline>
                    <source src={dollVideo} type="video/mp4" />
                  </video>
                )}

                {!currentLookImage && (
                  <video className="pet-video" autoPlay loop muted playsInline>
                    <source src={pupVideo} type="video/mp4" />
                  </video>
                )}

                <div className="selected-items-preview">
                  {selectedPreviewItems.map((item) => (
                    <div key={item.id} className="selected-preview-card">
                      <img src={item.image} alt={item.id} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="looks-row">
                {lookBackgrounds.map((_, i) => (
                  <button
                    key={`look-${i}`}
                    type="button"
                    className={`look-btn ${
                      activeLook === i ? "look-btn-active" : ""
                    }`}
                    onClick={() => handleLookClick(i)}
                  >
                    Look {i + 1}
                  </button>
                ))}

                <button
                  type="button"
                  className="look-btn reset-look-btn"
                  onClick={handleResetLook}
                >
                  Reset
                </button>
              </div>

              <div className="bottom-actions">
                <button
                  type="button"
                  className="glam-btn"
                  onClick={handleRandomize}
                >
                  RANDOMIZE ✧
                </button>

                <button
                  type="button"
                  className="glam-btn"
                  onClick={handleClearAll}
                >
                  CLEAR ALL
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === "beauty" && (
          <div className="demo-panel">
            <h2 className="demo-title">Beauty Studio</h2>
            <div className="demo-grid coming-section">
              <div className="demo-card">💄 Lip Gloss</div>
              <div className="demo-card">✨ Lashes</div>
              <div className="demo-card">💗 Blush</div>
              <div className="demo-card">🎀 Hair Bows</div>
              <div className="demo-card">💅 Nails</div>
              <div className="demo-card">🌸 Face Gems</div>
            </div>
          </div>
        )}

        {activeTab === "room" && (
          <div className="demo-panel">
            <h2 className="demo-title">Room Decor</h2>
            <div className="demo-grid coming-section">
              <div className="demo-card">🪞 Vanity</div>
              <div className="demo-card">🩷 Rug</div>
              <div className="demo-card">🖼 Posters</div>
              <div className="demo-card">🧸 Plushies</div>
              <div className="demo-card">💡 Lamp</div>
              <div className="demo-card">🛏 Bedding</div>
            </div>
          </div>
        )}

        {activeTab === "photos" && (
          <div className="demo-panel">
            <h2 className="demo-title">Saved Looks</h2>

            {savedLooks.length === 0 ? (
              <div className="demo-card">No saved looks yet 💕</div>
            ) : (
              <div className="saved-looks-grid">
                {savedLooks.map((look) => (
                  <div key={look.id} className="saved-look-card">
                    {Object.values(look.items)
                      .filter(Boolean)
                      .map((item) => (
                        <img
                          key={item.id}
                          src={item.image}
                          alt={item.id}
                          className="saved-look-item"
                        />
                      ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "shop" && (
          <div className="demo-panel">
            <h2 className="demo-title">Shop</h2>
            <div className="demo-grid coming-section">
              <div className="demo-card">👜 New Bags</div>
              <div className="demo-card">👠 New Shoes</div>
              <div className="demo-card">💎 Premium Accessories</div>
              <div className="demo-card">👗 Fashion Pack</div>
              <div className="demo-card">✨ Beauty Pack</div>
              <div className="demo-card">🏠 Room Pack</div>
            </div>
          </div>
        )}

        <div className="left-bottom-bar">
          <div className="chat-dot dot1" />
          <div className="chat-dot dot2" />
          <div className="chat-dot dot3" />
          <div className="chat-dot dot4" />
          <div className="chat-dot dot5" />
          <div className="chat-dot dot6" />
          <div className="chat-dot dot7" />
          <div className="chat-dot dot8" />

          <div className="bottom-doll-card">
            <img src={dollCard} alt="Doll card" />
          </div>

          <div className="chat-panel">
            <input
              className="chat-input"
              placeholder="Chat..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendChat();
              }}
            />
            <div className="chat-message">{chatMessage}</div>
          </div>

          <button
            type="button"
            className="chat-send"
            onClick={handleSendChat}
          >
            ➤
          </button>
        </div>

        <div className="bottom-nav">
          <button
            type="button"
            className={`bottom-nav-item ${
              activeTab === "wardrobe" ? "active" : ""
            }`}
            onClick={() => setActiveTab("wardrobe")}
          >
            <span className="bottom-nav-icon">
              <Shirt size={26} strokeWidth={2.2} />
            </span>
            <span>WARDROBE</span>
          </button>

          <button
            type="button"
            className={`bottom-nav-item ${
              activeTab === "beauty" ? "active" : ""
            }`}
            onClick={() => setActiveTab("beauty")}
          >
            <span className="bottom-nav-icon">
              <Sparkles size={26} strokeWidth={2.2} />
            </span>
            <span>BEAUTY</span>
          </button>

          <button
            type="button"
            className={`bottom-nav-item ${
              activeTab === "room" ? "active" : ""
            }`}
            onClick={() => setActiveTab("room")}
          >
            <span className="bottom-nav-icon">
              <House size={26} strokeWidth={2.2} />
            </span>
            <span>ROOM</span>
          </button>

          <button
            type="button"
            className={`bottom-nav-item ${
              activeTab === "photos" ? "active" : ""
            }`}
            onClick={() => setActiveTab("photos")}
          >
            <span className="bottom-nav-icon">
              <Camera size={26} strokeWidth={2.2} />
            </span>
            <span>PHOTOS</span>
          </button>

          <button
            type="button"
            className={`bottom-nav-item ${
              activeTab === "shop" ? "active" : ""
            }`}
            onClick={() => setActiveTab("shop")}
          >
            <span className="bottom-nav-icon">
              <ShoppingBag size={26} strokeWidth={2.2} />
            </span>
            <span>SHOP</span>
          </button>
        </div>

        {showPreview && (
          <div className="preview-overlay">
            <button
              type="button"
              className="preview-back-btn"
              onClick={() => setShowPreview(false)}
            >
              ← Back
            </button>

            <div className="preview-grid">
              {lookBackgrounds.map((look, i) => (
                <div key={i} className="preview-card">
                  <img
                    src={look}
                    alt={`Look ${i + 1}`}
                    className="preview-look-image"
                  />
                  <div className="preview-label">Look {i + 1}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
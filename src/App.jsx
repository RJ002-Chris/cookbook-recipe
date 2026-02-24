import { useState, useRef, useEffect } from "react";

const DIETARY = ["None", "Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Keto", "Paleo"];
const MEALS = ["Any", "Breakfast", "Lunch", "Dinner", "Snack", "Dessert"];
const TIMES = ["Any", "Under 15 min", "Under 30 min", "Under 1 hour", "1+ hours"];

const INGREDIENT_SUGGESTIONS = [
  "eggs", "butter", "garlic", "onion", "olive oil", "pasta", "rice", "chicken",
  "tomatoes", "cheese", "flour", "milk", "lemon", "potatoes", "spinach", "salmon"
];

function Tag({ label, onRemove }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "6px",
      background: "rgba(94, 122, 75, 0.15)", border: "1px solid rgba(94, 122, 75, 0.4)",
      color: "#3d5c2a", borderRadius: "20px", padding: "4px 12px 4px 14px",
      fontSize: "14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
      animation: "tagPop 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)"
    }}>
      {label}
      <button onClick={onRemove} style={{
        background: "none", border: "none", cursor: "pointer", padding: 0,
        color: "#7a9a5c", fontSize: "16px", lineHeight: 1, display: "flex", alignItems: "center"
      }}>×</button>
    </span>
  );
}

function RecipeCard({ recipe }) {
  const [activeTab, setActiveTab] = useState("ingredients");

  return (
    <div style={{
      background: "#fffef9", border: "1px solid #e8e0cc",
      borderRadius: "20px", overflow: "hidden",
      boxShadow: "0 8px 40px rgba(80, 60, 20, 0.12)",
      animation: "slideUp 0.5s cubic-bezier(0.22, 1, 0.36, 1)"
    }}>
      {/* Recipe Header */}
      <div style={{
        background: "linear-gradient(135deg, #2d4a1e 0%, #3d6b2a 50%, #4a7a35 100%)",
        padding: "36px 40px", position: "relative", overflow: "hidden"
      }}>
        <div style={{
          position: "absolute", top: -40, right: -40, width: 200, height: 200,
          borderRadius: "50%", background: "rgba(255,255,255,0.04)"
        }} />
        <div style={{
          position: "absolute", bottom: -20, left: "30%", width: 120, height: 120,
          borderRadius: "50%", background: "rgba(255,255,255,0.03)"
        }} />
        <div style={{
          display: "inline-block", background: "rgba(255,255,255,0.12)", backdropFilter: "blur(4px)",
          color: "#c8e6b0", fontSize: "11px", fontFamily: "'DM Sans', sans-serif",
          fontWeight: 700, letterSpacing: "2px", textTransform: "uppercase",
          padding: "6px 14px", borderRadius: "20px", marginBottom: "16px"
        }}>
          {recipe.meal_type || "Recipe"}
        </div>
        <h2 style={{
          fontFamily: "'Playfair Display', serif", fontSize: "clamp(24px, 4vw, 36px)",
          color: "#fff", margin: "0 0 12px", lineHeight: 1.2, fontWeight: 700
        }}>
          {recipe.name}
        </h2>
        <p style={{
          fontFamily: "'DM Sans', sans-serif", color: "rgba(255,255,255,0.7)",
          fontSize: "15px", margin: "0 0 24px", maxWidth: "500px", lineHeight: 1.6
        }}>
          {recipe.description}
        </p>
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
          {[
            { label: "Prep", value: recipe.prep_time },
            { label: "Cook", value: recipe.cook_time },
            { label: "Serves", value: recipe.servings },
            { label: "Difficulty", value: recipe.difficulty }
          ].map(({ label, value }) => value && (
            <div key={label} style={{ textAlign: "center" }}>
              <div style={{ color: "#a8d490", fontSize: "12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase" }}>{label}</div>
              <div style={{ color: "#fff", fontSize: "16px", fontFamily: "'Playfair Display', serif", fontWeight: 600 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid #e8e0cc", padding: "0 40px" }}>
        {["ingredients", "instructions", "tips"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            background: "none", border: "none", cursor: "pointer",
            padding: "16px 20px", fontFamily: "'DM Sans', sans-serif",
            fontSize: "14px", fontWeight: 600, letterSpacing: "0.5px",
            textTransform: "capitalize", transition: "all 0.2s",
            color: activeTab === tab ? "#3d5c2a" : "#999",
            borderBottom: activeTab === tab ? "2px solid #3d5c2a" : "2px solid transparent",
            marginBottom: "-1px"
          }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: "32px 40px" }}>
        {activeTab === "ingredients" && (
          <div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#999", marginBottom: "20px", fontStyle: "italic" }}>
              ✦ Items you already have are marked in green
            </p>
            <div style={{ display: "grid", gap: "10px" }}>
              {recipe.ingredients?.map((ing, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "12px 16px", borderRadius: "12px",
                  background: ing.have ? "rgba(94, 122, 75, 0.08)" : "rgba(0,0,0,0.02)",
                  border: `1px solid ${ing.have ? "rgba(94, 122, 75, 0.2)" : "#f0ebe0"}`
                }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                    background: ing.have ? "#5e7a4b" : "#d4c9a8"
                  }} />
                  <span style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: "15px",
                    color: ing.have ? "#3d5c2a" : "#666", flex: 1
                  }}>
                    {ing.amount && <strong style={{ color: ing.have ? "#2d4a1e" : "#444" }}>{ing.amount} </strong>}
                    {ing.name}
                  </span>
                  {ing.have && <span style={{ fontSize: "11px", color: "#7a9a5c", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: "1px" }}>IN PANTRY</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "instructions" && (
          <div style={{ display: "grid", gap: "20px" }}>
            {recipe.instructions?.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: "20px", alignItems: "flex-start" }}>
                <span style={{
                  width: 36, height: 36, borderRadius: "50%", background: "#2d4a1e",
                  color: "#fff", fontFamily: "'Playfair Display', serif", fontWeight: 700,
                  fontSize: "15px", display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, marginTop: "2px"
                }}>{i + 1}</span>
                <p style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: "15px", lineHeight: 1.7,
                  color: "#444", margin: 0, paddingTop: "8px"
                }}>{step}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "tips" && (
          <div style={{ display: "grid", gap: "16px" }}>
            {recipe.tips?.length > 0 ? recipe.tips.map((tip, i) => (
              <div key={i} style={{
                padding: "16px 20px", borderRadius: "12px",
                background: "linear-gradient(135deg, rgba(94,122,75,0.06), rgba(94,122,75,0.02))",
                border: "1px solid rgba(94,122,75,0.15)",
                display: "flex", gap: "14px", alignItems: "flex-start"
              }}>
                <span style={{ fontSize: "20px", flexShrink: 0 }}>💡</span>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", color: "#555", margin: 0, lineHeight: 1.6 }}>{tip}</p>
              </div>
            )) : (
              <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#999", fontSize: "15px" }}>No tips for this recipe.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PantryToPlate() {
  const [ingredients, setIngredients] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [dietary, setDietary] = useState("None");
  const [mealType, setMealType] = useState("Any");
  const [cookTime, setCookTime] = useState("Any");
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef();

  const addIngredient = (val) => {
    const cleaned = val.trim().toLowerCase();
    if (cleaned && !ingredients.includes(cleaned)) {
      setIngredients(prev => [...prev, cleaned]);
    }
    setInputValue("");
    setShowSuggestions(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addIngredient(inputValue);
    } else if (e.key === "Backspace" && inputValue === "" && ingredients.length > 0) {
      setIngredients(prev => prev.slice(0, -1));
    }
  };

  const filteredSuggestions = INGREDIENT_SUGGESTIONS.filter(s =>
    inputValue.length > 0 && s.startsWith(inputValue.toLowerCase()) && !ingredients.includes(s)
  );

  const generateRecipes = async () => {
    if (ingredients.length < 2) {
      setError("Add at least 2 ingredients to get started.");
      return;
    }
    setError("");
    setLoading(true);
    setRecipes([]);

    const prompt = `You are a world-class chef and recipe developer. Generate 2 creative, delicious recipes based on these available ingredients.

Available ingredients: ${ingredients.join(", ")}
Dietary preference: ${dietary}
Meal type: ${mealType}
Target cook time: ${cookTime}

CRITICAL RULES:
1. Recipes MUST be primarily built around the listed ingredients
2. You may suggest a few common pantry staples (salt, pepper, water, basic oil) as additional items
3. Do NOT suggest recipes that require many ingredients the person doesn't have
4. Be realistic and practical

Return ONLY a JSON array with exactly 2 recipe objects. Each object must have:
{
  "name": "Recipe Name",
  "description": "One enticing sentence description",
  "meal_type": "Breakfast/Lunch/Dinner/etc",
  "prep_time": "10 min",
  "cook_time": "20 min",
  "servings": "2",
  "difficulty": "Easy/Medium/Hard",
  "ingredients": [
    { "name": "ingredient name", "amount": "1 cup", "have": true/false }
  ],
  "instructions": ["Step 1...", "Step 2...", "Step 3..."],
  "tips": ["Tip 1...", "Tip 2..."]
}

Mark "have": true for ingredients from the provided list, false for any additional items needed.
Return ONLY the JSON array, no markdown, no explanation.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });

      const data = await response.json();
      const text = data.content?.map(c => c.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setRecipes(parsed);
    } catch (err) {
      setError("Something went wrong generating recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        body {
          background: #f5f0e8;
          min-height: 100vh;
        }

        @keyframes tagPop {
          from { transform: scale(0.7); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        .filter-pill {
          cursor: pointer;
          padding: 8px 16px;
          border-radius: 20px;
          border: 1.5px solid transparent;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.2s;
          background: rgba(255,255,255,0.6);
          color: #888;
        }
        .filter-pill:hover {
          border-color: rgba(94, 122, 75, 0.4);
          color: #3d5c2a;
          background: rgba(94, 122, 75, 0.05);
        }
        .filter-pill.active {
          background: #2d4a1e;
          color: #fff;
          border-color: #2d4a1e;
        }

        .cook-btn {
          width: 100%;
          padding: 18px;
          background: linear-gradient(135deg, #2d4a1e, #4a7a35);
          color: #fff;
          border: none;
          border-radius: 16px;
          font-family: 'Playfair Display', serif;
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          letter-spacing: 0.3px;
          position: relative;
          overflow: hidden;
        }
        .cook-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 30px rgba(45, 74, 30, 0.35);
        }
        .cook-btn:active:not(:disabled) { transform: translateY(0); }
        .cook-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .suggestion-item:hover { background: rgba(94,122,75,0.08); }

        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #c8b89a; border-radius: 3px; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #f0ebe0 0%, #e8f0df 40%, #f5f0e8 100%)",
        fontFamily: "'DM Sans', sans-serif"
      }}>
        {/* Decorative background blobs */}
        <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
          <div style={{ position: "absolute", top: "-10%", right: "5%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(94,122,75,0.08) 0%, transparent 70%)" }} />
          <div style={{ position: "absolute", bottom: "10%", left: "-5%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(200, 160, 80, 0.06) 0%, transparent 70%)" }} />
        </div>

        <div style={{ maxWidth: 680, margin: "0 auto", padding: "60px 20px 100px", position: "relative", zIndex: 1 }}>

          {/* Hero Header */}
          <div style={{ textAlign: "center", marginBottom: "52px", animation: "fadeIn 0.6s ease" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              background: "rgba(94,122,75,0.1)", border: "1px solid rgba(94,122,75,0.2)",
              borderRadius: "20px", padding: "8px 18px", marginBottom: "24px",
              animation: "float 3s ease-in-out infinite"
            }}>
              <span style={{ fontSize: "18px" }}>🌿</span>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", fontWeight: 600, color: "#4a6b35", letterSpacing: "1px", textTransform: "uppercase" }}>AI-Powered Cooking</span>
            </div>

            <h1 style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(42px, 8vw, 64px)",
              color: "#1a2e10",
              lineHeight: 1.05,
              fontWeight: 700,
              marginBottom: "16px",
              letterSpacing: "-1px"
            }}>
              Pantry<em style={{ color: "#5e7a4b", fontStyle: "italic" }}> to </em>Plate
            </h1>

            <p style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: "17px",
              color: "#7a7060", maxWidth: "420px", margin: "0 auto", lineHeight: 1.7
            }}>
              Tell us what's in your fridge. We'll tell you what's for dinner.
            </p>
          </div>

          {/* Main Card */}
          <div style={{
            background: "rgba(255,255,255,0.75)", backdropFilter: "blur(20px)",
            borderRadius: "24px", padding: "36px", marginBottom: "32px",
            border: "1px solid rgba(255,255,255,0.9)",
            boxShadow: "0 4px 40px rgba(60,80,30,0.08), 0 1px 0 rgba(255,255,255,0.8) inset"
          }}>
            {/* Ingredient Input */}
            <label style={{
              display: "block", fontFamily: "'Playfair Display', serif",
              fontSize: "15px", fontWeight: 600, color: "#2d4a1e",
              marginBottom: "12px", letterSpacing: "0.2px"
            }}>
              What do you have? <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "#999", fontSize: "13px" }}>— type & press Enter</span>
            </label>

            <div style={{
              border: "1.5px solid", borderColor: showSuggestions ? "#5e7a4b" : "#e0d8c8",
              borderRadius: "14px", padding: "12px 14px",
              background: "#fffef9", transition: "border-color 0.2s",
              minHeight: "54px", cursor: "text",
              display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center"
            }} onClick={() => inputRef.current?.focus()}>
              {ingredients.map(ing => (
                <Tag key={ing} label={ing} onRemove={() => setIngredients(prev => prev.filter(i => i !== ing))} />
              ))}
              <div style={{ position: "relative", flex: 1, minWidth: "120px" }}>
                <input
                  ref={inputRef}
                  value={inputValue}
                  onChange={e => { setInputValue(e.target.value); setShowSuggestions(true); }}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  placeholder={ingredients.length === 0 ? "eggs, garlic, pasta..." : "add more..."}
                  style={{
                    border: "none", outline: "none", background: "transparent",
                    fontFamily: "'DM Sans', sans-serif", fontSize: "15px", color: "#333",
                    width: "100%", padding: "4px 0"
                  }}
                />
                {/* Suggestions */}
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <div style={{
                    position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0,
                    background: "#fff", borderRadius: "10px", border: "1px solid #e8e0cc",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.1)", zIndex: 10, overflow: "hidden"
                  }}>
                    {filteredSuggestions.slice(0, 5).map(s => (
                      <div key={s} className="suggestion-item" onMouseDown={() => addIngredient(s)} style={{
                        padding: "10px 14px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                        fontSize: "14px", color: "#444", transition: "background 0.1s"
                      }}>
                        {s}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {ingredients.length > 0 && (
              <button onClick={() => setIngredients([])} style={{
                marginTop: "8px", background: "none", border: "none", cursor: "pointer",
                fontSize: "12px", color: "#bbb", fontFamily: "'DM Sans', sans-serif",
                padding: "4px 0", transition: "color 0.2s"
              }}>
                Clear all
              </button>
            )}

            {/* Filters */}
            <div style={{ marginTop: "28px", display: "grid", gap: "20px" }}>
              {[
                { label: "Dietary", options: DIETARY, value: dietary, setter: setDietary },
                { label: "Meal Type", options: MEALS, value: mealType, setter: setMealType },
                { label: "Cook Time", options: TIMES, value: cookTime, setter: setCookTime }
              ].map(({ label, options, value, setter }) => (
                <div key={label}>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "12px", fontWeight: 700, color: "#aaa", letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: "10px" }}>{label}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {options.map(opt => (
                      <button key={opt} className={`filter-pill ${value === opt ? "active" : ""}`} onClick={() => setter(opt)}>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div style={{
                marginTop: "20px", padding: "12px 16px", borderRadius: "10px",
                background: "rgba(200, 60, 30, 0.06)", border: "1px solid rgba(200,60,30,0.15)",
                color: "#c03820", fontFamily: "'DM Sans', sans-serif", fontSize: "14px"
              }}>
                {error}
              </div>
            )}

            {/* CTA Button */}
            <div style={{ marginTop: "28px" }}>
              <button className="cook-btn" onClick={generateRecipes} disabled={loading}>
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px" }}>
                    <span style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
                    Crafting your recipes...
                  </span>
                ) : `✦ Generate Recipes from ${ingredients.length} ingredient${ingredients.length !== 1 ? "s" : ""}`}
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div style={{ textAlign: "center", padding: "40px", animation: "fadeIn 0.3s ease" }}>
              <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", color: "#5e7a4b", fontStyle: "italic", animation: "pulse 1.5s ease-in-out infinite" }}>
                A chef is thinking...
              </p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#bbb", fontSize: "14px", marginTop: "8px" }}>
                Finding the best recipes for your pantry
              </p>
            </div>
          )}

          {/* Recipes */}
          {recipes.length > 0 && (
            <div style={{ display: "grid", gap: "24px", animation: "fadeIn 0.4s ease" }}>
              <div style={{ textAlign: "center", marginBottom: "8px" }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", color: "#1a2e10" }}>
                  Here's what you can make
                </h2>
                <p style={{ fontFamily: "'DM Sans', sans-serif", color: "#999", fontSize: "14px", marginTop: "6px" }}>
                  Based on your {ingredients.length} ingredient{ingredients.length !== 1 ? "s" : ""}
                </p>
              </div>
              {recipes.map((recipe, i) => (
                <RecipeCard key={i} recipe={recipe} />
              ))}

              <button onClick={generateRecipes} style={{
                background: "transparent", border: "1.5px solid #c8b89a",
                borderRadius: "14px", padding: "14px", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", fontSize: "15px", color: "#8a7a5a",
                fontWeight: 500, transition: "all 0.2s"
              }}>
                ↺ Generate Different Recipes
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && recipes.length === 0 && ingredients.length === 0 && (
            <div style={{ textAlign: "center", padding: "20px 0 40px", opacity: 0.6 }}>
              <p style={{ fontSize: "40px", marginBottom: "12px" }}>🥕 🧅 🍋</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "15px", color: "#aaa" }}>
                Add your ingredients above and let the magic happen
              </p>
            </div>
          )}

          {/* Footer */}
          <div style={{ textAlign: "center", marginTop: "60px", opacity: 0.4 }}>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "13px", color: "#888" }}>
              Pantry to Plate · Powered by Claude AI
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

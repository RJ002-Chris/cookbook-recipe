import { useState, useRef } from "react";
import "./App.css";

const DIETARY    = ["None", "Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free", "Keto", "Paleo"];
const MEALS      = ["Any", "Breakfast", "Lunch", "Dinner", "Snack", "Dessert"];
const TIMES      = ["Any", "Under 15 min", "Under 30 min", "Under 1 hour", "1+ hours"];

const SUGGESTIONS = [
  "eggs", "butter", "garlic", "onion", "olive oil", "pasta", "rice", "chicken",
  "tomatoes", "cheese", "flour", "milk", "lemon", "potatoes", "spinach", "salmon",
];

/* ─────────────────────────────────────────
   Sub-components
───────────────────────────────────────── */

function Tag({ label, onRemove }) {
  return (
    <span className="tag">
      {label}
      <button className="tag-remove" onClick={onRemove}>×</button>
    </span>
  );
}

function RecipeCard({ recipe }) {
  const [activeTab, setActiveTab] = useState("ingredients");

  return (
    <div className="recipe-card">

      {/* ── Header ── */}
      <div className="recipe-header">
        <div className="recipe-header-blob-1" />
        <div className="recipe-header-blob-2" />
        <div className="recipe-badge">{recipe.meal_type || "Recipe"}</div>
        <h2 className="recipe-name">{recipe.name}</h2>
        <p className="recipe-description">{recipe.description}</p>
        <div className="recipe-stats">
          {[
            { label: "Prep",       value: recipe.prep_time },
            { label: "Cook",       value: recipe.cook_time },
            { label: "Serves",     value: recipe.servings  },
            { label: "Difficulty", value: recipe.difficulty },
          ].map(({ label, value }) =>
            value && (
              <div key={label} className="recipe-stat">
                <div className="recipe-stat-label">{label}</div>
                <div className="recipe-stat-value">{value}</div>
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="recipe-tabs">
        {["ingredients", "instructions", "tips"].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Tab Content ── */}
      <div className="tab-content">

        {activeTab === "ingredients" && (
          <>
            <p className="ingredients-hint">✦ Items you already have are marked in green</p>
            <div className="ingredient-list">
              {recipe.ingredients?.map((ing, i) => (
                <div key={i} className={`ingredient-row ${ing.have ? "in-pantry" : "not-in-pantry"}`}>
                  <span className={`ingredient-dot ${ing.have ? "have" : "need"}`} />
                  <span className={`ingredient-name ${ing.have ? "have" : "need"}`}>
                    {ing.amount && (
                      <strong className={`ingredient-amount ${ing.have ? "have" : "need"}`}>
                        {ing.amount}{" "}
                      </strong>
                    )}
                    {ing.name}
                  </span>
                  {ing.have && <span className="pantry-badge">IN PANTRY</span>}
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === "instructions" && (
          <div className="instructions-list">
            {recipe.instructions?.map((step, i) => (
              <div key={i} className="instruction-row">
                <span className="step-number">{i + 1}</span>
                <p className="step-text">{step}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "tips" && (
          <div className="tips-list">
            {recipe.tips?.length > 0 ? (
              recipe.tips.map((tip, i) => (
                <div key={i} className="tip-row">
                  <span className="tip-icon">💡</span>
                  <p className="tip-text">{tip}</p>
                </div>
              ))
            ) : (
              <p className="no-tips">No tips for this recipe.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   Main App
───────────────────────────────────────── */

export default function App() {
  const [ingredients, setIngredients] = useState([]);
  const [inputValue,  setInputValue]  = useState("");
  const [focused,     setFocused]     = useState(false);
  const [dietary,     setDietary]     = useState("None");
  const [mealType,    setMealType]    = useState("Any");
  const [cookTime,    setCookTime]    = useState("Any");
  const [loading,     setLoading]     = useState(false);
  const [recipes,     setRecipes]     = useState([]);
  const [error,       setError]       = useState("");
  const inputRef = useRef();

  /* ── Ingredient helpers ── */
  const addIngredient = (val) => {
    const cleaned = val.trim().toLowerCase();
    if (cleaned && !ingredients.includes(cleaned)) {
      setIngredients((prev) => [...prev, cleaned]);
    }
    setInputValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addIngredient(inputValue);
    } else if (e.key === "Backspace" && inputValue === "" && ingredients.length > 0) {
      setIngredients((prev) => prev.slice(0, -1));
    }
  };

  const filteredSuggestions = SUGGESTIONS.filter(
    (s) =>
      inputValue.length > 0 &&
      s.startsWith(inputValue.toLowerCase()) &&
      !ingredients.includes(s)
  );

  /* ── AI recipe generation ── */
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
1. Recipes MUST be primarily built around the listed ingredients.
2. You may suggest a few common pantry staples (salt, pepper, water, basic oil) as additional items.
3. Do NOT suggest recipes that require many ingredients the person doesn't have.
4. Be realistic and practical.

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
    { "name": "ingredient name", "amount": "1 cup", "have": true }
  ],
  "instructions": ["Step 1...", "Step 2..."],
  "tips": ["Tip 1...", "Tip 2..."]
}

Mark "have": true for ingredients from the provided list, false for any additional items needed.
Return ONLY the JSON array — no markdown, no explanation.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data  = await response.json();
      const text  = data.content?.map((c) => c.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      setRecipes(JSON.parse(clean));
    } catch {
      setError("Something went wrong generating recipes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Render ── */
  return (
    <div className="app">

      {/* Background blobs */}
      <div className="bg-blobs">
        <div className="bg-blob-1" />
        <div className="bg-blob-2" />
      </div>

      <div className="page-container">

        {/* ── Hero ── */}
        <header className="hero">
          <div className="hero-badge">
            <span>🌿</span>
            <span>AI-Powered Cooking</span>
          </div>
          <h1 className="hero-title">
            Pantry<em> to </em>Plate
          </h1>
          <p className="hero-subtitle">
            Tell us what's in your fridge. We'll tell you what's for dinner.
          </p>
        </header>

        {/* ── Main Card ── */}
        <main className="main-card">

          {/* Ingredient Input */}
          <label className="input-label">
            What do you have? <span>— type &amp; press Enter</span>
          </label>

          <div
            className={`ingredient-box ${focused ? "focused" : ""}`}
            onClick={() => inputRef.current?.focus()}
          >
            {ingredients.map((ing) => (
              <Tag
                key={ing}
                label={ing}
                onRemove={() => setIngredients((prev) => prev.filter((i) => i !== ing))}
              />
            ))}

            <div className="input-wrapper">
              <input
                ref={inputRef}
                className="ingredient-input"
                value={inputValue}
                placeholder={ingredients.length === 0 ? "eggs, garlic, pasta..." : "add more..."}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => { setFocused(false); }}
              />

              {/* Autocomplete */}
              {focused && filteredSuggestions.length > 0 && (
                <div className="suggestions">
                  {filteredSuggestions.slice(0, 5).map((s) => (
                    <div
                      key={s}
                      className="suggestion-item"
                      onMouseDown={() => addIngredient(s)}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {ingredients.length > 0 && (
            <button className="clear-btn" onClick={() => setIngredients([])}>
              Clear all
            </button>
          )}

          {/* Filters */}
          <div className="filters">
            {[
              { label: "Dietary",   options: DIETARY, value: dietary,   setter: setDietary  },
              { label: "Meal Type", options: MEALS,   value: mealType,  setter: setMealType },
              { label: "Cook Time", options: TIMES,   value: cookTime,  setter: setCookTime  },
            ].map(({ label, options, value, setter }) => (
              <div key={label}>
                <p className="filter-label">{label}</p>
                <div className="filter-pills">
                  {options.map((opt) => (
                    <button
                      key={opt}
                      className={`filter-pill ${value === opt ? "active" : ""}`}
                      onClick={() => setter(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Error */}
          {error && <div className="error-box">{error}</div>}

          {/* CTA */}
          <button className="cook-btn" onClick={generateRecipes} disabled={loading}>
            {loading ? (
              <span className="cook-btn-inner">
                <span className="spinner" />
                Crafting your recipes...
              </span>
            ) : (
              `✦ Generate Recipes from ${ingredients.length} ingredient${ingredients.length !== 1 ? "s" : ""}`
            )}
          </button>
        </main>

        {/* ── Loading ── */}
        {loading && (
          <div className="loading-state">
            <p className="loading-title">A chef is thinking...</p>
            <p className="loading-subtitle">Finding the best recipes for your pantry</p>
          </div>
        )}

        {/* ── Recipes ── */}
        {recipes.length > 0 && (
          <div className="recipes-section">
            <div className="recipes-header">
              <h2 className="recipes-title">Here's what you can make</h2>
              <p className="recipes-meta">
                Based on your {ingredients.length} ingredient{ingredients.length !== 1 ? "s" : ""}
              </p>
            </div>

            {recipes.map((recipe, i) => (
              <RecipeCard key={i} recipe={recipe} />
            ))}

            <button className="regenerate-btn" onClick={generateRecipes}>
              ↺ Generate Different Recipes
            </button>
          </div>
        )}

        {/* ── Empty State ── */}
        {!loading && recipes.length === 0 && ingredients.length === 0 && (
          <div className="empty-state">
            <p className="empty-state-emoji">🥕 🧅 🍋</p>
            <p>Add your ingredients above and let the magic happen</p>
          </div>
        )}

        {/* ── Footer ── */}
        <footer className="footer">
          <p>Pantry to Plate · Powered by Claude AI</p>
        </footer>

      </div>
    </div>
  );
}

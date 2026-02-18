import { useEffect, useState } from "react";
import StarRating from "./components/StarRating";
import axios from "axios";
import "./App.css";

function App() {
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [avgRating, setAvgRating] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("rating_desc"); // default highest first
  const [maxTime, setMaxTime] = useState("");

  useEffect(() => {
    fetchRecipes();
  }, [page, limit, search, sort, maxTime]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `http://localhost:8000/api/recipes?page=${page}&limit=${limit}&search=${search}&sort=${sort}&maxTime=${maxTime}`
      );

      setRecipes(res.data.data);
      setTotal(res.data.total);

      if (res.data.data.length > 0) {
        const avg =
          res.data.data.reduce(
            (sum, r) => sum + (Number(r.rating) || 0),
            0
          ) / res.data.data.length;

        setAvgRating(avg.toFixed(2));
      } else {
        setAvgRating(0);
      }
    } catch (err) {
      console.error("Error fetching recipes:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={darkMode ? "app dark" : "app"}>

      {/* HEADER */}
      <header className="header">
        <h1>Southern Recipe Dashboard</h1>
        <p className="subtitle">
          Explore and analyze {total} curated recipes
        </p>
      </header>

      <div className="container">

        {loading && <p className="loading">Loading recipes...</p>}

        {/* STATS + FILTERS */}
        <div className="stats-wrapper">

          <div className="stats">
            <div className="stat-card">
              <h3>Total Recipes</h3>
              <p>{total}</p>
            </div>

            <div className="stat-card">
  <h3>Average Rating</h3>
  <p>
    {avgRating}
    <span className="page-label"> (This Page)</span>
  </p>
</div>

          </div>

          <div className="filter-section">

  <div className="filter-group">
    <input
      type="text"
      placeholder="🔍 Search recipes..."
      value={search}
      onChange={(e) => {
        setPage(1);
        setSearch(e.target.value);
      }}
    />
  </div>

  <div className="filter-group">
    <select
      value={sort}
      onChange={(e) => {
        setPage(1);
        setSort(e.target.value);
      }}
    >
      <option value="rating_desc">⭐ Highest Rating</option>
      <option value="rating_asc">⬇ Lowest Rating</option>
    </select>
  </div>

  <div className="filter-group">
    <select
      value={maxTime}
      onChange={(e) => {
        setPage(1);
        setMaxTime(e.target.value);
      }}
    >
      <option value="">⏱ Cooking Time</option>
      <option value="30">Under 30 mins</option>
      <option value="60">Under 60 mins</option>
    </select>
  </div>

  <button
    className="theme-toggle"
    onClick={() => setDarkMode(!darkMode)}
  >
    {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
  </button>

</div>

        </div>

        {/* RECIPE GRID */}
        <div className="recipe-grid">
          {recipes.map((recipe) => (
            <div
  key={recipe.id}
  className={`recipe-card ${
    selectedRecipe?.id === recipe.id ? "active-card" : ""
  }`}
  onClick={() => setSelectedRecipe(recipe)}
>

              <h3 className="recipe-title">{recipe.title}</h3>

              <p className="recipe-cuisine">{recipe.cuisine}</p>

              <div className="card-rating">
                <StarRating rating={recipe.rating} />
              </div>

              <div className="card-info">
                <span>⏱ {recipe.total_time} minutes</span>
                <span>🍽 {recipe.serves}</span>
              </div>
            </div>
          ))}
        </div>

        {/* PAGINATION */}
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Prev
          </button>

          <span>Page {page}</span>

          <button
            disabled={page * limit >= total}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>

          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value={15}>15</option>
            <option value={25}>25</option>
            <option value={35}>35</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      {/* MODAL */}
      {selectedRecipe && (
        <>
          <div
            className="overlay"
            onClick={() => setSelectedRecipe(null)}
          />

          <div className="modal">

            <button
              className="close-btn"
              onClick={() => setSelectedRecipe(null)}
            >
              ✕
            </button>

            <div className="modal-top">
              <h2>{selectedRecipe.title}</h2>

              <div className="rating-badge">
              <div className="stars">
              <StarRating rating={selectedRecipe.rating} />
              </div>
              <span>{selectedRecipe.rating}</span>
            </div>


            </div>

            <p className="modal-cuisine">
              {selectedRecipe.cuisine}
            </p>

            <div className="divider" />

            <div className="modal-info-grid">

              <div className="info-box prep">
                <span className="info-label">
                  Prep Time ⏱ :
                </span>
                <span>
                  {selectedRecipe.prep_time
                    ? `${selectedRecipe.prep_time} minutes`
                    : "N/A"}
                </span>
              </div>

              <div className="info-box cook">
                <span className="info-label">
                  Cook Time 🔥 :
                </span>
                <span>
                  {selectedRecipe.cook_time
                    ? `${selectedRecipe.cook_time} minutes`
                    : "N/A"}
                </span>
              </div>

              <div className="info-box total">
                <span className="info-label">
                  Total Time ⌛ :
                </span>
                <span>
                  {selectedRecipe.total_time
                    ? `${selectedRecipe.total_time} minutes`
                    : "N/A"}
                </span>
              </div>

              <div className="info-box serves">
                <span className="info-label">
                  Serves 🍽 :
                </span>
                <span>{selectedRecipe.serves}</span>
              </div>

            </div>

            <div className="modal-description">
              <h4>Recipe Description</h4>
              <p>{selectedRecipe.description}</p>
            </div>

          </div>
        </>
      )}

    </div>
  );
}

export default App;

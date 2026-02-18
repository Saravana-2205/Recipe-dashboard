const fs = require("fs");
const pool = require("./db");

async function insertData() {
  try {
    const rawData = fs.readFileSync("recipes.json");
    const recipes = JSON.parse(rawData);

    for (let key in recipes) {
      const recipe = recipes[key];

      await pool.query(
        `INSERT INTO recipes 
        (cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          recipe.cuisine || null,
          recipe.title || null,
          recipe.rating || null,
          recipe.prep_time || null,
          recipe.cook_time || null,
          recipe.total_time || null,
          recipe.description || null,
          recipe.nutrients || null,
          recipe.serves || null
        ]
      );
    }

    console.log("✅ Data inserted successfully!");
    process.exit();
  } catch (err) {
    console.error("❌ Error inserting data:", err);
    process.exit(1);
  }
}

insertData();

const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

function parseFilter(value) {
  if (value.startsWith(">="))
    return { operator: ">=", val: value.slice(2) };
  if (value.startsWith("<="))
    return { operator: "<=", val: value.slice(2) };
  if (value.startsWith(">"))
    return { operator: ">", val: value.slice(1) };
  if (value.startsWith("<"))
    return { operator: "<", val: value.slice(1) };

  return { operator: "=", val: value };
}


app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Recipe API Running");
});

app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/recipes", async (req, res) => {
  const {
    page = 1,
    limit = 15,
    search = "",
    sort = "",
    maxTime = ""
  } = req.query;

  const offset = (page - 1) * limit;

  let whereConditions = [];
  let values = [];
  let index = 1;

  if (search) {
    whereConditions.push(`LOWER(title) LIKE LOWER($${index})`);
    values.push(`%${search}%`);
    index++;
  }

  if (maxTime) {
    whereConditions.push(`total_time <= $${index}`);
    values.push(maxTime);
    index++;
  }

  let whereClause =
    whereConditions.length > 0
      ? `WHERE ${whereConditions.join(" AND ")}`
      : "";

  let orderClause = "";

if (sort === "rating_asc") {
  orderClause = "ORDER BY rating ASC NULLS LAST";
} else {
  orderClause = "ORDER BY rating DESC NULLS LAST";
}



  try {
    const dataQuery = `
      SELECT *
      FROM recipes
      ${whereClause}
      ${orderClause}
      LIMIT $${index} OFFSET $${index + 1}
    `;

    const countQuery = `
      SELECT COUNT(*) FROM recipes ${whereClause}
    `;

    const dataResult = await pool.query(dataQuery, [
      ...values,
      limit,
      offset
    ]);

    const countResult = await pool.query(countQuery, values);

    res.json({
      total: Number(countResult.rows[0].count),
      data: dataResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


app.get("/api/recipes/search", async (req, res) => {
  let query = "SELECT * FROM recipes WHERE 1=1";
  let values = [];
  let index = 1;

  try {
    if (req.query.title) {
      query += ` AND title ILIKE $${index++}`;
      values.push(`%${req.query.title}%`);
    }

    if (req.query.cuisine) {
      query += ` AND cuisine ILIKE $${index++}`;
      values.push(`%${req.query.cuisine}%`);
    }

    if (req.query.rating) {
      const { operator, val } = parseFilter(req.query.rating);
      query += ` AND rating ${operator} $${index++}`;
      values.push(val);
    }

    if (req.query.total_time) {
      const { operator, val } = parseFilter(req.query.total_time);
      query += ` AND total_time ${operator} $${index++}`;
      values.push(val);
    }

    const result = await pool.query(query, values);

    res.json({
      count: result.rows.length,
      data: result.rows,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



const PORT = 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

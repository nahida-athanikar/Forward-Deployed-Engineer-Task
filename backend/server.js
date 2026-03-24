const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { buildGraph } = require("./graph/graphBuilder");

const app = express();
app.use(cors());
app.use(express.json());

let graph = buildGraph();

app.get("/graph", (req, res) => {
  res.json(graph);
});

app.post("/query", async (req, res) => {
  const { query } = req.body;

  // Guardrail
  if (!query.toLowerCase().includes("order") &&
      !query.toLowerCase().includes("invoice")) {
    return res.json({
      answer: "This system only answers dataset-related queries."
    });
  }

  // Simple logic (we will upgrade later)
  if (query.includes("unpaid")) {
    const unpaid = graph.nodes.filter(n =>
      n.label === "Invoice" && !graph.edges.some(e => e.from === n.id)
    );

    return res.json({ answer: unpaid });
  }

  res.json({ answer: "Query not understood yet." });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
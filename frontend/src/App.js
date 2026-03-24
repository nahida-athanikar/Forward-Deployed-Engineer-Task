import React, { useEffect, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import axios from "axios";

function App() {
  const [graph, setGraph] = useState({ nodes: [], links: [] });
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    axios.get("http://localhost:5000/graph")
      .then(res => {
        setGraph({
          nodes: res.data.nodes,
          links: res.data.edges.map(e => ({
            source: e.from,
            target: e.to
          }))
        });
      });
  }, []);

  const handleQuery = async () => {
    const res = await axios.post("http://localhost:5000/query", { query });
    setAnswer(JSON.stringify(res.data.answer, null, 2));
  };

  return (
    <div>
      <h2>Graph System</h2>

      <ForceGraph2D
        graphData={graph}
        width={window.innerWidth}
        height={window.innerHeight}
        nodeAutoColorBy="label"
        linkDirectionalParticles={2}
      />

      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Ask question..."
      />

      <button onClick={handleQuery}>Ask</button>

      <pre>{answer}</pre>
    </div>
  );
}

export default App;
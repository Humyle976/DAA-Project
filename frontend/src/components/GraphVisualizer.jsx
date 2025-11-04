import React, { useEffect, useState, useRef } from "react";
import ForceGraph2D from "react-force-graph-2d";
import axios from "axios";

export default function GraphVisualizer() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [source, setSource] = useState("");
  const [destination, setDestination] = useState("");
  const [path, setPath] = useState([]);
  const [sum, setSum] = useState(0);
  const graphRef = useRef();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [nodesRes, edgesRes] = await Promise.all([
          axios.get("http://localhost:5000/api/nodes"),
          axios.get("http://localhost:5000/api/edges"),
        ]);

        setNodes(nodesRes.data.nodes);
        setEdges(edgesRes.data.edges);

        const formatted = {
          nodes: nodesRes.data.nodes.map(n => ({
            id: n._id,
            name: n.name,
            key: n.key,
          })),
          links: edgesRes.data.edges.map(e => ({
            source: e.from._id || e.from,
            target: e.to._id || e.to,
            weight: e.weight,
          })),
        };
        setGraphData(formatted);
      } catch (err) {
        console.error("Failed to fetch graph:", err);
      }
    };
    fetchData();
  }, []);

  const handleFindPath = async () => {
    console.log(source,destination)
    if (!source || !destination) return alert("Select both source and destination");
    try {
      const res = await axios.post("http://localhost:5000/api/path", { source, destination });
      setPath(res.data.path.map(p => p._id));
      setSum(res.data.totalWeight);
    } catch (err) {
      console.error(err);
      alert("Failed to find path");
    }
  };

  console.log(nodes);

  return (
    <div className="w-screen h-screen flex flex-col bg-gray-50">
      <div className="flex justify-center items-center gap-4 bg-white shadow-md py-3 px-6">
        <h1 className="text-xl font-semibold">NED Campus Graph</h1>

        <select
          className="border px-3 py-1 rounded"
          value={source}
          onChange={e => setSource(e.target.value)}
        >
          <option value="">Select Source</option>
          {nodes.map(n => (
            <option key={n._id} value={n._id}>
              {n.name}
            </option>
          ))}
        </select>

        <select
          className="border px-3 py-1 rounded"
          value={destination}
          onChange={e => setDestination(e.target.value)}
        >
          <option value="">Select Destination</option>
          {nodes.map(n => (
            <option key={n._id} value={n._id}>
              {n.name}
            </option>
          ))}
        </select>

        <button
          onClick={handleFindPath}
          className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition"
        >
          Find Path
        </button>
        <div>
            <div>
                Cost: {sum}
            </div>
        </div>
      </div>

      {/* Full-screen Graph */}
      <div className="flex-1">
        <ForceGraph2D
          ref={graphRef}
          graphData={graphData}
          width={window.innerWidth}
          height={window.innerHeight - 60}
          nodeAutoColorBy="group"
          nodeCanvasObject={(node, ctx, globalScale) => {
            const label = node.name;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            ctx.fillStyle = path.includes(node.id) ? "red" : "black";
            ctx.beginPath();
            ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI, false);
            ctx.fill();
            ctx.fillStyle = "blue";
            ctx.fillText(label, node.x + 8, node.y + 3);
          }}
          linkColor={link =>
            path.includes(link.source.id) && path.includes(link.target.id)
              ? "red"
              : "gray"
          }
          linkDirectionalArrowLength={4}
          linkDirectionalArrowRelPos={1}
          linkLabel={link => `Weight: ${link.weight}`}
        />
      </div>
    </div>
  );
}

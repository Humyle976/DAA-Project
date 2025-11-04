const NodeModel = require("../models/nodes");
const EdgeModel = require("../models/edges");
const { dijkstra } = require("../utils/Dijkstra");

async function buildGraph() {
  const nodes = await NodeModel.find().lean();
  const edges = await EdgeModel.find().lean();

  const graph = {};
  nodes.forEach((n) => (graph[n.key] = {}));

  edges.forEach((e) => {
    if (!graph[e.from]) graph[e.from] = {};
    if (!graph[e.to]) graph[e.to] = {};

    const existingForward = graph[e.from][e.to];
    if (existingForward === undefined || e.weight < existingForward)
      graph[e.from][e.to] = e.weight;

    const existingBackward = graph[e.to][e.from];
    if (existingBackward === undefined || e.weight < existingBackward)
      graph[e.to][e.from] = e.weight;
  });

  return { graph, nodes, edges };
}

async function getNodes(req, res) {
  const nodes = await NodeModel.find().lean(); 
  res.json({ nodes });
}

async function getEdges(req, res) {
  try {
    const edges = await EdgeModel.find()
      .populate("from", "name key")
      .populate("to", "name key")
      .lean();



    res.status(200).json({ edges });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch edges" });
  }
}

async function getPath(req, res) {
  try {
    
    const { source, destination } = req.body || {};
    console.log(source,destination)
    if (!source || !destination)
      return res.status(400).json({ error: "source_and_destination_required" });

    if (source === destination) {
      const node = await NodeModel.findById(source).select("name key").lean();
      return res.json({ path: [node], totalWeight: 0 });
    }

    const { graph } = await buildGraph();
    const result = dijkstra(graph, source, destination);

    if (!result.path.length || result.totalWeight === Infinity)
      return res.status(400).json({ error: "nodes_unreachable" });

    const nodes = await NodeModel.find({ _id: { $in: result.path } })
      .select("name key")
      .lean();
    const orderedPath = result.path.map(id =>
      nodes.find(n => n._id.toString() === id)
    ).filter(Boolean);

    res.json({ path: orderedPath, totalWeight: result.totalWeight });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "internal_server_error" });
  }
}


async function createNode(req,res) {
    console.log(req.body);
    const data = req.body;
    if(!data) {
        return res.status(400).json({ error: "invalid data"})
    }
    try{
    const node = await NodeModel.create({
        name: data.name,
        key: data.key,
    })

    return res.status(200).json({ data : node});
    }catch(err) {
        return res.status(400).json({"error": err});
    }
}

async function createEdge(req, res) {
  const data = req.body;

  if (!data || !data.from || !data.to || typeof data.weight !== "number") {
    return res.status(400).json({ error: "Invalid or incomplete data" });
  }

  try {
    const fromNode = await NodeModel.findOne({ key: data.from });
    const toNode = await NodeModel.findOne({ key: data.to });

    if (!fromNode || !toNode) {
      return res.status(404).json({ error: "One or both nodes not found" });
    }

    const edge = await EdgeModel.create({
      from: fromNode._id,
      to: toNode._id,
      weight: data.weight,
      name: data.name || `${fromNode.name} → ${toNode.name}`,
    });

    const populatedEdge = await edge.populate("from to");

    return res.status(201).json({ data: populatedEdge });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create edge", details: err.message });
  }
}

module.exports = {
  getNodes,
  getEdges,
  getPath,
  createNode,
  createEdge,
};

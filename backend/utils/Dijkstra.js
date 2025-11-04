function dijkstra(graph, source, destination) {
  if (!graph || typeof graph !== "object") {
    throw new Error("Invalid graph format");
  }
  if (!graph[source]) {
    throw new Error(`Source node '${source}' not found`);
  }
  if (!graph[destination]) {
    throw new Error(`Destination node '${destination}' not found`);
  }

  // Initialize distances and previous nodes
  const distances = {};
  const previous = {};
  const visited = new Set();

  // Set all distances to Infinity initially
  for (const node in graph) {
    distances[node] = Infinity;
    previous[node] = null;
  }
  distances[source] = 0;

  while (true) {
    // Find the unvisited node with the smallest tentative distance
    let current = null;
    let minDistance = Infinity;
    for (const node in distances) {
      if (!visited.has(node) && distances[node] < minDistance) {
        minDistance = distances[node];
        current = node;
      }
    }

    if (current === null) break; // No reachable nodes remain
    if (current === destination) break; // Reached destination

    visited.add(current);

    const neighbors = graph[current];
    if (neighbors && typeof neighbors === "object") {
      for (const [neighbor, weight] of Object.entries(neighbors)) {
        if (visited.has(neighbor)) continue;
        if (typeof weight !== "number" || weight < 0) continue; // Skip invalid weights

        const newDist = distances[current] + weight;
        if (newDist < distances[neighbor]) {
          distances[neighbor] = newDist;
          previous[neighbor] = current;
        }
      }
    }
  }

  // Reconstruct path
  const path = [];
  let curr = destination;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr];
  }

  if (path.length === 1 && path[0] !== source) {
    return { path: [], totalWeight: Infinity }; // unreachable
  }

  return { path, totalWeight: distances[destination] };
}

module.exports = { dijkstra };
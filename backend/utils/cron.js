const EdgeModel = require("../models/nodes");

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function randomizeWeights(intervalMs = 30000) {
  console.log(
    "starting edge weight randomizer with interval",
    intervalMs
  );
  setInterval(async () => {
    try {
      const edges = await EdgeModel.find();
      if (!edges || edges.length === 0) return;

      for (const edge of edges) {
        edge.weight = randomInt(1, 20);
        await edge.save();
      }

      console.log("randomized", edges.length, "edges");
    } catch (err) {
      console.error("error randomizing weights", err);
    }
  }, intervalMs);
}

module.exports = { randomizeWeights };

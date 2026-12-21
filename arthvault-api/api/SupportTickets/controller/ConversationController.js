// Not recovered: original file was lost. Gap-mode stubs; rebuild here.
// Exports match what the importers expect; each Express handler answers 501 until rebuilt.
const { sendNotRecovered } = require("../../../exports/NotRecovered");

async function getConversation(req, res) { return sendNotRecovered(res, "getConversation"); }
async function addMessage(req, res) { return sendNotRecovered(res, "addMessage"); }
async function addMessageWithFiles(req, res) { return sendNotRecovered(res, "addMessageWithFiles"); }

module.exports = {
  getConversation,
  addMessage,
  addMessageWithFiles,
};

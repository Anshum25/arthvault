const { sendNotRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function GetTicketSubjects(req, res) {
  try {
    const selectQuery = `
      SELECT 
       topic
      FROM ticket_questions 
    `;

    conn.query(selectQuery, (error, results) => {
      if (error) {
        console.error("Database error:", error);
        return res.status(500).json({
          error: true,
          message: "Failed to fetch ticket subjects",
        });
      }

      res.status(200).json({
        error: false,
        message: "Ticket subjects fetched successfully",
        data: results,
      });
    });
  } catch (error) {
    console.error("Get ticket subjects error:", error);
    res.status(500).json({
      error: true,
      message: "Internal server error",
    });
  }
}
/* [missing line] */
async function GetTickets(req, res) { return sendNotRecovered(res, "GetTickets"); }

module.exports = { GetTickets, GetTicketSubjects };

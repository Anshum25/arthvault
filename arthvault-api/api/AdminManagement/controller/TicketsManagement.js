const { sendNotRecovered } = require("../../../exports/NotRecovered");
const { conn } = require("../../../connection/index");

async function GetAllTickets(req, res) { return sendNotRecovered(res, "GetAllTickets"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function UpdateTicketStatus(req, res) {
  try {
    const { ticketId } = req.params;
    const { status } = req.body;

    if (!ticketId || !status) {
      return res.status(400).json({
        error: true,
        message: 'Ticket ID and status are required'
      });
    }

    // Update ticket status in database
    const updateQuery = `
      UPDATE tickets 
      SET status = ?
      WHERE ticket_id = ?
    `;

    await new Promise((resolve, reject) => {
      conn.query(updateQuery, [status, ticketId], (err, result) => {
        if (err) {
          console.error('Database error:', err);
          reject(err);
        } else {
          resolve(result);
        }
      });
    });

    res.json({
      error: false,
      message: 'Ticket status updated successfully',
      data: { ticketId, status }
    });

  } catch (error) {
    console.error('Error updating ticket status:', error);
    res.status(500).json({
      error: true,
      message: 'Failed to update ticket status'
    });
  }
}
/* [missing line] */
/* [missing line] */
async function DeleteTicket(req, res) {
  try {
    const { ticketId } = req.params;

    if (!ticketId) {
      return res.status(400).json({
        error: true,
        message: 'Ticket ID is required'
      });
    }

    // First, get ticket details to clean up S3 files
    const getTicketQuery = 'SELECT ticket_id FROM tickets WHERE ticket_id = ?';
    const ticketData = await new Promise((resolve, reject) => {
      conn.query(getTicketQuery, [ticketId], (err, result) => {
        if (err) {
          console.error('Database error:', err);
          reject(err);
        } else {
          resolve(result[0]);
        }
      });
    });

    if (!ticketData) {
      return res.status(404).json({
        error: true,
        message: 'Ticket not found'
      });
    }

    // Delete ticket from database
    const deleteQuery = 'DELETE FROM tickets WHERE ticket_id = ?';
    await new Promise((resolve, reject) => {
      conn.query(deleteQuery, [ticketId], (err, result) => {
        if (err) {
          console.error('Database error:', err);
          reject(err);
        } else {
          resolve(result);
        }
      });
    });

    // TODO: Clean up S3 files and folders for this ticket
    // This would involve deleting:
    // - tickets/{ticketId}/ folder and all contents
    // - All uploaded files associated with this ticket

    res.json({
      error: false,
      message: 'Ticket deleted successfully',
      data: { ticketId: ticketData.ticket_id }
    });

  } catch (error) {
    console.error('Error deleting ticket:', error);
    res.status(500).json({
      error: true,
      message: 'Failed to delete ticket'
    });
  }
}
/* [missing line] */
/* [missing line] */
async function GetTicketStats(req, res) {
  try {
    const statsQuery = `
      SELECT 
        COUNT(*) as total_tickets,
        SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_tickets,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed_tickets
      FROM tickets
    `;

    conn.query(statsQuery, (error, results) => {
      if (error) {
        console.error("Database error:", error);
        return res.status(500).json({
          error: true,
          message: "Failed to fetch ticket statistics",
        });
      }

      const stats = results[0];
      res.status(200).json({
        error: false,
        message: "Ticket statistics fetched successfully",
        data: {
          totalTickets: parseInt(stats.total_tickets),
          openTickets: parseInt(stats.open_tickets),
          inProgressTickets: parseInt(stats.in_progress_tickets),
          resolvedTickets: parseInt(stats.resolved_tickets),
          closedTickets: parseInt(stats.closed_tickets)
        }
      });
    });
  } catch (error) {
    console.error("Get ticket stats error:", error);
    res.status(500).json({
      error: true,
      message: "Internal server error",
    });
  }
}
/* [missing line] */
/* [missing line] */
async function SendAdminMessage(req, res) { return sendNotRecovered(res, "SendAdminMessage"); }
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
/* [missing line] */
async function GetTicketConversation(req, res) { return sendNotRecovered(res, "GetTicketConversation"); }

module.exports = {
  GetAllTickets,
  UpdateTicketStatus,
  DeleteTicket,
  GetTicketStats,
  SendAdminMessage,
  GetTicketConversation,
};

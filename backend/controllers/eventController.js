const db = require("../config/db");
const { createNotification } = require("../utils/notificationHelper");

// Create Event
exports.createEvent = (req, res) => {
  const createdBy = req.user.user_id;

  const {
    title,
    description,
    location,
    cover_image,
    start_datetime,
    end_datetime,
    status,
    latitude,
    longitude
  } = req.body;

  if (!title || !start_datetime) {
    return res.status(400).json({
      message: "title and start_datetime are required"
    });
  }

  const sql = `
    INSERT INTO events
    (
      created_by,
      title,
      description,
      location,
      cover_image,
      start_datetime,
      end_datetime,
      status,
      latitude,
      longitude
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      createdBy,
      title,
      description || null,
      location || null,
      cover_image || null,
      start_datetime,
      end_datetime || null,
      status || "Published",
      latitude || null,
      longitude || null
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const eventId = result.insertId;

      // إشعار للـ admin فقط
      createNotification({
        user_id: createdBy,
        event_id: eventId,
        type: "system",
        title: "Event Created",
        message: `Event "${title}" has been created successfully.`
      }).catch((err) =>
        console.error("Notification error:", err.message)
      );

      res.status(201).json({
        message: "Event created successfully",
        event_id: eventId
      });
    }
  );
};

// Get All Events
exports.getAllEvents = (req, res) => {
  const sql = `
    SELECT
      e.event_id,
      e.title,
      e.description,
      e.location,
      e.cover_image,
      e.start_datetime,
      e.end_datetime,
      e.status,
      e.created_at,
      u.full_name AS created_by_name
    FROM events e
    JOIN users u ON e.created_by = u.user_id
    ORDER BY e.start_datetime ASC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Events fetched successfully",
      events: results
    });
  });
};

// Get Event By ID
exports.getEventById = (req, res) => {
  const eventId = req.params.id;

  const sql = `
    SELECT
      e.*,
      u.full_name AS created_by_name
    FROM events e
    JOIN users u ON e.created_by = u.user_id
    WHERE e.event_id = ?
  `;

  db.query(sql, [eventId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      message: "Event fetched successfully",
      event: results[0]
    });
  });
};

// RSVP To Event
exports.rsvpToEvent = (req, res) => {
  const eventId = req.params.id;
  const citizenId = req.user.user_id;
  const { response } = req.body;

  if (!response) {
    return res.status(400).json({
      message: "response is required"
    });
  }

  const allowedResponses = ["Attend", "Interested", "Not Attending"];

  if (!allowedResponses.includes(response)) {
    return res.status(400).json({
      message: "Invalid response value"
    });
  }

  const checkEventSql = `SELECT * FROM events WHERE event_id = ?`;

  db.query(checkEventSql, [eventId], (err, eventResults) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (eventResults.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const checkRsvpSql = `
      SELECT * FROM event_rsvps
      WHERE event_id = ? AND citizen_id = ?
    `;

    db.query(checkRsvpSql, [eventId, citizenId], (err2, rsvpResults) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      if (rsvpResults.length > 0) {
        const updateSql = `
          UPDATE event_rsvps
          SET response = ?, responded_at = CURRENT_TIMESTAMP
          WHERE event_id = ? AND citizen_id = ?
        `;

        db.query(updateSql, [response, eventId, citizenId], (err3) => {
          if (err3) {
            return res.status(500).json({ error: err3.message });
          }

          return res.json({
            message: "RSVP updated successfully",
            event_id: Number(eventId),
            citizen_id: citizenId,
            response
          });
        });
      } else {
        const insertSql = `
          INSERT INTO event_rsvps (event_id, citizen_id, response)
          VALUES (?, ?, ?)
        `;

        db.query(insertSql, [eventId, citizenId, response], (err4, result4) => {
          if (err4) {
            return res.status(500).json({ error: err4.message });
          }

          return res.status(201).json({
            message: "RSVP submitted successfully",
            rsvp_id: result4.insertId,
            event_id: Number(eventId),
            citizen_id: citizenId,
            response
          });
        });
      }
    });
  });
};
// Update Event
exports.updateEvent = (req, res) => {
  const eventId = req.params.id;
  const updatedBy = req.user.user_id;

  const {
    title,
    description,
    location,
    cover_image,
    start_datetime,
    end_datetime,
    status,
    latitude,
    longitude
  } = req.body;

  const checkSql = `SELECT * FROM events WHERE event_id = ?`;

  db.query(checkSql, [eventId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const currentEvent = results[0];

    const updatedTitle = title || currentEvent.title;
    const updatedDescription = description ?? currentEvent.description;
    const updatedLocation = location ?? currentEvent.location;
    const updatedCoverImage = cover_image ?? currentEvent.cover_image;
    const updatedStartDatetime = start_datetime || currentEvent.start_datetime;
    const updatedEndDatetime = end_datetime ?? currentEvent.end_datetime;
    const updatedStatus = status || currentEvent.status;
    const updatedLatitude = latitude ?? currentEvent.latitude;
    const updatedLongitude = longitude ?? currentEvent.longitude;   
    const updateSql = `
      UPDATE events
      SET
        title = ?,
        description = ?,
        location = ?,
        cover_image = ?,
        start_datetime = ?,
        end_datetime = ?,
        status = ?,
        latitude = ?,
        longitude = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE event_id = ?
    `;

    db.query(
      updateSql,
      [
        updatedTitle,
        updatedDescription,
        updatedLocation,
        updatedCoverImage,
        updatedStartDatetime,
        updatedEndDatetime,
        updatedStatus,
        updatedLatitude,
        updatedLongitude,
        eventId
      ],
      (err2) => {
        if (err2) {
          return res.status(500).json({ error: err2.message });
        }

        // إشعار للـ admin فقط
        createNotification({
          user_id: updatedBy,
          event_id: Number(eventId),
          type: "system",
          title: "Event Updated",
          message: `Event "${updatedTitle}" has been updated successfully.`
        }).catch((err) =>
          console.error("Notification error:", err.message)
        );

        res.json({
          message: "Event updated successfully",
          event_id: Number(eventId)
        });
      }
    );
  });
};

// Delete Event
exports.deleteEvent = (req, res) => {
  const eventId = req.params.id;
  const deletedBy = req.user.user_id;

  const checkSql = `SELECT * FROM events WHERE event_id = ?`;

  db.query(checkSql, [eventId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const event = results[0]; // مهم حتى نأخذ title

    const deleteSql = `DELETE FROM events WHERE event_id = ?`;

    db.query(deleteSql, [eventId], (err2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      // إشعار للـ admin فقط
      createNotification({
        user_id: deletedBy,
        event_id: Number(eventId),
        type: "system",
        title: "Event Deleted",
        message: `Event "${event.title}" has been deleted.`
      }).catch((err) =>
        console.error("Notification error:", err.message)
      );

      res.json({
        message: "Event deleted successfully",
        event_id: Number(eventId)
      });
    });
  });
};

// Get Event Participants
exports.getEventParticipants = (req, res) => {
  const eventId = req.params.id;

  const checkSql = `SELECT * FROM events WHERE event_id = ?`;

  db.query(checkSql, [eventId], (err, eventResults) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (eventResults.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const sql = `
      SELECT
        er.rsvp_id,
        er.response,
        er.responded_at,
        u.user_id,
        u.full_name,
        u.email,
        u.phone
      FROM event_rsvps er
      JOIN users u ON er.citizen_id = u.user_id
      WHERE er.event_id = ?
      ORDER BY er.responded_at DESC
    `;

    db.query(sql, [eventId], (err2, results) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      res.json({
        message: "Event participants fetched successfully",
        event_id: Number(eventId),
        participants: results
      });
    });
  });
};
// Upload Event Image
exports.uploadEventImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: "No image uploaded or invalid file type",
    });
  }

  const imagePath = `/uploads/${req.file.filename}`;

  res.status(201).json({
    message: "Event image uploaded successfully",
    image_path: imagePath,
  });
};
// Get My RSVPs
exports.getMyRsvps = (req, res) => {
  const citizenId = req.user.user_id;

  const sql = `
    SELECT
      rsvp_id,
      event_id,
      response,
      responded_at
    FROM event_rsvps
    WHERE citizen_id = ?
    ORDER BY responded_at DESC
  `;

  db.query(sql, [citizenId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "My RSVPs fetched successfully",
      rsvps: results
    });
  });
};
// Add Event Comment
exports.addEventComment = (req, res) => {
  const userId = req.user.user_id;
  const eventId = req.params.id;
  const { comment } = req.body;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ message: "Comment is required" });
  }

  const checkEventSql = `SELECT * FROM events WHERE event_id = ?`;

  db.query(checkEventSql, [eventId], (err, eventResults) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (eventResults.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const sql = `
      INSERT INTO event_comments (event_id, user_id, comment)
      VALUES (?, ?, ?)
    `;

    db.query(sql, [eventId, userId, comment.trim()], (err2, result) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      res.status(201).json({
        message: "Comment added successfully",
        comment_id: result.insertId
      });
    });
  });
};

exports.getEventComments = (req, res) => {
  const eventId = req.params.id;

  const sql = `
    SELECT ec.*, u.full_name
    FROM event_comments ec
    JOIN users u ON ec.user_id = u.user_id
    WHERE ec.event_id = ?
    ORDER BY ec.created_at DESC
  `;

  db.query(sql, [eventId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json({
      comments: results
    });
  });
};
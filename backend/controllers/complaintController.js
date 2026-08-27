const db = require("../config/db");
const { createNotification } = require("../utils/notificationHelper");

// Create Complaint
exports.createComplaint = (req, res) => {
  try {
    const citizen_id = req.user.user_id;

    const {
      category_id,
      title,
      description,
      neighborhood,
      street,
      landmark,
      detailed_address,
      latitude,
      longitude
    } = req.body;

    if (!category_id || !description) {
      return res.status(400).json({
        message: "category_id and description are required"
      });
    }
    const sql = `
  INSERT INTO complaints
  (
    citizen_id,
    category_id,
    title,
    description,
    neighborhood,
    street,
    landmark,
    detailed_address,
    latitude,
    longitude
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

db.query(
  sql,
  [
    citizen_id,
    category_id,
    title,
    description,
    neighborhood,
    street,
    landmark,
    detailed_address,
    latitude || null,
    longitude || null
  ],
  (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

        const complaintId = result.insertId;

        // إشعار للمواطن
        createNotification({
          user_id: citizen_id,
          complaint_id: complaintId,
          type: "system",
          title: "Complaint Submitted",
          message: "Your complaint has been submitted successfully."
        }).catch((err) =>
          console.error("Citizen notification error:", err.message)
        );

        // إشعار للـ admin
        const adminQuery = `
          SELECT user_id
          FROM users
          WHERE role = 'admin'
        `;

        db.query(adminQuery, (adminErr, admins) => {
          if (adminErr) {
            console.error("Admin fetch error:", adminErr.message);
          } else {
            admins.forEach((admin) => {
              createNotification({
                user_id: admin.user_id,
                complaint_id: complaintId,
                type: "system",
                title: "New Complaint Submitted",
                message: `A new complaint has been submitted${title ? `: ${title}` : "."}`
              }).catch((err) =>
                console.error("Admin notification error:", err.message)
              );
            });
          }
        });

        res.status(201).json({
          message: "Complaint created successfully",
          complaint_id: complaintId,
          citizen_id: citizen_id
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Get All Complaints
exports.getAllComplaints = (req, res) => {
  const sql = `
  SELECT 
    c.complaint_id,
    c.title,
    c.description,
    c.status,
    c.neighborhood,
    c.street,
    c.landmark,
    c.detailed_address,
    c.submitted_at,
    c.updated_at,

    u.full_name AS citizen_name,
    cc.category_name,

    s.full_name AS supervisor_name

  FROM complaints c

  JOIN users u ON c.citizen_id = u.user_id
  JOIN complaint_categories cc ON c.category_id = cc.category_id

  LEFT JOIN users s ON c.assigned_to = s.user_id

  ORDER BY c.submitted_at DESC
`;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Complaints fetched successfully",
      complaints: results
    });
  });
};

// Get Complaint By ID
exports.getComplaintById = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT 
      c.*,
      u.full_name AS citizen_name,
      cc.category_name
    FROM complaints c
    JOIN users u ON c.citizen_id = u.user_id
    JOIN complaint_categories cc ON c.category_id = cc.category_id
    WHERE c.complaint_id = ?
  `;

  db.query(sql, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json({
      message: "Complaint fetched successfully",
      complaint: results[0]
    });
  });
};

// Update Complaint Status
exports.updateComplaintStatus = (req, res) => {
  const complaintId = req.params.id;
  const updatedBy = req.user.user_id;
  const { new_status, update_message } = req.body;

  if (!new_status) {
    return res.status(400).json({ message: "new_status is required" });
  }

  const getComplaintSql = `SELECT * FROM complaints WHERE complaint_id = ?`;

  db.query(getComplaintSql, [complaintId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const complaint = results[0];
    const oldStatus = complaint.status;

    const updateComplaintSql = `
      UPDATE complaints
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE complaint_id = ?
    `;

    db.query(updateComplaintSql, [new_status, complaintId], (err2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      const insertUpdateSql = `
        INSERT INTO complaint_updates
        (complaint_id, updated_by, old_status, new_status, update_message)
        VALUES (?, ?, ?, ?, ?)
      `;

      db.query(
        insertUpdateSql,
        [
          complaintId,
          updatedBy,
          oldStatus,
          new_status,
          update_message || `Complaint status changed from ${oldStatus} to ${new_status}`
        ],
        (err3, result3) => {
          if (err3) {
            return res.status(500).json({ error: err3.message });
          }

          // إشعار للمواطن
          createNotification({
            user_id: complaint.citizen_id,
            complaint_id: Number(complaintId),
            type: "system",
            title: "Complaint Status Updated",
            message: `Your complaint status has been updated to ${new_status}.`
          }).catch((err) =>
            console.error("Citizen notification error:", err.message)
          );

          // إشعار للـ admin
          const adminQuery = `
            SELECT user_id
            FROM users
            WHERE role = 'admin'
          `;

          db.query(adminQuery, (adminErr, admins) => {
            if (adminErr) {
              console.error("Admin fetch error:", adminErr.message);
            } else {
              admins.forEach((admin) => {
                createNotification({
                  user_id: admin.user_id,
                  complaint_id: Number(complaintId),
                  type: "system",
                  title: "Complaint Status Updated",
                  message: `Complaint #${complaintId} status changed from ${oldStatus} to ${new_status}.`
                }).catch((err) =>
                  console.error("Admin notification error:", err.message)
                );
              });
            }
          });

          res.json({
            message: "Complaint status updated successfully",
            complaint_id: Number(complaintId),
            old_status: oldStatus,
            new_status,
            update_id: result3.insertId
          });
        }
      );
    });
  });
};

// Add Complaint Update
exports.addComplaintUpdate = (req, res) => {
  const complaintId = req.params.id;
  const updatedBy = req.user.user_id;
  const { update_message } = req.body;

  if (!update_message) {
    return res.status(400).json({ message: "update_message is required" });
  }

  const checkSql = `SELECT * FROM complaints WHERE complaint_id = ?`;

  db.query(checkSql, [complaintId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const currentStatus = results[0].status;

    const insertSql = `
      INSERT INTO complaint_updates
      (complaint_id, updated_by, old_status, new_status, update_message)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      insertSql,
      [complaintId, updatedBy, currentStatus, currentStatus, update_message],
      (err2, result2) => {
        if (err2) {
          return res.status(500).json({ error: err2.message });
        }

        res.status(201).json({
          message: "Complaint update added successfully",
          update_id: result2.insertId
        });
      }
    );
  });
};

// Get Complaint Updates
exports.getComplaintUpdates = (req, res) => {
  const complaintId = req.params.id;

  const sql = `
    SELECT
      cu.update_id,
      cu.old_status,
      cu.new_status,
      cu.update_message,
      cu.created_at,
      u.full_name AS updated_by_name,
      u.role AS updated_by_role
    FROM complaint_updates cu
    JOIN users u ON cu.updated_by = u.user_id
    WHERE cu.complaint_id = ?
    ORDER BY cu.created_at ASC
  `;

  db.query(sql, [complaintId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Complaint updates fetched successfully",
      complaint_id: Number(complaintId),
      updates: results
    });
  });
};
// Upload Complaint Image
exports.uploadComplaintImage = (req, res) => {
  const complaintId = req.params.id;

  if (!req.file) {
    return res.status(400).json({ message: "No image uploaded" });
  }

  const imagePath = `/uploads/${req.file.filename}`;

  const checkComplaintSql = `SELECT * FROM complaints WHERE complaint_id = ?`;

  db.query(checkComplaintSql, [complaintId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const insertImageSql = `
      INSERT INTO complaint_images (complaint_id, image_path)
      VALUES (?, ?)
    `;

    db.query(insertImageSql, [complaintId, imagePath], (err2, result2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      res.status(201).json({
        message: "Image uploaded successfully",
        image_id: result2.insertId,
        complaint_id: Number(complaintId),
        image_path: imagePath
      });
    });
  });
};
// Assign Complaint To Supervisor
exports.assignComplaintToSupervisor = (req, res) => {
  const complaintId = req.params.id;
  const adminId = req.user.user_id;
  const { supervisor_id } = req.body;

  if (!supervisor_id) {
    return res.status(400).json({ message: "supervisor_id is required" });
  }

  const checkSupervisorSql = `
    SELECT user_id, full_name, role
    FROM users
    WHERE user_id = ? AND role = 'supervisor'
  `;

  db.query(checkSupervisorSql, [supervisor_id], (err, supervisorResults) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (supervisorResults.length === 0) {
      return res.status(404).json({ message: "Supervisor not found" });
    }

    const supervisor = supervisorResults[0];

    const checkComplaintSql = `SELECT * FROM complaints WHERE complaint_id = ?`;

    db.query(checkComplaintSql, [complaintId], (err2, complaintResults) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      if (complaintResults.length === 0) {
        return res.status(404).json({ message: "Complaint not found" });
      }

      const complaint = complaintResults[0];
      const oldStatus = complaint.status;
      const wasAssignedBefore = complaint.assigned_to && Number(complaint.assigned_to) !== Number(supervisor_id);

      const updateComplaintSql = `
        UPDATE complaints
        SET assigned_to = ?, status = 'Assigned', updated_at = CURRENT_TIMESTAMP
        WHERE complaint_id = ?
      `;

      db.query(updateComplaintSql, [supervisor_id, complaintId], (err3) => {
        if (err3) {
          return res.status(500).json({ error: err3.message });
        }

        const updateMessage = wasAssignedBefore
          ? `Complaint reassigned to supervisor ${supervisor.full_name}`
          : `Complaint assigned to supervisor ${supervisor.full_name}`;

        const insertUpdateSql = `
          INSERT INTO complaint_updates
          (complaint_id, updated_by, old_status, new_status, update_message)
          VALUES (?, ?, ?, ?, ?)
        `;

        db.query(
          insertUpdateSql,
          [complaintId, adminId, oldStatus, "Assigned", updateMessage],
          (err4, result4) => {
            if (err4) {
              return res.status(500).json({ error: err4.message });
            }

            // إشعار للمشرف
            createNotification({
              user_id: supervisor.user_id,
              complaint_id: Number(complaintId),
              type: "system",
              title: wasAssignedBefore ? "Complaint Reassigned" : "New Complaint Assigned",
              message: wasAssignedBefore
                ? `Complaint #${complaintId} has been reassigned to you.`
                : `A complaint has been assigned to you.`
            }).catch((err) =>
              console.error("Supervisor notification error:", err.message)
            );

            // إشعار للمواطن
            createNotification({
              user_id: complaint.citizen_id,
              complaint_id: Number(complaintId),
              type: "system",
              title: wasAssignedBefore ? "Complaint Reassigned" : "Complaint Assigned",
              message: wasAssignedBefore
                ? `Your complaint has been reassigned to another supervisor.`
                : `Your complaint has been assigned to a supervisor.`
            }).catch((err) =>
              console.error("Citizen notification error:", err.message)
            );

            // إشعار للـ admin
            const adminQuery = `
              SELECT user_id
              FROM users
              WHERE role = 'admin'
            `;

            db.query(adminQuery, (adminErr, admins) => {
              if (adminErr) {
                console.error("Admin fetch error:", adminErr.message);
              } else {
                admins.forEach((admin) => {
                  createNotification({
                    user_id: admin.user_id,
                    complaint_id: Number(complaintId),
                    type: "system",
                    title: wasAssignedBefore ? "Complaint Reassigned" : "Complaint Assigned",
                    message: wasAssignedBefore
                      ? `Complaint #${complaintId} has been reassigned to ${supervisor.full_name}.`
                      : `Complaint #${complaintId} has been assigned to ${supervisor.full_name}.`
                  }).catch((err) =>
                    console.error("Admin notification error:", err.message)
                  );
                });
              }
            });

            res.json({
              message: wasAssignedBefore
                ? "Complaint reassigned successfully"
                : "Complaint assigned successfully",
              complaint_id: Number(complaintId),
              supervisor_id: Number(supervisor_id),
              supervisor_name: supervisor.full_name,
              old_status: oldStatus,
              new_status: "Assigned",
              update_id: result4.insertId
            });
          }
        );
      });
    });
  });
};

// Get My Assigned Complaints
exports.getMyAssignedComplaints = (req, res) => {
  const supervisorId = req.user.user_id;

  const sql = `
    SELECT
      c.complaint_id,
      c.title,
      c.description,
      c.status,
      c.neighborhood,
      c.street,
      c.landmark,
      c.detailed_address,
      c.submitted_at,
      u.full_name AS citizen_name,
      cc.category_name
    FROM complaints c
    JOIN users u ON c.citizen_id = u.user_id
    JOIN complaint_categories cc ON c.category_id = cc.category_id
    WHERE c.assigned_to = ?
    ORDER BY c.updated_at DESC
  `;

  db.query(sql, [supervisorId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Assigned complaints fetched successfully",
      supervisor_id: supervisorId,
      complaints: results
    });
  });
};
// Get My Complaints
exports.getMyComplaints = (req, res) => {
  const citizenId = req.user.user_id;

  const sql = `
    SELECT
      c.complaint_id,
      c.title,
      c.description,
      c.status,
      c.neighborhood,
      c.street,
      c.landmark,
      c.detailed_address,
      c.resolution_details,
      c.service_rating,
      c.submitted_at,
      c.updated_at,
      cc.category_name
    FROM complaints c
    JOIN complaint_categories cc ON c.category_id = cc.category_id
    WHERE c.citizen_id = ?
    ORDER BY c.submitted_at DESC
  `;

  db.query(sql, [citizenId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "My complaints fetched successfully",
      complaints: results
    });
  });
};
// Get Complaint Images
exports.getComplaintImages = (req, res) => {
  const complaintId = req.params.id;

  const sql = `
    SELECT
      image_id,
      image_path,
      uploaded_at
    FROM complaint_images
    WHERE complaint_id = ?
    ORDER BY uploaded_at DESC
  `;

  db.query(sql, [complaintId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Complaint images fetched successfully",
      complaint_id: Number(complaintId),
      images: results
    });
  });
};
// Submit Service Rating
exports.submitServiceRating = (req, res) => {
  const complaintId = req.params.id;
  const citizenId = req.user.user_id;
  const { service_rating, feedback } = req.body;

  if (!service_rating || service_rating < 1 || service_rating > 5) {
    return res.status(400).json({
      message: "service_rating must be between 1 and 5"
    });
  }

  const checkSql = `
    SELECT *
    FROM complaints
    WHERE complaint_id = ? AND citizen_id = ?
  `;

  db.query(checkSql, [complaintId, citizenId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const complaint = results[0];

    if (complaint.status !== "Resolved" && complaint.status !== "Closed") {
      return res.status(400).json({
        message: "You can only rate resolved or closed complaints"
      });
    }

    const updateSql = `
      UPDATE complaints
      SET service_rating = ?, citizen_feedback = ?
      WHERE complaint_id = ?
    `;

    db.query(updateSql, [service_rating, feedback || null, complaintId], (err2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      res.json({
        message: "Service rating submitted successfully",
        complaint_id: Number(complaintId),
        service_rating
      });
    });
  });
};
// Get Complaint Categories
exports.getComplaintCategories = (req, res) => {
  const sql = `
    SELECT category_id, category_name, description
    FROM complaint_categories
    ORDER BY category_name ASC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Complaint categories fetched successfully",
      categories: results
    });
  });
};
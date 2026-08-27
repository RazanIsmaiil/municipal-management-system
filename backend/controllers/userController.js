const db = require("../config/db");
const bcrypt = require("bcrypt");

// Get all supervisors
exports.getSupervisors = (req, res) => {
  const sql = `
    SELECT user_id, full_name, email, phone
    FROM users
    WHERE role = 'supervisor' AND is_active = true
    ORDER BY full_name ASC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Supervisors fetched successfully",
      supervisors: results
    });
  });
};
// Get all users
exports.getAllUsers = (req, res) => {
  const sql = `
    SELECT
      user_id,
      full_name,
      email,
      role,
      is_active,
      created_at
    FROM users
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json({
      message: "Users fetched successfully",
      users: results
    });
  });
};
exports.toggleUserStatus = (req, res) => {
  const userId = req.params.id;

  const checkSql = `SELECT * FROM users WHERE user_id = ?`;

  db.query(checkSql, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const currentUser = results[0];
    const newStatus = currentUser.is_active ? 0 : 1;

    const updateSql = `
      UPDATE users
      SET is_active = ?
      WHERE user_id = ?
    `;

    db.query(updateSql, [newStatus, userId], (err2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      res.json({
        message: newStatus
          ? "User activated successfully"
          : "User deactivated successfully",
        user_id: Number(userId),
        is_active: newStatus
      });
    });
  });
};
// Create Supervisor
exports.createSupervisor = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        message: "full_name, email, and password are required"
      });
    }

    const checkUserSql = `SELECT * FROM users WHERE email = ?`;

    db.query(checkUserSql, [email], async (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (results.length > 0) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const insertSql = `
        INSERT INTO users
        (full_name, email, password_hash, phone, role, is_active)
        VALUES (?, ?, ?, ?, 'supervisor', 1)
      `;

      db.query(
        insertSql,
        [full_name, email, hashedPassword, phone || null],
        (err2, result2) => {
          if (err2) {
            return res.status(500).json({ error: err2.message });
          }

          res.status(201).json({
            message: "Supervisor created successfully",
            user_id: result2.insertId
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Get My Profile
exports.getMyProfile = (req, res) => {
  const userId = req.user.user_id;

  const sql = `
    SELECT user_id, full_name, email, phone, role, profile_image, is_active, created_at
    FROM users
    WHERE user_id = ?
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "Profile fetched successfully",
      user: results[0],
    });
  });
};

// Update My Profile
exports.updateMyProfile = (req, res) => {
  const userId = req.user.user_id;
  const { full_name, phone } = req.body;

  const sql = `
    UPDATE users
    SET full_name = ?, phone = ?
    WHERE user_id = ?
  `;

  db.query(sql, [full_name, phone || null, userId], (err) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json({
      message: "Profile updated successfully",
    });
  });
};

// Upload Profile Image
exports.uploadProfileImage = (req, res) => {
  const userId = req.user.user_id;

  if (!req.file) {
    return res.status(400).json({
      message: "No image uploaded",
    });
  }

  const imagePath = `/uploads/${req.file.filename}`;

  const sql = `
    UPDATE users
    SET profile_image = ?
    WHERE user_id = ?
  `;

  db.query(sql, [imagePath, userId], (err) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json({
      message: "Profile image updated successfully",
      profile_image: imagePath,
    });
  });
};
// Change Password
exports.changePassword = (req, res) => {
  const userId = req.user.user_id;
  const { current_password, new_password, confirm_password } = req.body;

  if (!current_password || !new_password || !confirm_password) {
    return res.status(400).json({
      message: "All password fields are required",
    });
  }

  if (new_password !== confirm_password) {
    return res.status(400).json({
      message: "New password and confirm password do not match",
    });
  }

  const getUserSql = `
    SELECT user_id, password_hash
    FROM users
    WHERE user_id = ?
  `;

  db.query(getUserSql, [userId], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = results[0];

    const isMatch = await bcrypt.compare(current_password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);

    const updateSql = `
      UPDATE users
      SET password_hash = ?
      WHERE user_id = ?
    `;

    db.query(updateSql, [hashedPassword, userId], (err2) => {
      if (err2) return res.status(500).json({ error: err2.message });

      res.json({
        message: "Password changed successfully",
      });
    });
  });
};
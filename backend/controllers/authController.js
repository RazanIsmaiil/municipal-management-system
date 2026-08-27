const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// REGISTER
exports.register = async (req, res) => {
  try {
    const { full_name, email, password, phone, role } = req.body;

    // 1. تحقق من البيانات
    if (!full_name || !email || !password || !role) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }

    // 2. تحقق إذا المستخدم موجود
    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      if (results.length > 0) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // 3. تشفير الباسورد
      const hashedPassword = await bcrypt.hash(password, 10);

      // 4. إدخال المستخدم
      const sql = `
        INSERT INTO users (full_name, email, password_hash, phone, role)
        VALUES (?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [full_name, email, hashedPassword, phone, role],
        (err, result) => {
          if (err) return res.status(500).json({ error: err.message });

          res.status(201).json({
            message: "User registered successfully",
            userId: result.insertId,
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// LOGIN
exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length === 0) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const user = results[0];

    // تحقق من الباسورد
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // إنشاء JWT
    const token = jwt.sign(
      { user_id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.user_id,
        name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  });
};
// FORGOT PASSWORD
exports.forgotPassword = (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  const findUserSql = `SELECT * FROM users WHERE email = ?`;

  db.query(findUserSql, [email], (err, userResults) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (userResults.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = userResults[0];
    const token = crypto.randomBytes(32).toString("hex");

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    const insertResetSql = `
      INSERT INTO password_resets (user_id, token, expires_at, used)
      VALUES (?, ?, ?, false)
    `;

    db.query(insertResetSql, [user.user_id, token, expiresAt], (err2, result2) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      res.json({
        message: "Password reset token created successfully",
        reset_id: result2.insertId,
        token: token,
        expires_at: expiresAt
      });
    });
  });
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  try {
    const { token, new_password } = req.body;

    if (!token || !new_password) {
      return res.status(400).json({
        message: "token and new_password are required"
      });
    }

    const findTokenSql = `
      SELECT * FROM password_resets
      WHERE token = ? AND used = false AND expires_at > NOW()
    `;

    db.query(findTokenSql, [token], async (err, tokenResults) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (tokenResults.length === 0) {
        return res.status(400).json({
          message: "Invalid or expired token"
        });
      }

      const resetRecord = tokenResults[0];
      const hashedPassword = await bcrypt.hash(new_password, 10);

      const updateUserSql = `
        UPDATE users
        SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `;

      db.query(updateUserSql, [hashedPassword, resetRecord.user_id], (err2) => {
        if (err2) {
          return res.status(500).json({ error: err2.message });
        }

        const markUsedSql = `
          UPDATE password_resets
          SET used = true
          WHERE reset_id = ?
        `;

        db.query(markUsedSql, [resetRecord.reset_id], (err3) => {
          if (err3) {
            return res.status(500).json({ error: err3.message });
          }

          res.json({
            message: "Password reset successfully"
          });
        });
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const db = require("../config/db");

exports.getAllItems = (req, res) => {
  const sql = `
    SELECT *
    FROM marketplace_items
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to fetch marketplace items"
      });
    }

    res.json({
      items: results
    });
  });
};

exports.createItem = (req, res) => {
  try {
    const citizen_id = req.user.user_id;

    const {
      title,
      price,
      category,
      item_condition,
      description,
      phone_number,
      latitude,
      longitude
    } = req.body;

    const image = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const sql = `
      INSERT INTO marketplace_items
      (
        citizen_id,
        title,
        price,
        category,
        item_condition,
        description,
        phone_number,
        image,
        latitude,
        longitude
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        citizen_id,
        title,
        price,
        category,
        item_condition,
        description,
        phone_number,
        image,
        latitude || null,
        longitude || null
      ],
      (err, result) => {
        if (err) {
          console.log(err);

          return res.status(500).json({
            message: "Failed to publish item"
          });
        }

        res.status(201).json({
          message: "Item published successfully"
        });
      }
    );
  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
};
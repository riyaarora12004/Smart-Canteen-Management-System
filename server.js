const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const nodemailer = require("nodemailer");
// ktgb bxux rtbx unfa
const app = express();
const PORT = 3000;

// ✅ Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// ✅ Gmail transporter
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // use true for port 465
  auth: {
    user: "miracleclicks0@gmail.com",
    pass: "yrfc xutc aakz kjfu" // your App Password (no spaces)
  },
  tls: {
    rejectUnauthorized: false
  }
});


// ✅ MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Riyaarora@62",
  database: "mywebdb"
});

db.connect((err) => {
  if (err) throw err;
  console.log("✅ Connected to MySQL Database");
});

// ✅ Serve homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ✅ Booking route
app.post("/book", (req, res) => {
  const { first_name, last_name, email, date, persons } = req.body;
  if (!first_name || !last_name || !email || !date || !persons)
    return res.status(400).send("All fields are required!");

  const sql =
    "INSERT INTO bookings (first_name, last_name, email, date, persons, status) VALUES (?, ?, ?, ?, ?, 'Pending')";
  db.query(sql, [first_name, last_name, email, date, persons], (err, result) => {
    if (err) {
      console.error("❌ Error inserting booking:", err);
      return res.status(500).send("Database error");
    }

    // 📧 Send acknowledgment email
    const mailOptions = {
      from: "miracleclicks0@gmail.com",
      to: email,
      subject: "Café India | Booking Received 🍽️",
      html: `
        <h2>Hi ${first_name} ${last_name},</h2>
        <p>Your booking at <b>Café India</b> has been received.</p>
        <p><b>Date:</b> ${date}<br><b>No. of Persons:</b> ${persons}</p>
        <p>We’ll notify you once it’s confirmed.</p>
        <br><p>Warm Regards,<br><b>Café India Team</b></p>
      `,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) console.error("❌ Mail Error:", error);
      else console.log("📧 Email sent:", info.response);
    });

    res.send("✅ Booking saved and email sent!");
  });
});

// ✅ Admin - Fetch all bookings
app.get("/admin/bookings", (req, res) => {
  const sql = "SELECT * FROM bookings ORDER BY id DESC";
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send("Database error");
    res.json(results);
  });
});

// ✅ Admin - Update booking status
app.post("/admin/update-status", (req, res) => {
  const { id, status } = req.body;
  const updateSQL = "UPDATE bookings SET status = ? WHERE id = ?";
  db.query(updateSQL, [status, id], (err) => {
    if (err) return res.status(500).send("Database update failed");

    const emailSQL = "SELECT email, first_name, last_name, date FROM bookings WHERE id = ?";
    db.query(emailSQL, [id], (err, rows) => {
      if (err || rows.length === 0) return res.status(500).send("Email fetch failed");

      const { email, first_name, last_name, date } = rows[0];
      const subject =
        status === "Confirmed"
          ? "Your Café India Booking is Confirmed!"
          : "Your Café India Booking has been Cancelled";

      const message =
        status === "Confirmed"
          ? `Hello ${first_name} ${last_name},\n\nYour booking for ${date} at Café India is confirmed. We look forward to seeing you!\n\n— Café India Team`
          : `Hello ${first_name} ${last_name},\n\nWe regret to inform you that your booking for ${date} has been cancelled.\n\n— Café India Team`;

      transporter.sendMail(
        { from: "miracleclicks0@gmail.com", to: email, subject, text: message },
        (error, info) => {
          if (error) return res.status(500).send("Status updated, but email failed");
          console.log("📧 Email sent:", info.response);
          res.send(`✅ Booking #${id} marked as ${status} and email sent to ${email}`);
        }
      );
    });
  });
});

// ✅ NEW: Checkout route — stores order & sends mail
app.post("/checkout", (req, res) => {
  const { name, email, items, total_amount, payment_method } = req.body;

  if (!name || !email || !items || !total_amount)
    return res.status(400).send("Missing required fields!");

  const sql =
    "INSERT INTO orders (name, email, items, total_amount, payment_method) VALUES (?, ?, ?, ?, ?)";
  db.query(sql, [name, email, JSON.stringify(items), total_amount, payment_method], (err, result) => {
    if (err) {
      console.error("❌ Error saving order:", err);
      return res.status(500).send("Database error");
    }

    // 📧 Send order confirmation email
    const mailOptions = {
      from: "miracleclicks0@gmail.com",
      to: email,
      subject: "Café India | Order Received 🍴",
      html: `
        <h2>Hi ${name},</h2>
        <p>Thank you for your order from <b>Café India</b>!</p>
        <p><b>Total:</b> ₹${total_amount}</p>
        <p><b>Payment Method:</b> ${payment_method}</p>
        <p>Please send payment via UPI ID <b>cafeindia@upi</b> or pay Cash on Delivery (COD).</p>
        <p>We’ll confirm once your order is dispatched.</p>
        <br><p>Warm Regards,<br><b>Café India Team</b></p>
      `,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) console.error("❌ Mail Error:", error);
      else console.log("📧 Order Email Sent:", info.response);
    });

    res.send("✅ Order placed successfully and email sent!");
  });
});
// ✅ Get all orders (for admin)
app.get("/admin/orders", (req, res) => {
  const sql = "SELECT * FROM orders ORDER BY id DESC";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Error fetching orders:", err);
      return res.status(500).send("Database error");
    }
    res.json(results);
  });
});

// ✅ Admin: Mark order as delivered
app.post("/admin/deliver-order", (req, res) => {
  const { id } = req.body;

  const updateSQL = "UPDATE orders SET status = 'Delivered' WHERE id = ?";
  db.query(updateSQL, [id], (err, result) => {
    if (err) {
      console.error("❌ Error marking as delivered:", err);
      return res.status(500).send("Database update failed");
    }

    // Fetch customer email to notify
    const sql = "SELECT email, name FROM orders WHERE id = ?";
    db.query(sql, [id], (err, rows) => {
      if (err || rows.length === 0) return res.status(500).send("Email not found");

      const { email, name } = rows[0];
      const ratingLink = `http://192.168.1.93:3000/rating.html?order_id=${id}`;

      const mailOptions = {
        from: "miracleclicks0@gmail.com",
        to: email,
        subject: "Your Café India Order Has Been Delivered! 🍱",
        html: `
          <h2>Hi ${name},</h2>
          <p>Your recent order from <b>Café India</b> has been delivered successfully!</p>
          <p>We’d love to know how your experience was. Please rate your order:</p>
          <a href="${ratingLink}" style="background:#f5a623;color:#fff;padding:10px 15px;border-radius:6px;text-decoration:none;">Rate Order ⭐</a>
          <br><br>
          <p>Thank you for ordering with us!<br><b>Café India Team</b></p>
        `,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) console.error("❌ Email error:", error);
        else console.log("📧 Delivery email sent:", info.response);
      });

      res.send(`✅ Order #${id} marked as delivered and email sent!`);
    });
  });
});

// ✅ Customer: Submit rating
app.post("/submit-rating", (req, res) => {
  const { order_id, rating } = req.body;
  const sql = "UPDATE orders SET rating = ? WHERE id = ?";
  db.query(sql, [rating, order_id], (err, result) => {
    if (err) {
      console.error("❌ Error saving rating:", err);
      return res.status(500).send("Failed to save rating");
    }
    res.send("✅ Thank you for your feedback!");
  });
});

app.post("/rate-order", (req, res) => {
  const { orderId, rating } = req.body;
  const sql = "UPDATE orders SET rating = ? WHERE id = ?";
  db.query(sql, [rating, orderId], (err, result) => {
    if (err) {
      console.error("Error saving rating:", err);
      return res.status(500).send("Error saving rating");
    }
    res.send("Rating saved successfully");
  });
});

transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Connection error:", error);
  } else {
    console.log("✅ Ready to send emails!");
  }
});

// ✅ Delete Booking
app.delete("/admin/delete-booking/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM bookings WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ Error deleting booking:", err);
      return res.status(500).send("Database delete error");
    }
    res.send(`✅ Booking #${id} deleted successfully!`);
  });
});

// ✅ Delete Order
app.delete("/admin/delete-order/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM orders WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("❌ Error deleting order:", err);
      return res.status(500).send("Database delete error");
    }
    res.send(`✅ Order #${id} deleted successfully!`);
  });
});

// ✅ Start Server
// app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on http://192.168.1.93:${PORT}`);
}); 
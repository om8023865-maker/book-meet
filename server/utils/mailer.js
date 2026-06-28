const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  console.log("GMAIL_USER =", GMAIL_USER);
console.log("GMAIL_APP_PASSWORD exists =", !!GMAIL_APP_PASSWORD);

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    console.warn(
      "GMAIL_USER / GMAIL_APP_PASSWORD not set — email notifications are disabled."
    );
    return null;
  }

  transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: GMAIL_USER,
      pass: GMAIL_APP_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  return transporter;
}

function formatTime12h(time24) {
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}
async function sendBookingNotification({ booking, room, organizer, recipients }) {
  const tx = getTransporter();

  console.log("GMAIL_USER:", process.env.GMAIL_USER);
  console.log("APP PASSWORD EXISTS:", !!process.env.GMAIL_APP_PASSWORD);

  if (!tx) return { sent: false, reason: "Email not configured" };

  const uniqueRecipients = [...new Set(recipients.filter(Boolean))];

  console.log("Recipients:", uniqueRecipients);

  if (uniqueRecipients.length === 0) {
    return { sent: false, reason: "No recipients" };
  }
  const dateLabel = new Date(`${booking.date}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const subject = `Meeting scheduled: ${booking.title} — ${room.name}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
      <div style="background:#0f2a5c; padding: 20px; border-radius: 8px 8px 0 0;">
        <h2 style="color:#ffffff; margin:0;">Qpay Room Booking</h2>
      </div>
      <div style="border:1px solid #e2e6ec; border-top:none; border-radius:0 0 8px 8px; padding: 24px;">
        <h3 style="margin-top:0; color:#0f2a5c;">${booking.title}</h3>
        <p style="margin: 4px 0;"><strong>Room:</strong> ${room.name}${room.location ? " — " + room.location : ""}</p>
        <p style="margin: 4px 0;"><strong>Date:</strong> ${dateLabel}</p>
        <p style="margin: 4px 0;"><strong>Time:</strong> ${formatTime12h(booking.startTime)} – ${formatTime12h(booking.endTime)}</p>
        <p style="margin: 4px 0;"><strong>Organizer:</strong> ${organizer.displayName}</p>
        ${booking.notes ? `<p style="margin: 12px 0 0;"><strong>Notes:</strong><br>${booking.notes}</p>` : ""}
      </div>
    </div>
  `;

  try {
    console.log("Attempting to send email...");

    await tx.sendMail({
      from: `"Qpay Room Booking" <${process.env.GMAIL_USER}>`,
      to: uniqueRecipients.join(","),
      subject,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error("Failed to send booking email:", err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { sendBookingNotification };




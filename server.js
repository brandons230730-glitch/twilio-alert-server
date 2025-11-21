// server.js - Express + Twilio (Render)
const express = require('express');
const bodyParser = require('body-parser');
const twilio = require('twilio');

const app = express();
app.use(bodyParser.json());

// Variables de entorno de Twilio
const ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const AUTH_TOKEN  = process.env.TWILIO_AUTH_TOKEN;
const FROM_NUMBER = process.env.TWILIO_FROM_NUMBER;

// Clave secreta que debe enviar el ESP32
const DEVICE_API_KEY = process.env.DEVICE_API_KEY;

if (!ACCOUNT_SID || !AUTH_TOKEN || !FROM_NUMBER || !DEVICE_API_KEY) {
  console.error('Faltan variables de entorno');
  process.exit(1);
}

const client = twilio(ACCOUNT_SID, AUTH_TOKEN);

// ENDPOINT para enviar SMS
app.post('/send-alert', async (req, res) => {
  try {
    const { device_key, to, message } = req.body || {};

    if (!device_key || device_key !== DEVICE_API_KEY) {
      return res.status(401).json({ ok: false, error: 'device_key inválido' });
    }

    if (!to || !message) {
      return res.status(400).json({ ok: false, error: 'Falta "to" o "message"' });
    }

    const msg = await client.messages.create({
      body: message,
      from: FROM_NUMBER,
      to: to
    });

    return res.json({ ok: true, sid: msg.sid });

  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// healthcheck
app.get('/', (req, res) => res.send('OK Render Server'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port', PORT));

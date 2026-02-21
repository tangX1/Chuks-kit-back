const express = require('express');
const bcrypt = require('bcrypt'); 
const jwt = require('jsonwebtoken');
const router = express.Router();

const users = require('../stores').users;

const JWT_SECRET = "supersecret"; 
const MAX_OTP_ATTEMPTS = 5;

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// SIGNUP
router.post('/signup', async (req, res) => {
  const { email, phone, password, referralCode } = req.body;

  if (!email && !phone) return res.status(400).json({ error: 'Email or phone required' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Password too short' });

  const exists = users.find(u => (email && u.email === email) || (phone && u.phone === phone));
  if (exists) return res.status(409).json({ error: 'User already exists' });

  if (referralCode && referralCode !== 'TRUEMIND') return res.status(400).json({ error: 'Invalid referral code' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const otp = generateOtp();
  const hashedOtp = await bcrypt.hash(otp, 5); // Hashing the OTP for security

  const id = 'u_' + (users.length + 1);

  const user = {
    id,
    email,
    phone,
    password: hashedPassword,
    verified: false,
    otp: hashedOtp, // Store the hash, not the plain number
    otpAttempts: 0,
    otpExpires: Date.now() + 5 * 60 * 1000
  };

  users.push(user);
  console.log(`[DEV] User ID: ${id} | OTP: ${otp}`); // COPY THIS OTP FOR POSTMAN

  res.status(201).json({ id, message: 'Signup created. Verify OTP.' });
});

// VERIFY
router.post('/verify', async (req, res) => {
  const { id, otp } = req.body;

  const user = users.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.verified) return res.json({ message: 'Already verified' });
  if (Date.now() > user.otpExpires) return res.status(400).json({ error: 'OTP expired' });
  if (user.otpAttempts >= MAX_OTP_ATTEMPTS) return res.status(403).json({ error: 'Too many attempts' });

  // CRITICAL FIX: Use bcrypt.compare for hashed OTPs
  const isMatch = await bcrypt.compare(String(otp), user.otp);

  if (!isMatch) {
    user.otpAttempts += 1;
    return res.status(400).json({ error: 'Invalid OTP' });
  }

  user.verified = true;
  delete user.otp;
  delete user.otpExpires;
  delete user.otpAttempts;

  res.json({ message: 'Verified successfully' });
});

module.exports = router;
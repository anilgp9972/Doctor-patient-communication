
import express from 'express';
import nodemailer from 'nodemailer';
import { randomInt, createHmac } from 'node:crypto';
import Otp from '../model/otp.js';

const router = express.Router();

// Email configuration
const mailer = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Hash OTP
const hashOtp = (otp) =>
    createHmac('sha256', process.env.OTP_SECRET)
        .update(otp)
        .digest('hex');


// SEND OTP API
router.post('/send-otp', async (req, res) => {
    try {
        const email = String(req.body?.email || '')
            .trim()
            .toLowerCase();

        if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) {
            return res.status(400).json({
                message: 'Enter a valid email'
            });
        }

        // Allow resend after 1 minute
        const recent = await Otp.exists({
            email,
            expiresAt: {
                $gt: new Date(Date.now() + 4 * 60 * 1000)
            }
        });

        if (recent) {
            return res.status(429).json({
                message: 'Wait a minute and try again'
            });
        }

        // Generate 6-digit OTP
        const otp = String(randomInt(100000, 1000000));
        await Otp.findOneAndUpdate(
            { email },
            {
                hash: hashOtp(otp),
                attempts: 0,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000)
            },
            { upsert: true, new: true }
        );

        // Send email
        await mailer.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Your login code',
            text: `Your OTP is ${otp}. It expires in 5 minutes.`
        });

        res.json({
            message: 'OTP sent. Check your email.'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to send OTP'
        });
    }
});


// VERIFY OTP API
router.post('/verify-otp', async (req, res) => {
    try {
        const email = String(req.body?.email || '')
            .trim()
            .toLowerCase();

        const otp = String(req.body?.otp || '');

        // Maximum 5 attempts
        const record = await Otp.findOneAndUpdate(
            {
                email,
                attempts: { $lt: 5 },
                expiresAt: { $gt: new Date() }
            },
            { $inc: { attempts: 1 } }
        );

        if (!record || record.hash !== hashOtp(otp)) {
            return res.status(400).json({
                message: 'Wrong or expired OTP'
            });
        }

        // OTP can be used only once
        const used = await Otp.findOneAndDelete({
            _id: record._id,
            hash: record.hash
        });

        if (!used) {
            return res.status(400).json({
                message: 'OTP already used'
            });
        }

        res.json({
            message: 'Email verified!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'OTP verification failed'
        });
    }
});

export default router;

import userModel from "../models/user.model.js";
import { sendEmail } from "../services/mail.services.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  const { username, email, password } = req.body;

  const isUserExist = await userModel.findOne({
    $or: [{ email }, { username }],
  });

  if (isUserExist) {
    return res.status(400).json({
      message: "User already exists",
      success: false,
      err: "already exist",
    });
  }

  const user = await userModel.create({ username, email, password });

  const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  


  const verificationLink = `http://localhost:3000/api/auth/verify-email?token=${encodeURIComponent(
    token,
  )}`;

  await sendEmail({
    to: email,
    subject: "Welcome to Perplexity Pro!",
    html: `
<div style="font-family: Inter, Arial, sans-serif; background-color:#0f172a; padding:20px;">
  <div style="max-width:600px; margin:auto; background:#111827; border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.4); border:1px solid #1f2937;">

    <!-- Header -->
    <div style="padding:20px; text-align:center; border-bottom:1px solid #1f2937;">
      <h1 style="color:#38bdf8; margin:0; font-size:22px; letter-spacing:1px;">
        Perplexity Pro
      </h1>
    </div>

    <!-- Body -->
    <div style="padding:30px;">
      <h2 style="color:#ffffff; margin-bottom:10px;">Hey ${username} 👋</h2>

      <p style="color:#9ca3af; font-size:15px; line-height:1.6;">
        Welcome to <b style="color:#38bdf8;">Perplexity Pro</b>. You're just one step away from unlocking powerful AI-driven answers.
      </p>

      <p style="color:#9ca3af; font-size:15px; line-height:1.6;">
        Please verify your email address to activate your account:
      </p>

      <!-- Button -->
      <div style="text-align:center; margin:30px 0;">
        <a href="${verificationLink}" 
           style="background:#38bdf8; color:#0f172a; padding:14px 28px; text-decoration:none; font-weight:bold; border-radius:8px; display:inline-block;">
          Verify Email
        </a>
      </div>

      <p style="color:#6b7280; font-size:13px;">
        If you didn’t sign up for this account, you can safely ignore this email.
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#0f172a; text-align:center; padding:15px; border-top:1px solid #1f2937;">
      <p style="margin:0; font-size:12px; color:#6b7280;">
        © ${new Date().getFullYear()} Perplexity Pro. All rights reserved.
      </p>
    </div>

  </div>
</div>
`,
  });

  return res
    .status(201)
    .json({ message: "User registered successfully", success: true, user });
};

export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        message: "Token missing",
        success: false,
      });
    }

    // verify token safely
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await userModel.findOne({ email: decoded.email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    // already verified check
    if (user.verify) {
      return res.status(200).json({
        message: "Email already verified",
        success: true,
      });
    }

    // verify user
    user.verify = true;
    await user.save();

    const htmlContent = `
        <h1>Email Verified Successfully</h1>
        <p>Hi ${user.username},</p>
        <p>Your email has been successfully verified. You can now log in to your Perplexity Pro account and start exploring!</p>
        <a href="http://localhost:3000/login" style="display:inline-block; padding:10px 20px; background-color:#38bdf8; color:#0f172a; text-decoration:none; border-radius:5px;">Go to Login</a>
        `;

    return res.send(htmlContent);
  } catch (error) {
    return res.status(400).json({
      message: error.message || "Invalid or expired token",
      success: false,
    });
  }
};

export const login = async (req, res) => {
  const { identifier, password, email, username } = req.body;

  const lookupValue = (identifier || email || username || '').trim();

  if (!lookupValue) {
    return res.status(400).json({ message: 'Email or Username is required', success: false });
  }

  const lookupRegex = { $regex: `^${lookupValue}$`, $options: 'i' };

  const user = await userModel.findOne({ $or: [{ email: lookupRegex }, { username: lookupRegex }] });

  if (!user) {
    return res.status(404).json({ message: 'User not found', success: false, err: 'not found' });
  }

  const isPasswordMatch = await user.comparedPassword(password);

    if (!isPasswordMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
        success: false,
        err: "invalid credentials",
      });
    }

    if (!user.verify) {
      return res.status(400).json({
        message: "Please verify your email before logging in",
        success: false,
        err: "email not verified",
      });
    }

    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: "login successful",
      success: true,
      user,
    });
};

export const getMe = async (req, res) => {
  const userId = req.user.id;

  const user = await userModel.findById(userId).select('-password');

  if (!user) {
    return res.status(404).json({ message: 'User not found', success: false });
  }
  res.status(200).json({ message: 'User found', success: true, user });
}


import { Request, Response } from "express";
import { authServices } from "./auth.services";


const signupUsers = async (req: Request, res: Response) => {
  const { name, email, password, phone, role } = req.body;

  // Basic validation
  if (!name || !email || !password || !phone) {
    return res.status(400).json({
      success: false,
      message: "name, email, password and phone are required",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: "password must be at least 6 characters",
    });
  }

  try {
    const result = await authServices.signupUsers({
      name,
      email,
      password,
      phone,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (err: any) {
    if (err.code === "EMAIL_EXISTS") {
      return res.status(409).json({
        success: false,
        message: err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

const loginUsers = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  try {
    const result = await authServices.loginUsers({ email, password });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (err: any) {
    res.status(401).json({
      success: false,
      message: err.message,
    });
  }
};

export const authController = {
  signupUsers,
  loginUsers
};

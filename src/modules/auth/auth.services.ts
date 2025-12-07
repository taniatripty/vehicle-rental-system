
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db";

interface SignupPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  role?: string;
}
interface LoginPayload {
  email: string;
  password: string;
}

const signupUsers = async (payload: SignupPayload) => {
  const { name, email, password, phone, role = "customer" } = payload;

  // Email must be lowercase
  const normalizedEmail = email.toLowerCase().trim();

  // 1. Check if user already exists
  const existing = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [normalizedEmail]
  );

  if (existing.rows.length > 0) {
    const err: any = new Error("Email already exists");
    err.code = "EMAIL_EXISTS";
    throw err;
  }

  // 2. Hash password (moved inside this service)
  const salt = await bcrypt.genSalt(10);
  const hashedPass = await bcrypt.hash(password, salt);

  // 3. Insert new user
  const result = await pool.query(
    `
     INSERT INTO users (name, email, password, phone, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, phone, role
    `,
    [name, normalizedEmail, hashedPass, phone, role]
  );

  return result.rows[0];
};

const loginUsers = async (payload: LoginPayload) => {
  const { email, password } = payload;
  const normalizedEmail = email.toLowerCase().trim();

  const userQuery = await pool.query("SELECT * FROM users WHERE email = $1", [
    normalizedEmail,
  ]);

  if (userQuery.rows.length === 0) {
    throw new Error("Invalid email or password");
  }

  const user = userQuery.rows[0];

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  // Generate JWT
  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || "secretkey",
    { expiresIn: "7d" }
  );

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    token,
  };
};

export const authServices = {
  signupUsers,
  loginUsers
};

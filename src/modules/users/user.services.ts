import { pool } from "../../config/db";


interface UpdateUserPayload {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  password?: string;
}

const getAllUsers = async () => {
  const result = await pool.query(
    `SELECT * FROM users `
  );
  return result.rows;
};

const updateUser = async (userId: number, payload: UpdateUserPayload) => {
  const { name, email, phone, role, password } = payload;

  const result = await pool.query(
    `UPDATE users
     SET
       name = COALESCE($1, name),
       email = COALESCE($2, email),
       phone = COALESCE($3, phone),
       role = COALESCE($4, role),
       password = COALESCE($5, password)
     WHERE id = $6
     RETURNING id, name, email, phone, role`,
    [name, email?.toLowerCase(), phone, role, password, userId]
  );

  return result.rows[0];
};

const checkActiveBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT * FROM bookings WHERE customer_id = $1 AND status = 'active'`,
    [userId]
  );
  return result.rows.length > 0; // true if active bookings exist
};

const deleteUser = async (userId: number) => {
  const result = await pool.query(
    `DELETE FROM users WHERE id = $1 RETURNING id, name, email, phone, role`,
    [userId]
  );
  return result.rows[0]; // deleted user
};

export const userServices = {
  getAllUsers,
  updateUser,
  checkActiveBookings,
  deleteUser
};
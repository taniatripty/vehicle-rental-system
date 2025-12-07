import { pool } from "../../config/db";



export interface VehiclePayload {
  vehicle_name: string;
  type: string;
  registration_number: string;
  daily_rent_price: number;
  availability_status: string;
}

const createVehicle = async (payload: VehiclePayload) => {
  const {
    vehicle_name,
    type,
    registration_number,
    daily_rent_price,
    availability_status,
  } = payload;

  try {
    const result = await pool.query(
      `
      INSERT INTO vehicles (
        vehicle_name,
        type,
        registration_number,
        daily_rent_price,
        availability_status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, vehicle_name, type, registration_number, daily_rent_price, availability_status
      `,
      [
        vehicle_name,
        type,
        registration_number.toLowerCase().trim(),
        daily_rent_price,
        availability_status,
      ]
    );

    return result.rows[0];
  } catch (err: any) {
    // Unique violation (registration_number) in Postgres -> code 23505
    if (err.code === "23505") {
      const error: any = new Error("Vehicle registration number already exists");
      error.code = "REG_EXISTS";
      throw error;
    }
    throw err;
  }
};

const getAllVehicles = async () => {
  const result = await pool.query(`SELECT * FROM vehicles `);
  return result.rows;
};
const getVehicleById = async (vehicleId: number) => {
  const result = await pool.query(
    `SELECT * FROM vehicles WHERE id = $1`,
    [vehicleId]
  );

  return result.rows[0]; // return single row
};

const updateVehicle = async (vehicleId: number, payload: any) => {
  const {
    vehicle_name,
    type,
    registration_number,
    daily_rent_price,
    availability_status,
  } = payload;

  const result = await pool.query(
    `UPDATE vehicles
     SET 
      vehicle_name = COALESCE($1, vehicle_name),
      type = COALESCE($2, type),
      registration_number = COALESCE($3, registration_number),
      daily_rent_price = COALESCE($4, daily_rent_price),
      availability_status = COALESCE($5, availability_status)
     WHERE id = $6
     RETURNING *`,
    [
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
      vehicleId,
    ]
  );

  return result.rows[0]; // if no row => not found
};

const checkActiveBookings = async (vehicleId: number) => {
  const result = await pool.query(
    `SELECT * FROM bookings WHERE vehicle_id = $1 AND status = 'active'`,
    [vehicleId]
  );
  return result.rows.length > 0; // true if active bookings exist
};

const deleteVehicle = async (vehicleId: number) => {
  const result = await pool.query(
    `DELETE FROM vehicles WHERE id = $1 RETURNING *`,
    [vehicleId]
  );
  return result.rows[0];
};
export const vehicleServices = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  checkActiveBookings
};

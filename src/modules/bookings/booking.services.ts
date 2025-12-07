import { pool } from "../../config/db";
import dayjs from "dayjs";

interface BookingPayload {
  customer_id: number;
  vehicle_id: number;
  rent_start_date: string; // ISO date string
  rent_end_date: string;   // ISO date string
}

const createBooking = async (payload: BookingPayload) => {
  const { customer_id, vehicle_id, rent_start_date, rent_end_date } = payload;

  // 1️⃣ Validate vehicle exists and availability
  const vehicleResult = await pool.query(
    `SELECT * FROM vehicles WHERE id = $1`,
    [vehicle_id]
  );

  if (vehicleResult.rows.length === 0) {
    throw new Error("Vehicle not found");
  }

  const vehicle = vehicleResult.rows[0];
  if (vehicle.availability_status !== "available") {
    throw new Error("Vehicle is not available");
  }

  // 2️⃣ Validate dates
  const startDate = new Date(rent_start_date);
  const endDate = new Date(rent_end_date);

  if (endDate <= startDate) {
    throw new Error("rent_end_date must be after rent_start_date");
  }

  // 3️⃣ Calculate total price
  const timeDiff = endDate.getTime() - startDate.getTime();
  const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  const total_price = Number(vehicle.daily_rent_price) * days;

  // 4️⃣ Insert booking
  const bookingResult = await pool.query(
    `INSERT INTO bookings (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, "active"]
  );

  // 5️⃣ Update vehicle status to booked
  await pool.query(
    `UPDATE vehicles SET availability_status = 'booked' WHERE id = $1`,
    [vehicle_id]
  );

  return bookingResult.rows[0];
};

const getAllBookings = async () => {
  const result = await pool.query(`
      SELECT 
        b.*,
        u.name AS customer_name,
        v.vehicle_name
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      JOIN vehicles v ON b.vehicle_id = v.id
      ORDER BY b.id DESC
  `);

  return result.rows;
};

const getCustomerBookings = async (customerId: number) => {
  const result = await pool.query(
    `
      SELECT 
        b.*,
        v.vehicle_name
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      WHERE b.customer_id = $1
      ORDER BY b.id DESC
    `,
    [customerId]
  );

  return result.rows;
};

const updateBookingStatusService = async (bookingId: number, loggedUser: any) => {
  // Fetch booking
  const bookingRes = await pool.query(`SELECT * FROM bookings WHERE id = $1`, [bookingId]);
  if (bookingRes.rows.length === 0) throw new Error("Booking not found");

  const booking = bookingRes.rows[0];
  const today = dayjs().format("YYYY-MM-DD");

  // CUSTOMER: cancel before start date
  if (loggedUser.role === "customer") {
    if (loggedUser.id !== booking.customer_id) throw new Error("Cannot modify others' bookings");
    if (dayjs(today).isAfter(dayjs(booking.rent_start_date))) throw new Error("Cannot cancel after start date");

    await pool.query(`UPDATE bookings SET status = 'cancelled' WHERE id = $1`, [bookingId]);
    await pool.query(`UPDATE vehicles SET availability_status = 'available' WHERE id = $1`, [booking.vehicle_id]);

    return { status: "cancelled" };
  }

  // ADMIN: mark as returned
  if (loggedUser.role === "admin") {
    await pool.query(`UPDATE bookings SET status = 'returned' WHERE id = $1`, [bookingId]);
    await pool.query(`UPDATE vehicles SET availability_status = 'available' WHERE id = $1`, [booking.vehicle_id]);

    return { status: "returned" };
  }

  throw new Error("Not authorized to update booking");
};
export const bookingServices = {
  createBooking,
  getAllBookings,
  getCustomerBookings,
  updateBookingStatusService
};

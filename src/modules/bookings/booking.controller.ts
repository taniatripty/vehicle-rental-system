import { Request, Response } from "express";
import { bookingServices } from "./booking.services";

const createBooking = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: user not logged in",
      });
    }

    const { vehicle_id, rent_start_date, rent_end_date } = req.body;

    // Customer can only create booking for self
    const customer_id = req.user.id;

    const booking = await bookingServices.createBooking({
      customer_id,
      vehicle_id,
      rent_start_date,
      rent_end_date,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (err: any) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

const getBookings = async (req: Request, res: Response) => {
  try {
    const loggedInUser = req.user;

    if (!loggedInUser) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    let data;

    if (loggedInUser.role === "admin") {
      // Admin → get all bookings
      data = await bookingServices.getAllBookings();
    } else {
      // Customer → get only his bookings
      data = await bookingServices.getCustomerBookings(loggedInUser.id);
    }

    res.status(200).json({
      success: true,
      message: "Bookings fetched successfully",
      data,
    });

  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const updateBookingStatus = async (req: Request, res: Response) => {
  const { bookingId } = req.params;
  const loggedUser = req.user;

  try {
    const result = await bookingServices.updateBookingStatusService(
      Number(bookingId),
      loggedUser
    );

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};


export const bookingController = {
  createBooking,
  getBookings,
  updateBookingStatus
};

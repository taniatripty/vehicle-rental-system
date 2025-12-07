import express from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";


const router = express.Router();

// Customer or Admin
router.post("/", auth("customer", "admin"), bookingController.createBooking);
router.get("/", auth("admin", "customer"), bookingController.getBookings);
router.put("/:bookingId", auth("admin", "customer"), bookingController.updateBookingStatus);
 export const bookingRoutes=router;

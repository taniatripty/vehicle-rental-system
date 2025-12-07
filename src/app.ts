import initDB from "./config/db";
import express, { Request, Response } from 'express'
import { authRoutes } from "./modules/auth/auth.routes";
import { vehicleRoutes } from "./modules/vehicles/vehicle.routes";
import { userRoutes } from "./modules/users/user.routes";
import { bookingRoutes } from "./modules/bookings/booking.routes";

const app = express()
app.use(express.json());

initDB();
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/vehicles",vehicleRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.get('/', (req:Request, res:Response) => {
  res.send('vehicle rental system !')
})

export default app;
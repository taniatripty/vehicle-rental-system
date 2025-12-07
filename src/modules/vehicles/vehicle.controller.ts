
import { Request, Response } from "express";
import { vehicleServices } from "./vehicle.services";

const createVehicle = async (req: Request, res: Response) => {
  const {
    vehicle_name,
    type,
    registration_number,
    daily_rent_price,
    availability_status,
  } = req.body;

 
  if (
    !vehicle_name ||
    !type ||
    !registration_number ||
    daily_rent_price === undefined ||
    daily_rent_price === null ||
    !availability_status
  ) {
    return res.status(400).json({
      success: false,
      message: "All fields are required: vehicle_name, type, registration_number, daily_rent_price, availability_status",
    });
  }

  // Optionally validate numeric and positive price
  if (typeof daily_rent_price !== "number" || Number(daily_rent_price) <= 0) {
    return res.status(400).json({
      success: false,
      message: "daily_rent_price must be a positive number",
    });
  }

  

  try {
    const result = await vehicleServices.createVehicle({
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
    });

    return res.status(201).json({
      success: true,
      message: "Vehicle added successfully",
      data: result,
    });
  } catch (err: any) {
    if (err.code === "REG_EXISTS") {
      return res.status(409).json({
        success: false,
        message: err.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: err.message || "Internal server error",
    });
  }
};

const getVehicles = async (req: Request, res: Response) => {
  try {
    const result = await vehicleServices.getAllVehicles();

    res.status(200).json({
      success: true,
      message: "All vehicles fetched successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const getVehicleById = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;

    const result = await vehicleServices.getVehicleById(Number(vehicleId));

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Vehicle fetched successfully",
      data: result,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const updateVehicle = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;

    const updated = await vehicleServices.updateVehicle(Number(vehicleId), req.body);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Vehicle updated successfully",
      data: updated,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const deleteVehicle = async (req: Request, res: Response) => {
  try {
    const { vehicleId } = req.params;

    // 1️⃣ Check if vehicle exists
    const vehicle = await vehicleServices.getVehicleById(Number(vehicleId));
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    // 2️⃣ Check if there are active bookings
    const hasActive = await vehicleServices.checkActiveBookings(Number(vehicleId));
    if (hasActive) {
      return res.status(400).json({
        success: false,
        message: "Vehicle cannot be deleted because active bookings exist",
      });
    }

    // 3️⃣ Delete vehicle
    const deletedVehicle = await vehicleServices.deleteVehicle(Number(vehicleId));

    res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully",
      data: deletedVehicle,
    });

  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
export const vehicleController = {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle
};

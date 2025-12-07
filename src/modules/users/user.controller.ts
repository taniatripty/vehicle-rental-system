import { Request, Response } from "express";
import { userServices } from "./user.services";

const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await userServices.getAllUsers();

    res.status(200).json({
      success: true,
      message: "All users fetched successfully",
      data: users,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const updateUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // ✅ Runtime check for TypeScript safety
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: user not logged in",
      });
    }

    const loggedInUser = req.user;

    // Only admin can update any user OR customer updating own profile
    if (loggedInUser.role !== "admin" && Number(userId) !== loggedInUser.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: cannot update other user's profile",
      });
    }

    // If customer, prevent updating role
    if (loggedInUser.role !== "admin" && req.body.role) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized: cannot change role",
      });
    }

    const updatedUser = await userServices.updateUser(Number(userId), req.body);

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const deleteUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // 1️⃣ Check if user exists
    const users = await userServices.getAllUsers();
    const user = users.find(u => u.id === Number(userId));
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 2️⃣ Check active bookings
    const hasActive = await userServices.checkActiveBookings(Number(userId));
    if (hasActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete user with active bookings",
      });
    }

    // 3️⃣ Delete user
    const deletedUser = await userServices.deleteUser(Number(userId));

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: deletedUser,
    });

  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

export const userController = {
  getUsers,
  updateUser,
  deleteUser
};

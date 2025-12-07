import express from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth";


const router = express.Router();

// ADMIN ONLY
router.get("/", auth("admin"), userController.getUsers);
router.put("/:userId", auth(), userController.updateUser);
router.delete("/:userId", auth("admin"), userController.deleteUser);
export const userRoutes=router

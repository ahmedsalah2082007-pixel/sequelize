import { Router } from "express";
import * as userService from "./user.service.js";

const router = Router();

router.post("/signup", userService.signup);
router.get("/by-email", userService.getByEmail);
router.put("/:id", userService.createOrUpdate);
router.get("/:id", userService.getById);

export default router;

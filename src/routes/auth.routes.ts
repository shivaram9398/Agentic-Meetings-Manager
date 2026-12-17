import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { AuthService } from "../services/auth.service";
import { UserRepository } from "../repositories/user.repository";
import {
  loginRateLimiter,
  registerRateLimiter,
} from "../middlewares/rate-limit.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { loginSchema, registerSchema } from "../validators/auth.validator";

const router = Router();

// Create dependencies
const userRepository = new UserRepository();

const authService = new AuthService(userRepository);

const authController = new AuthController(authService);

// Public routes
router.post(
  "/register",
  registerRateLimiter,
  validateBody(registerSchema),
  authController.register,
);

router.post(
  "/login",
  loginRateLimiter,
  validateBody(loginSchema),
  authController.login,
);

export default router;

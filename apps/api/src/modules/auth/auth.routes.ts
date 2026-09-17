import { Router } from "express";
import { authRouterHandlers } from "./auth.middleware.js";

export const authRouter = Router();

authRouter.post("/owner/register", ...authRouterHandlers.register);
authRouter.post("/owner/login", ...authRouterHandlers.login);
authRouter.post("/refresh", ...authRouterHandlers.refresh);

import express from "express";
import { requireAccessPassword } from "../middleware/auth.js";

const router = express.Router();

router.post("/verify", requireAccessPassword, (_request, response) => {
  response.json({ authenticated: true });
});

export default router;

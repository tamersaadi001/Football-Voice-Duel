import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import playersRouter from "./players";
import roomsRouter from "./rooms";
import matchesRouter from "./matches";
import profileRouter from "./profile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(playersRouter);
router.use(roomsRouter);
router.use(matchesRouter);
router.use(profileRouter);

export default router;

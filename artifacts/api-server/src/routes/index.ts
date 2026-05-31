import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studentsRouter from "./students";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(studentsRouter);
router.use(analyticsRouter);

export default router;

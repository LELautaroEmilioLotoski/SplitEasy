import { Router } from "express";
import { groupsRouter } from "./groups.routes";

export const apiRouter = Router();

apiRouter.use("/groups", groupsRouter);
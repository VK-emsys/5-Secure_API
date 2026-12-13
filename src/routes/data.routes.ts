import { Router } from "express";

import { AccessDirection } from "@prisma/client";

import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";

import {
    uploadScheduleController,
    getScheduleController
} from "../modules/schedules/schedule.controller";


const router = Router();


// Upload scheduling data
router.post(
    "/",
    authenticate,
    authorize(AccessDirection.PROVIDE),
    uploadScheduleController
);


// Retrieve latest scheduling data
router.get(
    "/:entityId",
    authenticate,
    authorize(AccessDirection.RECEIVE),
    getScheduleController
);


export default router;
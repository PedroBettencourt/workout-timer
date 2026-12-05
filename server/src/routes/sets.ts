import { Router, Response } from "express";
import { body, validationResult } from "express-validator";
import { requireAuth, AuthRequest } from "../middleware/requireAuth";
import { getSetsByUser, createSet, updateSet, deleteSet } from "../lib/queries";
import { MAX_REPS, WorkoutType } from "../../../shared/utils";

const router = Router();
router.use(requireAuth);

const validateSet = [
    body("date")
        .exists()
        .isISO8601()
        .withMessage("Invalid date"),
    body("reps")
        .exists()
        .isInt({ min: 1, max: MAX_REPS })
        .withMessage("Invalid reps"),
    body("type")
        .optional()
        .isIn(["sixcount", "navyseals", "none"])
        .withMessage("Invalid type"),
];

router.get("/", async (req: AuthRequest, res: Response) => {
    const sets = await getSetsByUser(req.userId!);

    res.json(sets);
});

router.post("/", validateSet, async(req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array().map(e => e.msg) });
        return;
    }

    const { date, reps, type } = req.body;

    const created = await createSet(req.userId!, new Date(date), reps, (type ?? "none") as WorkoutType);

    res.status(201).json(created);
});

router.patch("/:id", validateSet, async(req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array().map(e => e.msg) });
        return;
    }

    const { date, reps, type } = req.body;

    const updated = await updateSet(req.params.id as string, req.userId!, new Date(date), reps, (type ?? "none") as WorkoutType);
    if (!updated) {
        res.status(404).json({ errors: ["Not found"] });
        return;
    }

    res.status(200).json(updated);
});

router.delete("/:id", async(req: AuthRequest, res: Response) => {
    const deleted = await deleteSet(req.params.id as string, req.userId!);
    if (!deleted) {
        res.status(404).json({ errors: ["Not found"] });
        return;
    }

    res.status(200).json(deleted);
});

export default router;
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
        .exists()
        .isIn(["sixcount", "navyseals", "none"]),
];

router.get("/", async (req: AuthRequest, res: Response) => {
    const sets = await getSetsByUser(req.userId!);

    res.json(sets);
});

router.post("/", validateSet, async(req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json(errors);
        return;
    }

    const { date, reps, type } = req.body;
    if (!date || !reps) {
        res.status(400).json({ error: "date and reps are required" });
        return;
    }

    const created = await createSet(req.userId!, new Date(date), reps, (type ?? "none") as WorkoutType);

    res.json(created);
});

router.patch("/:id", validateSet, async(req: AuthRequest, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json(errors);
        return;
    }

    const { date, reps, type } = req.body;
    if (!date || !reps) {
        res.status(400).json({ error: "date and reps are required" });
        return;
    }

    const updated = await updateSet(req.params.id as string, req.userId!, new Date(date), reps, (type ?? "none") as WorkoutType);
    if (!updated) {
        res.status(404).json({ error: "Not found" });
        return;
    }

    res.json(updated);
});

router.delete("/:id", async(req: AuthRequest, res: Response) => {
    const deleted = await deleteSet(req.params.id as string, req.userId!);
    if (!deleted) {
        res.status(404).json({ error: "not found" });
        return;
    }

    res.json(deleted);
});

export default router;
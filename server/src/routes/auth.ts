import { Router, Request, Response } from "express";
import { body, validationResult } from "express-validator";
import { findUserByEmail, findUserByUsername, createUser } from "../lib/queries";
import argon2 from "argon2";
import { signToken } from "../lib/jwt";

const router = Router();

const validateUser = [
    body("email")
        .exists()
        .trim()
        .isEmail()
        .withMessage("Invalid email"),
    body("password")
        .exists()
        .trim()
        .isLength({ min: 6 })
        .withMessage("Invalid password"),
    body("username")
        .optional()
        .trim()
        .matches(/^[a-zA-Z0-9]{3,}$/)
        .withMessage("Invalid username"),
];

router.post("/register", validateUser, async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json(errors);
        return;
    }

    const { email, password, username } = req.body;
    if (!email || !password) {
        res.status(400).json({ error: "Email and password are required" });
        return ;
    }

    const existingEmail = await findUserByEmail(email);
    if (existingEmail) {
        res.status(409).json({ error: "Email already in use"});
        return;
    }

    if (username) {
        const existingUsername = await findUserByUsername(username);
        if (existingUsername) {
            res.status(409).json({ error: "Username already in use"});
            return;
        };
    }

    const passwordHash = await argon2.hash(password);
    const user = await createUser(email, passwordHash, username);
    const token = signToken(user.id);

    res.json({ token });
});

const validateLogin = [
    body("email").exists().trim().isEmail().withMessage("Invalid email"),
    body("password").exists().withMessage("Password required"),
];

router.post("/login", validateLogin, async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json(errors);
        return;
    };

    const { email, password } = req.body;

    const user = await findUserByEmail(email);
    if (!user || !(await argon2.verify(user.passwordHash, password))) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
    }

    const token = signToken(user.id)
    res.json({ token });
});

export default router;
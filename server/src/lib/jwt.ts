import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET!;
const EXPIRES_IN = "7d";

export function signToken(userId: string): string {
    return jwt.sign({ userId }, SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyToken(token: string): { userId: string } {
    return jwt.verify(token, SECRET) as { userId: string };
}
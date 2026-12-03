import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../app";
import * as queries from "../lib/queries";

vi.mock("../lib/queries", () => ({
    findUserByEmail: vi.fn(),
    findUserByUsername: vi.fn(),
    createUser: vi.fn(),
}));

vi.mock("argon2", () => ({
    default: {
        hash: vi.fn().mockResolvedValue("hashed_password"),
        verify: vi.fn().mockResolvedValue(true),
    },
}));

describe("Register", () => {

    beforeEach(() => vi.clearAllMocks());

    it ("returns 400 when email is missing", async () => {
        const res = await request(app)
            .post("/auth/register")
            .send({ password: "password123" });

        expect(res.status).toBe(400);
        const error = res.body.errors[1];
        expect(error.msg).toBe("Invalid email");
    });

    it ("returns 400 when password is missing", async () => {
        const res = await request(app)
            .post("/auth/register")
            .send({ email: "aaa@aaa.com" });

        expect(res.status).toBe(400);
        const error = res.body.errors[1];
        expect(error.msg).toBe("Invalid password");
    });

    it("returns 400 when password is too short", async () => {
        const res = await request(app)
            .post("/auth/register")
            .send({ email: "aaa@aaa.com", password: "pass" });

        expect(res.status).toBe(400);
        const error = res.body.errors[0];
        expect(error.msg).toBe("Invalid password");
    });

    it("returns 400 when username is invalid", async () => {
        const res = await request(app)
            .post("/auth/register")
            .send({ email: "aaa@aaa.com", password: "password", username: "ab" });

        expect(res.status).toBe(400);
        const error = res.body.errors[0];
        expect(error.msg).toBe("Invalid username");
    });

    it("returns 409 when email is already in use", async () => {
        vi.mocked(queries.findUserByEmail).mockResolvedValue({ id: "1", email: "aaa@aaa.com" } as any);

        const res = await request(app)
            .post("/auth/register")
            .send({ email: "aaa@aaa.com", password: "longpassword" });

        expect(res.status).toBe(409);
        const error = res.body.error;
        expect(error).toBe("Email already in use");
    });

    it("returns 409 when username is already in use", async () => {
        vi.mocked(queries.findUserByEmail).mockResolvedValue(null);
        vi.mocked(queries.findUserByUsername).mockResolvedValue({ id: "1", email: "bbb@bbb.com", username: "username" } as any);

        const res = await request(app)
            .post("/auth/register")
            .send({ email: "aaa@aaa.com", password: "longpassword", username: "username" });

        expect(res.status).toBe(409);
        const error = res.body.error;
        expect(error).toBe("Username already in use");
    });

    it("returns token on successful registration", async () => {
        vi.mocked(queries.findUserByEmail).mockResolvedValue(null);
        vi.mocked(queries.findUserByUsername).mockResolvedValue(null);
        vi.mocked(queries.createUser).mockResolvedValue({ id: "1", email: "aaa@aaa.com" } as any);

        const res = await request(app)
            .post("/auth/register")
            .send({ email: "aaa@aaa.com", password: "longpassword" });

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty("token");
    });
});

describe("Login", () => {

    beforeEach(() => vi.clearAllMocks());

    it("returns 400 when email or password are invalid", async () => {
        const res = await request(app)
            .post("/auth/login")
            .send({ email: "aaa", password: "123"});

        expect(res.status).toBe(400);
        const error = res.body.errors[0];
        expect(error.msg).toBe("Invalid email");
    });

    it("returns 400 when password is missing", async () => {
        const res = await request(app)
            .post("/auth/login")
            .send({ email: "aaa@aaa.com" });

        expect(res.status).toBe(400);
        const error = res.body.errors[0];
        expect(error.msg).toBe("Password required");
    });

    it("returns 401 when email does not exist", async () => {
        vi.mocked(queries.findUserByEmail).mockResolvedValue(null);

        const res = await request(app)
            .post("/auth/login")
            .send({ email: "aaa@aaa.com", password: "123" });

        expect(res.status).toBe(401);
        const error = res.body.error;
        expect(error).toBe("Invalid credentials");
    });

    it("returns 401 if password is wrong", async () => {
        vi.mocked(queries.findUserByEmail).mockResolvedValue({ id: "1", email: "aaa@aaa.com", passwordHash: "hashed" } as any);
        
        const { default: argon2 } = await import("argon2");
        vi.mocked(argon2.verify).mockResolvedValue(false);

        const res = await request(app)
            .post("/auth/login")
            .send({ email: "aaa@aaa.com", password: "wrong" });

        expect(res.status).toBe(401);
        const error = res.body.error;
        expect(error).toBe("Invalid credentials");
    });

    it("returns token on successful login", async () => {
        vi.mocked(queries.findUserByEmail).mockResolvedValue({ id: "1", email: "aaa@aaa.com", passwordHash: "hashed" } as any);
        
        const { default: argon2 } = await import("argon2");
        vi.mocked(argon2.verify).mockResolvedValue(true);

        const res = await request(app)
            .post("/auth/login")
            .send({ email: "aaa@aaa.com", password: "correct" });

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("token");
    });
})
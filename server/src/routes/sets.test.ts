import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../app";
import { signToken } from "../lib/jwt";
import * as queries from "../lib/queries";
import { WorkoutType } from "../../../shared/utils";

vi.mock("../lib/queries", () => ({
    getSetsByUser: vi.fn(),
    createSet: vi.fn(),
    updateSet: vi.fn(),
    deleteSet: vi.fn(),
}));

const userId = "user";
const token = signToken(userId);
const authHeader = { Authorization: `Bearer ${token}` };

const mockedSet = { id: "1", userId, date: "2026-01-01T00:00:00.000Z", reps: 10, type: "none" };

describe("Get", () => {

    beforeEach(() => vi.clearAllMocks());

    it ("returns 401 without token", async () => {
        const res = await request(app).get("/sets")

        expect(res.status).toBe(401);
    });

    it ("returns sets for the user", async () => {
        vi.mocked(queries.getSetsByUser).mockResolvedValue([mockedSet] as any)
        const res = await request(app).get("/sets").set(authHeader);

        expect(res.status).toBe(200);
        expect(res.body).toEqual([mockedSet]);
    });
});

describe("Post", () => {

    beforeEach(() => vi.clearAllMocks());

    it("returns 401 without token", async () => {
        const res = await request(app).post("/sets").send(mockedSet);
        expect(res.status).toBe(401);
    });

    it("returns 400 when date, reps or type are invalid", async () => {
        const res = await request(app)
            .post("/sets")
            .set(authHeader)
            .send({ date: "aa", reps: 0, type: "aa" });
        
        expect(res.status).toBe(400);
        const errors = res.body.errors;
        expect(errors[0].msg).toBe("Invalid date");
        expect(errors[1].msg).toBe("Invalid reps");
        expect(errors[2].msg).toBe("Invalid type");
    });

    it("returns 400 when date or reps or type are missing", async () => {
        const res = await request(app)
            .post("/sets")
            .set(authHeader)
            .send({});
        
        expect(res.status).toBe(400);
        const errors = res.body.errors;
        expect(errors[0].msg).toBe("Invalid value");
    });

    it ("returns 201 for successful creation", async () => {
        vi.mocked(queries.createSet).mockResolvedValue(mockedSet as any);

        const res = await request(app)
            .post("/sets")
            .set(authHeader)
            .send(mockedSet);

        expect(res.status).toBe(201);
        expect(res.body).toEqual(mockedSet);
    });
});

describe("Patch", () => {

    beforeEach(() => vi.clearAllMocks());

    it("returns 401 without token", async () => {
        const res = await request(app).patch("/sets/1").send(mockedSet);
        expect(res.status).toBe(401);
    });

    it("returns 400 when date, reps or type are invalid", async () => {
        const res = await request(app)
            .patch("/sets/1")
            .set(authHeader)
            .send({ date: "aa", reps: 0, type: "aa" });
        
        expect(res.status).toBe(400);
        const errors = res.body.errors;
        expect(errors[0].msg).toBe("Invalid date");
        expect(errors[1].msg).toBe("Invalid reps");
        expect(errors[2].msg).toBe("Invalid type");
    });

    it("returns 404 if set id does not exist", async () => {
        vi.mocked(queries.updateSet).mockResolvedValue(null);

        const res = await request(app)
            .patch("/sets/2")
            .set(authHeader)
            .send({...mockedSet, reps: 15});
        
        expect(res.status).toBe(404);
        const error = res.body.error;
        expect(error).toBe("Not found");
    });

    it ("returns 200 for successful update", async () => {
        vi.mocked(queries.updateSet).mockResolvedValue({...mockedSet, reps: 15} as any);

        const res = await request(app)
            .patch("/sets/1")
            .set(authHeader)
            .send({...mockedSet, reps: 15});

        expect(res.status).toBe(200);
        expect(res.body).toEqual({...mockedSet, reps: 15});
    });
});

describe("Delete", () => {

    beforeEach(() => vi.clearAllMocks());

    it("returns 401 without token", async () => {
        const res = await request(app).delete("/sets/1");
        expect(res.status).toBe(401);
    });

    it("returns 404 when set does not exist", async () => {
        vi.mocked(queries.deleteSet).mockResolvedValue(null);

        const res = await request(app)
            .delete("/sets/1")
            .set(authHeader);

        expect(res.status).toBe(404);
        const error = res.body.error;
        expect(error).toBe("Not found");
    });

    it ("returns 200 for successful delete", async () => {
        vi.mocked(queries.deleteSet).mockResolvedValue(mockedSet as any);

        const res = await request(app)
            .delete("/sets/1")
            .set(authHeader)

        expect(res.status).toBe(200);
        expect(res.body).toEqual(mockedSet);
    });
});
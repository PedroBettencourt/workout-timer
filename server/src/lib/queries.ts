import { db } from "../prisma/db.js";
import { type WorkoutType } from "../../../shared/utils.js";

// Users
export function createUser(email: string, passwordHash: string, username?: string) {
    return db.orm.public.User.create({ email, username, passwordHash } as any)
}

export function findUserByEmail(email: string) {
    return db.orm.public.User.where({ email }).first()
}

export function findUserByUsername(username: string) {
    return db.orm.public.User.where({ username }).first()
}

// Sets
export function getSetsByUser(userId: string) {
    return db.orm.public.WorkoutSet
        .where({ userId })
        .orderBy((s) => s.date.desc())
        .all();
}

export function createSet(userId: string, date: Date, reps: number, type: WorkoutType) {
    return db.orm.public.WorkoutSet.create({ userId, date, reps, type });
}

export function updateSet(id: string, userId: string, date: Date, reps: number, type: WorkoutType) {
    return db.orm.public.WorkoutSet
        .where({ id, userId })
        .update({ date, reps, type });
}

export function deleteSet(id: string, userId: string) {
    return db.orm.public.WorkoutSet
        .where({ id, userId })
        .delete();
}
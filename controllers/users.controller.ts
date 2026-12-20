import type { NextFunction, Request, Response } from 'express';
import { getUsers, getUser, createUser, updateUser, deleteUser } from '../services/users.service.ts';
import type { CreateUserInput, UpdateUserInput } from '../types/users.types.ts';

type UserResponse = Response<unknown, { userId: number }>;

export function validateUserId(req: Request, res: UserResponse, next: NextFunction): void {
    const rawId = req.params.id;
    const id = Number(rawId);
    if (typeof rawId !== 'string' || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Неверный формат id' });
        return;
    }
    res.locals.userId = id;
    next();
}

export async function getUsersController(_req: Request, res: Response): Promise<void> {
    const users = await getUsers();
    res.status(200).json(users);
}

export async function getUserByIdController(_req: Request, res: UserResponse): Promise<void> {
    const user = await getUser(res.locals.userId);
    if (user === null) {
        res.status(404).json({ error: 'Пользователь не найден' });
        return;
    }
    res.status(200).json(user);
}

export async function deleteUserController(_req: Request, res: UserResponse): Promise<void> {
    const deleted = await deleteUser(res.locals.userId);
    if (!deleted) {
        res.status(404).json({ error: 'Пользователь не найден' });
        return;
    }
    res.status(204).end();
}

export async function createUserController(req: Request, res: Response): Promise<void> {
    const input: CreateUserInput = req.body;
    const user = await createUser(input);
    if (user === 'emailTooLong') {
        res.status(400).json({ error: 'Email слишком длинный для сохранения' });
        return;
    }
    if (user === 'emailTaken') {
        res.status(409).json({ error: 'Пользователь с таким email уже существует' });
        return;
    }
    res.status(201).json(user);
}

export async function updateUserController(req: Request, res: UserResponse): Promise<void> {
    const input: UpdateUserInput = req.body;
    const user = await updateUser(res.locals.userId, input);
    if (user === null) {
        res.status(404).json({ error: 'Пользователь не найден' });
        return;
    }
    if (user === 'emailTooLong') {
        res.status(400).json({ error: 'Email слишком длинный для сохранения' });
        return;
    }
    if (user === 'emailTaken') {
        res.status(409).json({ error: 'Пользователь с таким email уже существует' });
        return;
    }
    res.status(200).json(user);
}

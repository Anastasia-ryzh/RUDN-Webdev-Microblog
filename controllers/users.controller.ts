import type { NextFunction, Request, Response } from 'express';
import { getUsers, getUser, createUser, updateUser } from '../services/users.service.ts';
import type { CreateUserInput, UpdateUserInput } from '../types/users.types.ts';

type UserResponse = Response<unknown, { userId: number }>;

export function validateUserId(req: Request, res: UserResponse, next: NextFunction): void {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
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

export async function createUserController(req: Request, res: Response): Promise<void> {
    const input: CreateUserInput = req.body;
    const user = await createUser(input);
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
    if (user === 'emailTaken') {
        res.status(409).json({ error: 'Пользователь с таким email уже существует' });
        return;
    }
    res.status(200).json(user);
}

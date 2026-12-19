import { getUsers, getUser, createUser, updateUser } from '../services/user.service.ts';
import type { Request, Response } from 'express';

export async function getUsersController(_req: Request, res: Response): Promise<void> {
    const users = await getUsers();
    res.status(200).json(users);
}

export async function getUserByIdController(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Неверный формат id' });
        return;
    }
    const user = await getUser(id);
    if (user === null) {
        res.status(404).json({ error: 'Пользователь не найден' });
        return;
    }
    res.status(200).json(user);
}

export async function createUserController(req: Request, res: Response): Promise<void> {
    const { email, displayName } = req.body;
    if (typeof email !== 'string' || typeof displayName !== 'string') {
        res.status(400).json({ error: 'Поля email и displayName должны быть строками' });
        return;
    }
    const trimmedEmail = email.trim();
    const trimmedDisplayName = displayName.trim();
    if (!/^[^\s@]+@[^\s@]+$/.test(trimmedEmail)) {
        res.status(400).json({ error: 'Неверный формат email' });
        return;
    }
    if (trimmedDisplayName.length < 1 || trimmedDisplayName.length > 50) {
        res.status(400).json({ error: 'Длина displayName должна быть от 1 до 50 символов' });
        return;
    }
    try {
        const user = await createUser({ email: trimmedEmail, displayName: trimmedDisplayName });
        res.status(201).json(user);
    } catch (err) {
        if (err instanceof Error) {
            res.status(409).json({ error: err.message });
            return;
        }
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
}

export async function updateUserController(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    const email = req.body.email as string | undefined;
    const displayName = req.body.displayName as string | undefined;
    try {
        const user = await updateUser(id, { email, displayName });
        if (user === null) {
            res.status(404).json({ error: 'Пользователь не найден' });
            return;
        }
        res.status(200).json(user);
    } catch (err) {
        if (err instanceof Error && 'code' in err && (err as { code: string }).code === '23505') {
            res.status(409).json({ error: 'Пользователь с таким email уже существует' });
            return;
        }
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
}

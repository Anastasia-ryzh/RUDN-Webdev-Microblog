import type { NextFunction, Request, Response } from 'express';
import type { UpdateUserInput } from '../types/users.types.ts';

function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+$/.test(email);
}

export function validateUserBody(req: Request, res: Response, next: NextFunction): void {
    const body: unknown = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        res.status(400).json({ error: 'Тело запроса должно быть объектом' });
        return;
    }

    const rawEmail = 'email' in body ? body.email : undefined;
    const rawDisplayName = 'displayName' in body ? body.displayName : undefined;
    const creating = req.method === 'POST';
    const result: UpdateUserInput = {};

    if (creating || rawEmail !== undefined) {
        if (typeof rawEmail !== 'string') {
            res.status(400).json({ error: 'Поле email должно быть строкой' });
            return;
        }
        const trimmedEmail = rawEmail.trim();
        if (trimmedEmail.includes('\0')) {
            res.status(400).json({ error: 'Поле email не должно содержать нулевой символ' });
            return;
        }
        if (!isValidEmail(trimmedEmail)) {
            res.status(400).json({ error: 'Неверный формат email' });
            return;
        }
        result.email = trimmedEmail;
    }

    if (creating || rawDisplayName !== undefined) {
        if (typeof rawDisplayName !== 'string') {
            res.status(400).json({ error: 'Поле displayName должно быть строкой' });
            return;
        }
        const trimmedDisplayName = rawDisplayName.trim();
        if (trimmedDisplayName.includes('\0')) {
            res.status(400).json({ error: 'Поле displayName не должно содержать нулевой символ' });
            return;
        }
        if (!trimmedDisplayName || Array.from(trimmedDisplayName).length > 50) {
            res.status(400).json({ error: 'Длина displayName должна быть от 1 до 50 символов' });
            return;
        }
        result.displayName = trimmedDisplayName;
    }

    if (result.email === undefined && result.displayName === undefined) {
        res.status(400).json({ error: 'Нет изменяемых полей' });
        return;
    }

    req.body = result;
    next();
}

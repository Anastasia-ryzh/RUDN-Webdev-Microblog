import type { NextFunction, Request, Response } from 'express';
import type { CreatePostInput } from '../types/posts.types.ts';

export function validatePostBody(req: Request, res: Response, next: NextFunction): void {
    const body: unknown = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        res.status(400).json({ error: 'Тело запроса должно быть объектом' });
        return;
    }

    const rawTitle = 'title' in body ? body.title : undefined;
    const rawBody = 'body' in body ? body.body : undefined;
    const creating = req.method === 'POST';
    const result: Partial<CreatePostInput> = {};

    if (creating || rawTitle !== undefined) {
        if (typeof rawTitle !== 'string') {
            res.status(400).json({ error: 'Поле title должно быть строкой' });
            return;
        }
        const trimmedTitle = rawTitle.trim();
        if (trimmedTitle.includes('\0')) {
            res.status(400).json({ error: 'Поле title не должно содержать нулевой символ' });
            return;
        }
        if (!trimmedTitle || Array.from(trimmedTitle).length > 100) {
            res.status(400).json({ error: 'Длина title должна быть от 1 до 100 символов' });
            return;
        }
        result.title = trimmedTitle;
    }

    if (creating || rawBody !== undefined) {
        if (typeof rawBody !== 'string') {
            res.status(400).json({ error: 'Поле body должно быть строкой' });
            return;
        }
        const trimmedBody = rawBody.trim();
        if (trimmedBody.includes('\0')) {
            res.status(400).json({ error: 'Поле body не должно содержать нулевой символ' });
            return;
        }
        if (!trimmedBody || Array.from(trimmedBody).length > 5000) {
            res.status(400).json({ error: 'Длина body должна быть от 1 до 5000 символов' });
            return;
        }
        result.body = trimmedBody;
    }

    if (creating) {
        const rawAuthorId = 'authorId' in body ? body.authorId : undefined;
        if (typeof rawAuthorId !== 'number' || !Number.isSafeInteger(rawAuthorId) || rawAuthorId <= 0) {
            res.status(400).json({ error: 'Поле authorId должно быть положительным целым числом' });
            return;
        }
        result.authorId = rawAuthorId;
    } else if (result.title === undefined && result.body === undefined) {
        res.status(400).json({ error: 'Нет изменяемых полей' });
        return;
    }

    req.body = result;
    next();
}

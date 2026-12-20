import type { NextFunction, Request, Response } from 'express';

export function validateCommentBody(req: Request, res: Response, next: NextFunction): void {
    const body: unknown = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        res.status(400).json({ error: 'Тело запроса должно быть объектом' });
        return;
    }

    const rawBody = 'body' in body ? body.body : undefined;
    if (typeof rawBody !== 'string') {
        res.status(400).json({ error: 'Поле body должно быть строкой' });
        return;
    }

    const trimmedBody = rawBody.trim();
    if (trimmedBody.includes('\0')) {
        res.status(400).json({ error: 'Поле body не должно содержать нулевой символ' });
        return;
    }
    if (!trimmedBody || Array.from(trimmedBody).length > 1000) {
        res.status(400).json({ error: 'Длина body должна быть от 1 до 1000 символов' });
        return;
    }

    if (req.method === 'POST') {
        const rawAuthorId = 'authorId' in body ? body.authorId : undefined;
        if (typeof rawAuthorId !== 'number' || !Number.isSafeInteger(rawAuthorId) || rawAuthorId <= 0) {
            res.status(400).json({ error: 'Поле authorId должно быть положительным целым числом' });
            return;
        }
        req.body = { body: trimmedBody, authorId: rawAuthorId };
    } else {
        req.body = { body: trimmedBody };
    }

    next();
}

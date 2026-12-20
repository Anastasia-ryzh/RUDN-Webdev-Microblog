import type { NextFunction, Request, Response } from 'express';

export function routeNotFound(_req: Request, res: Response): void {
    res.status(404).json({ error: 'Маршрут не найден' });
}

export function handleError(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
    if (error instanceof Error && 'type' in error && error.type === 'entity.too.large') {
        res.status(400).json({ error: 'Тело запроса слишком большое' });
        return;
    }
    if (error instanceof URIError && 'status' in error && error.status === 400) {
        res.status(400).json({ error: 'Неверный формат адреса' });
        return;
    }
    if (error instanceof SyntaxError && 'type' in error && error.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Ожидается корректный JSON-объект' });
        return;
    }
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}

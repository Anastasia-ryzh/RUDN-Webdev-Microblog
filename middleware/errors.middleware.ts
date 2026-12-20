import type { NextFunction, Request, Response } from 'express';

export function routeNotFound(_req: Request, res: Response): void {
    res.status(404).json({ error: 'Маршрут не найден' });
}

export function handleError(_error: unknown, _req: Request, res: Response, _next: NextFunction): void {
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}

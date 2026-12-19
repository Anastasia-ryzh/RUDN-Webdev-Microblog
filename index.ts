import express, { type Request, type Response, type NextFunction } from 'express';
import userRoutes from './src/routes/users.routes.ts';

const app = express();
const port = Number(process.env.PORT ?? 3001);

app.use(express.json());

app.use('/users', userRoutes);

app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Внутренняя ошибка сервера';
    res.status(500).json({ error: message });
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});

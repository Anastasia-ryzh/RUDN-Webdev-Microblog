import { Router, type Request, type Response, type NextFunction } from 'express';
import { getUsersController, getUserByIdController, createUserController, updateUserController } from '../controllers/user.controller.ts';

function validateBody(req: Request, res: Response, next: NextFunction): void {
    const body = req.body;
    if (typeof body.email !== 'string' || typeof body.displayName !== 'string') {
        res.status(400).json({ error: 'Поля email и displayName должны быть строками' });
        return;
    }
    const trimmedEmail = body.email.trim();
    const trimmedDisplayName = body.displayName.trim();
    if (!/^[^\s@]+@[^\s@]+$/.test(trimmedEmail)) {
        res.status(400).json({ error: 'Неверный формат email' });
        return;
    }
    if (trimmedDisplayName.length < 1 || trimmedDisplayName.length > 50) {
        res.status(400).json({ error: 'Длина displayName должна быть от 1 до 50 символов' });
        return;
    }
    req.body.email = trimmedEmail;
    req.body.displayName = trimmedDisplayName;
    next();
}

function validatePatchBody(req: Request, res: Response, next: NextFunction): void {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Неверный формат id' });
        return;
    }
    const body = req.body;
    const rawEmail = body.email as string | undefined;
    const rawDisplayName = body.displayName as string | undefined;
    if (rawEmail !== undefined && typeof rawEmail !== 'string') {
        res.status(400).json({ error: 'Поля email и displayName должны быть строками' });
        return;
    }
    if (rawDisplayName !== undefined && typeof rawDisplayName !== 'string') {
        res.status(400).json({ error: 'Поля email и displayName должны быть строками' });
        return;
    }
    const trimmedEmail = rawEmail !== undefined ? rawEmail.trim() : undefined;
    const trimmedDisplayName = rawDisplayName !== undefined ? rawDisplayName.trim() : undefined;
    if (trimmedEmail !== undefined && !/^[^\s@]+@[^\s@]+$/.test(trimmedEmail)) {
        res.status(400).json({ error: 'Неверный формат email' });
        return;
    }
    if (trimmedDisplayName !== undefined && (trimmedDisplayName.length < 1 || trimmedDisplayName.length > 50)) {
        res.status(400).json({ error: 'Длина displayName должна быть от 1 до 50 символов' });
        return;
    }
    if (trimmedEmail === undefined && trimmedDisplayName === undefined) {
        res.status(400).json({ error: 'Нет изменяемых полей' });
        return;
    }
    req.body.email = trimmedEmail;
    req.body.displayName = trimmedDisplayName;
    next();
}

const router = Router();

router.get('/', getUsersController);
router.post('/', validateBody, createUserController);
router.patch('/:id', validatePatchBody, updateUserController);
router.get('/:id', getUserByIdController);

export default router;

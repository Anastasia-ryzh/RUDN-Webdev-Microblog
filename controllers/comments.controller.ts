import type { NextFunction, Request, Response } from 'express';
import { getComments, createComment, updateComment, deleteComment } from '../services/comments.service.ts';
import type { CreateCommentInput, UpdateCommentInput } from '../types/comments.types.ts';

type CommentResponse = Response<unknown, { id: number }>;

export function validateCommentPath(req: Request, res: CommentResponse, next: NextFunction): void {
    const rawId = req.params.postId ?? req.params.id;
    const id = Number(rawId);
    if (typeof rawId !== 'string' || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Неверный формат id' });
        return;
    }
    res.locals.id = id;
    next();
}

export async function getCommentsController(_req: Request, res: CommentResponse): Promise<void> {
    const comments = await getComments(res.locals.id);
    if (comments === null) {
        res.status(404).json({ error: 'Пост не найден' });
        return;
    }
    res.status(200).json(comments);
}

export async function createCommentController(req: Request, res: CommentResponse): Promise<void> {
    const input: CreateCommentInput = req.body;
    const comment = await createComment(res.locals.id, input);
    if (comment === 'postNotFound') {
        res.status(404).json({ error: 'Пост не найден' });
        return;
    }
    if (comment === 'authorNotFound') {
        res.status(400).json({ error: 'Автор не найден' });
        return;
    }
    res.status(201).json(comment);
}

export async function updateCommentController(req: Request, res: CommentResponse): Promise<void> {
    const input: UpdateCommentInput = req.body;
    const comment = await updateComment(res.locals.id, input);
    if (comment === null) {
        res.status(404).json({ error: 'Комментарий не найден' });
        return;
    }
    res.status(200).json(comment);
}

export async function deleteCommentController(_req: Request, res: CommentResponse): Promise<void> {
    const deleted = await deleteComment(res.locals.id);
    if (!deleted) {
        res.status(404).json({ error: 'Комментарий не найден' });
        return;
    }
    res.status(204).end();
}

import type { NextFunction, Request, Response } from 'express';
import { getPost, createPost, updatePost, deletePost } from '../services/posts.service.ts';
import type { CreatePostInput, UpdatePostInput } from '../types/posts.types.ts';

type PostResponse = Response<unknown, { postId: number }>;

export function validatePostId(req: Request, res: PostResponse, next: NextFunction): void {
    const rawId = req.params.id;
    const id = Number(rawId);
    if (typeof rawId !== 'string' || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Неверный формат id' });
        return;
    }
    res.locals.postId = id;
    next();
}

export async function getPostByIdController(_req: Request, res: PostResponse): Promise<void> {
    const post = await getPost(res.locals.postId);
    if (post === null) {
        res.status(404).json({ error: 'Пост не найден' });
        return;
    }
    res.status(200).json(post);
}

export async function createPostController(req: Request, res: Response): Promise<void> {
    const input: CreatePostInput = req.body;
    const post = await createPost(input);
    if (post === null) {
        res.status(400).json({ error: 'Автор не найден' });
        return;
    }
    res.status(201).json(post);
}

export async function updatePostController(req: Request, res: PostResponse): Promise<void> {
    const input: UpdatePostInput = req.body;
    const post = await updatePost(res.locals.postId, input);
    if (post === null) {
        res.status(404).json({ error: 'Пост не найден' });
        return;
    }
    res.status(200).json(post);
}

export async function deletePostController(_req: Request, res: PostResponse): Promise<void> {
    const deleted = await deletePost(res.locals.postId);
    if (!deleted) {
        res.status(404).json({ error: 'Пост не найден' });
        return;
    }
    res.status(204).end();
}

import type { NextFunction, Request, Response } from 'express';
import { getPost, getPosts, createPost, updatePost, deletePost } from '../services/posts.service.ts';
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

function parsePositiveInteger(value: unknown): number | null {
    if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) {
        return null;
    }
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0 ? number : null;
}

export async function getPostsController(req: Request, res: Response): Promise<void> {
    const query = req.query;
    const authorId = query.authorId === undefined ? undefined : parsePositiveInteger(query.authorId);
    if (authorId === null) {
        res.status(400).json({ error: 'Неверный формат authorId' });
        return;
    }

    const page = parsePositiveInteger(query.page ?? '1');
    if (page === null) {
        res.status(400).json({ error: 'Номер страницы должен быть целым числом от 1' });
        return;
    }

    const limit = parsePositiveInteger(query.limit ?? '10');
    if (limit === null || limit > 50) {
        res.status(400).json({ error: 'Значение limit должно быть целым числом от 1 до 50' });
        return;
    }

    const rawSort = query.sort ?? 'new';
    const sort = typeof rawSort === 'string' ? rawSort.trim() : undefined;
    if (sort !== 'new' && sort !== 'old' && sort !== 'title') {
        res.status(400).json({ error: 'Значение sort должно быть new, old или title' });
        return;
    }

    const searchValues = Array.isArray(query.q) ? query.q : [query.q];
    if (searchValues.some(value => typeof value === 'string' && value.includes('\0'))) {
        res.status(400).json({ error: 'Параметр q не должен содержать нулевой символ' });
        return;
    }

    const q = typeof query.q === 'string' ? query.q.trim() : undefined;
    const posts = await getPosts({ authorId, q, sort }, page, limit);
    res.status(200).json(posts);
}

import * as postsRepository from '../repositories/posts.repository.ts';
import type { Post, PostFilters, CreatePostInput, UpdatePostInput } from '../types/posts.types.ts';

export async function getPosts(filters: PostFilters, page: number, limit: number): Promise<Post[]> {
    const offset = (page - 1) * limit;
    return postsRepository.findPosts(filters, limit, offset);
}

export async function getPost(id: number): Promise<Post | null> {
    return postsRepository.findPostById(id);
}

export async function createPost(input: CreatePostInput): Promise<Post | null> {
    return postsRepository.createPost(input.title, input.body, input.authorId);
}

export async function updatePost(id: number, input: UpdatePostInput): Promise<Post | null> {
    return postsRepository.updatePost(id, input.title ?? null, input.body ?? null);
}

export async function deletePost(id: number): Promise<boolean> {
    return postsRepository.deletePost(id);
}

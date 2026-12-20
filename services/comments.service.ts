import * as commentsRepository from '../repositories/comments.repository.ts';
import type { Comment, CreateCommentInput, CreateCommentResult, UpdateCommentInput } from '../types/comments.types.ts';

export async function getComments(postId: number): Promise<Comment[] | null> {
    return commentsRepository.findCommentsByPostId(postId);
}

export async function createComment(postId: number, input: CreateCommentInput): Promise<CreateCommentResult> {
    return commentsRepository.createComment(postId, input.body, input.authorId);
}

export async function updateComment(id: number, input: UpdateCommentInput): Promise<Comment | null> {
    return commentsRepository.updateComment(id, input.body);
}

export async function deleteComment(id: number): Promise<boolean> {
    return commentsRepository.deleteComment(id);
}

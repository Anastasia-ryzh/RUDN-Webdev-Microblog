export interface Comment {
    id: number;
    postId: number;
    body: string;
    author: {
        id: number;
        displayName: string;
    };
    createdAt: string;
}

export interface CreateCommentInput {
    body: string;
    authorId: number;
}

export interface UpdateCommentInput {
    body: string;
}

export type CreateCommentResult = Comment | 'postNotFound' | 'authorNotFound';

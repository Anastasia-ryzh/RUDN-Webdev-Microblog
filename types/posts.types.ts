export interface Post {
    id: number;
    title: string;
    body: string;
    author: {
        id: number;
        displayName: string;
    };
    commentsCount: number;
    createdAt: string;
}

export interface CreatePostInput {
    title: string;
    body: string;
    authorId: number;
}

export interface UpdatePostInput {
    title?: string;
    body?: string;
}

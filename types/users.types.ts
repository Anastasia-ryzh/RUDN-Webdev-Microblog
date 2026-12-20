export interface User {
    id: number;
    email: string;
    displayName: string;
    createdAt: string;
}

export interface CreateUserInput {
    email: string;
    displayName: string;
}

export interface UpdateUserInput {
    email?: string;
    displayName?: string;
}

export type UserWriteError = 'emailTaken' | 'emailTooLong';
export type UserWriteResult = User | UserWriteError;

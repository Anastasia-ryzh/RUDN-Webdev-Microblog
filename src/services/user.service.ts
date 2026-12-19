import { findAllUsers, findUserById, createUser as createUserRepo, updateUser as updateUserRepo } from '../repositories/user.repository.ts';
import type { User, CreateUserInput, UpdateUserInput } from '../types.ts';

export async function getUsers(): Promise<User[]> {
    return findAllUsers();
}

export async function getUser(id: number): Promise<User | null> {
    return findUserById(id);
}

export async function createUser(input: CreateUserInput): Promise<User> {
    return createUserRepo(input.email, input.displayName);
}

export async function updateUser(id: number, input: UpdateUserInput): Promise<User | null> {
    return updateUserRepo(id, input.email ?? null, input.displayName ?? null);
}

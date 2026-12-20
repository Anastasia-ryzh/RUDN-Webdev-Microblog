import * as usersRepository from '../repositories/users.repository.ts';
import type { User, CreateUserInput, UpdateUserInput, UserWriteResult } from '../types/users.types.ts';

export async function getUsers(): Promise<User[]> {
    return usersRepository.findAllUsers();
}

export async function getUser(id: number): Promise<User | null> {
    return usersRepository.findUserById(id);
}

export async function createUser(input: CreateUserInput): Promise<UserWriteResult> {
    return usersRepository.createUser(input.email, input.displayName);
}

export async function updateUser(id: number, input: UpdateUserInput): Promise<UserWriteResult | null> {
    return usersRepository.updateUser(id, input.email ?? null, input.displayName ?? null);
}

export async function deleteUser(id: number): Promise<boolean> {
    return usersRepository.deleteUser(id);
}

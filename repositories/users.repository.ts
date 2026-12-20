import { DatabaseError } from 'pg';
import { pool } from '../db/pool.ts';
import type { User, UserWriteResult } from '../types/users.types.ts';

interface UserRow {
    id: number;
    email: string;
    display_name: string;
    created_at: Date;
}

function toUser(row: UserRow): User {
    return {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        createdAt: row.created_at.toISOString(),
    };
}

function handleWriteError(error: unknown): 'emailTaken' {
    if (error instanceof DatabaseError && error.code === '23505') {
        return 'emailTaken';
    }
    throw error;
}

export async function findAllUsers(): Promise<User[]> {
    const result = await pool.query<UserRow>(
        'SELECT id, email, display_name, created_at FROM users ORDER BY id ASC'
    );
    return result.rows.map(toUser);
}

export async function findUserById(id: number): Promise<User | null> {
    const result = await pool.query<UserRow>(
        'SELECT id, email, display_name, created_at FROM users WHERE id = CAST($1 AS BIGINT)',
        [id]
    );

    return result.rows.length === 0 ? null : toUser(result.rows[0]);
}

export async function createUser(email: string, displayName: string): Promise<UserWriteResult> {
    try {
        const result = await pool.query<UserRow>(
            'INSERT INTO users (email, display_name) VALUES ($1, $2) RETURNING id, email, display_name, created_at',
            [email, displayName]
        );
        return toUser(result.rows[0]);
    } catch (error) {
        return handleWriteError(error);
    }
}

export async function updateUser(
    id: number,
    email: string | null,
    displayName: string | null
): Promise<UserWriteResult | null> {
    try {
        const result = await pool.query<UserRow>(
            `UPDATE users
             SET email = COALESCE($1, email), display_name = COALESCE($2, display_name)
             WHERE id = CAST($3 AS BIGINT)
             RETURNING id, email, display_name, created_at`,
            [email, displayName, id]
        );
        return result.rows.length === 0 ? null : toUser(result.rows[0]);
    } catch (error) {
        return handleWriteError(error);
    }
}

export async function deleteUser(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM users WHERE id = CAST($1 AS BIGINT)', [id]);
    return result.rowCount === 1;
}

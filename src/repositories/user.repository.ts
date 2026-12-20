import { pool } from '../../db/pool.ts';
import type { User } from '../types.ts';

interface UserRow {
    id: number;
    email: string;
    display_name: string;
    created_at: Date;
}

export async function findAllUsers(): Promise<User[]> {
    const result = await pool.query<UserRow>(
        'SELECT id, email, display_name, created_at FROM users ORDER BY id ASC'
    );

    return result.rows.map((row) => ({
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        createdAt: row.created_at.toISOString(),
    }));
}

export async function createUser(email: string, displayName: string): Promise<User> {
    const result = await pool.query<UserRow>(
        'INSERT INTO users (email, display_name) VALUES ($1, $2) RETURNING id, email, display_name, created_at',
        [email, displayName]
    );
    const row = result.rows[0];
    return {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        createdAt: row.created_at.toISOString(),
    };
}

export async function updateUser(id: number, email: string | null, displayName: string | null): Promise<User | null> {
    const result = await pool.query<UserRow>(
        'UPDATE users SET email = COALESCE($1, email), display_name = COALESCE($2, display_name) WHERE id = $3 RETURNING id, email, display_name, created_at',
        [email, displayName, id]
    );
    if (result.rows.length === 0) {
        return null;
    }
    const row = result.rows[0];
    return {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        createdAt: row.created_at.toISOString(),
    };
}

export async function findUserById(id: number): Promise<User | null> {
    const result = await pool.query<UserRow>(
        'SELECT id, email, display_name, created_at FROM users WHERE id = $1',
        [id]
    );

    if (result.rows.length === 0) {
        return null;
    }

    const row = result.rows[0];
    return {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        createdAt: row.created_at.toISOString(),
    };
}

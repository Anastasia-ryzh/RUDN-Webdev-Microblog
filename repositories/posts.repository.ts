import { pool } from '../db/pool.ts';
import type { Post, PostFilters } from '../types/posts.types.ts';

interface PostRow {
    id: number;
    title: string;
    body: string;
    author_id: number;
    display_name: string;
    comments_count: string;
    created_at: Date;
}

function toPost(row: PostRow): Post {
    return {
        id: row.id,
        title: row.title,
        body: row.body,
        author: { id: row.author_id, displayName: row.display_name },
        commentsCount: Number(row.comments_count),
        createdAt: row.created_at.toISOString(),
    };
}

const postDetails = `
    SELECT p.id, p.title, p.body, p.author_id, u.display_name,
           COUNT(c.id) AS comments_count, p.created_at
    FROM target_post p
    JOIN users u ON u.id = p.author_id
    LEFT JOIN comments c ON c.post_id = p.id
    GROUP BY p.id, p.title, p.body, p.author_id, u.display_name, p.created_at`;

const sortOrders = {
    new: 'p.created_at DESC, p.id DESC',
    old: 'p.created_at ASC, p.id ASC',
    title: 'p.title ASC, p.id ASC',
};

export async function findPosts(filters: PostFilters, limit: number, offset: number): Promise<Post[]> {
    const conditions: string[] = [];
    const values: (number | string)[] = [];

    if (filters.authorId !== undefined) {
        values.push(filters.authorId);
        conditions.push(`p.author_id = CAST($${values.length} AS BIGINT)`);
    }

    if (filters.q) {
        const search = filters.q.replace(/[!%_]/g, '!$&');
        values.push(`%${search}%`);
        conditions.push(`p.title ILIKE $${values.length} ESCAPE '!'`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = sortOrders[filters.sort];
    values.push(limit, offset);

    const result = await pool.query<PostRow>(
        `WITH target_post AS (
            SELECT p.id, p.title, p.body, p.author_id, p.created_at
            FROM posts p
            ${where}
            ORDER BY ${orderBy}
            LIMIT $${values.length - 1} OFFSET $${values.length}
        )
        ${postDetails}
        ORDER BY ${orderBy}`,
        values
    );
    return result.rows.map(toPost);
}

export async function findPostById(id: number): Promise<Post | null> {
    const result = await pool.query<PostRow>(
        `WITH target_post AS (
            SELECT id, title, body, author_id, created_at
            FROM posts WHERE id = CAST($1 AS BIGINT)
        )
        ${postDetails}`,
        [id]
    );
    return result.rows.length === 0 ? null : toPost(result.rows[0]);
}

export async function createPost(title: string, body: string, authorId: number): Promise<Post | null> {
    const result = await pool.query<PostRow>(
        `WITH target_post AS (
            INSERT INTO posts (title, body, author_id)
            SELECT $1, $2, id FROM users WHERE id = CAST($3 AS BIGINT)
            RETURNING id, title, body, author_id, created_at
        )
        ${postDetails}`,
        [title, body, authorId]
    );
    return result.rows.length === 0 ? null : toPost(result.rows[0]);
}

export async function updatePost(id: number, title: string | null, body: string | null): Promise<Post | null> {
    const result = await pool.query<PostRow>(
        `WITH target_post AS (
            UPDATE posts
            SET title = COALESCE($1, title), body = COALESCE($2, body)
            WHERE id = CAST($3 AS BIGINT)
            RETURNING id, title, body, author_id, created_at
        )
        ${postDetails}`,
        [title, body, id]
    );
    return result.rows.length === 0 ? null : toPost(result.rows[0]);
}

export async function deletePost(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM posts WHERE id = CAST($1 AS BIGINT)', [id]);
    return result.rowCount === 1;
}

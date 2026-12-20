import { pool } from '../db/pool.ts';
import type { Comment, CreateCommentResult } from '../types/comments.types.ts';

interface CommentRow {
    id: number;
    post_id: number;
    body: string;
    author_id: number;
    display_name: string;
    created_at: Date;
}

type PostCommentRow = CommentRow | { id: null };

function toComment(row: CommentRow): Comment {
    return {
        id: row.id,
        postId: row.post_id,
        body: row.body,
        author: { id: row.author_id, displayName: row.display_name },
        createdAt: row.created_at.toISOString(),
    };
}

const commentFields = 'c.id, c.post_id, c.body, c.author_id, u.display_name, c.created_at';

export async function findCommentsByPostId(postId: number): Promise<Comment[] | null> {
    const result = await pool.query<PostCommentRow>(
        `SELECT ${commentFields}
         FROM posts p
         LEFT JOIN comments c ON c.post_id = p.id
         LEFT JOIN users u ON u.id = c.author_id
         WHERE p.id = CAST($1 AS BIGINT)
         ORDER BY c.created_at ASC, c.id ASC`,
        [postId]
    );
    if (result.rows.length === 0) {
        return null;
    }
    return result.rows.filter(row => row.id !== null).map(toComment);
}

export async function createComment(postId: number, body: string, authorId: number): Promise<CreateCommentResult> {
    const result = await pool.query<PostCommentRow>(
        `WITH target_post AS (
            SELECT id FROM posts WHERE id = CAST($1 AS BIGINT)
        ), inserted AS (
            INSERT INTO comments (post_id, body, author_id)
            SELECT p.id, $2, u.id
            FROM target_post p JOIN users u ON u.id = CAST($3 AS BIGINT)
            RETURNING id, post_id, body, author_id, created_at
        )
        SELECT ${commentFields}
        FROM target_post p
        LEFT JOIN inserted c ON c.post_id = p.id
        LEFT JOIN users u ON u.id = c.author_id`,
        [postId, body, authorId]
    );
    const row = result.rows[0];
    if (!row) {
        return 'postNotFound';
    }
    return row.id === null ? 'authorNotFound' : toComment(row);
}

export async function updateComment(id: number, body: string): Promise<Comment | null> {
    const result = await pool.query<CommentRow>(
        `WITH updated AS (
            UPDATE comments SET body = $1 WHERE id = CAST($2 AS BIGINT)
            RETURNING id, post_id, body, author_id, created_at
        )
        SELECT ${commentFields}
        FROM updated c JOIN users u ON u.id = c.author_id`,
        [body, id]
    );
    return result.rows.length === 0 ? null : toComment(result.rows[0]);
}

export async function deleteComment(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM comments WHERE id = CAST($1 AS BIGINT)', [id]);
    return result.rowCount === 1;
}

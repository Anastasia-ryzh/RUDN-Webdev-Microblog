import { Router, json } from 'express';
import {
    validateCommentPath,
    getCommentsController,
    createCommentController,
    updateCommentController,
    deleteCommentController,
} from '../controllers/comments.controller.ts';
import { validateCommentBody } from '../middleware/comments.middleware.ts';

const router = Router();
const parseJson = json();

router.get('/posts/:postId/comments', validateCommentPath, getCommentsController);
router.post('/posts/:postId/comments', validateCommentPath, parseJson, validateCommentBody, createCommentController);
router.patch('/comments/:id', validateCommentPath, parseJson, validateCommentBody, updateCommentController);
router.delete('/comments/:id', validateCommentPath, deleteCommentController);

export default router;

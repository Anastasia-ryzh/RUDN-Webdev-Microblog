import { Router } from 'express';
import {
    validatePostId,
    getPostsController,
    getPostByIdController,
    createPostController,
    updatePostController,
    deletePostController,
} from '../controllers/posts.controller.ts';
import { parseJson } from '../middleware/json.middleware.ts';
import { validatePostBody } from '../middleware/posts.middleware.ts';

const router = Router();

router.get('/', getPostsController);
router.get('/:id', validatePostId, getPostByIdController);
router.post('/', parseJson, validatePostBody, createPostController);
router.patch('/:id', validatePostId, parseJson, validatePostBody, updatePostController);
router.delete('/:id', validatePostId, deletePostController);

export default router;

import { Router, json } from 'express';
import {
    validatePostId,
    getPostsController,
    getPostByIdController,
    createPostController,
    updatePostController,
    deletePostController,
} from '../controllers/posts.controller.ts';
import { validatePostBody } from '../middleware/posts.middleware.ts';

const router = Router();
const parseJson = json();

router.get('/', getPostsController);
router.get('/:id', validatePostId, getPostByIdController);
router.post('/', parseJson, validatePostBody, createPostController);
router.patch('/:id', validatePostId, parseJson, validatePostBody, updatePostController);
router.delete('/:id', validatePostId, deletePostController);

export default router;

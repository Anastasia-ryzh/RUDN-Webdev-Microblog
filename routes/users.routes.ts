import { Router } from 'express';
import {
    validateUserId,
    getUsersController,
    getUserByIdController,
    createUserController,
    updateUserController,
} from '../controllers/users.controller.ts';
import { validateUserBody } from '../middleware/users.middleware.ts';

const router = Router();

router.get('/', getUsersController);
router.get('/:id', validateUserId, getUserByIdController);
router.post('/', validateUserBody, createUserController);
router.patch('/:id', validateUserId, validateUserBody, updateUserController);

export default router;

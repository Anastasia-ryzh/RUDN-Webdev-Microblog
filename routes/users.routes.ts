import { Router, json } from 'express';
import {
    validateUserId,
    getUsersController,
    getUserByIdController,
    createUserController,
    updateUserController,
    deleteUserController,
} from '../controllers/users.controller.ts';
import { validateUserBody } from '../middleware/users.middleware.ts';

const router = Router();
const parseJson = json();

router.get('/', getUsersController);
router.get('/:id', validateUserId, getUserByIdController);
router.post('/', parseJson, validateUserBody, createUserController);
router.patch('/:id', validateUserId, parseJson, validateUserBody, updateUserController);
router.delete('/:id', validateUserId, deleteUserController);

export default router;

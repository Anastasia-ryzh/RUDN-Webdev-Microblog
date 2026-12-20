import { json } from 'express';

export const parseJson = json({ limit: '1mb' });

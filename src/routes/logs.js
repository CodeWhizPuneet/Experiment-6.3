import express from 'express';
import { listLogs } from '../controllers/logsController.js';

const router = express.Router();

router.get('/', listLogs);

export default router;

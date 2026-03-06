import express from 'express';
import { listAccounts, createAccount, getAccount } from '../controllers/accountsController.js';

const router = express.Router();

router.get('/',    listAccounts);
router.post('/',   createAccount);
router.get('/:id', getAccount);

export default router;

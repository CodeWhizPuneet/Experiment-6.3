import Account from '../models/Account.js';
import { ApiError } from '../utils/errors.js';

export async function listAccounts(req, res, next) {
  try {
    const accounts = await Account.find().sort({ createdAt: -1 });
    res.json(accounts);
  } catch (err) {
    next(err);
  }
}

export async function createAccount(req, res, next) {
  try {
    const { name, balance } = req.body;
    if (!name) throw new ApiError('name is required', 400);
    if (typeof balance !== 'number' || balance < 0) {
      throw new ApiError('balance must be a non-negative number', 400);
    }
    const acc = await Account.create({ name, balance });
    res.status(201).json(acc);
  } catch (err) {
    next(err);
  }
}

export async function getAccount(req, res, next) {
  try {
    const acc = await Account.findById(req.params.id);
    if (!acc) throw new ApiError('Account not found', 404);
    res.json(acc);
  } catch (err) {
    next(err);
  }
}

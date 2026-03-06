import { mongoose } from '../config/db.js';
import Account from '../models/Account.js';
import TransactionLog from '../models/TransactionLog.js';
import { ApiError } from '../utils/errors.js';

/**
 * Transfer funds between two accounts using a MongoDB multi-document transaction.
 *
 * ACID guarantees:
 *   Atomicity   — both account updates and the log write occur together or not at all
 *   Consistency — balance cannot drop below 0 (enforced by schema min:0 + our check)
 *   Isolation   — operations run inside a session; other reads see either old or new state
 *   Durability  — MongoDB persists committed writes; Atlas replica set ensures no data loss
 *
 * On any failure the session is automatically aborted (rolled back) by withTransaction().
 * A FAILED log entry is then written outside the session for auditing.
 */
export async function transferFunds(fromId, toId, amount) {
  if (amount <= 0) {
    throw new ApiError('Amount must be greater than zero', 400);
  }

  const session = await mongoose.startSession();
  let logEntry;

  try {
    await session.withTransaction(async () => {
      const opts = { session };

      // Read both accounts inside the transaction so they participate in it
      const fromAcc = await Account.findById(fromId, null, opts);
      const toAcc   = await Account.findById(toId,   null, opts);

      if (!fromAcc || !toAcc) {
        throw new ApiError('One or both accounts not found', 404);
      }

      if (fromAcc._id.equals(toAcc._id)) {
        throw new ApiError('Cannot transfer to the same account', 400);
      }

      if (fromAcc.balance < amount) {
        throw new ApiError(
          `Insufficient funds. Available: ₹${fromAcc.balance}`, 400
        );
      }

      // Debit sender, credit receiver
      fromAcc.balance -= amount;
      toAcc.balance   += amount;

      await fromAcc.save(opts);
      await toAcc.save(opts);

      // Write audit log inside the same transaction
      const created = await TransactionLog.create(
        [{ from: fromAcc._id, to: toAcc._id, amount, status: 'SUCCESS' }],
        { session }
      );
      logEntry = created[0];
    });
  } catch (err) {
    // Transaction has been rolled back; log the failure outside any session
    try {
      await TransactionLog.create({
        from:   fromId,
        to:     toId,
        amount,
        status: 'FAILED',
        error:  err.message,
      });
    } catch (logErr) {
      console.error('Could not write failure log:', logErr.message);
    }

    throw err; // re-throw so the controller can respond with the right status
  } finally {
    session.endSession();
  }

  return logEntry;
}

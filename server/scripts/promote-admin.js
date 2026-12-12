import sequelize from '../db/connection.js';
import User from '../models/user.js';

const username = process.argv[2];
try {
  if (!username)
    throw new Error('Usage: npm run admin -- <registered-username>');
  const [count] = await User.update({ role: 'admin' }, { where: { username } });
  if (!count) throw new Error('User not found; register the account first');
  console.log(
    'Administrator role assigned. Sign in again to update the client session.',
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}

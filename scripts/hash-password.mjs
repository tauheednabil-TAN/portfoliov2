// Usage: node scripts/hash-password.mjs "your-admin-password"
// Prints the bcrypt hash to put in ADMIN_PASSWORD_HASH (.env.local / Vercel).
import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/hash-password.mjs "your-admin-password"');
  process.exit(1);
}
console.log(bcrypt.hashSync(password, 12));

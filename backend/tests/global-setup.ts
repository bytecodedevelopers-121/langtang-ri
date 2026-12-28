import { execSync } from 'node:child_process';
import './env';

export default function setup() {
  // Creates the test database if missing and applies migrations.
  execSync('npx prisma migrate deploy', { env: process.env, stdio: 'pipe' });
}

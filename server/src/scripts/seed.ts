import { connectDb, disconnectDb } from '../config/db.js';
import { seed } from '../seed/run.js';

await connectDb();
await seed(console.log);
await disconnectDb();

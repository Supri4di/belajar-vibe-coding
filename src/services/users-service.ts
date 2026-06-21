import { eq } from "drizzle-orm";
import { db } from "../db";
import { users, sessions } from "../db/schema";

export async function registerUser(name: string, email: string, password: string) {
  // Check if email already exists
  const existingUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  if (existingUsers.length > 0) {
    throw new Error("Email sudah terdaftar");
  }

  // Hash the password using Bun's built-in bcrypt hashing
  const hashedPassword = await Bun.password.hash(password, {
    algorithm: "bcrypt",
    cost: 10,
  });

  // Insert user
  await db.insert(users).values({
    name,
    email,
    password: hashedPassword,
  });

  return { success: true };
}

export async function loginUser(email: string, password: string): Promise<string> {
  // Find user by email
  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, email));

  if (foundUsers.length === 0) {
    throw new Error("Email atau password salah");
  }

  const user = foundUsers[0];

  // Verify password using Bun's built-in password verify
  const isPasswordValid = await Bun.password.verify(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Email atau password salah");
  }

  // Generate UUID token
  const token = crypto.randomUUID();

  // Insert session
  await db.insert(sessions).values({
    token,
    userId: user.id,
  });

  return token;
}


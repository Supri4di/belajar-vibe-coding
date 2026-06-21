import { Elysia, t } from "elysia";
import { db } from "./db";
import { users } from "./db/schema";
import { usersRoute } from "./routes/users-route";

const port = process.env.PORT || 3000;

const app = new Elysia()
  .use(usersRoute)
  .get("/", () => ({
    message: "Hello World from Elysia, Drizzle, and Bun!",
    endpoints: {
      "GET /users": "Retrieve all users from the database",
      "POST /api/users": "Register a new user"
    }
  }))
  .get("/users", async () => {
    try {
      const allUsers = await db.select().from(users);
      return allUsers;
    } catch (error: any) {
      return {
        error: "Failed to retrieve users from database",
        details: error.message
      };
    }
  })
  .listen(port);

console.log(
  `🦊 Elysia is running at http://${app.server?.hostname}:${app.server?.port}`
);

## Production Database Configuration

Your production deployment (Amplify, Vercel, etc.) must have the correct `DATABASE_URL` environment variable set to connect to your AWS Aurora/RDS instance.

### Steps to Configure for Production

1. **Set the DATABASE_URL in Amplify Console:**

   - Go to your Amplify app in the AWS Console.
   - Navigate to **App settings > Environment variables**.
   - Add a variable named `DATABASE_URL` with your Aurora/RDS connection string (see `.env.production` for format).

2. **Do NOT commit secrets to Git:**

   - The `.env.production` file is for reference only. Do not commit real credentials.

3. **Prisma Usage:**

   - The backend code (e.g., `src/app/api/users/route.ts`) uses `process.env.DATABASE_URL` to connect to the database.
   - Ensure the environment variable is available at build and runtime.

4. **Troubleshooting:**
   - If you see connection errors, double-check the connection string, security groups, and that the DB is accessible from Amplify.

---

For more info, see the [Prisma docs on deploying to production](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-aws).

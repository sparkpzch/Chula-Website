# AWS Amplify Deployment Guide

This guide covers deploying your Next.js application with MySQL and Prisma to AWS Amplify.

## Prerequisites

1. **AWS Account** with access to AWS Amplify
2. **MySQL Database** (RDS, Aurora, or external MySQL server)
3. **GitHub Repository** with your code

## Database Configuration

### Current Database Setup

- **Provider**: MySQL
- **ORM**: Prisma
- **Tables**:
  - `users` - User profiles and scores
  - `questions` - Quiz questions
  - `choices` - Answer choices with scores

### Database Connection String Format

```
mysql://username:password@host:port/database
```

**Examples:**

- RDS: `mysql://admin:password@mydb.abc123.us-east-1.rds.amazonaws.com:3306/mydatabase`
- Aurora: `mysql://admin:password@mydb-cluster.cluster-abc123.us-east-1.rds.amazonaws.com:3306/mydatabase`

## AWS Amplify Setup

### 1. Create Amplify App

1. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
2. Click "Create new app"
3. Choose "Deploy from GitHub"
4. Connect your GitHub repository
5. Select the branch (usually `main` or `master`)

### 2. Configure Environment Variables

In AWS Amplify Console, go to **App Settings > Environment Variables** and add:

| Variable                    | Value                        | Description           |
| --------------------------- | ---------------------------- | --------------------- |
| `DATABASE_URL`              | Your MySQL connection string | Required for Prisma   |
| `NODE_ENV`                  | `production`                 | Environment setting   |
| `PRISMA_CLI_BINARY_TARGETS` | `native,rhel-openssl-1.0.x`  | Prisma binary targets |

### 3. Build Settings

The `amplify.yml` file in your project root contains the build configuration:

- **preBuild**: Installs dependencies and generates Prisma client
- **build**: Syncs database schema and builds Next.js app
- **artifacts**: Outputs the built application

### 4. Database Security

Ensure your MySQL database allows connections from AWS Amplify:

**For RDS/Aurora:**

1. Edit the security group
2. Add inbound rule for MySQL/Aurora (port 3306)
3. Source: `0.0.0.0/0` (or specific Amplify IP ranges)

**For external MySQL:**

1. Configure firewall to allow AWS IP ranges
2. Ensure MySQL user has proper permissions

## Deployment Process

### Automatic Deployment

1. Push changes to your connected GitHub branch
2. AWS Amplify automatically triggers build
3. Build process:
   - Installs dependencies
   - Generates Prisma client
   - Checks database connection
   - Pushes database schema
   - Builds Next.js application
   - Deploys to CDN

### Manual Deployment

1. In AWS Amplify Console, click "Deploy"
2. Monitor build logs for any issues
3. Check database connection during build

## Database Migration

### Initial Setup

The deployment automatically runs:

```bash
npx prisma db push --accept-data-loss
```

This creates tables based on your `prisma/schema.prisma` file.

### Schema Updates

When you update your Prisma schema:

1. Test locally with `npx prisma db push`
2. Commit changes to GitHub
3. AWS Amplify will automatically apply schema changes

## Monitoring and Debugging

### Build Logs

- Check AWS Amplify Console > App > Build logs
- Look for Prisma generation and database connection messages

### Common Issues

1. **Database Connection Failed**

   - Verify `DATABASE_URL` format
   - Check database server status
   - Verify security group/firewall rules

2. **Prisma Client Generation Failed**

   - Ensure `@prisma/client` is in dependencies
   - Check Prisma schema syntax

3. **Build Timeout**
   - Database operations might be slow
   - Check MySQL server performance

### Health Check

Test your deployed application:

- Visit the deployed URL
- Check API endpoints: `/api/users`, `/api/questions`, `/api/choices`
- Verify database operations work

## Environment-Specific Configuration

### Development

- Uses local MySQL via Docker or `.env` file
- Database URL: `mysql://admin:admin@localhost:3306/mydatabase`

### Production (AWS Amplify)

- Uses RDS/Aurora or external MySQL
- Database URL: Set in Amplify environment variables
- Automatic SSL/TLS encryption recommended

## Cost Optimization

### AWS RDS

- Use appropriate instance size (t3.micro for small apps)
- Enable automated backups
- Consider Aurora Serverless for variable workloads

### AWS Amplify

- Monitor bandwidth usage
- Use caching for static assets
- Optimize build times

## Security Best Practices

1. **Database Credentials**

   - Use AWS Secrets Manager for sensitive data
   - Rotate passwords regularly
   - Use IAM roles when possible

2. **Network Security**

   - Place RDS in private subnets
   - Use VPC endpoints for enhanced security
   - Enable encryption at rest and in transit

3. **Application Security**
   - Validate all user inputs
   - Use HTTPS only
   - Implement proper authentication

## Support

For issues:

1. Check AWS Amplify Console logs
2. Review database connection settings
3. Verify Prisma schema syntax
4. Contact AWS Support if needed

## File Structure

```
├── amplify.yml                 # AWS Amplify build configuration
├── .env.amplify               # Environment variables documentation
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── lib/
│   │   └── prisma.ts          # Prisma client configuration
│   └── app/
│       └── api/               # API routes
└── scripts/
    └── amplify-deploy.sh      # Deployment helper script
```

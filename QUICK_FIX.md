# Quick Fix: npm ci Error in AWS Amplify

## Problem

```
npm error The `npm ci` command can only install with an existing package-lock.json or npm-shrinkwrap.json with lockfileVersion >= 1.
```

## Root Cause

Your project uses **Yarn** (has `yarn.lock`) but AWS Amplify was configured to use **npm ci**.

## Solution Applied

### ✅ Updated `amplify.yml`

Changed from:

```yaml
preBuild:
  commands:
    - npm ci
    - npx prisma generate
    - npx prisma db pull --print
build:
  commands:
    - npx prisma db push --accept-data-loss
    - npm run build
```

To:

```yaml
preBuild:
  commands:
    - yarn install --frozen-lockfile
    - yarn prisma db pull --print
build:
  commands:
    - yarn prisma db push --accept-data-loss
    - yarn build
```

### ✅ Key Changes Made

1. **Package Manager**: Changed from `npm ci` to `yarn install --frozen-lockfile`
2. **Commands**: All `npx` commands changed to `yarn`
3. **Prisma Generate**: Removed duplicate call (already included in `yarn build`)
4. **Cache**: Added yarn cache to improve build times

### ✅ Environment Variables Required

Make sure these are set in AWS Amplify Console > App Settings > Environment Variables:

| Variable                    | Value                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`              | `mysql://admin:stinSG2025@stin-counseling-db.c1i42ysoi7go.ap-southeast-1.rds.amazonaws.com:3306/mydatabase` |
| `NODE_ENV`                  | `production`                                                                                                |
| `PRISMA_CLI_BINARY_TARGETS` | `native,rhel-openssl-1.0.x`                                                                                 |

## Next Steps

1. **Commit and Push** your changes to trigger a new build
2. **Monitor Build Logs** in AWS Amplify Console
3. **Verify Database Connection** during the build process

## If You Still Get Errors

Run the troubleshooting script:

```bash
./scripts/troubleshoot-amplify.sh
```

This will check all configurations and provide specific fixes for any remaining issues.

## Database Security

Make sure your RDS instance allows connections from AWS Amplify:

- Security group should allow inbound connections on port 3306
- Database should be accessible from the internet (or use VPC configuration)
- Database credentials should be correct

## Success Indicators

✅ Build logs show: "Installing dependencies..." with yarn
✅ Build logs show: "Database connection successful"
✅ Build logs show: "Build completed successfully"
✅ Your app is accessible at the Amplify URL

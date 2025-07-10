# AWS IAM Role Configuration Guide

## Problem: "Unable to assume specified IAM Role"

This error occurs when AWS Amplify cannot assume the IAM role specified for your application. This is a common issue during deployment.

## Quick Fix

### Option 1: Use Amplify's Default Service Role (Recommended)

1. **Go to AWS Amplify Console**

   - Open [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
   - Select your app

2. **Navigate to General Settings**

   - Click on **App Settings** in the left sidebar
   - Select **General**

3. **Create New Service Role**

   - Scroll down to **Service Role** section
   - Click **Create new role**
   - Follow the prompts to create a new role

4. **Save Changes**
   - Click **Save** at the bottom of the page

### Option 2: Fix Existing Role

If you have an existing role that's not working:

1. **Go to IAM Console**

   - Open [IAM Console](https://console.aws.amazon.com/iam/)
   - Click **Roles** in the left sidebar

2. **Find Your Role**

   - Search for your Amplify service role
   - Click on the role name

3. **Update Trust Relationship**
   - Click **Trust relationships** tab
   - Click **Edit trust relationship**
   - Replace the content with:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "amplify.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

4. **Verify Permissions**
   - Click **Permissions** tab
   - Ensure the role has these policies:
     - `AmplifyBackendDeployFullAccess`
     - `AWSLambdaExecute` (for API routes)

## Custom Role Setup

If you need to create a custom role:

### 1. Create Role

```bash
# Using AWS CLI
aws iam create-role \
  --role-name AmplifyServiceRole \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [
      {
        "Effect": "Allow",
        "Principal": {
          "Service": "amplify.amazonaws.com"
        },
        "Action": "sts:AssumeRole"
      }
    ]
  }'
```

### 2. Attach Policies

```bash
# Attach basic Amplify permissions
aws iam attach-role-policy \
  --role-name AmplifyServiceRole \
  --policy-arn arn:aws:iam::aws:policy/service-role/AmplifyBackendDeployFullAccess

# Attach Lambda permissions (for API routes)
aws iam attach-role-policy \
  --role-name AmplifyServiceRole \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaExecute
```

### 3. Custom Policy (if needed)

For additional permissions:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents",
        "amplify:*",
        "lambda:*",
        "apigateway:*"
      ],
      "Resource": "*"
    }
  ]
}
```

## Troubleshooting Steps

1. **Check Role ARN**

   - Verify the role ARN is correct in Amplify settings
   - Format: `arn:aws:iam::ACCOUNT-ID:role/ROLE-NAME`

2. **Verify Trust Policy**

   - Ensure `amplify.amazonaws.com` is in the trust policy
   - Check for typos in the service name

3. **Check Permissions**

   - Ensure the role has necessary permissions
   - Start with `AmplifyBackendDeployFullAccess`

4. **Region Consistency**
   - Make sure your role and app are in the same region
   - Or use a global role if needed

## Environment Variables

After fixing the IAM role, ensure these environment variables are set in AWS Amplify Console:

```bash
# Required for MySQL + Prisma
DATABASE_URL=mysql://username:password@host:port/database
NODE_ENV=production
PRISMA_CLI_BINARY_TARGETS=native,rhel-openssl-1.0.x

# Optional but recommended
PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK=1
```

## Testing

After fixing the IAM role:

1. **Trigger a new build**

   - Go to AWS Amplify Console
   - Click **Run build**

2. **Monitor build logs**

   - Check for IAM-related errors
   - Verify Prisma operations succeed

3. **Test deployment**
   - Visit your deployed URL
   - Test database connectivity

## Common Mistakes

1. **Wrong Service in Trust Policy**

   - Using `ec2.amazonaws.com` instead of `amplify.amazonaws.com`

2. **Missing Permissions**

   - Not attaching `AmplifyBackendDeployFullAccess`

3. **Typos in Role ARN**

   - Double-check the role ARN in Amplify settings

4. **Cross-Account Issues**
   - Using a role from a different AWS account

## Support

If you continue to have issues:

1. Check AWS CloudTrail logs for detailed error messages
2. Verify your AWS account has necessary permissions
3. Contact AWS Support if needed

## See Also

- [AWS Amplify IAM Documentation](https://docs.aws.amazon.com/amplify/latest/userguide/how-to-service-role-amplify-console.html)
- [IAM Trust Policies](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_principal.html)
- [Amplify Build Settings](https://docs.aws.amazon.com/amplify/latest/userguide/build-settings.html)

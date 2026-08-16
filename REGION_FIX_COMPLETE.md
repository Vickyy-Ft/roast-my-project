# ✅ REGION FIX COMPLETE

## What Was Fixed

Your backend was trying to use Bedrock in `ap-south-1` (Mumbai), but Amazon Nova Lite requires a US region. I've updated the code to:

- **Bedrock**: Hardcoded to `us-east-1` (US East - Virginia) ✅
- **DynamoDB**: Uses Lambda's region `ap-south-1` (Mumbai) ✅
- **Lambda**: Stays in `ap-south-1` (Mumbai) ✅

## 📦 Updated Package Ready

File: `d:\AWS Project\Top 50 suit\backend\roast-my-project-lambda.zip`

---

## 🚀 DEPLOYMENT STEPS

### Step 1: Upload Updated Lambda Code

1. Go to [Lambda Console (Mumbai)](https://ap-south-1.console.aws.amazon.com/lambda/home?region=ap-south-1#/functions/roast-my-project-api)
2. Click **"Code"** tab
3. Click **"Upload from"** → **".zip file"**
4. Upload: `d:\AWS Project\Top 50 suit\backend\roast-my-project-lambda.zip`
5. Click **"Save"**
6. Scroll down to **"Runtime settings"** → Click **"Edit"**
7. Change Handler to: **`lambda_function.handler`**
8. Click **"Save"**

### Step 2: Enable Bedrock Access in us-east-1

**CRITICAL**: You must enable Nova Lite model access in us-east-1!

1. **Switch region** to US East (N. Virginia) in top-right corner
2. Go to [Bedrock Console (us-east-1)](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess)
3. Click **"Model access"** in left sidebar
4. Click **"Manage model access"** (orange button)
5. Find **"Amazon Nova Lite"** in the list
6. **Check the box** next to it
7. Click **"Request model access"** at bottom
8. Wait for status to change to **"Access granted"** (usually instant)

### Step 3: Verify IAM Permissions

Your Lambda needs cross-region permissions:

1. Go back to [Lambda Console (Mumbai)](https://ap-south-1.console.aws.amazon.com/lambda/home?region=ap-south-1#/functions/roast-my-project-api)
2. **Configuration** tab → **Permissions**
3. Click the **role name** (opens IAM)
4. Verify these policies are attached:
   - ✅ `AmazonBedrockFullAccess` (allows us-east-1 access)
   - ✅ `AmazonDynamoDBFullAccess` (allows ap-south-1 access)

If missing, click **"Add permissions"** → **"Attach policies"** → Add them

### Step 4: Create DynamoDB Table in Mumbai

1. Go to [DynamoDB Console (Mumbai)](https://ap-south-1.console.aws.amazon.com/dynamodbv2/home?region=ap-south-1#tables)
2. Click **"Create table"**
3. Settings:
   - **Table name**: `RoastHistory`
   - **Partition key**: `roast_id` (String)
   - **Table settings**: Default settings
4. Click **"Create table"**

### Step 5: Test Lambda Function

1. In Lambda Console, click **"Test"** tab
2. Create new test event named "TestRoast":
   ```json
   {
     "rawPath": "/api/roast",
     "requestContext": {
       "http": {
         "method": "POST"
       }
     },
     "body": "{\"description\": \"A simple todo app\", \"style\": \"savage\"}"
   }
   ```
3. Click **"Test"**
4. Check response - should return roast JSON

**Expected Success Response:**
```json
{
  "statusCode": 200,
  "body": "{\"roast_score\": 65, \"roast\": \"Another todo app? How original...\", ...}"
}
```

### Step 6: Test Frontend

1. Start your dev server:
   ```bash
   npm run dev
   ```

2. Open browser and try roasting a project

3. Check browser console (F12) for any errors

---

## 🔍 Troubleshooting

### Error: "AccessDeniedException" in us-east-1
- **Solution**: Enable Nova Lite model access in us-east-1 (Step 2)

### Error: "ResourceNotFoundException" for DynamoDB
- **Solution**: Create `RoastHistory` table in ap-south-1 (Step 4)

### Error: Lambda timeout
- **Solution**: Increase timeout to 30 seconds
  - Configuration → General configuration → Edit
  - Timeout: 30 seconds
  - Memory: 512 MB

### CORS Errors in Browser
- **Solution**: Verify Function URL CORS settings
  - Configuration → Function URL
  - Allow origin: `*`
  - Allow methods: `POST`, `OPTIONS`
  - Allow headers: `content-type`

---

## ✅ Final Checklist

- [ ] Lambda code uploaded (roast-my-project-lambda.zip)
- [ ] Nova Lite access enabled in **us-east-1**
- [ ] IAM permissions added (Bedrock + DynamoDB)
- [ ] DynamoDB table created in **ap-south-1**
- [ ] Lambda timeout increased to 30s
- [ ] Lambda tested successfully
- [ ] Frontend connects to Lambda Function URL
- [ ] CORS configured correctly

---

## 📊 Architecture Summary

```
┌─────────────────┐
│   Frontend      │ (Running locally or deployed)
│   Vite + React  │
└────────┬────────┘
         │ HTTPS
         v
┌─────────────────────────────────┐
│  AWS Lambda                     │
│  Region: ap-south-1 (Mumbai)    │
│  Function: roast-my-project-api │
└─────┬───────────────────┬───────┘
      │                   │
      │ Cross-region      │ Local region
      │ API call          │ API call
      v                   v
┌──────────────────┐  ┌─────────────────┐
│  Amazon Bedrock  │  │   DynamoDB      │
│  us-east-1       │  │   ap-south-1    │
│  Nova Lite       │  │   RoastHistory  │
└──────────────────┘  └─────────────────┘
```

Your Lambda in Mumbai calls Bedrock in Virginia, then saves results to DynamoDB in Mumbai! 🌍

---

**Need help?** Check the test results in Lambda console or browser console for specific errors.

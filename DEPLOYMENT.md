# 🚀 DEPLOYMENT GUIDE

## **Prerequisites**
- AWS Account
- GitHub Account
- Git installed locally
- AWS CLI configured

---

## **🎯 STEP 1: Push to GitHub**

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "feat: Roast My Project with Battle Mode, DynamoDB, and 7 AI personalities"

# Create GitHub repo and push
git remote add origin https://github.com/YOUR_USERNAME/roast-my-project.git
git branch -M main
git push -u origin main
```

---

## **🌐 STEP 2: Deploy Frontend to AWS Amplify**

### **Via AWS Console:**

1. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
2. Click **"New app"** → **"Host web app"**
3. Choose **GitHub** as source
4. Authorize AWS Amplify to access your GitHub
5. Select your `roast-my-project` repository
6. Select `main` branch
7. **Build settings** (Amplify should auto-detect Vite):

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

8. Click **"Save and deploy"**
9. Wait 5-10 minutes for deployment

### **Configure Environment Variables:**

In Amplify Console:
1. Go to **App settings** → **Environment variables**
2. Add:
   - Key: `VITE_API_URL`
   - Value: `https://YOUR_API_GATEWAY_URL` (we'll get this in Step 3)

---

## **🔧 STEP 3: Deploy Backend to AWS Lambda**

### **Option A: Using AWS SAM (Recommended)**

1. Install AWS SAM CLI:
```bash
# Windows (using pip)
pip install aws-sam-cli

# Or use installer from: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html
```

2. Create `template.yaml` in project root:

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31
Description: Roast My Project API

Globals:
  Function:
    Timeout: 30
    Runtime: python3.11
    Environment:
      Variables:
        AWS_REGION: us-east-1

Resources:
  RoastAPIFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: backend/
      Handler: main.lambda_handler
      Policies:
        - AmazonBedrockFullAccess
        - AmazonDynamoDBFullAccess
      Events:
        RoastAPI:
          Type: Api
          Properties:
            Path: /{proxy+}
            Method: ANY

Outputs:
  ApiURL:
    Description: "API Gateway endpoint URL"
    Value: !Sub "https://${ServerlessRestApi}.execute-api.${AWS::Region}.amazonaws.com/Prod/"
```

3. Update `backend/main.py` to add Lambda handler:

```python
# Add this at the end of main.py
def lambda_handler(event, context):
    from mangum import Mangum
    handler = Mangum(app)
    return handler(event, context)
```

4. Add `mangum` to `requirements.txt`:
```bash
echo "mangum==0.17.0" >> backend/requirements.txt
```

5. Deploy:
```bash
sam build
sam deploy --guided
```

6. Copy the API Gateway URL from outputs

### **Option B: Manual Lambda Deployment**

1. Package backend:
```bash
cd backend
pip install -r requirements.txt -t package/
cp main.py package/
cd package
zip -r ../deployment.zip .
```

2. Create Lambda function in AWS Console:
   - Runtime: Python 3.11
   - Role: Create new role with Bedrock and DynamoDB permissions
   - Upload `deployment.zip`

3. Create API Gateway:
   - Type: REST API
   - Create resource: `/{proxy+}`
   - Create method: ANY
   - Integration: Lambda function
   - Deploy API

---

## **📊 STEP 4: Create DynamoDB Table**

### **Via AWS Console:**

1. Go to [DynamoDB Console](https://console.aws.amazon.com/dynamodb/)
2. Click **"Create table"**
3. Settings:
   - Table name: `RoastHistory`
   - Partition key: `roast_id` (String)
   - Table class: Standard
   - Capacity mode: On-demand
4. Click **"Create table"**

### **Via AWS CLI:**

```bash
aws dynamodb create-table \
    --table-name RoastHistory \
    --attribute-definitions AttributeName=roast_id,AttributeType=S \
    --key-schema AttributeName=roast_id,KeyType=HASH \
    --billing-mode PAY_PER_REQUEST \
    --region us-east-1
```

---

## **🔐 STEP 5: Configure IAM Permissions**

Your Lambda function needs:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel"
      ],
      "Resource": "arn:aws:bedrock:us-east-1::foundation-model/us.amazon.nova-lite-v1:0"
    },
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:Scan",
        "dynamodb:DeleteItem"
      ],
      "Resource": "arn:aws:dynamodb:us-east-1:YOUR_ACCOUNT_ID:table/RoastHistory"
    }
  ]
}
```

---

## **🔄 STEP 6: Connect Frontend to Backend**

1. Update `vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://YOUR_API_GATEWAY_URL',
        changeOrigin: true,
      }
    }
  }
})
```

2. For production, update fetch URLs in components to use absolute API Gateway URL

---

## **✅ STEP 7: Test Deployment**

1. Go to your Amplify URL
2. Try roasting a project
3. Try battle mode
4. Check if history saves (if you implemented the history UI)

---

## **💰 Cost Estimate**

**Monthly costs (assuming moderate usage):**
- AWS Amplify: $0 (1000 build minutes free)
- Lambda: ~$0.20 (1M requests free)
- DynamoDB: ~$0 (25GB free)
- Bedrock Nova Lite: ~$1-5 (depends on usage)
- API Gateway: $0 (1M requests free)

**Total: ~$1-5/month**

---

## **🚨 Troubleshooting**

### Frontend not connecting to backend:
- Check CORS settings in Flask
- Verify API Gateway URL is correct
- Check browser console for errors

### Lambda timeout:
- Increase timeout to 30 seconds in Lambda settings
- Bedrock can take 5-10 seconds per request

### DynamoDB access denied:
- Check Lambda execution role has DynamoDB permissions
- Verify table name matches in code

### Bedrock access denied:
- Verify model is enabled in Bedrock console
- Check IAM permissions for `bedrock:InvokeModel`

---

## **📈 Monitoring**

- **CloudWatch Logs**: View Lambda execution logs
- **Amplify Console**: View build/deploy logs
- **DynamoDB Metrics**: Monitor read/write capacity
- **Cost Explorer**: Track AWS spending

---

**Your app is now live! 🎉**

Share the Amplify URL and start collecting roasts!

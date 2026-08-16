# 🔥 ROAST MY PROJECT

AI-powered project roaster using **Amazon Bedrock Nova Lite** and **Strands Agents**.

## 🚀 Quick Start

### **Step 1: Install Frontend Dependencies**

```bash
npm install
```

### **Step 2: Install Backend Dependencies**

```bash
cd backend
pip install -r requirements.txt
```

### **Step 3: Configure AWS Credentials**

Make sure you have AWS CLI configured:

```bash
aws configure
```

You'll need:
- AWS Access Key ID
- AWS Secret Access Key
- Default region: `us-east-1` (for Bedrock)

**Important:** Make sure your AWS account has:
- ✅ Amazon Bedrock enabled
- ✅ Nova Lite model access requested (in Bedrock console → Model access)
- ✅ IAM permissions for `bedrock:InvokeModel`

### **Step 4: Run Backend (Terminal 1)**

```bash
cd backend
python main.py
```

Backend will run on `http://localhost:8000`

### **Step 5: Run Frontend (Terminal 2)**

In a new terminal:

```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

---

## 🎯 Project Structure

```
roast-my-project/
├── src/
│   ├── components/
│   │   └── RoastMyProject.jsx    # Main component
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── backend/
│   ├── main.py                    # Flask + Strands + Bedrock
│   └── requirements.txt
├── index.html
├── package.json
└── vite.config.js
```

---

## 🏗️ Architecture

```
React UI (Vite + Tailwind)
         ↓
    POST /api/roast
         ↓
  Flask Backend
         ↓
   Strands Agent
         ↓
Amazon Bedrock (Nova Lite)
         ↓
    JSON Response
```

---

## 🎨 Features

- ✅ **3 Roast Styles**: Professor, Senior Dev, Savage
- ✅ **Strands Agents**: Agentic AI orchestration
- ✅ **Amazon Nova Lite**: Fast, cheap multilingual AI
- ✅ **Detailed metrics**: Innovation, Feasibility, Technical
- ✅ **Weaknesses & Improvements**: Actionable feedback
- ✅ **Copy to clipboard**: Share your roast
- ✅ **Beautiful terminal UI**: Cyberpunk aesthetics

---

## 🔜 Coming Soon

- ⚔️ **Roast Battle**: Compare 2 projects head-to-head
- 📸 **Shareable Cards**: Download roast results as images
- 🏆 **Leaderboard**: Most roasted projects
- 🛠️ **Custom Tools**: Add Strands tools for deeper analysis

---

## 📦 Deploy to AWS

### **Frontend → AWS Amplify**

1. Push to GitHub
2. Connect AWS Amplify to your repo
3. Auto-deploy on every push

### **Backend → AWS Lambda**

1. Package Flask app as Lambda function
2. Use API Gateway for `/api/roast`
3. Configure Bedrock permissions

---

## 🔑 AWS Requirements

- AWS Account with Bedrock access
- Amazon Nova Lite model enabled in your region (`us-east-1`)
- IAM role with `bedrock:InvokeModel` permission

---

## 🤖 Why Strands + Nova?

1. **Strands** handles agent orchestration (multi-step reasoning, tool use)
2. **Nova Lite** provides fast, cost-effective AI inference
3. **Together** they enable sophisticated agentic behaviors

---

## 📝 License

MIT

---

**Built with ❤️ for the AWS Community Builder Weekend Challenge**

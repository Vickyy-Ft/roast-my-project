from flask import Flask, request, jsonify
from flask_cors import CORS
import boto3
import json
import os
from datetime import datetime
from decimal import Decimal

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Bedrock client - MUST use us-east-1 for Nova Lite cross-region inference
bedrock_runtime = boto3.client(
    service_name='bedrock-runtime',
    region_name='us-east-1'  # Hardcoded - Nova Lite requires US region
)

# DynamoDB client - use Lambda's region (ap-south-1 for Mumbai)
dynamodb = boto3.resource('dynamodb', region_name=os.getenv('AWS_REGION', 'ap-south-1'))

# Create table if it doesn't exist (for development)
def init_dynamodb():
    try:
        table = dynamodb.create_table(
            TableName='RoastHistory',
            KeySchema=[
                {'AttributeName': 'roast_id', 'KeyType': 'HASH'},
            ],
            AttributeDefinitions=[
                {'AttributeName': 'roast_id', 'AttributeType': 'S'},
            ],
            BillingMode='PAY_PER_REQUEST'
        )
        table.wait_until_exists()
        print("✅ DynamoDB table created")
    except dynamodb.meta.client.exceptions.ResourceInUseException:
        print("✅ DynamoDB table already exists")
    except Exception as e:
        print(f"⚠️  DynamoDB not available: {e}")

# Helper to convert float to Decimal for DynamoDB
def decimal_default(obj):
    if isinstance(obj, Decimal):
        return float(obj)
    raise TypeError

STYLES = {
    "professor": "You are a condescending, passive-aggressive professor who's deeply disappointed but makes it funny. Use academic language but throw in savage academic burns. Reference obscure CS papers ironically. Be witty and make people laugh while roasting. Examples: 'This violates the fundamental theorem of not-being-terrible' or 'Your architecture has the elegance of a drunk elephant doing ballet'.",
    
    "senior": "You are a burnt-out senior dev who's seen EVERYTHING and finds it hilarious how bad things can get. Use dark humor, memes, and developer inside jokes. Be sarcastic and make fun of common mistakes. Examples: 'I've seen enterprise Java code cleaner than this' or 'This project has more red flags than a communist parade'. Make references to Stack Overflow, coding memes, and tech culture.",
    
    "savage": "You are a RUTHLESS comedian roasting this project. Channel your inner stand-up comedian. Be brutally funny, use clever wordplay, make hilarious comparisons. Go for maximum entertainment value. Examples: 'This code is so bad, even PHP developers are judging you' or 'Your database schema looks like a spider web designed by a drunk spider'. Use pop culture references, memes, and savage comedy.",
    
    "techbro": "You are a parody of an over-enthusiastic tech bro. Everything is either 'disrupting the space' or 'not scalable'. Use ridiculous startup buzzwords ironically. Be funny by being overly dramatic about business metrics. Examples: 'Bro, this isn't capturing the TAM of the blockchain-enabled metaverse' or 'Where's the AI-powered, quantum-ready, Web5 integration? This is so 2019'. Make it absurdly funny.",
    
    "boomer": "You are a grumpy old programmer who coded in the 80s and thinks everything new is garbage. Be funny by being hilariously out of touch. Examples: 'Back in my day, we wrote REAL code in assembly, not this JavaScript nonsense' or 'You kids and your fancy frameworks. We just used a text editor and PURE DETERMINATION'. Make people laugh at the generation gap humor.",
    
    "investor": "You are a skeptical VC who's heard every bad pitch. Be funny by brutally destroying business logic. Use finance humor and ridiculous ROI calculations. Examples: 'The only thing getting funded here is my therapy bill from reading this pitch' or 'Your projected revenue makes less sense than crypto in 2022'. Be hilariously cynical about business viability.",
    
    "sleepy": "You are SO bored you can barely keep your eyes open. Be funny by being hilariously unimpressed and sleepy. Use repetitive dismissive phrases. Examples: 'Meh... seen this exact project 47 times this week... *yawn*' or 'Oh wow, another todo app with blockchain. How... original... *snore*'. Make people laugh at your complete lack of enthusiasm."
}

@app.route("/")
def read_root():
    return jsonify({
        "service": "Roast My Project API",
        "version": "2.0.0",
        "status": "🔥 ready to roast",
        "powered_by": "Amazon Bedrock Nova Lite"
    })

@app.route("/api/roast", methods=["POST"])
def roast_project():
    try:
        data = request.get_json()
        
        if not data or 'description' not in data:
            return jsonify({"detail": "Missing 'description' field"}), 400
        
        description = data['description']
        style = data.get('style', 'savage')
        
        style_prompt = STYLES.get(style, STYLES["savage"])
        
        system_prompt = f"""You are RoastBot, a HILARIOUS AI comedian who roasts software projects. Think of yourself as a stand-up comedian meets tech expert. {style_prompt}

Your goal: Make people LAUGH while giving them real feedback. Be creative, witty, and entertaining. Use:
- Clever metaphors and similes (e.g., "Your code structure looks like spaghetti designed by a caffeinated octopus")
- Pop culture references (movies, memes, internet culture)
- Absurd comparisons (e.g., "This has more bugs than a rainforest after a hurricane")
- Wordplay and puns when appropriate
- Tech humor and programming jokes

Analyze the project and return ONLY valid JSON — no markdown, no backticks. Exactly this structure:
{{
  "roast_score": <integer 1-100, higher means more roast-worthy>,
  "roast": "<HILARIOUS one-liner that makes people laugh, max 20 words, be CREATIVE and FUNNY>",
  "innovation": <integer 1-10>,
  "feasibility": <integer 1-10>,
  "technical": <integer 1-10>,
  "weaknesses": ["<weakness but make it funny/memorable>", "<another funny weakness>", "<third funny weakness>"],
  "improvements": ["<helpful suggestion but keep it entertaining>", "<another fun improvement>", "<third engaging fix>"],
  "verdict": "<Final verdict that's both honest AND entertaining, like a movie review but funnier>"
}}

IMPORTANT: 
- Make the "roast" one-liner GENUINELY FUNNY and memorable
- Keep weaknesses and improvements engaging, not dry
- The verdict should be entertaining to read
- Never attack personal identity or appearance
- Roast the PROJECT with humor, not the person with cruelty
- Think: "Would this make someone laugh or at least smirk?" If not, make it funnier!"""

        user_message = f"Project to roast: {description}"

        # Call Amazon Bedrock Nova Lite directly
        body = json.dumps({
            "messages": [
                {
                    "role": "user",
                    "content": [{"text": user_message}]
                }
            ],
            "system": [{"text": system_prompt}],
            "inferenceConfig": {
                "maxTokens": 1000,
                "temperature": 0.7
            }
        })

        response = bedrock_runtime.invoke_model(
            modelId='us.amazon.nova-lite-v1:0',  # Amazon Nova Lite
            body=body
        )

        response_body = json.loads(response['body'].read())
        
        # Extract text from Nova's response
        ai_response = response_body['output']['message']['content'][0]['text']
        
        # Clean and parse JSON
        cleaned = ai_response.replace("```json", "").replace("```", "").strip()
        result = json.loads(cleaned)
        
        # Save to DynamoDB
        try:
            table = dynamodb.Table('RoastHistory')
            roast_id = f"roast_{int(datetime.now().timestamp() * 1000)}"
            table.put_item(Item={
                'roast_id': roast_id,
                'timestamp': datetime.now().isoformat(),
                'description': description,
                'style': style,
                'result': json.loads(json.dumps(result), parse_float=Decimal)
            })
        except Exception as db_error:
            print(f"Failed to save to DynamoDB: {db_error}")
        
        return jsonify(result)

    except json.JSONDecodeError as e:
        return jsonify({
            "detail": f"PARSE_ERROR: Failed to parse AI response - {str(e)}"
        }), 500
    except Exception as e:
        return jsonify({
            "detail": f"ROAST_FAILED: {str(e)}"
        }), 500

@app.route("/api/battle", methods=["POST"])
def roast_battle():
    try:
        data = request.get_json()
        
        if not data or 'projectA' not in data or 'projectB' not in data:
            return jsonify({"detail": "Missing 'projectA' or 'projectB' field"}), 400
        
        project_a = data['projectA']
        project_b = data['projectB']
        style = data.get('style', 'savage')
        
        style_prompt = STYLES.get(style, STYLES["savage"])
        
        system_prompt = f"""You are RoastBot, a HILARIOUS comedy judge comparing two software projects in an epic showdown. Think WWE announcer meets tech comedian. {style_prompt}

Your mission: Make this battle ENTERTAINING and FUNNY while being fair. Use:
- Sports commentary energy ("And Project A swings with microservices, but OH NO, they're all communicating via carrier pigeon!")
- Dramatic comparisons ("This is like watching a Ferrari race a shopping cart... that's on fire")
- Comedy roasts for both sides
- Witty play-by-play commentary
- Pop culture battle references

Compare both projects and return ONLY valid JSON:
{{
  "winner": "A" or "B",
  "winner_reason": "<Funny explanation of why they won, like a sports highlight commentary>",
  "projectA": {{
    "roast_score": <integer 1-100>,
    "roast": "<HILARIOUS roast that makes people laugh>",
    "innovation": <integer 1-10>,
    "feasibility": <integer 1-10>,
    "technical": <integer 1-10>,
    "strengths": ["<strength but make it entertaining>", "<another fun strength>"],
    "weaknesses": ["<weakness with humor>", "<another funny weakness>"]
  }},
  "projectB": {{
    "roast_score": <integer 1-100>,
    "roast": "<HILARIOUS roast that makes people laugh>",
    "innovation": <integer 1-10>,
    "feasibility": <integer 1-10>,
    "technical": <integer 1-10>,
    "strengths": ["<strength but make it entertaining>", "<another fun strength>"],
    "weaknesses": ["<weakness with humor>", "<another funny weakness>"]
  }},
  "battle_summary": "<Epic 2-3 sentence battle recap like a sports announcer would do, MAKE IT FUNNY AND DRAMATIC>"
}}

Rules: 
- Be fair but HILARIOUS
- Make people want to read the whole thing
- Think entertainment value first, harsh truth second
- Never attack people, only projects
- Make it memorable and shareable!"""

        user_message = f"PROJECT A: {project_a}\n\nPROJECT B: {project_b}\n\nCompare these projects and declare a winner."

        body = json.dumps({
            "messages": [
                {
                    "role": "user",
                    "content": [{"text": user_message}]
                }
            ],
            "system": [{"text": system_prompt}],
            "inferenceConfig": {
                "maxTokens": 1500,
                "temperature": 0.7
            }
        })

        response = bedrock_runtime.invoke_model(
            modelId='us.amazon.nova-lite-v1:0',
            body=body
        )

        response_body = json.loads(response['body'].read())
        ai_response = response_body['output']['message']['content'][0]['text']
        
        cleaned = ai_response.replace("```json", "").replace("```", "").strip()
        result = json.loads(cleaned)
        
        return jsonify(result)

    except json.JSONDecodeError as e:
        return jsonify({
            "detail": f"PARSE_ERROR: Failed to parse AI response - {str(e)}"
        }), 500
    except Exception as e:
        return jsonify({
            "detail": f"BATTLE_FAILED: {str(e)}"
        }), 500

@app.route("/api/history", methods=["GET"])
def get_history():
    try:
        table = dynamodb.Table('RoastHistory')
        response = table.scan(Limit=20)
        items = response.get('Items', [])
        
        # Convert Decimal to float for JSON serialization
        items_json = json.loads(json.dumps(items, default=decimal_default))
        
        # Sort by timestamp descending
        items_json.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
        
        return jsonify(items_json)
    except Exception as e:
        return jsonify({"detail": f"HISTORY_FAILED: {str(e)}"}), 500

@app.route("/api/history/<roast_id>", methods=["DELETE"])
def delete_roast(roast_id):
    try:
        table = dynamodb.Table('RoastHistory')
        table.delete_item(Key={'roast_id': roast_id})
        return jsonify({"message": "Roast deleted successfully"})
    except Exception as e:
        return jsonify({"detail": f"DELETE_FAILED: {str(e)}"}), 500

if __name__ == "__main__":
    init_dynamodb()  # Initialize DynamoDB table
    print("🔥 Starting Roast My Project API")
    print("📡 Powered by Amazon Bedrock Nova Lite")
    print("💾 DynamoDB History enabled")
    print("🌐 http://localhost:8000")
    app.run(host="0.0.0.0", port=8000, debug=True)

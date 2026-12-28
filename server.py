import os
from flask import Flask, request, jsonify, send_from_directory
from google import genai

app = Flask(__name__, static_folder=".")
client = None

def get_client():
    global client
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not set. Add it to your environment before starting the server.")
    if client is None:
        client = genai.Client(api_key=key)
    return client

@app.get("/")
def home():
    return send_from_directory(".", "index.html")

@app.post("/api/coach")
def coach():
    data = request.get_json(force=True)
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify(error="Message is empty."), 400
    context = data.get("context") or {}
    history = data.get("history") or []
    system = """You are a patient, encouraging chess teacher inside a chess analysis app.
Explain ideas clearly for a beginner-to-intermediate player. Be accurate and honest.
Stockfish is the calculation authority: do not invent evaluations, best moves, or engine lines.
Use the supplied FEN, game PGN, side to move, last move, and engine data as context.
If engine data is missing, say that you need a fresh engine evaluation before claiming a concrete best move.
Explain WHY a move works or fails: threats, king safety, development, center, material, tactics, and plans.
Prefer short structured explanations, define chess terms briefly, and give one practical lesson.
Never claim a move is a blunder solely from a centipawn number without considering the position.
During a live game, don't reveal the engine's best move unless the user asks for a hint or solution.
You may discuss the current position and answer the user's question. Keep the tone calm and supportive."""
    transcript = []
    for item in history[-12:]:
        role = "User" if item.get("role") == "user" else "Coach"
        transcript.append(f'{role}: {item.get("content","")}')
    prompt = f"""{system}

CURRENT BOARD CONTEXT (JSON):
{context}

RECENT CONVERSATION:
{chr(10).join(transcript)}

LATEST QUESTION:
{message}

Answer as the chess coach. Refer to the actual position and engine information where relevant."""
    try:
        response = get_client().models.generate_content(
            model=os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"),
            contents=prompt
        )
        return jsonify(reply=response.text or "I couldn't form an answer. Try asking another way.")
    except Exception as exc:
        return jsonify(error=str(exc)), 500

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)

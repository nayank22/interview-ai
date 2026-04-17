from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename
import os

app = Flask(__name__)

# Configure upload folder
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Ensure the upload folder exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/upload_resume', methods=['POST'])
def upload_resume():
    if 'resume' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['resume']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file:
        filename = secure_filename(file.filename)
        file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
        
        # Mock personalized progress plan based on resume
        progress_plan = {
            "status": "success",
            "message": f"Resume '{filename}' analyzed successfully.",
            "plan": [
                "Focus on STAR method for behavioral questions.",
                "Review system design principles (identified missing from skills).",
                "Practice confident body posture during technical explanations."
            ]
        }
        return jsonify(progress_plan)

@app.route('/analyze_video', methods=['POST'])
def analyze_video():
    # Mock endpoint for video frame analysis (body posture)
    # In a real app, this would process request.files['video_frame'] or base64 data
    
    # Simulating AI feedback
    feedback = {
        "status": "success",
        "posture_score": 85,
        "feedback": "Upright posture boosts confidence score 20%. Maintain eye contact."
    }
    return jsonify(feedback)

@app.route('/analyze_audio', methods=['POST'])
def analyze_audio():
    # Mock endpoint for audio analysis (speech tone)
    # In a real app, this would process request.files['audio_chunk'] or base64 data
    
    # Simulating AI feedback
    feedback = {
        "status": "success",
        "tone": "Confident",
        "wpm": 140, # words per minute
        "feedback": "Pacing is good. Tone is confident and professional."
    }
    return jsonify(feedback)

@app.route('/get_question', methods=['GET'])
def get_question():
    role = request.args.get('role', 'general')
    
    # Mock questions based on niche role
    questions = {
        "software_engineer": "Explain the difference between optimistic and pessimistic locking in a database.",
        "product_manager": "How do you prioritize features when stakeholders have conflicting needs?",
        "data_scientist": "Explain the bias-variance tradeoff to a non-technical stakeholder.",
        "general": "Tell me about a time you overcame a significant challenge at work."
    }
    
    question = questions.get(role, questions['general'])
    return jsonify({"question": question})

if __name__ == '__main__':
    app.run(debug=True, port=5000)

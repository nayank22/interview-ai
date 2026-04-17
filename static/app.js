document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const resumeForm = document.getElementById('resume-form');
    const roleSelect = document.getElementById('role-select');
    const progressPlanContainer = document.getElementById('progress-plan-container');
    const progressPlanList = document.getElementById('progress-plan-list');
    const interviewSection = document.getElementById('interview-section');
    
    const webcamVideo = document.getElementById('webcam-video');
    const startInterviewBtn = document.getElementById('start-interview-btn');
    const stopInterviewBtn = document.getElementById('stop-interview-btn');
    
    const currentQuestionEl = document.getElementById('current-question');
    const videoFeedbackEl = document.getElementById('video-feedback');
    const postureScoreFill = document.getElementById('posture-score-fill');
    const audioFeedbackEl = document.getElementById('audio-feedback');
    const toneStatusEl = document.getElementById('tone-status');

    let stream = null;
    let analysisInterval = null;

    // 1. Handle Resume Upload
    resumeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        const fileField = document.getElementById('resume-upload');
        formData.append('resume', fileField.files[0]);
        formData.append('role', roleSelect.value);

        try {
            const response = await fetch('/upload_resume', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            
            if (data.status === 'success') {
                // Populate progress plan
                progressPlanList.innerHTML = '';
                data.plan.forEach(item => {
                    const li = document.createElement('li');
                    li.textContent = item;
                    progressPlanList.appendChild(li);
                });
                
                // Show progress plan and interview section
                progressPlanContainer.classList.remove('hidden');
                interviewSection.classList.remove('hidden');
                
                // Scroll to interview section
                interviewSection.scrollIntoView({ behavior: 'smooth' });
            } else {
                alert(data.error || 'Failed to upload resume.');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred during upload.');
        }
    });

    // 2. Mock Interview Session
    startInterviewBtn.addEventListener('click', async () => {
        try {
            // Request camera and microphone access
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            webcamVideo.srcObject = stream;
            
            startInterviewBtn.classList.add('hidden');
            stopInterviewBtn.classList.remove('hidden');
            
            // Get initial question
            fetchQuestion();
            
            // Start analysis loop (simulating real-time <2s feedback)
            analysisInterval = setInterval(performAnalysis, 1800); // Every 1.8s
            
        } catch (err) {
            console.error('Error accessing media devices.', err);
            alert('Microphone and Camera access is required for the mock interview.');
        }
    });

    stopInterviewBtn.addEventListener('click', stopInterview);

    function stopInterview() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            webcamVideo.srcObject = null;
        }
        
        clearInterval(analysisInterval);
        
        startInterviewBtn.classList.remove('hidden');
        stopInterviewBtn.classList.add('hidden');
        
        // Reset feedback UI
        currentQuestionEl.textContent = 'Interview stopped.';
        videoFeedbackEl.textContent = 'Waiting for video stream...';
        postureScoreFill.style.width = '0%';
        audioFeedbackEl.textContent = 'Waiting for audio stream...';
        toneStatusEl.textContent = 'N/A';
    }

    async function fetchQuestion() {
        const role = roleSelect.value;
        try {
            const response = await fetch(`/get_question?role=${role}`);
            const data = await response.json();
            currentQuestionEl.textContent = data.question;
        } catch (err) {
            console.error('Failed to fetch question', err);
        }
    }

    async function performAnalysis() {
        // In a real app, we would capture video frames and audio chunks here
        // and send them to the backend. For this implementation, we trigger the mock endpoints.
        
        // Simulate Video/Posture Analysis
        fetch('/analyze_video', { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                if(data.status === 'success') {
                    // Slight randomization to simulate real-time changes
                    const vary = Math.floor(Math.random() * 10) - 5;
                    const score = Math.max(0, Math.min(100, data.posture_score + vary));
                    
                    postureScoreFill.style.width = `${score}%`;
                    
                    // Change color based on score
                    if(score > 80) postureScoreFill.style.backgroundColor = 'var(--success-color)';
                    else if(score > 50) postureScoreFill.style.backgroundColor = 'var(--secondary-color)';
                    else postureScoreFill.style.backgroundColor = 'var(--danger-color)';
                    
                    videoFeedbackEl.textContent = data.feedback;
                }
            })
            .catch(console.error);

        // Simulate Audio/Tone Analysis
        fetch('/analyze_audio', { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                if(data.status === 'success') {
                    toneStatusEl.textContent = data.tone;
                    audioFeedbackEl.textContent = `WPM: ${data.wpm}. ${data.feedback}`;
                }
            })
            .catch(console.error);
    }
});

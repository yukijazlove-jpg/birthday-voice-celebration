// Audio Recording Setup
let mediaRecorder;
let audioChunks = [];
let isRecording = false;
const recordBtn = document.getElementById('recordBtn');
const stopBtn = document.getElementById('stopBtn');
const playBtn = document.getElementById('playBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');
const recordingStatus = document.getElementById('recordingStatus');
const waveAnimation = document.getElementById('waveAnimation');
const savedMessages = document.getElementById('savedMessages');

// Music Control Setup
const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
const volumeControl = document.getElementById('volumeControl');

let audioURL = null;
let savedRecordings = [];

// Load saved recordings from localStorage
function loadSavedRecordings() {
    const saved = localStorage.getItem('birthdayRecordings');
    if (saved) {
        savedRecordings = JSON.parse(saved);
        displaySavedMessages();
    }
}

// Initialize Recording
async function initializeRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
        };

        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/mp3' });
            audioURL = URL.createObjectURL(audioBlob);
            playBtn.disabled = false;
            downloadBtn.disabled = false;
            clearBtn.disabled = false;
            isRecording = false;
            updateRecordingStatus();
            stopWaveAnimation();
        };

        recordBtn.addEventListener('click', startRecording);
        stopBtn.addEventListener('click', stopRecording);
        playBtn.addEventListener('click', playRecording);
        downloadBtn.addEventListener('click', downloadRecording);
        clearBtn.addEventListener('click', clearRecording);
    } catch (error) {
        console.error('Microphone access denied:', error);
        recordBtn.disabled = true;
        recordingStatus.textContent = '❌ Microphone access denied';
    }
}

// Start Recording
function startRecording() {
    audioChunks = [];
    audioURL = null;
    mediaRecorder.start();
    isRecording = true;
    recordBtn.disabled = true;
    stopBtn.disabled = false;
    playBtn.disabled = true;
    downloadBtn.disabled = true;
    clearBtn.disabled = true;
    updateRecordingStatus();
    startWaveAnimation();
}

// Stop Recording
function stopRecording() {
    mediaRecorder.stop();
    recordBtn.disabled = false;
    stopBtn.disabled = true;
}

// Play Recording
function playRecording() {
    if (audioURL) {
        const audio = new Audio(audioURL);
        audio.play();
    }
}

// Download Recording
function downloadRecording() {
    if (audioURL) {
        const a = document.createElement('a');
        a.href = audioURL;
        a.download = `birthday-message-${new Date().toISOString().slice(0, 10)}.mp3`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

// Clear Recording
function clearRecording() {
    audioChunks = [];
    audioURL = null;
    playBtn.disabled = true;
    downloadBtn.disabled = true;
    clearBtn.disabled = true;
    recordingStatus.textContent = '';
}

// Save Recording
function saveRecording() {
    if (audioURL) {
        const timestamp = new Date().toLocaleString();
        const recording = {
            id: Date.now(),
            url: audioURL,
            timestamp: timestamp
        };
        savedRecordings.unshift(recording);
        localStorage.setItem('birthdayRecordings', JSON.stringify(savedRecordings.map(r => ({
            id: r.id,
            timestamp: r.timestamp,
            url: r.url
        }))));
        displaySavedMessages();
    }
}

// Display Saved Messages
function displaySavedMessages() {
    if (savedRecordings.length === 0) {
        savedMessages.innerHTML = '<p class="empty-message">No saved messages yet. Record one to get started! 🎤</p>';
        return;
    }

    savedMessages.innerHTML = savedRecordings.map((recording, index) => `
        <div class="saved-message-item">
            <div style="flex: 1; min-width: 200px;">
                <small style="color: #666;">📅 ${recording.timestamp}</small>
                <audio controls style="width: 100%; margin-top: 8px;">
                    <source src="${recording.url}" type="audio/mpeg">
                </audio>
            </div>
            <div class="saved-message-controls">
                <button class="delete-btn" onclick="deleteRecording(${recording.id})">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

// Delete Recording
function deleteRecording(id) {
    savedRecordings = savedRecordings.filter(r => r.id !== id);
    localStorage.setItem('birthdayRecordings', JSON.stringify(savedRecordings));
    displaySavedMessages();
}

// Update Recording Status
function updateRecordingStatus() {
    if (isRecording) {
        recordingStatus.classList.add('recording');
        recordingStatus.textContent = '🔴 Recording... Click Stop when done!';
    } else {
        recordingStatus.classList.remove('recording');
        recordingStatus.textContent = audioURL ? '✅ Recording complete! Play or save it.' : '';
    }
}

// Wave Animation
function startWaveAnimation() {
    waveAnimation.classList.add('active');
    waveAnimation.innerHTML = '';
    for (let i = 0; i < 50; i++) {
        const bar = document.createElement('div');
        bar.className = 'wave-bar';
        bar.style.animationDelay = `${i * 0.04}s`;
        waveAnimation.appendChild(bar);
    }
}

function stopWaveAnimation() {
    waveAnimation.classList.remove('active');
}

// Music Controls
musicToggle.addEventListener('click', toggleMusic);
volumeControl.addEventListener('input', updateVolume);

function toggleMusic() {
    if (bgMusic.paused) {
        bgMusic.play();
        musicToggle.textContent = '🔊 Music ON';
        musicToggle.classList.add('playing');
    } else {
        bgMusic.pause();
        musicToggle.textContent = '🔇 Music OFF';
        musicToggle.classList.remove('playing');
    }
}

function updateVolume(e) {
    bgMusic.volume = e.target.value / 100;
}

// Auto-play music on page load
window.addEventListener('load', () => {
    bgMusic.volume = 0.5;
    bgMusic.play().catch(() => {
        console.log('Autoplay prevented - user needs to interact first');
    });
});

// Add event to save recording with a context menu or dedicated button
const saveBtn = document.createElement('button');
saveBtn.className = 'btn btn-success';
saveBtn.textContent = '💾 Save Message';
saveBtn.id = 'saveBtn';
saveBtn.disabled = true;
saveBtn.style.display = 'none';

const recordingControls = document.querySelector('.recording-controls');
recordingControls.appendChild(saveBtn);

saveBtn.addEventListener('click', () => {
    saveRecording();
    saveBtn.style.display = 'none';
    clearBtn.click();
});

playBtn.addEventListener('click', (e) => {
    if (audioURL && !saveBtn.disabled) {
        saveBtn.style.display = 'inline-flex';
    }
});

// Copy to clipboard functionality for sharing
const shareBtn = document.getElementById('shareBtn');
shareBtn.addEventListener('click', () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
        alert('🎉 Link copied to clipboard! Share it with the birthday person!');
    }).catch(() => {
        console.log('Share using native share API');
        if (navigator.share) {
            navigator.share({
                title: '🎂 Birthday Voice Celebration 🎂',
                text: 'Come celebrate with me! Send voice messages and birthday wishes!',
                url: url
            });
        }
    });
});

// Confetti Effect
function createConfetti() {
    const canvas = document.querySelector('.confetti');
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = confetti.style.width;
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '999';
        confetti.style.animation = `fall ${Math.random() * 3 + 2}s linear forwards`;
        canvas.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), (Math.random() * 3 + 2) * 1000);
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Trigger confetti on page load and every 10 seconds
creatConfetti();
setInterval(createConfetti, 10000);

// Initialize everything
loadSavedRecordings();
initializeRecording();
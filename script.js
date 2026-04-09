// PDF.js worker setup
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

class PDFToVideoConverter {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.pdfText = '';
    }

    initializeElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.pdfInput = document.getElementById('pdfInput');
        this.progressBar = document.getElementById('progressBar');
        this.progressFill = document.getElementById('progressFill');
        this.settingsPanel = document.getElementById('settingsPanel');
        this.generateBtn = document.getElementById('generateBtn');
        this.videoPreview = document.getElementById('videoPreview');
        this.previewVideo = document.getElementById('previewVideo');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.loadingText = document.getElementById('loadingText');
        this.voiceStyle = document.getElementById('voiceStyle');
        this.videoLength = document.getElementById('videoLength');
        this.language = document.getElementById('language');
    }

    bindEvents() {
        // Drag & Drop
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Click upload
        document.getElementById('clickUpload').addEventListener('click', () => this.pdfInput.click());
        this.pdfInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Generate button
        this.generateBtn.addEventListener('click', () => this.generateVideo());
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    async handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            await this.processPDF(files[0]);
        }
    }

    async handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            await this.processPDF(file);
        }
    }

    async processPDF(file) {
        if (!file.name.toLowerCase().endsWith('.pdf')) {
            alert('Please upload a PDF file!');
            return;
        }

        this.updateProgress(10, 'Reading PDF...');
        
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        
        this.pdfText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            this.pdfText += pageText + '\n\n';
            
            this.updateProgress((i / pdf.numPages) * 70 + 10, `Processing page ${i}/${pdf.numPages}`);
        }

        this.updateProgress(100, 'PDF processed successfully!');
        setTimeout(() => {
            this.settingsPanel.style.display = 'block';
            this.generateBtn.disabled = false;
            this.generateBtn.textContent = '🎥 Generate Learning Video';
        }, 1000);
    }

    updateProgress(percent, text) {
        this.progressFill.style.width = percent + '%';
        this.progressBar.style.display = 'block';
        document.querySelector('.upload-section p').textContent = text;
    }

    async generateVideo() {
        this.loadingSpinner.style.display = 'block';
        this.generateBtn.style.display = 'none';
        
        // Simulate AI processing stages
        const stages = [
            'Extracting key points...',
            'Creating teacher script...',
            'Generating AI voiceover...',
            'Creating animations...',
            'Adding background music...',
            'Finalizing video...'
        ];

        for (let i = 0; i < stages.length; i++) {
            this.loadingText.textContent = stages[i];
            await new Promise(resolve => setTimeout(resolve, 800));
        }

        // Generate sample video (in production, integrate with actual APIs)
        await this.createSampleVideo();
        
        this.loadingSpinner.style.display = 'none';
        this.videoPreview.style.display = 'block';
        this.previewVideo.src = this.generateVideoBlob();
    }

    async createSampleVideo() {
        // In production: Integrate with APIs like:
        // - ElevenLabs / Google TTS for voice
        // - RunwayML / Synthesia for video
        // - Whisper for better text extraction
        
        // Create teacher-style script from PDF
        this.teacherScript = this.createTeacherScript(this.pdfText);
        console.log('Generated Script:', this.teacherScript);
    }

    createTeacherScript(text) {
        // Smart summarization & teacher formatting
        const summary = text.slice(0, 1000); // First 1000 chars for demo
        return `Hello students! Today we're learning about ${this.extractTitle(text)}.
        
Key points:
- ${summary.split('\n')[0]}
- ${summary.split('\n')[1] || 'Important concept'}
- ${summary.split('\n')[2] || 'Main idea'}

Remember: ${this.createLearningTip(summary)}`;
    }

    extractTitle(text) {
        const firstLine = text.split('\n')[0];
        return firstLine.substring(0, 50);
    }

    createLearningTip(text) {
        return 'Practice this daily to master the concept!';
    }

    generateVideoBlob() {
        // Canvas animation for demo video
        const canvas = document.createElement('canvas');
        canvas.width = 1280;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');
        
        let frame = 0;
        const totalFrames = 300; // 10 seconds at 30fps
        
        function animate() {
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Animated teacher background
            ctx.fillStyle = '#4a90e2';
            ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3);
            
            // Title animation
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 60px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Learning Video Generated!', canvas.width/2, 200 + Math.sin(frame/10)*20);
            
            // Script text scrolling
            ctx.fillStyle = '#333';
            ctx.font = 'bold 32px Arial';
            const scriptLines = this.teacherScript.split('\n');
            scriptLines.forEach((line, i) => {
                ctx.fillText(line, canvas.width/2, 350 + i*50 + frame*2);
            });
            
            frame++;
            if (frame < totalFrames) {
                requestAnimationFrame(animate);
            } else {
                canvas.toBlob(blob => {
                    const url = URL.createObjectURL(blob);
                    this.previewVideo.src = url;
                });
            }
        }
        animate();
        
        // Return video URL after generation
        return '';
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    new PDFToVideoConverter();
});

// Service Worker for PWA (optional)
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js');
}
const API_URL = 'http://localhost:5000/api';

// العناصر
const uploadBox = document.getElementById('uploadBox');
const videoInput = document.getElementById('videoInput');
const uploadBtn = document.getElementById('uploadBtn');
const videoPreview = document.getElementById('videoPreview');
const previewVideo = document.getElementById('previewVideo');
const videoInfo = document.getElementById('videoInfo');
const useAI = document.getElementById('useAI');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultSection = document.getElementById('resultSection');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');

let selectedFile = null;
let videoId = null;

// رفع الملف عند الضغط
uploadBox.addEventListener('click', () => {
    videoInput.click();
});

// السحب والإفلات
uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('dragover');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('dragover');
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

// اختيار الملف
videoInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

// معالجة الملف المختار
function handleFileSelect(file) {
    // التحقق من نوع الملف
    if (!file.type.startsWith('video/')) {
        alert('الرجاء اختيار ملف فيديو');
        return;
    }
    
    // التحقق من حجم الملف (500MB)
    if (file.size > 500 * 1024 * 1024) {
        alert('حجم الملف أكبر من 500MB');
        return;
    }
    
    selectedFile = file;
    
    // عرض معاينة الفيديو
    const url = URL.createObjectURL(file);
    previewVideo.src = url;
    
    // الحصول على معلومات الفيديو
    previewVideo.addEventListener('loadedmetadata', () => {
        const duration = Math.round(previewVideo.duration);
        const size = (file.size / (1024 * 1024)).toFixed(2);
        const width = previewVideo.videoWidth;
        const height = previewVideo.videoHeight;
        
        videoInfo.innerHTML = `
            <strong>المدة:</strong> ${formatDuration(duration)} | 
            <strong>الحجم:</strong> ${size} MB | 
            <strong>الدقة:</strong> ${width}x${height}
        `;
    });
    
    videoPreview.style.display = 'block';
    uploadBtn.style.display = 'block';
    uploadBox.style.display = 'none';
}

// تنسيق المدة
function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// رفع الفيديو
uploadBtn.addEventListener('click', async () => {
    if (!selectedFile) return;
    
    // إخفاء المعاينة وإظهار التقدم
    videoPreview.style.display = 'none';
    uploadBtn.style.display = 'none';
    progressSection.style.display = 'block';
    
    try {
        const formData = new FormData();
        formData.append('video', selectedFile);
        formData.append('use_ai', useAI.checked);
        
        // محاكاة التقدم
        let progress = 0;
        const progressInterval = setInterval(() => {
            if (progress < 90) {
                progress += Math.random() * 10;
                updateProgress(progress);
            }
        }, 1000);
        
        // إرسال الطلب
        const response = await fetch(`${API_URL}/upscale`, {
            method: 'POST',
            body: formData
        });
        
        clearInterval(progressInterval);
        
        if (!response.ok) {
            throw new Error('فشل في رفع الفيديو');
        }
        
        const data = await response.json();
        videoId = data.video_id;
        
        // اكتمال المعالجة
        updateProgress(100);
        
        setTimeout(() => {
            progressSection.style.display = 'none';
            resultSection.style.display = 'block';
        }, 500);
        
    } catch (error) {
        console.error('خطأ:', error);
        alert('حدث خطأ أثناء معالجة الفيديو: ' + error.message);
        resetUpload();
    }
});

// تحديث التقدم
function updateProgress(percent) {
    percent = Math.min(100, Math.max(0, percent));
    progressFill.style.width = percent + '%';
    
    let text = 'جاري المعالجة...';
    if (percent < 30) {
        text = 'جاري استخراج الفريمات...';
    } else if (percent < 70) {
        text = useAI.checked ? 'جاري رفع الجودة بالذكاء الاصطناعي...' : 'جاري رفع الجودة...';
    } else if (percent < 100) {
        text = 'جاري تجميع الفيديو النهائي...';
    } else {
        text = 'اكتمل! ✓';
    }
    
    progressText.textContent = text;
}

// تحميل الفيديو
downloadBtn.addEventListener('click', () => {
    if (!videoId) return;
    
    const downloadUrl = `${API_URL}/download/${videoId}`;
    window.location.href = downloadUrl;
});

// إعادة تعيين
resetBtn.addEventListener('click', () => {
    resetUpload();
});

function resetUpload() {
    selectedFile = null;
    videoId = null;
    videoInput.value = '';
    previewVideo.src = '';
    videoPreview.style.display = 'none';
    uploadBtn.style.display = 'none';
    progressSection.style.display = 'none';
    resultSection.style.display = 'none';
    uploadBox.style.display = 'block';
    progressFill.style.width = '0%';
}

// التحقق من حالة السيرفر
async function checkServerStatus() {
    try {
        const response = await fetch(`${API_URL}/status`);
        if (response.ok) {
            console.log('✓ السيرفر يعمل');
        }
    } catch (error) {
        console.warn('⚠ السيرفر غير متصل:', error);
    }
}

// فحص الاتصال عند تحميل الصفحة
checkServerStatus();

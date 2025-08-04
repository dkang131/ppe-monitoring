document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');
    const browseBtn = document.getElementById('browseBtn');
    const detectBtn = document.getElementById('detectBtn');
    const resultContainer = document.getElementById('resultContainer');
    const emptyState = document.getElementById('emptyState');
    const resultImage = document.getElementById('resultImage');
    const resultVideo = document.getElementById('resultVideo');
    const imageBtn = document.getElementById('imageBtn');
    const videoBtn = document.getElementById('videoBtn');
    
    let currentFileType = 'image'; // Default to image
    let currentFile = null;
    
    // Toggle between image and video upload
    imageBtn.addEventListener('click', () => {
        currentFileType = 'image';
        imageBtn.classList.remove('bg-gray-200', 'text-gray-700');
        imageBtn.classList.add('bg-blue-600', 'text-white');
        videoBtn.classList.remove('bg-blue-600', 'text-white');
        videoBtn.classList.add('bg-gray-200', 'text-gray-700');
        fileInput.setAttribute('accept', 'image/*');
    });
    
    videoBtn.addEventListener('click', () => {
        currentFileType = 'video';
        videoBtn.classList.remove('bg-gray-200', 'text-gray-700');
        videoBtn.classList.add('bg-blue-600', 'text-white');
        imageBtn.classList.remove('bg-blue-600', 'text-white');
        imageBtn.classList.add('bg-gray-200', 'text-gray-700');
        fileInput.setAttribute('accept', 'video/*');
    });
    
    // Dropzone highlight
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight(e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('active');
    }
    
    function unhighlight(e) {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('active');
    }
    
    // Handle dropped files
    dropzone.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }
    
    // Browse files
    browseBtn.addEventListener('click', () => {
        fileInput.click();
    });
    
    fileInput.addEventListener('change', function() {
        if (this.files.length) {
            handleFiles(this.files);
        }
    });
    
    // Handle selected files
    function handleFiles(files) {
        const file = files[0];
        currentFile = file;

        // Validate file type
        if (currentFileType === 'image' && !file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        if (currentFileType === 'video' && !file.type.startsWith('video/')) {
            alert('Please select a video file');
            return;
        }

        // Preview the file
        previewFile(file);
    }
    
    // Preview the uploaded file
    function previewFile(file) {
        const reader = new FileReader();

        reader.onload = function(e) {
            if (currentFileType === 'image') {
                resultImage.src = e.target.result;
                resultImage.classList.remove('hidden');
                resultVideo.classList.add('hidden');
            } else {
                resultVideo.src = URL.createObjectURL(file);
                resultVideo.classList.remove('hidden');
                resultImage.classList.add('hidden');
            }
            
            // Show result container, hide empty state
            resultContainer.classList.remove('hidden');
            emptyState.classList.add('hidden');
        }

        if (currentFileType === 'image') {
            reader.readAsDataURL(file);
        } else {
            // For video, we don't need to read the file content
            reader.readAsArrayBuffer(new Blob([]));
        }
    }
    
    // Detect PPE button
    detectBtn.addEventListener('click', function() {
        if (!currentFile) {
            alert('Please upload a file first');
            return;
        }

        // Show loading state
        this.disabled = true;
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        
        // Create FormData to send the file
        const formData = new FormData();
        formData.append('file', currentFile);
        formData.append('fileType', currentFileType);
        
        // Send the file to the server for processing
        fetch('/api/process', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            // Display the processed result
            if (currentFileType === 'image') {
                resultImage.src = data.processedImageUrl;
                resultImage.classList.remove('hidden');
                resultVideo.classList.add('hidden');
            } else {
                resultVideo.src = data.processedVideoUrl;
                resultVideo.classList.remove('hidden');
                resultImage.classList.add('hidden');
            }
            
            // Reset button state
            this.disabled = false;
            this.innerHTML = '<i class="fas fa-search"></i> <span>Detect PPE</span>';
        })
        .catch(error => {
            console.error('Error:', error);
            alert('An error occurred during processing');
            
            // Reset button state
            this.disabled = false;
            this.innerHTML = '<i class="fas fa-search"></i> <span>Detect PPE</span>';
        });
    });
});
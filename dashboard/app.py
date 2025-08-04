from flask import Flask, render_template, jsonify, Response, request, url_for
import cv2, os, tempfile, shutil

app = Flask(__name__)

@app.route("/")
def index():
    return render_template('index.html')

@app.route("/api/process", methods=['POST'])
def process_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
        
    file = request.files['file']
    file_type = request.form.get('fileType', 'image')
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    # Save the uploaded file temporarily
    temp_dir = tempfile.mkdtemp()
    temp_path = os.path.join(temp_dir, file.filename)
    file.save(temp_path)
    
    try:
        from ultralytics import YOLO
        model = YOLO('./models/ppe.pt')
        result = model.predict(temp_path)

        # Create static directory if it doesn't exist
        static_dir = os.path.join(app.static_folder)
        os.makedirs(static_dir, exist_ok=True)
        
        # Process and save results to static folder
        processed_filenames = []
        for i, r in enumerate(result):
            im_bgr = r.plot()
            processed_filename = f'processed_{i}_{os.path.basename(file.filename)}'
            # Save directly to static folder
            static_path = os.path.join(static_dir, processed_filename)
            r.save(filename=static_path)
            processed_filenames.append(processed_filename)
        
        # Return the URL to the processed file(s)
        if file_type == 'image':
            return jsonify({
                'processedImageUrl': url_for('static', filename=processed_filenames[0])
            })
        else:
            return jsonify({
                'processedVideoUrl': url_for('static', filename=processed_filenames[0])
            })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    finally:
        # Clean up temp directory
        shutil.rmtree(temp_dir, ignore_errors=True)

if __name__ == '__main__':
    app.run(host='0.0.0.0', debug=True, port=4879)
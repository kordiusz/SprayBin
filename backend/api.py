import os
import uuid
import cv2
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
from supabase import create_client, Client
from ultralytics import YOLO
import numpy as np
app = Flask(__name__)

# Enable CORS so your React frontend (e.g., http://localhost:3000) can make requests
CORS(app, resources={r"/*": {"origins": "*"}})

load_dotenv()

# 2. Grab the credentials using os.environ
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

model = YOLO('./freeclimbs_weights.pt')  
def allowed_file(filename):
    """Check if the file extension is allowed."""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

print("DEBUG - URL Type:", type(SUPABASE_URL), "Value:", SUPABASE_URL)
print("DEBUG - KEY Type:", type(SUPABASE_KEY), "Value:", SUPABASE_KEY)
supabase:Client = create_client(
    supabase_url=SUPABASE_URL,
    supabase_key=SUPABASE_KEY
)

def get_holds_from_image(img,confidence_threshold=0.25):
    results = model.predict(img, conf=confidence_threshold)

    holds_to_insert = []
    for result in results:
        boxes = result.boxes.xyxy.cpu().numpy()  # Get bounding boxes in xyxy format
        for box in boxes:
            x1, y1, x2, y2 = box
            width = x2 - x1
            height = y2 - y1

            img_width, img_height = img.shape[1], img.shape[0]
            x_pct = float(x1 / img_width)
            y_pct = float(y1 / img_height)
            w_pct = float(width / img_width)
            h_pct = float(height / img_height)

            hold_data = {
                "x": x_pct,
                "y": y_pct,
                "width": w_pct,
                "height": h_pct
            }
            holds_to_insert.append(hold_data)

    return holds_to_insert

@app.route('/upload', methods=['POST', 'OPTIONS'])
def upload_image():

    file = request.files.get('image')
    wall_name = request.form.get('wallName', 'Unnamed Wall')

    print(f"Received upload request for wall: {wall_name}")
    if file.filename == '':
        return jsonify({'error': 'No file selected for uploading'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        file_extension = filename.rsplit('.', 1)[1].lower()

    random_filename = f"{uuid.uuid4()}.{file_extension.lower()}"
    print(f"Generated random filename: {random_filename}")

    file_bytes = file.read()
    storageResponse = supabase.storage.from_('walls').upload(random_filename, file_bytes)

    # 1. Convert the raw file bytes into a 1D NumPy array of unsigned 8-bit integers
    file_bytes_np = np.frombuffer(file_bytes, np.uint8)

    # 2. Decode the 1D array into a full image matrix (NumPy ndarray)
    img = cv2.imdecode(file_bytes_np, cv2.IMREAD_COLOR)
    holds = get_holds_from_image(img)
    if not holds:
        supabase.storage.from_('walls').remove(random_filename)
        return jsonify({'error': 'No holds detected in the image'}), 400

    wall_record = supabase.table('walls').insert({'img_path': random_filename, 'name': wall_name}).execute()
    wall_id = wall_record.data[0]['id']

    holds_to_insert = []
    for hold in holds:
        hold['wallid'] = wall_id
        holds_to_insert.append(hold)
    supabase.table('holds').insert(holds_to_insert).execute()

    return jsonify({'message': 'File successfully uploaded', 'wall_id': wall_id}), 200

    


if __name__ == '__main__':
    # Run the Flask app on port 5000
    app.run(port=5000, debug=True)
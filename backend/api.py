import os
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
from supabase import create_client, Client
from ultralytics import YOLO
app = Flask(__name__)

# Enable CORS so your React frontend (e.g., http://localhost:3000) can make requests
CORS(app, resources={r"/*": {"origins": "*"}})

load_dotenv()

# 2. Grab the credentials using os.environ
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

model = YOLO("best.pt")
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

def get_holds_from_image(img, wall_id):
    results = model.predict(img)

    holds_to_insert = []
    for result in results:
        boxes = result.boxes.xyxy.cpu().numpy()  # Get bounding boxes in xyxy format
        for box in boxes:
            x1, y1, x2, y2 = box
            width = x2 - x1
            height = y2 - y1

            # Convert to percentage values (0.0 - 1.0)
            img_width, img_height = img.shape[1], img.shape[0]
            x_pct = round(x1 / img_width, 5)
            y_pct = round(y1 / img_height, 5)
            w_pct = round(width / img_width, 5)
            h_pct = round(height / img_height, 5)

            hold_data = {
                "wallid": wall_id,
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
    response = supabase.storage.from_('walls').upload(random_filename, file.read())
    
    wall_record = supabase.table('walls').insert({'img_path': random_filename, 'name': wall_name}).execute()
    return jsonify({'message': 'File successfully uploaded', 'wall_id': wall_record.data[0]['id']}), 200

    


if __name__ == '__main__':
    # Run the Flask app on port 5000
    app.run(port=5000, debug=True)
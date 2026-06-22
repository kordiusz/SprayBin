import os
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
from supabase import create_client, Client
app = Flask(__name__)

# Enable CORS so your React frontend (e.g., http://localhost:3000) can make requests
CORS(app)

load_dotenv()

# 2. Grab the credentials using os.environ
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}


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

@app.route('/upload', methods=['POST'])
def upload_image():

    if 'image' not in request.files:
        return jsonify({'error': 'No file part in the request'}), 400
    
    file = request.files['image']
    wall_name = request.form.get('wallName', 'Unnamed Wall')
    if file.filename == '':
        return jsonify({'error': 'No file selected for uploading'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        file_extension = filename.rsplit('.', 1)[1].lower()
    random_filename = f"{uuid.uuid4()}{file_extension.lower()}"
    response = supabase.storage.from_('walls').upload(random_filename, file)
    if response.get('error'):
        return jsonify({'error': 'Failed to upload to Supabase Storage'}), 500
    public_url = supabase.storage.from_('walls').get_public_url(random_filename)
    wall_record = supabase.table('walls').insert({'image_path': random_filename, 'name': wall_name}).execute()
    return jsonify({'message': 'File successfully uploaded', 'wall_id': wall_record.data[0]['id']}), 200

    


if __name__ == '__main__':
    # Run the Flask app on port 5000
    app.run(port=5000, debug=True)
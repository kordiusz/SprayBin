import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function Home() {

    const navigate = useNavigate();
    const [wallId, setWallId] = useState('');
    
    const [preview, setPreview] = useState(null);
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
    const handleFileChange = (event) => {
        const file_ = event.target.files[0];
        if (file_) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setPreview(e.target.result);
            };
            reader.readAsDataURL(file_);
            setFile(file_);
        }
    };
    const handleAddWall = () => {
      const data = new FormData();
      data.append('image', file);
      data.append('wallName', name);
      fetch('http://localhost:5000/upload', {
        method: 'POST',
        body: data,
      })
      .then(response => response.json())

      .then(data => {
        const newWallId = data.wall_id; 
        console.log('Wall uploaded successfully with ID:', newWallId);
        //navigate(`/create/${newWallId}`);
      })
      .catch(error => {
        console.error('Error uploading wall:', error);
      });


    }
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center">
        <div className="flex flex-row">
            <button onClick={() => navigate(`/create/${wallId}`)} className="bg-green-300 rounded">Create Boulder</button>
            <textarea 
                placeholder="Wall id" 
                className="bg-gray-800 text-white rounded ml-4" 
                value={wallId}
                onChange={(e) => setWallId(e.target.value)}
            />
        </div>
        <p className="px-2 text-gray-300 text-sm">Or Create Wall</p>
        <input type="file" accept="image/*" onChange={handleFileChange} />
        {preview && (
          <div style={{ margin: '15px 0' }}>
            <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: '200px', objectFit: 'contain' }} />
          </div>
        )}

        {preview && (
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Wall name" className="bg-gray-800 text-white rounded mb-4" />
        )}
        {preview && name && (
          <button onClick={() => handleAddWall()} className="bg-blue-300 rounded">Add Wall</button>
        )}
    </div>
  );
};
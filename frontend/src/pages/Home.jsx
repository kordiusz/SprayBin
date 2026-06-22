import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function Home() {

    const navigate = useNavigate();
    const [wallId, setWallId] = useState('');
    
    const [preview, setPreview] = useState(null);
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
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
      setIsLoading(true);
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
        navigate(`/create/${newWallId}`);
      })
      .catch(error => {
        console.error('Error uploading wall:', error);
      });


    }
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center">
        <div className="flex flex-row">
            <button onClick={() => navigate(`/create/${wallId}`)} className="bg-green-600 rounded bitcount-prop-single-regular text-lg p-2">Create Boulder</button>
            <textarea 
                placeholder="Wall id" 
                className="bg-gray-800 text-white rounded ml-4" 
                value={wallId}
                onChange={(e) => setWallId(e.target.value)}
            />
        </div>
        <div className="text-gray-300 text-xl bitcount-prop-single-regular my-4">Or mark on a new Wall</div>
        <input type="file" accept="image/*" onChange={handleFileChange} className="bg-gray-800 text-white rounded" />
        {preview && (
          <div style={{ margin: '10px 0' }}>
            <img src={preview} alt="Preview" style={{ width: '100%', maxHeight: '200px', objectFit: 'contain' }} />
          </div>
        )}

        {!isLoading && preview && (
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Wall name" className="bg-gray-800 text-white rounded" />
        )}
        {preview && name && !isLoading &&(
          <button onClick={() => handleAddWall()} className="bg-blue-600 rounded bitcount-prop-single-regular text-lg px-4 py-2 mt-2">
            Add Wall
          </button>
        )}
        {isLoading && (
          <div className="flex flex-row items-center justify-center">
            <p className="bitcount-prop-single-regular">processing...</p>
            <img src='/volume.png' className='animate-bounce' />
          </div>
        )}
    </div>
  );
};
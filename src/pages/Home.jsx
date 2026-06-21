import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function Home() {

    const navigate = useNavigate();
    const [wallId, setWallId] = useState('');
    const handleAddWall = () => {}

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
        <p className="px-2 text-gray-300 text-sm">Or</p>
        <button onClick={() => handleAddWall()} className="bg-blue-300 rounded">Add Wall</button>
    </div>
  );
};
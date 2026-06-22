import { use, useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import { redirect, useNavigate, useParams } from 'react-router-dom';

// Przykładowe 2 chwyty z Twoich danych z Roboflow (przeliczone na procenty)
const mockHolds = [
  { id: 1, x_center: 0.23503, y_center: 0.30005, width: 0.1, height: 0.1 },
  { id: 2, x_center: 0.28616, y_center: 0.15381, width: 0.1, height: 0.1 },
  { id: 3, x_center: 0.45500, y_center: 0.55000, width: 0.1, height: 0.1 },
];
const roles = ['START', 'HANDS_FEET', 'FEET', 'TOP', 'DELETE'];
const styles = {'START': 'bg-blue-500', 'HANDS_FEET': 'bg-green-500', 'FEET': 'bg-yellow-500', 'TOP': 'bg-red-500'};
const WALL_ID = 1; //for now, it should be derived from the parameter to the component
export default function Create() {
  // Stan przechowujący chwyty wybrane przez użytkownika do nowego balda
  const [holdRole, setHoldRole] = useState({});
  const [selectedRole, setSelectedRole] = useState('START');
  const [wallPath, setWallPath] = useState('');
  const [holds, setHolds] = useState([]);
  const [wallId, setWallId] = useState(1);

    const [comment, setComment] = useState('');
    const [name, setName] = useState('');
    const navigate = useNavigate();
    const params = useParams();
    useEffect(() => {

        async function fetchWallData() {
        let img_path = '';
        await supabase.from('walls').select('img_path').eq('id', params.wallId).then(({ data, error }) => img_path = data[0].img_path);
        const path = await supabase.storage.from('walls').getPublicUrl(img_path).data.publicUrl;
        setWallPath(path);
        await supabase.from('holds').select('*').eq('wallid', params.wallId).then(({ data, error }) => setHolds(data));
        }
        fetchWallData();
    },[]);
  const createBoulder = async () => {
    
    let boulderId = 0;
    await supabase.from('boulders').insert({ name: name, comment: comment, wallid: WALL_ID }).select('id').then(({ data, error }) => boulderId = data[0].id);
    const holds = Object.entries(holdRole).map(([holdId, role]) => ({
      holdid: parseInt(holdId),
      role: role,
      boulderid: boulderId,
    }));
    await supabase.from('boulderholds').insert(holds).then(({ data, error }) => {console.log(data, error)});
    navigate(`/boulder/${boulderId}`);
  };
  const toggleHold = (holdId) => {

    if (selectedRole === 'DELETE' || selectedRole === holdRole[holdId]) {
      const updatedHolds = { ...holdRole };
      delete updatedHolds[holdId];
      setHoldRole(updatedHolds);
    } else {
      setHoldRole({ ...holdRole, [holdId]: selectedRole });
      //dodac logike zeby byl jeden top i max dwa starty.
    }};

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-2">SprayPaste 🧗‍♂️</h1>
      <p className="text-gray-400 mb-6">Kliknij chwyty, aby ułożyć własny bald.</p>
      <div className="flex bg-gray-800 p-1 rounded-lg">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`px-4 py-2 rounded ${role === selectedRole ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
              {role}
            </button>
          ))}
        </div>
      {/* Kontener pozycjonowany relatywnie (Relative) */}
      <div className="relative w-full max-w-xl border-4 border-gray-700 rounded-lg overflow-hidden">
        
        {/* Zdjęcie Twojej ściany */}
        <img 
          src={wallPath} 
          alt="Spraywall" 
          className="w-full h-auto block"
        />

        {/* Mapowanie chwytów z bazy danych */}
        {holds.map((hold) => {
          const holdtypeStyle = styles[holdRole[hold.id]] || 'bg-gray-500';
          const isSelected = hold.id in holdRole;
          const baseStyle = `absolute transform -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-opacity` + (isSelected ? ' opacity-60' : ' opacity-50');

          return (
            <button
              key={hold.id}
              onClick={() => toggleHold(hold.id)}
              style={{
                left: `${hold.x * 100}%`,
                top: `${hold.y * 100}%`,
                width: `${hold.width * 100}%`,
                height: `${hold.height * 100}%`,
              }}
              className={`${holdtypeStyle} ${baseStyle}`}
              title={`Chwyt #${hold.id}`}
            />
          );
        })}
      </div>
    <form className="mb-6">
        <div className="w-full mb-4 bg-gray-800 rounded-lg border border-gray-700">
        <div className="px-4 py-3 bg-gray-800 rounded-t-lg">
            <label htmlFor="comment" className="sr-only">nazwa</label>
            <textarea
            id="name"
            value={name}
            rows="3"
            className="w-full px-0 text-sm text-white bg-gray-800 border-0 focus:ring-0 focus:outline-none placeholder-gray-400"
            placeholder="Podaj nazwę balda"
            onChange={(e)=> setName(e.target.value)}
            required
            ></textarea>
        </div>
        {/* Pole tekstowe */}
        <div className="px-4 py-3 bg-gray-800 rounded-t-lg">
            <label htmlFor="comment" className="sr-only">Twoja opinia</label>
            <textarea
            id="comment"
            value={comment}
            onChange={(e)=> setComment(e.target.value)}
            rows="3"
            className="w-full px-0 text-sm text-white bg-gray-800 border-0 focus:ring-0 focus:outline-none placeholder-gray-400"
            placeholder="Dodaj opis np. wycene, nazwe balda, czy graja paczki itp."
            required
            ></textarea>
        </div>
        </div>
    </form>
               <button onClick={createBoulder} className="mt-2 bg-blue-600 px-4 py-2 rounded">
                Dodaj balda.
            </button>

    </div>
  );
}
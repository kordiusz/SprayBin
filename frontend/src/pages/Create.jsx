import { use, useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import { redirect, useNavigate, useParams } from 'react-router-dom';


const roles = ['START', 'HANDS_FEET', 'FEET', 'TOP', 'DELETE'];
const styles = {'START': 'bg-blue-500', 'HANDS_FEET': 'bg-green-500', 'FEET': 'bg-yellow-500', 'TOP': 'bg-blue-800', 'DELETE':'bg-red-500'};
export default function Create() {
  // Stan przechowujący chwyty wybrane przez użytkownika do nowego balda
  const [holdRole, setHoldRole] = useState({});
  const [selectedRole, setSelectedRole] = useState('START');
  const [wallPath, setWallPath] = useState('');
  const [holds, setHolds] = useState([]);
  const [wallId, setWallId] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
    const [comment, setComment] = useState('');
    const [name, setName] = useState('');
    const navigate = useNavigate();
    const params = useParams();
    useEffect(() => {
      setIsLoading(true)
        async function fetchWallData() {
        let img_path = '';
        await supabase.from('walls').select('img_path').eq('id', params.wallId).then(({ data, error }) => img_path = data[0].img_path);
        const path = await supabase.storage.from('walls').getPublicUrl(img_path).data.publicUrl;
        setWallPath(path);
        await supabase.from('holds').select('*').eq('wallid', params.wallId).then(({ data, error }) => setHolds(data));
        }
        fetchWallData();
        setIsLoading(false)
    },[]);
  const createBoulder = async () => {
    setIsLoading(true);
    let boulderId = 0;
    await supabase.from('boulders').insert({ name: name, comment: comment, wallid: params.wallId }).select('id').then(({ data, error }) => boulderId = data[0].id);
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

      <p className="text-gray-400 mb-6 bitcount-prop-single-regular">Tap to start marking holds.</p>
      <div className="flex flex-wrap gap-2 bg-gray-800 p-1 rounded-lg bitcount-prop-single-regular">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`px-3 py-1 rounded ${role === selectedRole ? 'font-bold': 'hover:bg-gray-600'} ${styles[role]}`}>
              {role}
            </button>
          ))}
        </div>
      <div className="relative w-full max-w-xl border-4 border-gray-700 rounded-lg overflow-hidden">
        
        {wallPath && (
          <img 
            src={wallPath} 
            alt="Spraywall" 
            className="w-full h-auto block"
          />
        )}

        {/* Mapowanie chwytów z bazy danych */}
        {holds.map((hold) => {
          const holdtypeStyle = styles[holdRole[hold.id]] || 'bg-gray-500';
          const isSelected = hold.id in holdRole;
          const baseStyle = `absolute rounded-full border-2 border-white transition-opacity` + (isSelected ? ' opacity-60' : ' opacity-50');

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
    {!isLoading && <div className="my-1 w-100 flex flex-col gap">
        <div className="w-full mb-4 rounded-lg flex flex-col gap-2">
        <div className="w-full px-2 py-3 bg-gray-800 rounded-t-lg">
            <textarea
            id="name"
            value={name}
            rows="1"
            className="w-full px-0 text-sm text-white bg-gray-800 border-0 focus:ring-0 focus:outline-none placeholder-gray-400"
            placeholder="Name of the problem."
            onChange={(e)=> setName(e.target.value)}
            required
            ></textarea>
        </div>
        {/* Pole tekstowe */}
        <div className="px-2 py-3 bg-gray-800 rounded-t-lg">
            <textarea
            id="comment"
            value={comment}
            onChange={(e)=> setComment(e.target.value)}
            rows="3"
            className="w-full px-0 text-sm text-white bg-gray-800 border-0 focus:ring-0 focus:outline-none placeholder-gray-400"
            placeholder="Additional description."
            required
            ></textarea>
        </div>
        </div>
    </div>}
               {!isLoading && <button onClick={createBoulder} className="bitcount-prop-single-regular bg-blue-600 px-4 py-2 rounded">
                Save the boulder
            </button>}

            {isLoading && (
          <div className="flex flex-row items-center justify-center">
            <p className="bitcount-prop-single-regular">saving...</p>
            <img src='/volume.png' className='animate-bounce' />
          </div>
        )}
    </div>
  );
}
import { use, useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import { useParams } from 'react-router-dom';

const roles = ['START', 'HANDS_FEET', 'FEET', 'TOP', 'DELETE'];
const styles = {'START': 'bg-blue-500', 'HANDS_FEET': 'bg-green-500', 'FEET': 'bg-yellow-500', 'TOP': 'bg-red-500'};

export default function Browse() {
  const [selectedRole, setSelectedRole] = useState('START');
  const [wallPath, setWallPath] = useState('');
  const [holds, setHolds] = useState([]);
  const [wallId, setWallId] = useState();
    const [comment, setComment] = useState('');
    const [name, setName] = useState('');
    const [copied, setCopied] = useState(false);

    let params = useParams();
    useEffect(() => {

        async function fetchWallData() {
            let img_path = '';
            let wall_id = 0;
        await supabase.from('boulders').select('wallid,name,comment').eq('id', params.boulderid).single().then(({ data, error }) => {wall_id = data.wallid; setName(data.name); setComment(data.comment)});
        await supabase.from('walls').select('img_path').eq('id', wall_id).single().then(({ data, error }) => img_path = data.img_path);
        const path = await supabase.storage.from('walls').getPublicUrl(img_path).data.publicUrl;
        console.log(wall_id);
        setWallPath(path);
        await supabase.from('boulderholds').select(`id,role,holds(x,y,width,height)`).eq('boulderid', params.boulderid).then(({ data, error }) => setHolds(data.map((x) => ({ id: x.id, role: x.role, ...x.holds }))));
        setWallId(wall_id);
        }
        fetchWallData();
    },[]);
  const createBoulder = async () => {
    
    let boulderId = 0;
    await supabase.from('boulders').insert({ name: name, comment: comment, wallid: wallId }).select('id').then(({ data, error }) => boulderId = data[0].id);
    const holds = Object.entries(holdRole).map(([holdId, role]) => ({
      holdid: parseInt(holdId),
      role: role,
      boulderid: boulderId,
    }));
    await supabase.from('boulderholds').insert(holds).then(({ data, error }) => {console.log(data, error)});
  };
  const copyBoulderLink = async ()=>{
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
      
      // Reset back to original state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
  }
    const copyWallLink = async ()=>{
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
      
      // Reset back to original state after 2 seconds
      setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center">
      <h3 className='p-0 text-gray-400 text-lg bitcount-prop-single-regular'>name of the problem:</h3>
      <p className="text-3xl font-bold text-gray-200 text-current bitcount-prop-single-regular">{name}</p>
      <p className="text-gray-400 m-x-4">{comment}</p>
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
            console.log(hold);
          const holdtypeStyle = styles[hold.role] || 'bg-gray-500';
          const baseStyle = `absolute rounded-full border-2 border-white transition-opacity opacity-60`;

          return (
            <button
              key={hold.id}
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
      <div className='flex flex-row bitcount-prop-single-regular gap-2'>
        <div className=''>
      <p className='pt-2'>Boulder id: {params.boulderid}</p>
      <p>Wall id: {wallId}</p>
        </div>
      <button className='bitcount-prop-single-regular bg-green-500 p-2 rounded mt-2'
          onClick={copyBoulderLink}>
        Copy Boulder</button>
              <button className='bitcount-prop-single-regular bg-green-500 p-2 rounded mt-2'
          onClick={copyWallLink}>
        Copy Wall</button>
      </div>
      {copied && <p className='center bitcount-prop-single-regular'>Done!</p>}
        

        

    </div>
  );
}
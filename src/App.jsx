import { useState } from 'react';

// Przykładowe 2 chwyty z Twoich danych z Roboflow (przeliczone na procenty)
const mockHolds = [
  { id: 1, x_center: 0.23503, y_center: 0.30005, width: 0.1, height: 0.1 },
  { id: 2, x_center: 0.28616, y_center: 0.15381, width: 0.1, height: 0.1 },
  { id: 3, x_center: 0.45500, y_center: 0.55000, width: 0.1, height: 0.1 },
];
const roles = ['START', 'HANDS_FEET', 'FEET', 'TOP', ];
export default function App() {
  // Stan przechowujący chwyty wybrane przez użytkownika do nowego balda
  const [selectedHolds, setSelectedHolds] = useState([]);
  const [selectedRole, setSelectedRole] = useState('START');
  const toggleHold = (holdId) => {

    if (selectedHolds.includes(holdId)) { 
      // Jeśli chwyt już był kliknięty -> usuń go
      setSelectedHolds(selectedHolds.filter((hold) => hold.id !== holdId));
    } else {
      // Jeśli nie był kliknięty -> dodaj do listy
      setSelectedHolds([...selectedHolds, {id:holdId, role: selectedRole}]);
    }
  };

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
          src="/spraywall5.jpg" 
          alt="Spraywall" 
          className="w-full h-auto block"
        />

        {/* Mapowanie chwytów z bazy danych */}
        {mockHolds.map((hold) => {
          const isSelected = selectedHolds.includes(hold.id);
          return (
            <button
              key={hold.id}
              onClick={() => toggleHold(hold.id)}
              style={{
                left: `${hold.x_center * 100}%`,
                top: `${hold.y_center * 100}%`,
                width: `${hold.width * 100}%`,
                height: `${hold.height * 100}%`,
              }}
              className={`absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all
                ${isSelected 
                  ? 'border-green-400 bg-green-500/40 scale-110 shadow-[0_0_10px_#4ade80]' 
                  : 'border-yellow-400 bg-yellow-400/20 hover:bg-yellow-400/50'
                }`}
              title={`Chwyt #${hold.id}`}
            />
          );
        })}
      </div>

      {/* Panel boczny / dolny podsumowujący stan */}
      <div className="mt-6 w-full max-w-xl bg-gray-800 p-4 rounded-lg text-center">
        <p className="mb-2">Wybrane chwyty (ID): {selectedHolds.join(', ') || 'brak'}</p>
        <button 
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-6 rounded transition-colors disabled:opacity-50"
          disabled={selectedHolds.length === 0}
          onClick={() => alert(`Zapisano bouldera z chwytami: ${selectedHolds}`)}
        >
          Generuj link do balda
        </button>
      </div>
    </div>
  );
}
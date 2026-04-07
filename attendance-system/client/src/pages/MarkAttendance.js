import { useState } from 'react';
import Navbar from '../components/Navbar';
import FaceAttendance from '../faceRecognition/FaceAttendance';

const dummyStudents = [
  { _id: '1', name: 'Rahul Kumar',  rollNumber: '001', class: '8A' },
  { _id: '2', name: 'Priya Sharma', rollNumber: '002', class: '8A' },
  { _id: '3', name: 'Amit Singh',   rollNumber: '003', class: '8B' },
  { _id: '4', name: 'Sneha Verma',  rollNumber: '004', class: '8B' },
  { _id: '5', name: 'Rohit Yadav',  rollNumber: '005', class: '9A' },
];

export default function MarkAttendance() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [selectedClass, setSelectedClass] = useState('8A');
  const [attendance, setAttendance] = useState({});
  const [saved, setSaved] = useState(false);
  const [showCamera, setShowCamera] = useState(false);


  const classStudents = dummyStudents.filter(s => s.class === selectedClass);

  const toggle = (id, status) => {
    setAttendance(prev => ({ ...prev, [id]: status }));
    setSaved(false);
  };

  const markAll = (status) => {
    const all = {};
    classStudents.forEach(s => { all[s._id] = status; });
    setAttendance(all);
    setSaved(false);
  };

  const handleSave = () => {
    // Will connect to API when MongoDB is ready
    console.log('Saving attendance:', { date, class: selectedClass, attendance });
    setSaved(true);
  };

  const presentCount = Object.values(attendance).filter(v => v === 'present').length;
  const absentCount  = Object.values(attendance).filter(v => v === 'absent').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Mark Attendance</h1>
          <p className="text-gray-500 text-sm mt-1">Select class and mark each student</p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Class</label>
            <select value={selectedClass} onChange={e => { setSelectedClass(e.target.value); setAttendance({}); }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400">
              {['6A','6B','7A','7B','8A','8B','9A','9B','10A','10B'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={() => markAll('present')}
              className="bg-green-100 hover:bg-green-200 text-green-700 px-3 py-2 rounded-lg text-xs font-medium transition-colors">
              ✅ All Present
            </button>
            <button onClick={() => markAll('absent')}
              className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-2 rounded-lg text-xs font-medium transition-colors">
              ❌ All Absent
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-blue-700">{classStudents.length}</div>
            <div className="text-xs text-blue-600">Total</div>
          </div>
          <div className="bg-green-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-green-700">{presentCount}</div>
            <div className="text-xs text-green-600">Present</div>
          </div>
          <div className="bg-red-50 rounded-xl p-3 text-center">
            <div className="text-xl font-bold text-red-700">{absentCount}</div>
            <div className="text-xs text-red-600">Absent</div>
          </div>
        </div>

        {/* Student list */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
          {classStudents.map((student, index) => (
            <div key={student._id}
              className={`flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0 ${
                index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
              }`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-sm font-bold">
                  {student.name.charAt(0)}
                </div>
                <div>
                  <div className="font-medium text-gray-800 text-sm">{student.name}</div>
                  <div className="text-xs text-gray-500">Roll: {student.rollNumber}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggle(student._id, 'present')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    attendance[student._id] === 'present'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-green-100'
                  }`}>
                  Present
                </button>
                <button
                  onClick={() => toggle(student._id, 'absent')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    attendance[student._id] === 'absent'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-red-100'
                  }`}>
                  Absent
                </button>
              </div>
            </div>
          ))}
        </div>

       {/* Face Recognition Box */}
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border border-purple-200 p-5 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">📸</span>
            <div>
              <h3 className="font-semibold text-gray-800">Face Recognition Mode</h3>
              <p className="text-xs text-gray-500">Auto-mark attendance using AI camera</p>
            </div>
            <button
              onClick={() => setShowCamera(!showCamera)}
              className="ml-auto bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              {showCamera ? 'Hide Camera' : 'Launch Camera'}
            </button>
          </div>
         {showCamera && (
          <FaceAttendance
            onMark={(student) => {
              setAttendance(prev => ({ ...prev, [student.id]: 'present' }));
            }}
            onServerSync={({ student, timestamp }) => {
              console.log('Synced to server:', student.name, timestamp);
              // In production this updates real DB via API
            }}
          />
        )}
        </div>
        {/* Save button */}
        {saved ? (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-center font-medium">
            ✅ Attendance saved successfully for {selectedClass} on {date}!
          </div>
        ) : (
          <button onClick={handleSave}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors">
            Save Attendance
          </button>
        )}
      </div>
    </div>
  );
}
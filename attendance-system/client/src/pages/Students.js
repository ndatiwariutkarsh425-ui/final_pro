import { useState, useRef, useEffect } from 'react';
import Navbar from '../components/Navbar';
import * as faceapi from 'face-api.js';
import {
  saveFaceDescriptor,
  deleteFaceDescriptor,
  hasFace,
  getFaceInfo,
  loadFaces,
} from '../faceRecognition/faceStore';

const STORAGE_KEY = 'attendance_students';

const defaultStudents = [
  { _id: '1', name: 'Rahul Kumar',  rollNumber: '001', class: '8A' },
  { _id: '2', name: 'Priya Sharma', rollNumber: '002', class: '8A' },
  { _id: '3', name: 'Amit Singh',   rollNumber: '003', class: '8B' },
  { _id: '4', name: 'Sneha Verma',  rollNumber: '004', class: '8B' },
  { _id: '5', name: 'Rohit Yadav',  rollNumber: '005', class: '9A' },
];

// Persist students to localStorage
const saveStudents = (students) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
};

const loadStudents = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : defaultStudents;
  } catch {
    return defaultStudents;
  }
};

export default function Students() {
  const [students,      setStudents]      = useState(loadStudents);
  const [showForm,      setShowForm]      = useState(false);
  const [search,        setSearch]        = useState('');
  const [form,          setForm]          = useState({ name: '', rollNumber: '', class: '' });
  const [registeringId, setRegisteringId] = useState(null);
  const [camStatus,     setCamStatus]     = useState('idle');
  const [modelsLoaded,  setModelsLoaded]  = useState(false);
  const [faceMap,       setFaceMap]       = useState({});
  const [toast,         setToast]         = useState(null);
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);

  // Load face registration status from localStorage on mount
  useEffect(() => {
    refreshFaceMap();
  }, []);

  const refreshFaceMap = () => {
    const faces = loadFaces();
    const map = {};
    faces.forEach(f => {
      map[f.id] = {
        registeredAt: f.registeredAt,
      };
    });
    setFaceMap(map);
  };

  // Show a toast notification
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Load face-api models once
  useEffect(() => {
    const load = async () => {
      if (modelsLoaded) return;
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error('Model load error:', err);
      }
    };
    load();
  }, []);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNumber.includes(search) ||
    s.class.toLowerCase().includes(search.toLowerCase())
  );

  // Open camera for registration
  const openCamera = async (studentId) => {
    setRegisteringId(studentId);
    setCamStatus('loading');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCamStatus('ready');
        }
      }, 300);
    } catch {
      setCamStatus('error');
    }
  };

  // Capture and save face
  const captureFace = async () => {
    if (!videoRef.current) return;
    setCamStatus('capturing');

    const detection = await faceapi
      .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      setCamStatus('ready');
      alert('No face detected! Please look directly at the camera.');
      return;
    }

    // Draw on canvas
    if (canvasRef.current) {
      const dims = faceapi.matchDimensions(canvasRef.current, videoRef.current, true);
      const resized = faceapi.resizeResults(detection, dims);
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      faceapi.draw.drawDetections(canvasRef.current, [resized]);
      faceapi.draw.drawFaceLandmarks(canvasRef.current, [resized]);
    }

    // Save permanently to localStorage
    const student = students.find(s => s._id === registeringId);
    const saved = saveFaceDescriptor(student, detection.descriptor);

    if (saved) {
      setCamStatus('done');
      refreshFaceMap();
      showToast(`✅ Face registered for ${student.name}`);
      setTimeout(() => {
        stopCamera();
        setRegisteringId(null);
        setCamStatus('idle');
      }, 1500);
    } else {
      setCamStatus('error');
    }
  };

  // Delete face descriptor
  const handleDeleteFace = (student) => {
    if (!window.confirm(`Delete face ID for ${student.name}?`)) return;
    deleteFaceDescriptor(student._id);
    refreshFaceMap();
    showToast(`🗑️ Face ID deleted for ${student.name}`, 'error');
  };

  // Delete student completely
  const handleDeleteStudent = (id) => {
    const student = students.find(s => s._id === id);
    if (!window.confirm(`Delete ${student.name} and their face data?`)) return;
    deleteFaceDescriptor(id);
    const updated = students.filter(s => s._id !== id);
    setStudents(updated);
    saveStudents(updated);
    refreshFaceMap();
    showToast(`🗑️ ${student.name} deleted`, 'error');
  };

  // Add new student
  const handleAdd = (e) => {
    e.preventDefault();
    const newStudent = {
      _id: Date.now().toString(),
      name: form.name,
      rollNumber: form.rollNumber,
      class: form.class,
    };
    const updated = [...students, newStudent];
    setStudents(updated);
    saveStudents(updated);
    setForm({ name: '', rollNumber: '', class: '' });
    setShowForm(false);
    showToast(`✅ ${form.name} added successfully`);
  };

  const stopCamera = () => {
    videoRef.current?.srcObject?.getTracks().forEach(t => t.stop());
  };

  const closeCamera = () => {
    stopCamera();
    setRegisteringId(null);
    setCamStatus('idle');
  };

  const registeredCount = students.filter(s => faceMap[s._id]).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Toast notification */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${
          toast.type === 'error' ? 'bg-red-500' : 'bg-green-600'
        }`}>
          {toast.msg}
        </div>
      )}

      <div className="max-w-5xl mx-auto p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Students</h1>
            <p className="text-gray-500 text-sm">
              {students.length} registered ·
              <span className="text-green-600 font-medium"> {registeredCount} face IDs</span> ·
              <span className="text-yellow-600 font-medium"> {students.length - registeredCount} pending</span>
            </p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
            {showForm ? '✕ Cancel' : '+ Add Student'}
          </button>
        </div>

        {/* Face Registration Modal */}
        {registeringId && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-gray-800">Register Face ID</h2>
                  <p className="text-sm text-gray-500">
                    {students.find(s => s._id === registeringId)?.name} ·
                    Roll {students.find(s => s._id === registeringId)?.rollNumber}
                  </p>
                </div>
                <button onClick={closeCamera} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
              </div>

              {/* Status */}
              <div className={`rounded-lg p-2.5 text-sm text-center font-medium mb-4 ${
                camStatus === 'loading'   ? 'bg-yellow-50 text-yellow-700' :
                camStatus === 'ready'     ? 'bg-blue-50 text-blue-700'    :
                camStatus === 'capturing' ? 'bg-purple-50 text-purple-700':
                camStatus === 'done'      ? 'bg-green-50 text-green-700'  :
                                           'bg-red-50 text-red-700'
              }`}>
                {camStatus === 'loading'   && '⏳ Starting camera...'}
                {camStatus === 'ready'     && '📷 Look at camera → click Capture Face'}
                {camStatus === 'capturing' && '🔍 Detecting face landmarks...'}
                {camStatus === 'done'      && '✅ Face saved permanently!'}
                {camStatus === 'error'     && '❌ Camera error'}
              </div>

              {/* Camera */}
              <div className="relative rounded-xl overflow-hidden bg-gray-900 mb-4" style={{ height: '240px' }}>
                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover"/>
                <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full"/>
                {camStatus === 'ready' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="border-2 border-dashed border-green-400 rounded-full w-36 h-44 flex items-center justify-center">
                      <p className="text-green-300 text-xs text-center px-4">Position face here</p>
                    </div>
                  </div>
                )}
                {camStatus === 'done' && (
                  <div className="absolute inset-0 bg-green-500 bg-opacity-30 flex items-center justify-center">
                    <div className="text-5xl">✅</div>
                  </div>
                )}
              </div>

              {/* Tips */}
              <div className="bg-gray-50 rounded-lg p-3 mb-4 text-xs text-gray-500">
                <p className="font-semibold mb-1">💡 Tips:</p>
                <p>• Face camera directly with good lighting</p>
                <p>• Remove glasses if possible</p>
                <p>• Data saved permanently in browser storage</p>
              </div>

              <div className="flex gap-3">
                {camStatus === 'ready' && (
                  <button onClick={captureFace}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-medium">
                    📸 Capture Face
                  </button>
                )}
                <button onClick={closeCamera}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2.5 rounded-xl font-medium">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Student Form */}
        {showForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
            <h2 className="font-semibold text-gray-700 mb-4">Register New Student</h2>
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                  placeholder="e.g. Rahul Kumar" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Roll Number</label>
                <input value={form.rollNumber} onChange={e => setForm({...form, rollNumber: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                  placeholder="e.g. 006" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Class</label>
                <select value={form.class} onChange={e => setForm({...form, class: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                  required>
                  <option value="">Select class</option>
                  {['6A','6B','7A','7B','8A','8B','9A','9B','10A','10B'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <button type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium">
                  Register Student
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Search */}
        <div className="mb-4">
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="🔍 Search by name, roll number or class..." />
        </div>

        {/* Student Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Roll No.</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Class</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Face ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Registered On</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-8 text-gray-400">No students found</td></tr>
              ) : (
                filtered.map((student, index) => {
                  const faceInfo = faceMap[student._id];
                  return (
                    <tr key={student._id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-4 py-3 font-mono text-gray-600">{student.rollNumber}</td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold">
                            {student.name.charAt(0)}
                          </div>
                          {student.name}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                          {student.class}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {faceInfo ? (
                          <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-medium">
                            ✅ Registered
                          </span>
                        ) : (
                          <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs">
                            ⚠️ Not registered
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {faceInfo
                          ? new Date(faceInfo.registeredAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openCamera(student._id)}
                            className={`text-xs font-medium px-3 py-1 rounded-lg transition-colors ${
                              faceInfo
                                ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                                : 'bg-green-100 text-green-600 hover:bg-green-200'
                            }`}>
                            {faceInfo ? '🔄 Re-register' : '📸 Register Face'}
                          </button>
                          {faceInfo && (
                            <button onClick={() => handleDeleteFace(student)}
                              className="text-xs font-medium px-3 py-1 rounded-lg bg-orange-100 text-orange-600 hover:bg-orange-200 transition-colors">
                              🗑️ Delete Face
                            </button>
                          )}
                          <button onClick={() => handleDeleteStudent(student._id)}
                            className="text-red-500 hover:text-red-700 text-xs transition-colors">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Progress bar */}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-700">Face Registration Progress</p>
            <p className="text-sm text-gray-500">{registeredCount}/{students.length}</p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-green-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${students.length > 0 ? (registeredCount / students.length) * 100 : 0}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {students.length - registeredCount > 0
              ? `${students.length - registeredCount} students still need face registration`
              : '🎉 All students registered!'}
          </p>
        </div>

      </div>
    </div>
  );
}
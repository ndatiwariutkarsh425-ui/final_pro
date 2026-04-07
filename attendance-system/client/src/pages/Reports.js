import { useState } from 'react';
import Navbar from '../components/Navbar';

const dummyRecords = [
  { _id:'1', student:{ name:'Rahul Kumar',  rollNumber:'001', class:'8A' }, date:'2026-03-31', status:'present' },
  { _id:'2', student:{ name:'Priya Sharma', rollNumber:'002', class:'8A' }, date:'2026-03-31', status:'present' },
  { _id:'3', student:{ name:'Amit Singh',   rollNumber:'003', class:'8B' }, date:'2026-03-31', status:'absent'  },
  { _id:'4', student:{ name:'Sneha Verma',  rollNumber:'004', class:'8B' }, date:'2026-03-31', status:'present' },
  { _id:'5', student:{ name:'Rohit Yadav',  rollNumber:'005', class:'9A' }, date:'2026-03-31', status:'absent'  },
  { _id:'6', student:{ name:'Rahul Kumar',  rollNumber:'001', class:'8A' }, date:'2026-04-01', status:'present' },
  { _id:'7', student:{ name:'Priya Sharma', rollNumber:'002', class:'8A' }, date:'2026-04-01', status:'absent'  },
];

export default function Reports() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [selectedClass, setSelectedClass] = useState('All');

  const filtered = dummyRecords.filter(r =>
    r.date === date &&
    (selectedClass === 'All' || r.student.class === selectedClass)
  );

  const presentCount = filtered.filter(r => r.status === 'present').length;
  const absentCount  = filtered.filter(r => r.status === 'absent').length;
  const rate = filtered.length > 0 ? Math.round((presentCount / filtered.length) * 100) : 0;

  const handleExport = () => {
    const csv = [
      'Roll No,Name,Class,Date,Status',
      ...filtered.map(r =>
        `${r.student.rollNumber},${r.student.name},${r.student.class},${r.date},${r.status}`)
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `attendance_${date}_${selectedClass}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Attendance Reports</h1>
            <p className="text-gray-500 text-sm">View and export attendance records</p>
          </div>
          <button onClick={handleExport}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            ⬇ Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Class</label>
            <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
              <option value="All">All Classes</option>
              {['6A','6B','7A','7B','8A','8B','9A','9B','10A','10B'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-green-700">{presentCount}</div>
            <div className="text-xs text-green-600 font-medium">Present</div>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-red-700">{absentCount}</div>
            <div className="text-xs text-red-600 font-medium">Absent</div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-purple-700">{rate}%</div>
            <div className="text-xs text-purple-600 font-medium">Attendance Rate</div>
          </div>
        </div>

        {/* Records table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Roll No.</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Class</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-8 text-gray-400">No records for this date</td></tr>
              ) : (
                filtered.map((record, index) => (
                  <tr key={record._id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 font-mono text-gray-600">{record.student.rollNumber}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{record.student.name}</td>
                    <td className="px-4 py-3">
                      <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                        {record.student.class}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{record.date}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        record.status === 'present'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {record.status === 'present' ? '✅ Present' : '❌ Absent'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { useClass } from '../../context/ClassContext';
import toast from 'react-hot-toast';
import { FaPlus, FaEye, FaSearch, FaRedo } from 'react-icons/fa';

// ========================
// Join Class Modal Component
// ========================
const JoinClassModal = ({ isOpen, onClose, onJoin, loading }) => {
  const [classCode, setClassCode] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (classCode.trim()) {
      onJoin(classCode.trim());
      setClassCode('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <FaPlus className="mr-2 text-blue-600" />
          Join New Class
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Class Code</label>
            <input
              type="text"
              placeholder="Enter class code"
              value={classCode}
              onChange={(e) => setClassCode(e.target.value)}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition flex items-center"
            >
              {loading ? 'Joining...' : 'Join Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ========================
// Main MyClasses Component
// ========================
const MyClasses = () => {
  const { classes, joinClass, loading, error } = useClass();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const handleJoin = async (classCode) => {
    const result = await joinClass(classCode);
    if (result.success) {
      setModalOpen(false);
      toast.success('Successfully joined class');
    } else {
      toast.error(result.message || 'Failed to join class');
    }
  };

  const filteredClasses = classes.filter(cls =>
    cls.title.toLowerCase().includes(search.toLowerCase()) ||
    cls.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Classes</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition flex items-center"
        >
          <FaPlus className="mr-2" /> Join Class
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="relative">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search classes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-center">
          <p className="text-red-600 mb-2">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition flex items-center mx-auto"
          >
            <FaRedo className="mr-2" /> Retry
          </button>
        </div>
      )}

      {/* Classes List */}
      <div>
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <FaEye className="mr-2 text-green-600" />
          Enrolled Classes ({filteredClasses.length})
        </h2>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="text-center text-gray-500 py-12 bg-white rounded-lg shadow">
            <FaEye className="mx-auto text-4xl mb-4 text-gray-300" />
            <p className="text-xl mb-2">No classes found</p>
            <p className="text-sm">
              {search ? 'Try adjusting your search terms.' : 'Join a class to get started.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClasses.map((cls) => (
              <div key={cls._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
                <h3 className="font-semibold text-xl mb-2">{cls.title}</h3>
                {cls.description && (
                  <p className="text-gray-600 mb-4 text-justify">{cls.description}</p>
                )}
                <div className="text-sm text-gray-500">
                  <p>Class Code: <span className="font-mono">{cls.classCode}</span></p>
                  <p>Joined: {new Date(cls.joinedAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Join Class Modal */}
      <JoinClassModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onJoin={handleJoin}
        loading={loading}
      />
    </div>
  );
};

export default MyClasses;

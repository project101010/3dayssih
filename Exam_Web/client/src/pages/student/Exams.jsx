import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaPlay, FaClock, FaCheck, FaSearch, FaFilter, FaRedo } from 'react-icons/fa';

const Exams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchExams = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/exam/student/exams');
      setExams(response.data);
    } catch (error) {
      console.error('Error fetching exams:', error);
      setError('Failed to load exams');
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const retryFetch = () => {
    fetchExams();
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || exam.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const upcomingExams = filteredExams.filter(exam => exam.status === 'upcoming');
  const ongoingExams = filteredExams.filter(exam => exam.status === 'ongoing');
  const completedExams = filteredExams.filter(exam => exam.status === 'completed');

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">My Exams</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-6 rounded-lg shadow animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">My Exams</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={retryFetch}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition flex items-center mx-auto"
          >
            <FaRedo className="mr-2" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Exams</h1>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search exams..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <FaFilter className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ongoing Exams */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <FaPlay className="mr-2 text-green-600" />
          Ongoing Exams
        </h2>
        {ongoingExams.length === 0 ? (
          <div className="text-center text-gray-500 py-8 bg-white rounded-lg shadow">
            <FaPlay className="mx-auto text-4xl mb-2 text-gray-300" />
            <p>No ongoing exams.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {ongoingExams.map((exam) => (
              <li key={exam.id} className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-xl mb-1">{exam.title}</h3>
                    <p className="text-gray-600">Due: {exam.date}</p>
                  </div>
                  <Link
                    to={`/student/take-exam/${exam.id}`}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition flex items-center"
                  >
                    <FaPlay className="mr-2" /> Start Exam
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Upcoming Exams */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <FaClock className="mr-2 text-blue-600" />
          Upcoming Exams
        </h2>
        {upcomingExams.length === 0 ? (
          <div className="text-center text-gray-500 py-8 bg-white rounded-lg shadow">
            <FaClock className="mx-auto text-4xl mb-2 text-gray-300" />
            <p>No upcoming exams.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {upcomingExams.map((exam) => (
              <li key={exam.id} className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <h3 className="font-semibold text-xl mb-1">{exam.title}</h3>
                <p className="text-gray-600">Scheduled: {exam.date}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Completed Exams */}
      <div>
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <FaCheck className="mr-2 text-purple-600" />
          Completed Exams
        </h2>
        {completedExams.length === 0 ? (
          <div className="text-center text-gray-500 py-8 bg-white rounded-lg shadow">
            <FaCheck className="mx-auto text-4xl mb-2 text-gray-300" />
            <p>No completed exams.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {completedExams.map((exam) => (
              <li key={exam.id} className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-xl mb-1">{exam.title}</h3>
                    <p className="text-gray-600">Submitted: {exam.submittedAt ? new Date(exam.submittedAt).toLocaleDateString() : exam.date}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-sm text-gray-500">Score: {exam.score}/{exam.maxScore}</span>
                      <span className="text-sm text-gray-500">Percentage: {exam.percentage?.toFixed(1)}%</span>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${exam.isPassed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {exam.isPassed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/student/results`}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center"
                  >
                    <FaCheck className="mr-2" /> View Results
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Exams;

import React, { useState, useEffect } from 'react';
import { useClass } from '../../context/ClassContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaChartBar, FaCalendarAlt, FaClipboardList, FaRedo, FaClock, FaCheckCircle } from 'react-icons/fa';

const Dashboard = () => {
  const { classes } = useClass();
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [examsRes, resultsRes] = await Promise.all([
        api.get('/exam/student/exams'),
        api.get('/exam/student/results')
      ]);

      // Filter upcoming exams
      const upcoming = examsRes.data.filter(exam => exam.status === 'upcoming');
      setUpcomingExams(upcoming);

      // Get recent results (limit to 5)
      setRecentResults(resultsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const retryFetch = () => {
    fetchData();
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Student Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-6 rounded-lg shadow animate-pulse">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
        <div className="bg-white p-6 rounded-lg shadow animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Student Dashboard</h1>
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
      <h1 className="text-3xl font-bold mb-6">Student Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center mb-2">
            <FaClipboardList className="text-blue-600 mr-2" />
            <h2 className="text-xl font-semibold">Enrolled Classes</h2>
          </div>
          <p className="text-4xl font-bold text-blue-600">{classes.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center mb-2">
            <FaCalendarAlt className="text-green-600 mr-2" />
            <h2 className="text-xl font-semibold">Upcoming Exams</h2>
          </div>
          <p className="text-4xl font-bold text-green-600">{upcomingExams.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
          <div className="flex items-center mb-2">
            <FaChartBar className="text-purple-600 mr-2" />
            <h2 className="text-xl font-semibold">Recent Results</h2>
          </div>
          <p className="text-4xl font-bold text-purple-600">{recentResults.length}</p>
        </div>
      </div>

      {/* Upcoming Exams */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <FaCalendarAlt className="mr-2 text-green-600" />
          Upcoming Exams
        </h2>
        {upcomingExams.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <FaCalendarAlt className="mx-auto text-4xl mb-2 text-gray-300" />
            <p>No upcoming exams.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {upcomingExams.map((exam) => (
              <li key={exam.id} className="border-b pb-3 last:border-b-0 hover:bg-gray-50 p-3 rounded transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-lg">{exam.title}</span>
                    <p className="text-gray-600 text-sm">Scheduled: {exam.date}</p>
                  </div>
                  <FaClock className="text-gray-400" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Recent Results */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-2xl font-semibold mb-4 flex items-center">
          <FaChartBar className="mr-2 text-purple-600" />
          Recent Results
        </h2>
        {recentResults.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <FaChartBar className="mx-auto text-4xl mb-2 text-gray-300" />
            <p>No results available.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {recentResults.map((result) => (
              <li key={result._id} className="border-b pb-3 last:border-b-0 hover:bg-gray-50 p-3 rounded transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-lg">{result.examTitle}</span>
                    <p className="text-gray-600 text-sm">
                      Score: {result.totalScore} / {result.maxScore} ({result.percentage.toFixed(1)}%)
                    </p>
                    <p className="text-gray-500 text-xs">
                      {new Date(result.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center">
                    {result.isPassed ? (
                      <FaCheckCircle className="text-green-500 mr-2" />
                    ) : (
                      <FaClock className="text-red-500 mr-2" />
                    )}
                    <span className={`text-sm font-medium ${result.isPassed ? 'text-green-600' : 'text-red-600'}`}>
                      {result.isPassed ? 'Passed' : 'Failed'}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

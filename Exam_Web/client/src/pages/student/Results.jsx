import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FaTrophy, FaCalendar, FaSearch, FaRedo, FaChartBar, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const Results = () => {
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    fetchResults();
  }, []);

  useEffect(() => {
    filterResults();
  }, [results, search, dateFilter]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/exam/student/results');
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching results:', error);
      setError('Failed to load results. Please try again.');
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const filterResults = () => {
    let filtered = results;

    if (search) {
      filtered = filtered.filter(result =>
        result.examTitle.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (dateFilter) {
      filtered = filtered.filter(result =>
        new Date(result.submittedAt).toDateString() === new Date(dateFilter).toDateString()
      );
    }

    setFilteredResults(filtered);
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-600';
    if (percentage >= 60) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white p-6 rounded-lg shadow animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center">
          <FaTrophy className="mr-3 text-yellow-600" />
          My Results
        </h1>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by exam title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="relative">
            <FaCalendar className="absolute left-3 top-3 text-gray-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-center">
          <p className="text-red-600 mb-2">{error}</p>
          <button
            onClick={fetchResults}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition flex items-center mx-auto"
          >
            <FaRedo className="mr-2" /> Retry
          </button>
        </div>
      )}

      {/* Results */}
      {filteredResults.length === 0 ? (
        <div className="text-center text-gray-500 py-12 bg-white rounded-lg shadow">
          <FaTrophy className="mx-auto text-4xl mb-4 text-gray-300" />
          <p className="text-xl mb-2">No results found</p>
          <p className="text-sm">
            {search || dateFilter ? 'Try adjusting your search or filter.' : 'Complete some exams to see your results here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredResults.map((result) => (
            <div key={result._id} className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-semibold mb-2">{result.examTitle}</h2>
                  <p className="text-gray-600 flex items-center">
                    <FaCalendar className="mr-2" />
                    {new Date(result.submittedAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${getScoreColor((result.totalScore / result.maxScore) * 100)}`}>
                    {result.totalScore} / {result.maxScore}
                  </div>
                  <div className={`text-sm ${getScoreColor((result.totalScore / result.maxScore) * 100)}`}>
                    {((result.totalScore / result.maxScore) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Overall Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Overall Performance</span>
                  <span className={`font-semibold ${getScoreColor((result.totalScore / result.maxScore) * 100)}`}>
                    {result.isPassed ? (
                      <span className="flex items-center">
                        <FaCheckCircle className="mr-1" />
                        Passed
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <FaTimesCircle className="mr-1" />
                        Failed
                      </span>
                    )}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all duration-500 ${getProgressColor((result.totalScore / result.maxScore) * 100)}`}
                    style={{ width: `${(result.totalScore / result.maxScore) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Section-wise Scores */}
              {result.sectionScores && result.sectionScores.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <FaChartBar className="mr-2 text-blue-600" />
                    Section-wise Scores
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.sectionScores.map((section, index) => (
                      <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium">{section.sectionName}</span>
                          <span className={`font-semibold ${getScoreColor(section.percentage)}`}>
                            {section.score} / {section.maxScore} ({section.percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(section.percentage)}`}
                            style={{ width: `${section.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Results;

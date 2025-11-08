import React, { useState, useEffect, useCallback } from "react";
import api from "../../utils/api";
import toast from "react-hot-toast";
import LoadingSkeleton from "../../components/LoadingSkeleton";

// ========================
// Confirm Delete Modal
// ========================
const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-80 text-center">
        <h2 className="text-lg font-semibold mb-3 text-gray-800">
          Delete Question?
        </h2>
        <p className="text-gray-600 mb-4 text-sm">
          This action cannot be undone.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

const QuestionBank = () => {
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    difficulty: "",
    tags: "",
  });

  const initialForm = {
    questionText: "",
    questionType: "mcq",
    options: ["", "", "", ""],
    correctAnswers: [""],
    difficulty: "easy",
    tags: [],
    points: 1,
  };

  const [formData, setFormData] = useState(initialForm);

  // =============================
  // Fetch Questions
  // =============================
  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val) params.append(key, val);
      });

      const { data } = await api.get(`/exam/questions?${params.toString()}`);
      setQuestions(data);
    } catch (error) {
      console.error("Error fetching questions:", error);
      toast.error("❌ Failed to fetch questions");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // =============================
  // Filter logic (debounced for search)
  // =============================
  useEffect(() => {
    const delay = setTimeout(() => {
      const filtered = questions.filter((q) => {
        const matchesSearch = filters.search
          ? q.questionText.toLowerCase().includes(filters.search.toLowerCase())
          : true;

        const matchesDifficulty = filters.difficulty
          ? q.difficulty === filters.difficulty
          : true;

        const matchesTags = filters.tags
          ? filters.tags
              .split(",")
              .map((tag) => tag.trim().toLowerCase())
              .some((tag) => q.tags.map((t) => t.toLowerCase()).includes(tag))
          : true;

        return matchesSearch && matchesDifficulty && matchesTags;
      });

      setFilteredQuestions(filtered);
    }, 300); // Debounce for search

    return () => clearTimeout(delay);
  }, [filters, questions]);

  // =============================
  // Helpers
  // =============================
  const getDifficultyColor = useCallback((difficulty) => {
    const colors = {
      easy: "bg-green-100 text-green-800",
      medium: "bg-yellow-100 text-yellow-800",
      hard: "bg-red-100 text-red-800",
    };
    return colors[difficulty] || "bg-gray-100 text-gray-800";
  }, []);

  const resetForm = useCallback(() => {
    setFormData(initialForm);
    setEditingQuestion(null);
  }, []);

  // =============================
  // CRUD Operations
  // =============================
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        tags: formData.tags.filter((tag) => tag.trim() !== ""),
        options:
          ["mcq", "multiple"].includes(formData.questionType) && formData.options
            ? formData.options.filter((opt) => opt.trim() !== "")
            : [],
      };

      if (editingQuestion) {
        await api.put(`/exam/questions/${editingQuestion._id}`, submitData);
        toast.success("✅ Question updated successfully");
      } else {
        await api.post("/exam/questions", submitData);
        toast.success("✅ Question created successfully");
      }

      resetForm();
      setShowForm(false);
      fetchQuestions();
    } catch (error) {
      console.error("Error saving question:", error);
      toast.error("❌ Failed to save question");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/exam/questions/${id}`);
      toast.success("🗑️ Question deleted");
      fetchQuestions();
    } catch (error) {
      console.error("Error deleting question:", error);
      toast.error("❌ Failed to delete question");
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData((prev) => ({ ...prev, options: newOptions }));
  };

  const handleTagChange = (value) => {
    const tags = value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    setFormData((prev) => ({ ...prev, tags }));
  };

  // =============================
  // Loading Skeleton
  // =============================
  if (loading) {
    return (
      <div className="p-6">
        <LoadingSkeleton className="h-8 w-48 mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-6 rounded shadow">
              <LoadingSkeleton className="h-6 w-full mb-2" />
              <LoadingSkeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =============================
  // Render
  // =============================
  return (
    <div className="p-4 md:p-6">
      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          handleDelete(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
      />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">📚 Question Bank</h1>
        <button
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              resetForm();
            } else {
              setShowForm(true);
              setEditingQuestion(null);
            }
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition-all"
        >
          {showForm ? "Cancel" : "➕ Add Question"}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Search questions..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="border rounded px-3 py-2"
          />
          <select
            value={filters.difficulty}
            onChange={(e) =>
              setFilters({ ...filters, difficulty: e.target.value })
            }
            className="border rounded px-3 py-2"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <input
            type="text"
            placeholder="Filter by tags (comma separated)..."
            value={filters.tags}
            onChange={(e) => setFilters({ ...filters, tags: e.target.value })}
            className="border rounded px-3 py-2"
          />
          <button
            onClick={fetchQuestions}
            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Inline Form */}
      {showForm && (
        <div className="mb-8 bg-white shadow-lg border border-gray-200 rounded-xl p-6 transition-all duration-300">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">
            {editingQuestion ? "✏️ Edit Question" : "➕ Create New Question"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Question Text */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Question Text *
              </label>
              <textarea
                value={formData.questionText}
                onChange={(e) =>
                  setFormData({ ...formData, questionText: e.target.value })
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2 h-24 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Enter your question..."
                required
              />
            </div>

            {/* Type & Difficulty */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Type *
                </label>
                <select
                  value={formData.questionType}
                  onChange={(e) =>
                    setFormData({ ...formData, questionType: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                >
                  <option value="mcq">MCQ (Single)</option>
                  <option value="multiple">Multiple Choice (Multiple)</option>
                  <option value="text">Text Answer</option>
                  <option value="code">Code Answer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Difficulty *
                </label>
                <select
                  value={formData.difficulty}
                  onChange={(e) =>
                    setFormData({ ...formData, difficulty: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Options */}
            {["mcq", "multiple"].includes(formData.questionType) && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-700">Options *</h3>
                {formData.options.map((opt, idx) => (
                  <div key={idx}>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Option {String.fromCharCode(65 + idx)}
                    </label>
                    <input
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Enter option ${String.fromCharCode(
                        65 + idx
                      )}`}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                      required
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Correct Answer */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Correct Answer{formData.questionType === "multiple" ? "s (comma separated)" : ""} *
              </label>
              <input
                value={formData.correctAnswers.join(", ")}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    correctAnswers: e.target.value
                      .split(",")
                      .map((a) => a.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder={
                  formData.questionType === "multiple"
                    ? "Example: A, C"
                    : "Example: A"
                }
                required
              />
            </div>

            {/* Tags & Points */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.tags.join(", ")}
                  onChange={(e) => handleTagChange(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. HTML, CSS"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">
                  Points *
                </label>
                <input
                  type="number"
                  value={formData.points}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      points: parseInt(e.target.value) || 1,
                    })
                  }
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                  min="1"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4 mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="bg-gray-600 text-white px-5 py-2 rounded-lg hover:bg-gray-700 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-all"
              >
                {editingQuestion ? "Update Question" : "Create Question"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Question List */}
      {filteredQuestions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg text-gray-500">
          No questions found. Try changing filters or add a new one.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q) => (
            <div
              key={q._id}
              className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${getDifficultyColor(
                        q.difficulty
                      )}`}
                    >
                      {q.difficulty}
                    </span>
                    <span className="text-xs text-gray-500 uppercase">
                      {q.questionType}
                    </span>
                    <span className="text-xs text-gray-500">
                      {q.points} point{q.points !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <p className="text-base font-medium mb-2">
                    {q.questionText}
                  </p>

                  {q.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {q.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {["mcq", "multiple"].includes(q.questionType) && q.options && (
                    <ul className="space-y-1">
                      {q.options.map((opt, i) => (
                        <li key={i} className="text-sm flex items-center gap-2">
                          <span className="font-medium">
                            {String.fromCharCode(65 + i)}.
                          </span>
                          <span>{opt}</span>
                          {q.correctAnswers.includes(opt) && (
                            <span className="text-green-600 font-medium">✓</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {q.questionType === "text" && (
                    <p className="text-sm text-gray-600">
                      Correct Answer: {q.correctAnswers[0]}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <button
                    onClick={() => {
                      setEditingQuestion(q);
                      setFormData({
                        ...initialForm,
                        ...q,
                        tags: q.tags || [],
                        options:
                          q.options && q.options.length
                            ? q.options
                            : ["", "", "", ""],
                      });
                      setShowForm(true);
                    }}
                    className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                                      <button
                    onClick={() => setConfirmDeleteId(q._id)}
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuestionBank;













































































// import React, { useState, useEffect, useCallback } from "react";
// import api from "../../utils/api";
// import toast from "react-hot-toast";
// import LoadingSkeleton from "../../components/LoadingSkeleton";

// // ========================
// // Confirm Delete Modal
// // ========================
// const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm }) => {
//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
//       <div className="bg-white p-6 rounded-xl shadow-lg w-80 text-center">
//         <h2 className="text-lg font-semibold mb-3 text-gray-800">
//           Delete Question?
//         </h2>
//         <p className="text-gray-600 mb-4 text-sm">
//           This action cannot be undone.
//         </p>
//         <div className="flex justify-center gap-4">
//           <button
//             onClick={onClose}
//             className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={onConfirm}
//             className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
//           >
//             Delete
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// const QuestionBank = () => {
//   const [questions, setQuestions] = useState([]);
//   const [filteredQuestions, setFilteredQuestions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [showForm, setShowForm] = useState(false);
//   const [editingQuestion, setEditingQuestion] = useState(null);
//   const [confirmDeleteId, setConfirmDeleteId] = useState(null);

//   const [filters, setFilters] = useState({
//     search: "",
//     difficulty: "",
//     tags: "",
//   });

//   const [appliedFilters, setAppliedFilters] = useState({
//     search: "",
//     difficulty: "",
//     tags: "",
//   });

//   const initialForm = {
//     questionText: "",
//     questionType: "mcq",
//     options: ["", "", "", ""],
//     correctAnswers: [""],
//     difficulty: "easy",
//     tags: [],
//     points: 1,
//   };

//   const [formData, setFormData] = useState(initialForm);

//   // =============================
//   // Fetch Questions (server-side filtering with appliedFilters)
//   // =============================
//   const fetchQuestions = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = new URLSearchParams();
//       Object.entries(appliedFilters).forEach(([key, val]) => {
//         if (val) params.append(key, val);
//       });

//       const { data } = await api.get(`/exam/questions?${params.toString()}`);
//       setQuestions(data);
//     } catch (error) {
//       console.error("Error fetching questions:", error);
//       toast.error("❌ Failed to fetch questions");
//     } finally {
//       setLoading(false);
//     }
//   }, [appliedFilters]);

//   useEffect(() => {
//     fetchQuestions();
//   }, [fetchQuestions]);

//   // =============================
//   // Client-side Filter logic (debounced for search, case-insensitive for search and tags)
//   // =============================
//   useEffect(() => {
//     const delay = setTimeout(() => {
//       const filtered = questions.filter((q) => {
//         const matchesSearch = appliedFilters.search
//           ? q.questionText.toLowerCase().includes(appliedFilters.search.toLowerCase())
//           : true;

//         const matchesDifficulty = appliedFilters.difficulty
//           ? q.difficulty === appliedFilters.difficulty
//           : true;

//         const matchesTags = appliedFilters.tags
//           ? appliedFilters.tags
//               .split(",")
//               .map((tag) => tag.trim().toLowerCase())
//               .some((tag) => q.tags.map((t) => t.toLowerCase()).includes(tag))
//           : true;

//         return matchesSearch && matchesDifficulty && matchesTags;
//       });

//       setFilteredQuestions(filtered);
//     }, 300); // Debounce for search

//     return () => clearTimeout(delay);
//   }, [appliedFilters, questions]);

//   // =============================
//   // Helpers
//   // =============================
//   const getDifficultyColor = useCallback((difficulty) => {
//     const colors = {
//       easy: "bg-green-100 text-green-800",
//       medium: "bg-yellow-100 text-yellow-800",
//       hard: "bg-red-100 text-red-800",
//     };
//     return colors[difficulty] || "bg-gray-100 text-gray-800";
//   }, []);

//   const resetForm = useCallback(() => {
//     setFormData(initialForm);
//     setEditingQuestion(null);
//   }, []);

//   // =============================
//   // CRUD Operations
//   // =============================
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const submitData = {
//         ...formData,
//         tags: formData.tags.filter((tag) => tag.trim() !== ""),
//         options:
//           ["mcq", "multiple"].includes(formData.questionType) && formData.options
//             ? formData.options.filter((opt) => opt.trim() !== "")
//             : [],
//       };

//       if (editingQuestion) {
//         await api.put(`/exam/questions/${editingQuestion._id}`, submitData);
//         toast.success("✅ Question updated successfully");
//       } else {
//         await api.post("/exam/questions", submitData);
//         toast.success("✅ Question created successfully");
//       }

//       resetForm();
//       setShowForm(false);
//       fetchQuestions();
//     } catch (error) {
//       console.error("Error saving question:", error);
//       toast.error("❌ Failed to save question");
//     }
//   };

//   const handleDelete = async (id) => {
//     try {
//       await api.delete(`/exam/questions/${id}`);
//       toast.success("🗑️ Question deleted");
//       fetchQuestions();
//     } catch (error) {
//       console.error("Error deleting question:", error);
//       toast.error("❌ Failed to delete question");
//     }
//   };

//   const handleOptionChange = (index, value) => {
//     const newOptions = [...formData.options];
//     newOptions[index] = value;
//     setFormData((prev) => ({ ...prev, options: newOptions }));
//   };

//   const handleTagChange = (value) => {
//     const tags = value
//       .split(",")
//       .map((tag) => tag.trim())
//       .filter(Boolean);
//     setFormData((prev) => ({ ...prev, tags }));
//   };

//   // =============================
//   // Apply Filters Handler
//   // =============================
//   const handleApplyFilters = () => {
//     setAppliedFilters(filters);
//   };

//   // =============================
//   // Loading Skeleton
//   // =============================
//   if (loading) {
//     return (
//       <div className="p-6">
//         <LoadingSkeleton className="h-8 w-48 mb-6" />
//         <div className="space-y-4">
//           {[1, 2, 3].map((i) => (
//             <div key={i} className="bg-white p-6 rounded shadow">
//               <LoadingSkeleton className="h-6 w-full mb-2" />
//               <LoadingSkeleton className="h-4 w-32" />
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   }


//     // =============================
//   // Render
//   // =============================
//   return (
//     <div className="p-4 md:p-6">
//       {/* Confirm Delete Modal */}
//       <ConfirmDeleteModal
//         isOpen={!!confirmDeleteId}
//         onClose={() => setConfirmDeleteId(null)}
//         onConfirm={() => {
//           handleDelete(confirmDeleteId);
//           setConfirmDeleteId(null);
//         }}
//       />

//       {/* Header */}
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-2xl md:text-3xl font-bold">📚 Question Bank</h1>
//         <button
//           onClick={() => {
//             if (showForm) {
//               setShowForm(false);
//               resetForm();
//             } else {
//               setShowForm(true);
//               setEditingQuestion(null);
//             }
//           }}
//           className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition-all"
//         >
//           {showForm ? "Cancel" : "➕ Add Question"}
//         </button>
//       </div>

//       {/* Filters */}
//       <div className="bg-white p-4 rounded-lg shadow mb-6">
//         <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//           <input
//             type="text"
//             placeholder="Search questions..."
//             value={filters.search}
//             onChange={(e) => setFilters({ ...filters, search: e.target.value })}
//             className="border rounded px-3 py-2"
//           />
//           <select
//             value={filters.difficulty}
//             onChange={(e) =>
//               setFilters({ ...filters, difficulty: e.target.value })
//             }
//             className="border rounded px-3 py-2"
//           >
//             <option value="">All Difficulties</option>
//             <option value="easy">Easy</option>
//             <option value="medium">Medium</option>
//             <option value="hard">Hard</option>
//           </select>
//           <input
//             type="text"
//             placeholder="Filter by tags (comma separated)..."
//             value={filters.tags}
//             onChange={(e) => setFilters({ ...filters, tags: e.target.value })}
//             className="border rounded px-3 py-2"
//           />
//           <button
//             onClick={handleApplyFilters}
//             className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
//           >
//             Apply Filters
//           </button>
//         </div>
//       </div>

//       {/* Inline Form */}
//       {showForm && (
//         <div className="mb-8 bg-white shadow-lg border border-gray-200 rounded-xl p-6 transition-all duration-300">
//           <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">
//             {editingQuestion ? "✏️ Edit Question" : "➕ Create New Question"}
//           </h2>

//           <form onSubmit={handleSubmit} className="space-y-6">
//             {/* Question Text */}
//             <div>
//               <label className="block text-sm font-medium text-gray-600 mb-1">
//                 Question Text *
//               </label>
//               <textarea
//                 value={formData.questionText}
//                 onChange={(e) =>
//                   setFormData({ ...formData, questionText: e.target.value })
//                 }
//                 className="w-full border border-gray-300 rounded-md px-3 py-2 h-24 focus:ring-2 focus:ring-blue-500 outline-none"
//                 placeholder="Enter your question..."
//                 required
//               />
//             </div>

//             {/* Type & Difficulty */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-600 mb-1">
//                   Type *
//                 </label>
//                 <select
//                   value={formData.questionType}
//                   onChange={(e) =>
//                     setFormData({ ...formData, questionType: e.target.value })
//                   }
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
//                   required
//                 >
//                   <option value="mcq">MCQ (Single)</option>
//                   <option value="multiple">Multiple Choice (Multiple)</option>
//                   <option value="text">Text Answer</option>
//                   <option value="code">Code Answer</option>
//                 </select>
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-600 mb-1">
//                   Difficulty *
//                 </label>
//                 <select
//                   value={formData.difficulty}
//                   onChange={(e) =>
//                     setFormData({ ...formData, difficulty: e.target.value })
//                   }
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
//                   required
//                 >
//                   <option value="easy">Easy</option>
//                   <option value="medium">Medium</option>
//                   <option value="hard">Hard</option>
//                 </select>
//               </div>
//             </div>

//             {/* Options */}
//             {["mcq", "multiple"].includes(formData.questionType) && (
//               <div className="space-y-3">
//                 <h3 className="text-lg font-semibold text-gray-700">Options *</h3>
//                 {formData.options.map((opt, idx) => (
//                   <div key={idx}>
//                     <label className="block text-sm font-medium text-gray-600 mb-1">
//                       Option {String.fromCharCode(65 + idx)}
//                     </label>
//                     <input
//                       value={opt}
//                       onChange={(e) => handleOptionChange(idx, e.target.value)}
//                       placeholder={`Enter option ${String.fromCharCode(
//                         65 + idx
//                       )}`}
//                       className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
//                       required
//                     />
//                   </div>
//                 ))}
//               </div>
//             )}

//             {/* Correct Answer */}
//             <div>
//               <label className="block text-sm font-medium text-gray-600 mb-1">
//                 Correct Answer{formData.questionType === "multiple" ? "s (comma separated)" : ""} *
//               </label>
//               <input
//                 value={formData.correctAnswers.join(", ")}
//                 onChange={(e) =>
//                   setFormData({
//                     ...formData,
//                     correctAnswers: e.target.value
//                       .split(",")
//                       .map((a) => a.trim())
//                       .filter(Boolean),
//                   })
//                 }
//                 className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
//                 placeholder={
//                   formData.questionType === "multiple"
//                     ? "Example: A, C"
//                     : "Example: A"
//                 }
//                 required
//               />
//             </div>

//             {/* Tags & Points */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-600 mb-1">
//                   Tags (comma separated)
//                 </label>
//                 <input
//                   type="text"
//                   value={formData.tags.join(", ")}
//                   onChange={(e) => handleTagChange(e.target.value)}
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
//                   placeholder="e.g. HTML, CSS"
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-gray-600 mb-1">
//                   Points *
//                 </label>
//                 <input
//                   type="number"
//                   value={formData.points}
//                   onChange={(e) =>
//                     setFormData({
//                       ...formData,
//                       points: parseInt(e.target.value) || 1,
//                     })
//                   }
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
//                   min="1"
//                   required
//                 />
//               </div>
//             </div>

//             <div className="flex justify-end gap-3 border-t pt-4 mt-6">
//               <button
//                 type="button"
//                 onClick={() => {
//                   setShowForm(false);
//                   resetForm();
//                 }}
//                 className="bg-gray-600 text-white px-5 py-2 rounded-lg hover:bg-gray-700 transition-all"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-all"
//               >
//                 {editingQuestion ? "Update Question" : "Create Question"}
//               </button>
//             </div>
//           </form>
//         </div>
//       )}

//       {/* Question List */}
//       {filteredQuestions.length === 0 ? (
//         <div className="text-center py-12 bg-gray-50 rounded-lg text-gray-500">
//           No questions found. Try changing filters or add a new one.
//         </div>
//       ) : (
//         <div className="space-y-4">
//           {filteredQuestions.map((q) => (
//             <div
//               key={q._id}
//               className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition"
//             >
//               <div className="flex justify-between items-start mb-3">
//                 <div>
//                   <div className="flex items-center gap-2 mb-2">
//                     <span
//                       className={`px-2 py-1 rounded text-xs font-semibold ${getDifficultyColor(
//                         q.difficulty
//                       )}`}
//                     >
//                       {q.difficulty}
//                     </span>
//                     <span className="text-xs text-gray-500 uppercase">
//                       {q.questionType}
//                     </span>
//                     <span className="text-xs text-gray-500">
//                       {q.points} point{q.points !== 1 ? "s" : ""}
//                     </span>
//                   </div>
//                   <p className="text-base font-medium mb-2">
//                     {q.questionText}
//                   </p>

//                   {q.tags?.length > 0 && (
//                     <div className="flex flex-wrap gap-1 mb-2">
//                       {q.tags.map((tag, idx) => (
//                         <span
//                           key={idx}
//                           className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
//                         >
//                           {tag}
//                         </span>
//                       ))}
//                     </div>
//                   )}

//                   {["mcq", "multiple"].includes(q.questionType) && q.options && (
//                     <ul className="space-y-1">
//                       {q.options.map((opt, i) => (
//                         <li key={i} className="text-sm flex items-center gap-2">
//                           <span className="font-medium">
//                             {String.fromCharCode(65 + i)}.
//                           </span>
//                           <span>{opt}</span>
//                           {q.correctAnswers.includes(opt) && (
//                             <span className="text-green-600 font-medium">✓</span>
//                           )}
//                         </li>
//                       ))}
//                     </ul>
//                   )}

//                   {q.questionType === "text" && (
//                     <p className="text-sm text-gray-600">
//                       Correct Answer: {q.correctAnswers[0]}
//                     </p>
//                   )}
//                 </div>

//                 <div className="flex flex-col gap-2 ml-4">
//                   <button
//                     onClick={() => {
//                       setEditingQuestion(q);
//                       setFormData({
//                         ...initialForm,
//                         ...q,
//                         tags: q.tags || [],
//                         options:
//                           q.options && q.options.length
//                             ? q.options
//                             : ["", "", "", ""],
//                       });
//                       setShowForm(true);
//                     }}
//                     className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
//                   >
//                     Edit
//                   </button>
//                   <button
//                     onClick={() => setConfirmDeleteId(q._id)}
//                     className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
//                   >
//                     Delete
//                   </button>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default QuestionBank;

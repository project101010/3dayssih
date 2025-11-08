// import React, { useState, useEffect } from 'react';
// import { Link, Routes, Route, useParams } from 'react-router-dom';
// import { useClass } from '../../context/ClassContext';
// import toast from 'react-hot-toast';

// const EditClassModal = ({ isOpen, onClose, classData, onSave }) => {
//   const [title, setTitle] = useState(classData?.title || '');
//   const [description, setDescription] = useState(classData?.description || '');
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     if (classData) {
//       setTitle(classData.title || '');
//       setDescription(classData.description || '');
//     }
//   }, [classData]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!title.trim()) {
//       toast.error('Class title is required');
//       return;
//     }
//     setLoading(true);
//     try {
//       await onSave(classData._id, title.trim(), description.trim());
//       onClose();
//     } catch (error) {
//       // Error handled in context
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//       <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
//         <h2 className="text-2xl font-semibold mb-4">Edit Class</h2>
//         <form onSubmit={handleSubmit}>
//           <div className="mb-4">
//             <label className="block text-gray-700 mb-2">Class Title</label>
//             <input
//               type="text"
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//               className="w-full p-2 border rounded"
//               required
//             />
//           </div>
//           <div className="mb-4">
//             <label className="block text-gray-700 mb-2">Description</label>
//             <textarea
//               value={description}
//               onChange={(e) => setDescription(e.target.value)}
//               className="w-full p-2 border rounded"
//               rows="3"
//             />
//           </div>
//           <div className="flex justify-end space-x-2">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-4 py-2 border rounded hover:bg-gray-100"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={loading}
//               className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
//             >
//               {loading ? 'Saving...' : 'Save'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// const ManageClasses = () => {
//   const { classes, deletedClasses, createClass, deleteClass, recoverClass, updateClass, loading } = useClass();
//   const [newClass, setNewClass] = useState({ title: '', description: '' });
//   const [createdClassCode, setCreatedClassCode] = useState(null);
//   const [editModalOpen, setEditModalOpen] = useState(false);
//   const [editingClass, setEditingClass] = useState(null);

//   const handleCreateClass = async (e) => {
//     e.preventDefault();
//     if (!newClass.title.trim()) {
//       toast.error('Class title is required');
//       return;
//     }

//     const createdClass = await createClass(newClass.title.trim(), newClass.description.trim());
//     if (createdClass?.classCode) {
//       setCreatedClassCode(createdClass.classCode);
//       setNewClass({ title: '', description: '' });
//     }
//   };

//   return (
//     <div className="max-w-4xl mx-auto p-6">
//       <h1 className="text-3xl font-bold mb-6">Manage Classes</h1>

//       <div className="bg-white p-6 rounded-lg shadow mb-8">
//         <h2 className="text-2xl font-semibold mb-4">Create New Class</h2>
//         <form onSubmit={handleCreateClass}>
//           <div className="mb-4">
//             <label className="block text-gray-700 mb-2">Class Title</label>
//             <input
//               type="text"
//               value={newClass.title}
//               onChange={(e) => setNewClass({ ...newClass, title: e.target.value })}
//               className="w-full p-2 border rounded"
//               required
//             />
//           </div>
//           <div className="mb-4">
//             <label className="block text-gray-700 mb-2">Description</label>
//             <textarea
//               value={newClass.description}
//               onChange={(e) => setNewClass({ ...newClass, description: e.target.value })}
//               className="w-full p-2 border rounded"
//               rows="3"
//             />
//           </div>
//           <button
//             type="submit"
//             disabled={loading}
//             className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
//           >
//             {loading ? 'Creating...' : 'Create Class'}
//           </button>
//         </form>
//         {createdClassCode && (
//           <p className="mt-4 text-green-600 font-semibold">
//             Class created successfully! Class Code: <span className="font-mono">{createdClassCode}</span>
//           </p>
//         )}
//       </div>

//       <div>
//         <h2 className="text-2xl font-semibold mb-4">My Classes</h2>
//         {classes.length === 0 ? (
//           <p>No classes created yet.</p>
//         ) : (
//           <ul className="space-y-4">
//             {classes.map((cls) => (
//               <li key={cls._id} className="bg-white p-6 rounded-lg shadow flex justify-between items-center">
//                 <div>
//                   <h3 className="text-xl font-semibold">{cls.title}</h3>
//                   {cls.description && <p className="text-gray-600 mb-2 text-justify">{cls.description}</p>}
//                   <p>Class Code: <span className="font-mono">{cls.classCode}</span></p>
//                   <p>Pending: {cls.students.filter(s => s.status === 'pending').length}</p>
//                   <p>Approved: {cls.students.filter(s => s.status === 'approved').length}</p>
//                   <p>Rejected: {cls.students.filter(s => s.status === 'rejected').length}</p>
//                 </div>
//                 <div className="flex space-x-2">
//                   <Link
//                     to={`/teacher/manage-classes/${cls._id}`}
//                     className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
//                   >
//                     View Class
//                   </Link>
//                   <button
//                     onClick={() => {
//                       setEditingClass(cls);
//                       setEditModalOpen(true);
//                     }}
//                     className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
//                   >
//                     Edit
//                   </button>
//                   <button
//                     onClick={() => deleteClass(cls._id)}
//                     className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
//                   >
//                     Delete Class
//                   </button>
//                 </div>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {deletedClasses.length > 0 && (
//         <div className="bg-gray-100 p-6 rounded-lg shadow mt-8">
//           <h2 className="text-2xl font-semibold mb-4">Deleted Classes (Recoverable for 2 days)</h2>
//           <ul className="space-y-4">
//             {deletedClasses.map((cls) => (
//               <li key={cls._id} className="bg-white p-6 rounded-lg shadow flex justify-between items-center">
//                 <div>
//                   <h3 className="text-xl font-semibold">{cls.title}</h3>
//                   <p>Class Code: <span className="font-mono">{cls.classCode}</span></p>
//                   <p>Deleted At: {new Date(cls.deletedAt).toLocaleString()}</p>
//                 </div>
//                 <button
//                   onClick={() => recoverClass(cls._id)}
//                   className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
//                 >
//                   Recover Class
//                 </button>
//               </li>
//             ))}
//           </ul>
//         </div>
//       )}

//       <EditClassModal
//         isOpen={editModalOpen}
//         onClose={() => {
//           setEditModalOpen(false);
//           setEditingClass(null);
//         }}
//         classData={editingClass}
//         onSave={updateClass}
//       />
//     </div>
//   );
// };
// export default ManageClasses;
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useClass } from "../../context/ClassContext";
import toast from "react-hot-toast";
import { FaTrash, FaEdit, FaEye, FaUndo } from "react-icons/fa";

// ========================
// Confirm Delete Modal Component
// ========================
const ConfirmDeleteModal = ({ isOpen, onClose, onConfirm, className }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 animate-fadeIn">
        <h2 className="text-2xl font-semibold text-red-600 mb-3">
          Delete Class
        </h2>
        <p className="text-gray-700 mb-6">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-gray-900">"{className}"</span>?{" "}
          <br />
          This action will move the class to the deleted list.
        </p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-100 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// ========================
// Edit Class Modal Component
// ========================
const EditClassModal = ({ isOpen, onClose, classData, onSave }) => {
  const [title, setTitle] = useState(classData?.title || "");
  const [description, setDescription] = useState(classData?.description || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (classData) {
      setTitle(classData.title || "");
      setDescription(classData.description || "");
    }
  }, [classData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Class title is required");
      return;
    }
    setLoading(true);
    try {
      await onSave(classData._id, title.trim(), description.trim());
      toast.success("Class updated successfully");
      onClose();
    } catch {
      toast.error("Failed to update class");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-semibold mb-4">Edit Class</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Class Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border rounded"
              rows="3"
              maxLength="250"
              placeholder="Brief description (max 250 chars)"
            />
            <p className="text-xs text-gray-500 text-right">
              {description.length}/250
            </p>
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ========================
// Main ManageClasses Component
// ========================
const ManageClasses = () => {
  const {
    classes,
    deletedClasses,
    createClass,
    deleteClass,
    recoverClass,
    updateClass,
    loading,
  } = useClass();

  const [newClass, setNewClass] = useState({ title: "", description: "" });
  const [createdClassCode, setCreatedClassCode] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [search, setSearch] = useState("");

  // for delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState(null);

  const handleCreateClass = async (e) => {
    e.preventDefault();
    if (!newClass.title.trim()) {
      toast.error("Class title is required");
      return;
    }

    const created = await createClass(
      newClass.title.trim(),
      newClass.description.trim()
    );
    if (created?.classCode) {
      setCreatedClassCode(created.classCode);
      setNewClass({ title: "", description: "" });
      toast.success("Class created successfully");
    }
  };

  const handleDeleteClick = (cls) => {
    const studentCount = cls.students?.length || 0;
    if (studentCount > 0) {
      toast.error("Cannot delete class with enrolled students");
      return;
    }
    setClassToDelete(cls);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (classToDelete) {
      await deleteClass(classToDelete._id);
      toast.success("Class deleted successfully");
      setDeleteModalOpen(false);
      setClassToDelete(null);
    }
  };

  const filteredClasses = classes.filter((cls) =>
    cls.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Manage Classes</h1>

      {/* CREATE CLASS */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-2xl font-semibold mb-4">Create New Class</h2>
        <form onSubmit={handleCreateClass}>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Class Title</label>
            <input
              type="text"
              value={newClass.title}
              onChange={(e) =>
                setNewClass({ ...newClass, title: e.target.value })
              }
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Description</label>
            <textarea
              value={newClass.description}
              onChange={(e) =>
                setNewClass({ ...newClass, description: e.target.value })
              }
              className="w-full p-2 border rounded"
              rows="3"
              placeholder="Brief description of the class"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            {loading ? "Creating..." : "Create Class"}
          </button>
        </form>
        {createdClassCode && (
          <p className="mt-4 text-green-600 font-semibold">
            Class created successfully! Code:{" "}
            <span className="font-mono">{createdClassCode}</span>
          </p>
        )}
      </div>

      {/* SEARCH BAR */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search classes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded w-full"
        />
      </div>

      {/* CLASS LIST */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">My Classes</h2>
        {loading ? (
          <p>Loading classes...</p>
        ) : filteredClasses.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No classes found. Create a new one above.</p>
          </div>
        ) : (
          <ul className="space-y-4">
            {filteredClasses.map((cls) => {
              const pending = cls.students.filter(
                (s) => s.status === "pending"
              ).length;
              const approved = cls.students.filter(
                (s) => s.status === "approved"
              ).length;
              const rejected = cls.students.filter(
                (s) => s.status === "rejected"
              ).length;

              return (
                <li
                  key={cls._id}
                  className="bg-white p-6 rounded-lg shadow flex justify-between items-start"
                >
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{cls.title}</h3>
                    {cls.description && (
                      <p className="text-gray-600 mb-2 text-justify">
                        {cls.description}
                      </p>
                    )}
                    <p>
                      <strong>Class Code:</strong>{" "}
                      <span className="font-mono">{cls.classCode}</span>
                    </p>
                    <div className="text-sm text-gray-600 mt-1">
                      <p>Pending: {pending}</p>
                      <p>Approved: {approved}</p>
                      <p>Rejected: {rejected}</p>
                    </div>
                  </div>
                  <div className="flex flex-col space-y-2 ml-4">
                    <Link
                      to={`/teacher/manage-classes/${cls._id}`}
                      className="flex items-center bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
                    >
                      <FaEye className="mr-2" /> View
                    </Link>
                    <button
                      onClick={() => {
                        setEditingClass(cls);
                        setEditModalOpen(true);
                      }}
                      className="flex items-center bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700"
                    >
                      <FaEdit className="mr-2" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(cls)}
                      className="flex items-center bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700"
                    >
                      <FaTrash className="mr-2" /> Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* DELETED CLASSES */}
      {deletedClasses.length > 0 && (
        <div className="bg-gray-100 p-6 rounded-lg shadow mt-8">
          <h2 className="text-2xl font-semibold mb-4">
            Deleted Classes (Recoverable for 2 days)
          </h2>
          <ul className="space-y-4">
            {deletedClasses.map((cls) => (
              <li
                key={cls._id}
                className="bg-white p-6 rounded-lg shadow flex justify-between items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold">{cls.title}</h3>
                  <p>
                    Code: <span className="font-mono">{cls.classCode}</span>
                  </p>
                  <p className="text-gray-500 text-sm">
                    Deleted At: {new Date(cls.deletedAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => recoverClass(cls._id)}
                  className="flex items-center bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                  <FaUndo className="mr-2" /> Recover
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Edit Modal */}
      <EditClassModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setEditingClass(null);
        }}
        classData={editingClass}
        onSave={updateClass}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        className={classToDelete?.title}
      />
    </div>
  );
};

export default ManageClasses;

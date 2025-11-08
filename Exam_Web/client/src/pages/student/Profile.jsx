// import React, { useState, useRef } from 'react';
// import { useAuth } from '../../context/AuthContext';
// import toast from 'react-hot-toast';
// import { FaUser, FaKey, FaTrash, FaExclamationTriangle, FaCamera, FaEdit, FaSave, FaTimes } from 'react-icons/fa';

// // ========================
// // Delete Account Confirmation Modal
// // ========================
// const DeleteAccountModal = ({ isOpen, onClose, onConfirm, loading }) => {
//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
//       <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
//         <div className="flex items-center mb-4">
//           <FaExclamationTriangle className="text-red-500 text-2xl mr-3" />
//           <h2 className="text-xl font-semibold text-red-600">Delete Account</h2>
//         </div>
//         <p className="text-gray-700 mb-4">
//           Are you sure you want to delete your account? This action cannot be undone.
//         </p>
//         <p className="text-sm text-gray-600 mb-6">
//           Your account will be scheduled for removal. You can recover it within 10 days by visiting the Recover Account page.
//         </p>
//         <div className="flex justify-end space-x-2">
//           <button
//             onClick={onClose}
//             className="px-4 py-2 border rounded hover:bg-gray-100 transition"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={onConfirm}
//             disabled={loading}
//             className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition flex items-center"
//           >
//             {loading ? 'Deleting...' : 'Delete Account'}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ========================
// // Main Profile Component
// // ========================
// const Profile = () => {
//   const { user, changePassword, deleteAccount, updateProfile } = useAuth();
//   const [activeTab, setActiveTab] = useState('profile');
//   const [currentPassword, setCurrentPassword] = useState('');
//   const [newPassword, setNewPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [isEditing, setIsEditing] = useState(false);
//   const [profileData, setProfileData] = useState({
//     name: user?.name || '',
//     phone: user?.phone || '',
//     department: user?.department || '',
//     designation: user?.designation || '',
//     profileImage: user?.profileImage || '',
//   });
//   const fileInputRef = useRef(null);

//   if (!user) {
//     return (
//       <div className="max-w-6xl mx-auto p-6">
//         <div className="bg-white p-6 rounded-lg shadow animate-pulse">
//           <div className="h-8 bg-gray-200 rounded mb-4"></div>
//           <div className="h-6 bg-gray-200 rounded mb-2"></div>
//           <div className="h-6 bg-gray-200 rounded"></div>
//         </div>
//       </div>
//     );
//   }

//   const validatePassword = (password) => {
//     if (password.length < 6) return 'Password must be at least 6 characters long';
//     if (!/[a-zA-Z]/.test(password)) return 'Password must contain at least one letter';
//     if (!/\d/.test(password)) return 'Password must contain at least one number';
//     return null;
//   };

//   const handleImageUpload = async (event) => {
//     const file = event.target.files[0];
//     if (!file) return;

//     // Validate file type
//     if (!file.type.startsWith('image/')) {
//       toast.error('Please select a valid image file');
//       return;
//     }

//     // Validate file size (5MB max)
//     if (file.size > 5 * 1024 * 1024) {
//       toast.error('Image size should be less than 5MB');
//       return;
//     }

//     // Convert to base64
//     const reader = new FileReader();
//     reader.onload = () => {
//       setProfileData(prev => ({ ...prev, profileImage: reader.result }));
//       toast.success('Image uploaded successfully');
//     };
//     reader.onerror = () => {
//       toast.error('Failed to read image file');
//     };
//     reader.readAsDataURL(file);
//   };

//   const handleSaveProfile = async () => {
//     setLoading(true);
//     const result = await updateProfile(profileData);
//     setLoading(false);
//     if (result.success) {
//       setIsEditing(false);
//       toast.success('Profile updated successfully');
//     } else {
//       toast.error(result.message || 'Failed to update profile');
//     }
//   };

//   const handleCancelEdit = () => {
//     setProfileData({
//       name: user?.name || '',
//       phone: user?.phone || '',
//       department: user?.department || '',
//       designation: user?.designation || '',
//       profileImage: user?.profileImage || '',
//     });
//     setIsEditing(false);
//   };

//   const handleChangePassword = async (e) => {
//     e.preventDefault();

//     const passwordError = validatePassword(newPassword);
//     if (passwordError) {
//       toast.error(passwordError);
//       return;
//     }

//     if (newPassword !== confirmPassword) {
//       toast.error('New passwords do not match');
//       return;
//     }

//     setLoading(true);
//     const result = await changePassword(currentPassword, newPassword);
//     setLoading(false);
//     if (result.success) {
//       setCurrentPassword('');
//       setNewPassword('');
//       setConfirmPassword('');
//       toast.success('Password changed successfully');
//     } else {
//       toast.error(result.message || 'Failed to change password');
//     }
//   };

//   const handleDeleteAccount = async () => {
//     setLoading(true);
//     const result = await deleteAccount();
//     setLoading(false);
//     if (result.success) {
//       setDeleteModalOpen(false);
//       toast.success('Account deletion scheduled');
//     } else {
//       toast.error(result.message || 'Failed to delete account');
//     }
//   };

//   return (
//     <div className="max-w-6xl mx-auto p-6">
//       <h1 className="text-3xl font-bold mb-6">Student Profile</h1>

//       {/* Tab Navigation */}
//       <div className="bg-white p-4 rounded-lg shadow mb-6">
//         <div className="flex space-x-2">
//           <button
//             onClick={() => setActiveTab('profile')}
//             className={`flex items-center px-4 py-2 rounded transition ${
//               activeTab === 'profile'
//                 ? 'bg-blue-500 text-white'
//                 : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
//             }`}
//           >
//             <FaUser className="mr-2" />
//             Profile Info
//           </button>
//           <button
//             onClick={() => setActiveTab('settings')}
//             className={`flex items-center px-4 py-2 rounded transition ${
//               activeTab === 'settings'
//                 ? 'bg-blue-500 text-white'
//                 : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
//             }`}
//           >
//             <FaKey className="mr-2" />
//             Settings
//           </button>
//         </div>
//       </div>

//       {/* Profile Tab */}
//       {activeTab === 'profile' && (
//         <div className="bg-white p-6 rounded-lg shadow max-w-md">
//           <div className="flex items-center justify-between mb-6">
//             <div className="flex items-center">
//               <FaUser className="text-blue-600 text-2xl mr-3" />
//               <h2 className="text-xl font-semibold">Profile Information</h2>
//             </div>
//             {!isEditing && (
//               <button
//                 onClick={() => setIsEditing(true)}
//                 className="flex items-center px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
//               >
//                 <FaEdit className="mr-1" />
//                 Edit
//               </button>
//             )}
//           </div>

//           {/* Profile Image */}
//           <div className="flex flex-col items-center mb-6">
//             <div className="relative">
//               <img
//                 src={profileData.profileImage || '/default-avatar.png'}
//                 alt="Profile"
//                 className="w-24 h-24 rounded-full object-cover border-4 border-gray-200"
//               />
//               {isEditing && (
//                 <button
//                   onClick={() => fileInputRef.current?.click()}
//                   className="absolute bottom-0 right-0 bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition"
//                 >
//                   <FaCamera className="text-sm" />
//                 </button>
//               )}
//             </div>
//             <input
//               ref={fileInputRef}
//               type="file"
//               accept="image/*"
//               onChange={handleImageUpload}
//               className="hidden"
//             />
//           </div>

//           <div className="space-y-4">
//             <div>
//               <label className="block text-gray-700 text-sm font-bold mb-2">Name</label>
//               {isEditing ? (
//                 <input
//                   type="text"
//                   value={profileData.name}
//                   onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               ) : (
//                 <p className="text-gray-900 bg-gray-50 p-3 rounded">{user.name}</p>
//               )}
//             </div>
//             <div>
//               <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
//               <p className="text-gray-900 bg-gray-50 p-3 rounded">{user.email}</p>
//             </div>
//             <div>
//               <label className="block text-gray-700 text-sm font-bold mb-2">Phone</label>
//               {isEditing ? (
//                 <input
//                   type="tel"
//                   value={profileData.phone}
//                   onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               ) : (
//                 <p className="text-gray-900 bg-gray-50 p-3 rounded">{user.phone || 'Not provided'}</p>
//               )}
//             </div>
//             <div>
//               <label className="block text-gray-700 text-sm font-bold mb-2">Department</label>
//               {isEditing ? (
//                 <input
//                   type="text"
//                   value={profileData.department}
//                   onChange={(e) => setProfileData(prev => ({ ...prev, department: e.target.value }))}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               ) : (
//                 <p className="text-gray-900 bg-gray-50 p-3 rounded">{user.department || 'Not provided'}</p>
//               )}
//             </div>
//             <div>
//               <label className="block text-gray-700 text-sm font-bold mb-2">Designation</label>
//               {isEditing ? (
//                 <input
//                   type="text"
//                   value={profileData.designation}
//                   onChange={(e) => setProfileData(prev => ({ ...prev, designation: e.target.value }))}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               ) : (
//                 <p className="text-gray-900 bg-gray-50 p-3 rounded">{user.designation || 'Not provided'}</p>
//               )}
//             </div>
//             <div>
//               <label className="block text-gray-700 text-sm font-bold mb-2">Account Created At</label>
//               <p className="text-gray-900 bg-gray-50 p-3 rounded">
//                 {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
//               </p>
//             </div>
//             <div>
//               <label className="block text-gray-700 text-sm font-bold mb-2">Role</label>
//               <p className="text-gray-900 bg-gray-50 p-3 rounded capitalize">{user.role}</p>
//             </div>
//           </div>

//           {isEditing && (
//             <div className="flex justify-end space-x-2 mt-6">
//               <button
//                 onClick={handleCancelEdit}
//                 className="flex items-center px-4 py-2 border rounded hover:bg-gray-100 transition"
//               >
//                 <FaTimes className="mr-1" />
//                 Cancel
//               </button>
//               <button
//                 onClick={handleSaveProfile}
//                 disabled={loading}
//                 className="flex items-center px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
//               >
//                 <FaSave className="mr-1" />
//                 {loading ? 'Saving...' : 'Save'}
//               </button>
//             </div>
//           )}
//         </div>
//       )}

//       {/* Settings Tab */}
//       {activeTab === 'settings' && (
//         <div className="space-y-6">
//           {/* Change Password Section */}
//           <div className="bg-white p-6 rounded-lg shadow">
//             <div className="flex items-center mb-6">
//               <FaKey className="text-blue-600 text-2xl mr-3" />
//               <h2 className="text-xl font-semibold">Change Password</h2>
//             </div>
//             <form onSubmit={handleChangePassword} className="max-w-md">
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Current Password</label>
//                 <input
//                   type="password"
//                   value={currentPassword}
//                   onChange={(e) => setCurrentPassword(e.target.value)}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">New Password</label>
//                 <input
//                   type="password"
//                   value={newPassword}
//                   onChange={(e) => setNewPassword(e.target.value)}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//                 <p className="text-xs text-gray-500 mt-1">
//                   Must be at least 6 characters with letters and numbers
//                 </p>
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Confirm New Password</label>
//                 <input
//                   type="password"
//                   value={confirmPassword}
//                   onChange={(e) => setConfirmPassword(e.target.value)}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//               </div>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition flex items-center"
//               >
//                 {loading ? 'Changing...' : 'Change Password'}
//               </button>
//             </form>
//           </div>

//           {/* Danger Zone */}
//           <div className="bg-white p-6 rounded-lg shadow border-l-4 border-red-500">
//             <div className="flex items-center mb-4">
//               <FaTrash className="text-red-600 text-2xl mr-3" />
//               <h2 className="text-xl font-semibold text-red-600">Danger Zone</h2>
//             </div>
//             <p className="text-sm text-gray-600 mb-4">
//               Deleting your account will schedule it for removal. You can recover your account within 10 days by visiting the Recover Account page (accessible from the sign-in page or Help Center).
//             </p>
//             <button
//               onClick={() => setDeleteModalOpen(true)}
//               className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-red-500 transition flex items-center"
//             >
//               <FaTrash className="mr-2" />
//               Delete Account
//             </button>
//           </div>
//         </div>
//       )}

//       {/* Delete Account Modal */}
//       <DeleteAccountModal
//         isOpen={deleteModalOpen}
//         onClose={() => setDeleteModalOpen(false)}
//         onConfirm={handleDeleteAccount}
//         loading={loading}
//       />
//     </div>
//   );
// };

// export default Profile;


import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../utils/api";
import toast from "react-hot-toast";
import {
  FaUserEdit,
  FaUpload,
  FaTrash,
  FaLock,
  FaCalendarAlt,
  FaIdBadge,
  FaSchool,
} from "react-icons/fa";

const StudentProfile = () => {
  const { user, changePassword, deleteAccount, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    rollNumber: user?.rollNumber || "",
    department: user?.department || "",
    section: user?.section || "",
    profileImage: user?.profileImage || "",
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        phone: user.phone || "",
        rollNumber: user.rollNumber || "",
        department: user.department || "",
        section: user.section || "",
        profileImage: user.profileImage || "",
      });
    }
  }, [user]);

  const fileInputRef = useRef(null);

  if (!user) return <div>Loading profile...</div>;

  // 🔐 Password update
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setLoading(true);
    const result = await changePassword(currentPassword, newPassword);
    setLoading(false);
    if (result.success) {
      toast.success("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      toast.error(result.message || "Password update failed");
    }
  };

  // 🗑️ Delete account
  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account permanently?"
      )
    ) {
      await deleteAccount();
    }
  };

  // ☁️ Image upload
  const handleImageUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.url;
    } catch {
      toast.error("Image upload failed");
      return null;
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleImageUpload(file);
      if (url) setProfileData({ ...profileData, profileImage: url });
    }
  };

  // 🧾 Profile update
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await updateProfile(profileData);
    setLoading(false);
    if (result.success) {
      toast.success("Profile updated successfully");
      setEditMode(false);
    } else {
      toast.error(result.message || "Profile update failed");
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Student Profile</h1>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2 rounded font-semibold ${
            activeTab === "profile"
              ? "bg-blue-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Profile Info
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`px-4 py-2 rounded font-semibold ${
            activeTab === "settings"
              ? "bg-blue-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          Settings
        </button>
      </div>

      {/* Profile Info */}
      {activeTab === "profile" && (
        <div className="bg-white p-6 rounded-2xl shadow-md max-w-lg">
          {!editMode ? (
            <>
              <div className="mb-6 text-center">
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="Profile"
                    className="w-28 h-28 rounded-full object-cover mx-auto border-4 border-blue-200"
                  />
                ) : (
                  <div className="w-28 h-28 rounded-full bg-gray-300 mx-auto flex items-center justify-center text-gray-600">
                    No Image
                  </div>
                )}
                <h2 className="text-2xl font-semibold mt-3">{user.name}</h2>
                <p className="text-gray-600">{user.email}</p>
                <span className="mt-2 inline-block bg-green-100 text-green-600 px-3 py-1 text-sm rounded-full capitalize">
                  {user.role}
                </span>
              </div>

              <div className="space-y-3 text-gray-700">
                <p>
                  <FaIdBadge className="inline mr-2 text-blue-500" />
                  <strong>Roll No:</strong> {user.rollNumber || "Not provided"}
                </p>
                <p>
                  <FaSchool className="inline mr-2 text-purple-500" />
                  <strong>Department:</strong> {user.department || "N/A"}
                </p>
                <p>
                  <strong>Section:</strong> {user.section || "N/A"}
                </p>
                <p>
                  <strong>Phone:</strong> {user.phone || "Not provided"}
                </p>
                <p>
                  <FaCalendarAlt className="inline mr-2 text-blue-500" />{" "}
                  <strong>Joined:</strong> {formatDate(user.createdAt)}
                </p>
                {user.lastLogin && (
                  <p>
                    <FaLock className="inline mr-2 text-green-500" />{" "}
                    <strong>Last Login:</strong> {formatDate(user.lastLogin)}
                  </p>
                )}
              </div>

              <div className="mt-6 flex justify-center">
                <button
                  onClick={() => setEditMode(true)}
                  className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                  <FaUserEdit /> Edit Profile
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleProfileUpdate}>
              <div className="mb-4 flex justify-center">
                <img
                  src={
                    profileData.profileImage ||
                    user.profileImage ||
                    "https://via.placeholder.com/100"
                  }
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border"
                />
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current.click()}
                  className="ml-4 flex items-center bg-gray-500 hover:bg-gray-700 text-white py-2 px-3 rounded-lg"
                >
                  <FaUpload className="mr-2" /> Upload
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) =>
                      setProfileData({ ...profileData, name: e.target.value })
                    }
                    required
                    className="border rounded w-full py-2 px-3"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={profileData.rollNumber}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        rollNumber: e.target.value,
                      })
                    }
                    required
                    className="border rounded w-full py-2 px-3"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700">
                    Department
                  </label>
                  <input
                    type="text"
                    value={profileData.department}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        department: e.target.value,
                      })
                    }
                    className="border rounded w-full py-2 px-3"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700">
                    Section
                  </label>
                  <input
                    type="text"
                    value={profileData.section}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        section: e.target.value,
                      })
                    }
                    className="border rounded w-full py-2 px-3"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700">Phone</label>
                  <input
                    type="text"
                    value={profileData.phone}
                    onChange={(e) =>
                      setProfileData({ ...profileData, phone: e.target.value })
                    }
                    className="border rounded w-full py-2 px-3"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
                >
                  {loading ? "Updating..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditMode(false)}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Settings */}
      {activeTab === "settings" && (
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-md max-w-lg">
            <h2 className="text-xl font-semibold mb-4">Change Password</h2>
            <form onSubmit={handleChangePassword}>
              <div className="space-y-4">
                <input
                  type="password"
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="border rounded w-full py-2 px-3"
                />
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="border rounded w-full py-2 px-3"
                />
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="border rounded w-full py-2 px-3"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
              >
                {loading ? "Changing..." : "Change Password"}
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md max-w-lg">
            <h2 className="text-xl font-semibold mb-4 text-red-600">
              Danger Zone
            </h2>
            <p className="text-gray-600 mb-4 text-sm">
              Deleting your account will permanently remove your exam data after
              10 days. You can recover it within that period using the recovery
              link on the login page.
            </p>
            <button
              onClick={handleDeleteAccount}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-700 text-white py-2 px-4 rounded-lg"
            >
              <FaTrash /> Delete Account
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProfile;

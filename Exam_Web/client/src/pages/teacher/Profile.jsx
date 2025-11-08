// import React, { useState, useRef } from 'react';
// import { useAuth } from '../../context/AuthContext';
// import api from '../../utils/api';
// import toast from 'react-hot-toast';

// const Profile = () => {
//   const { user, changePassword, deleteAccount, updateProfile } = useAuth();
//   const [activeTab, setActiveTab] = useState('profile');
//   const [currentPassword, setCurrentPassword] = useState('');
//   const [newPassword, setNewPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [editMode, setEditMode] = useState(false);
//   const [profileData, setProfileData] = useState({
//     name: user?.name || '',
//     phone: user?.phone || '',
//     profileImage: user?.profileImage || '',
//   });
//   const fileInputRef = useRef(null);

//   if (!user) {
//     return <div>Loading...</div>;
//   }

//   const handleChangePassword = async (e) => {
//     e.preventDefault();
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
//     }
//   };

//   const handleDeleteAccount = async () => {
//     if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
//       await deleteAccount();
//     }
//   };

//   const handleImageUpload = async (file) => {
//     const formData = new FormData();
//     formData.append('file', file);
//     try {
//       const response = await api.post('/upload/upload', formData, {
//         headers: { 'Content-Type': 'multipart/form-data' },
//       });
//       return response.data.url;
//     } catch (error) {
//       toast.error('Image upload failed');
//       return null;
//     }
//   };

//   const handleFileChange = async (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       const url = await handleImageUpload(file);
//       if (url) {
//         setProfileData({ ...profileData, profileImage: url });
//       }
//     }
//   };

//   const handleProfileUpdate = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     const result = await updateProfile(profileData);
//     setLoading(false);
//     if (result.success) {
//       setEditMode(false);
//     }
//   };

//   return (
//     <div>
//       <h1 className="text-3xl font-bold mb-6">Teacher Profile</h1>

//       <div className="mb-6">
//         <button
//           onClick={() => setActiveTab('profile')}
//           className={`mr-4 px-4 py-2 rounded ${activeTab === 'profile' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
//         >
//           Profile Info
//         </button>
//         <button
//           onClick={() => setActiveTab('settings')}
//           className={`px-4 py-2 rounded ${activeTab === 'settings' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
//         >
//           Settings
//         </button>
//       </div>

//       {activeTab === 'profile' && (
//         <div className="bg-white p-6 rounded shadow max-w-md">
//           {!editMode ? (
//             <>
//               <div className="mb-4 flex justify-center">
//                 {user.profileImage ? (
//                   <img src={user.profileImage} alt="Profile" className="w-24 h-24 rounded-full object-cover" />
//                 ) : (
//                   <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center text-gray-600">No Image</div>
//                 )}
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Name</label>
//                 <p className="text-gray-900">{user.name}</p>
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
//                 <p className="text-gray-900">{user.email}</p>
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Phone</label>
//                 <p className="text-gray-900">{user.phone || 'Not provided'}</p>
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Role</label>
//                 <p className="text-gray-900 capitalize">{user.role}</p>
//               </div>
//               <button
//                 onClick={() => setEditMode(true)}
//                 className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
//               >
//                 Edit Profile
//               </button>
//             </>
//           ) : (
//             <form onSubmit={handleProfileUpdate}>
//               <div className="mb-4 flex justify-center">
//                 {profileData.profileImage ? (
//                   <img src={profileData.profileImage} alt="Profile" className="w-24 h-24 rounded-full object-cover" />
//                 ) : (
//                   <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center text-gray-600">No Image</div>
//                 )}
//                 <input
//                   type="file"
//                   ref={fileInputRef}
//                   onChange={handleFileChange}
//                   accept="image/*"
//                   className="hidden"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => fileInputRef.current.click()}
//                   className="ml-4 bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
//                 >
//                   Upload Image
//                 </button>
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Name</label>
//                 <input
//                   type="text"
//                   value={profileData.name}
//                   onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//                   required
//                 />
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
//                 <p className="text-gray-900">{user.email}</p>
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Phone</label>
//                 <input
//                   type="text"
//                   value={profileData.phone}
//                   onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//                 />
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Role</label>
//                 <p className="text-gray-900 capitalize">{user.role}</p>
//               </div>
//               <div className="flex space-x-4">
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
//                 >
//                   {loading ? 'Updating...' : 'Update Profile'}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setEditMode(false)}
//                   className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </form>
//           )}
//         </div>
//       )}

//       {activeTab === 'settings' && (
//         <div>
//           <div className="bg-white p-6 rounded shadow max-w-md mb-8">
//             <h2 className="text-xl font-semibold mb-4">Change Password</h2>
//             <form onSubmit={handleChangePassword}>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Current Password</label>
//                 <input
//                   type="password"
//                   value={currentPassword}
//                   onChange={(e) => setCurrentPassword(e.target.value)}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//                   required
//                 />
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">New Password</label>
//                 <input
//                   type="password"
//                   value={newPassword}
//                   onChange={(e) => setNewPassword(e.target.value)}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//                   required
//                 />
//               </div>
//               <div className="mb-4">
//                 <label className="block text-gray-700 text-sm font-bold mb-2">Confirm New Password</label>
//                 <input
//                   type="password"
//                   value={confirmPassword}
//                   onChange={(e) => setConfirmPassword(e.target.value)}
//                   className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
//                   required
//                 />
//               </div>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
//               >
//                 {loading ? 'Changing...' : 'Change Password'}
//               </button>
//             </form>
//           </div>

//           <div className="bg-white p-6 rounded shadow max-w-md">
//             <h2 className="text-xl font-semibold mb-4">Danger Zone</h2>
//             <p className="text-sm text-gray-600 mb-4">
//               Deleting your account will schedule it for removal. You can recover your account within 10 days by visiting the Recover Account page (accessible from the sign-in page or Help Center).
//             </p>
//             <button
//               onClick={handleDeleteAccount}
//               className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
//             >
//               Delete Account
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Profile;




import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../utils/api";
import toast from "react-hot-toast";
import { FaUserEdit, FaUpload, FaTrash, FaLock, FaCalendarAlt } from "react-icons/fa";

const Profile = () => {
  const { user, changePassword, deleteAccount, updateProfile } = useAuth();

  // Tabs & form states
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Password management
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Editable profile fields
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    department: user?.department || "",
    designation: user?.designation || "",
    profileImage: user?.profileImage || "",
  });

  // Update profileData when user changes (e.g., after successful update)
  useEffect(() => {
    setProfileData({
      name: user?.name || "",
      phone: user?.phone || "",
      department: user?.department || "",
      designation: user?.designation || "",
      profileImage: user?.profileImage || "",
    });
  }, [user]);

  const fileInputRef = useRef(null);

  if (!user) return <div>Loading profile...</div>;

  // 🔐 Change password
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
    }
  };

  // 🗑️ Delete account
  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure you want to delete your account permanently?")) {
      await deleteAccount();
    }
  };

  // ☁️ Upload profile image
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

  // 🧾 Update profile
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await updateProfile(profileData);
    setLoading(false);
    if (result.success) {
      toast.success("Profile updated successfully");
      setEditMode(false);
    }
  };

  // Date formatting utility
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
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Teacher Profile</h1>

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

      {/* Profile Tab */}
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
                <span className="mt-2 inline-block bg-blue-100 text-blue-600 px-3 py-1 text-sm rounded-full capitalize">
                  {user.role}
                </span>
              </div>

              <div className="space-y-3 text-gray-700">
                <p><strong>Phone:</strong> {user.phone || "Not provided"}</p>
                <p><strong>Department:</strong> {user.department || "N/A"}</p>
                <p><strong>Designation:</strong> {user.designation || "N/A"}</p>
                <p><FaCalendarAlt className="inline mr-2 text-blue-500" /> <strong>Account Created At:</strong> {formatDate(user.createdAt)}</p>
                {user.lastLogin && (
                  <p><FaLock className="inline mr-2 text-green-500" /> <strong>Last Login:</strong> {formatDate(user.lastLogin)}</p>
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
                  <label className="block font-medium text-gray-700">Full Name</label>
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

                <div>
                  <label className="block font-medium text-gray-700">Department</label>
                  <input
                    type="text"
                    value={profileData.department}
                    onChange={(e) =>
                      setProfileData({ ...profileData, department: e.target.value })
                    }
                    className="border rounded w-full py-2 px-3"
                  />
                </div>

                <div>
                  <label className="block font-medium text-gray-700">Designation</label>
                  <input
                    type="text"
                    value={profileData.designation}
                    onChange={(e) =>
                      setProfileData({ ...profileData, designation: e.target.value })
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

      {/* Settings Tab */}
      {activeTab === "settings" && (
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-md max-w-lg">
            <h2 className="text-xl font-semibold mb-4">Change Password</h2>
            <form onSubmit={handleChangePassword}>
              <div className="space-y-4">
                <div>
                  <label className="block font-medium">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    className="border rounded w-full py-2 px-3"
                  />
                </div>

                <div>
                  <label className="block font-medium">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="border rounded w-full py-2 px-3"
                  />
                </div>

                <div>
                  <label className="block font-medium">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="border rounded w-full py-2 px-3"
                  />
                </div>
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
            <h2 className="text-xl font-semibold mb-4 text-red-600">Danger Zone</h2>
            <p className="text-gray-600 mb-4 text-sm">
              Deleting your account will permanently remove your data after 10 days.
              You can recover it within that period using the recovery link on the
              login page.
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

export default Profile;

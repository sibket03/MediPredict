import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService, authService } from '../services/api';
import PageHeader from '../components/PageHeader';
import { User, Upload, Save } from 'lucide-react';

const ProfileSettings = () => {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    age: user?.age ?? '',
    gender: user?.gender || 'Male',
    height_cm: user?.height_cm ?? '',
    weight_kg: user?.weight_kg ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        full_name: formData.full_name.trim(),
        phone: formData.phone.trim() || null,
        gender: formData.gender,
        age: formData.age !== '' ? parseInt(formData.age, 10) : null,
        height_cm: formData.height_cm !== '' ? parseFloat(formData.height_cm) : null,
        weight_kg: formData.weight_kg !== '' ? parseFloat(formData.weight_kg) : null,
      };
      const updated = await userService.updateProfile(payload);
      updateUserProfile(updated);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to update profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be smaller than 5 MB.', 'error');
      return;
    }
    const fData = new FormData();
    fData.append('file', file);
    setUploading(true);
    try {
      const res = await authService.uploadAvatar(fData);
      updateUserProfile({ ...user, profile_picture: res.profile_picture });
      showToast('Profile photo updated.', 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Failed to upload image.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={User}
        title="Profile Settings"
        subtitle="Manage your personal information, body metrics, and account photo"
      />

      <div className="app-card p-6 sm:p-8 rounded-2xl space-y-6">
        {/* Avatar Section */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="w-20 h-20 rounded-full bg-teal-600 text-white font-bold text-2xl flex items-center justify-center overflow-hidden flex-shrink-0">
            {user?.profile_picture ? (
              <img src={user.profile_picture} alt={user.full_name} className="w-full h-full object-cover" />
            ) : (
              (user?.full_name?.charAt(0) || 'U').toUpperCase()
            )}
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{user?.full_name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user?.email} • <span className="capitalize">{user?.role}</span>
            </p>
            <label className="btn-secondary text-xs py-1.5 px-3 cursor-pointer mt-1">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Uploading...' : 'Change Photo'}</span>
              <input type="file" onChange={handleAvatarUpload} accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading} />
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                required
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="form-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="form-label">Age</label>
              <input
                type="number"
                min="1"
                max="120"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="form-input tabular-nums"
              />
            </div>
            <div>
              <label className="form-label">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="form-select"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="form-label">Height (cm)</label>
              <input
                type="number"
                step="0.5"
                min="50"
                max="260"
                value={formData.height_cm}
                onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                className="form-input tabular-nums"
              />
            </div>
            <div>
              <label className="form-label">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min="10"
                max="350"
                value={formData.weight_kg}
                onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                className="form-input tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary px-6 py-2.5">
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSettings;

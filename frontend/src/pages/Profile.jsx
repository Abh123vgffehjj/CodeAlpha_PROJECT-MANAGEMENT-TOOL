import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword } from '../services/authService';
import Avatar from '../components/ui/Avatar';
import Spinner from '../components/ui/Spinner';
import { getErrorMessage } from '../utils/helpers';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm({
    defaultValues: { name: user?.name || '', avatar: user?.avatar || '' },
  });
  const passwordForm = useForm();

  const handleProfileUpdate = async (data) => {
    setSavingProfile(true);
    try {
      const { data: res } = await updateProfile(data);
      updateUser(res.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setSavingProfile(false);
  };

  const handlePasswordChange = async (data) => {
    if (data.newPassword !== data.confirmNew) {
      return toast.error('New passwords do not match');
    }
    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed!');
      passwordForm.reset();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setSavingPassword(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-gray-900">Profile Settings</h2>

      {/* Profile info card */}
      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <Avatar user={user} size="lg" />
          <div>
            <p className="font-semibold text-gray-900 text-lg">{user?.name}</p>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium capitalize">
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={profileForm.handleSubmit(handleProfileUpdate)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              {...profileForm.register('name', { required: 'Name is required' })}
              className="input-field"
            />
            {profileForm.formState.errors.name && (
              <p className="text-red-500 text-xs mt-1">{profileForm.formState.errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Avatar URL <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              {...profileForm.register('avatar')}
              className="input-field"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <button
            type="submit"
            className="btn-primary flex items-center gap-2"
            disabled={savingProfile}
          >
            {savingProfile && <Spinner size="sm" />}
            Save Profile
          </button>
        </form>
      </div>

      {/* Change password card */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-5">Change Password</h3>
        <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
            <input
              {...passwordForm.register('currentPassword', { required: 'Current password is required' })}
              type="password"
              className="input-field"
              placeholder="••••••••"
            />
            {passwordForm.formState.errors.currentPassword && (
              <p className="text-red-500 text-xs mt-1">
                {passwordForm.formState.errors.currentPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input
              {...passwordForm.register('newPassword', {
                required: 'New password is required',
                minLength: { value: 6, message: 'At least 6 characters' },
              })}
              type="password"
              className="input-field"
              placeholder="••••••••"
            />
            {passwordForm.formState.errors.newPassword && (
              <p className="text-red-500 text-xs mt-1">
                {passwordForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input
              {...passwordForm.register('confirmNew', { required: 'Please confirm' })}
              type="password"
              className="input-field"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="btn-primary flex items-center gap-2"
            disabled={savingPassword}
          >
            {savingPassword && <Spinner size="sm" />}
            Change Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;

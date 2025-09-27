import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { Moon, Sun, Globe, LogOut, User, Bell, Shield, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    emailNotifications: false,
    language: 'en'
  });

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    setSettings(prev => ({ ...prev, darkMode: newDarkMode }));
    document.documentElement.classList.toggle('dark');
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // TODO: Implement account deletion
      logout();
      navigate('/');
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your account preferences and app settings
          </p>
        </Card>

        {/* Account Settings */}
        <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="flex items-center space-x-3 mb-6">
            <User size={24} className="text-green-600 dark:text-green-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Account
            </h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Profile</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage your profile information
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate('/profile')}
                className="border-green-200 dark:border-gray-600 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
              >
                Edit Profile
              </Button>
            </div>

            <Separator className="bg-green-100 dark:bg-gray-800" />

            <div className="flex items-center justify-between py-3">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Account Type</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {user.isAnonymous ? 'Anonymous User' : 'Registered User'}
                </p>
              </div>
              {user.isAnonymous && (
                <Button
                  onClick={() => navigate('/register')}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                >
                  Create Account
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* App Settings */}
        <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="flex items-center space-x-3 mb-6">
            <Shield size={24} className="text-green-600 dark:text-green-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              App Settings
            </h2>
          </div>

          <div className="space-y-6">
            {/* Dark Mode */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {isDarkMode ? (
                  <Moon size={20} className="text-green-600 dark:text-green-400" />
                ) : (
                  <Sun size={20} className="text-green-600 dark:text-green-400" />
                )}
                <div>
                  <Label className="font-medium text-gray-900 dark:text-white">
                    Dark Mode
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Switch between light and dark themes
                  </p>
                </div>
              </div>
              <Switch
                checked={isDarkMode}
                onCheckedChange={toggleDarkMode}
                className="data-[state=checked]:bg-green-600"
              />
            </div>

            <Separator className="bg-green-100 dark:bg-gray-800" />

            {/* Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell size={20} className="text-green-600 dark:text-green-400" />
                <div>
                  <Label className="font-medium text-gray-900 dark:text-white">
                    Push Notifications
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Get notified about new posts and activities
                  </p>
                </div>
              </div>
              <Switch
                checked={settings.notifications}
                onCheckedChange={(checked) => handleSettingChange('notifications', checked)}
                className="data-[state=checked]:bg-green-600"
              />
            </div>

            <Separator className="bg-green-100 dark:bg-gray-800" />

            {/* Email Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell size={20} className="text-green-600 dark:text-green-400" />
                <div>
                  <Label className="font-medium text-gray-900 dark:text-white">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Receive updates via email
                  </p>
                </div>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                disabled={user.isAnonymous}
                className="data-[state=checked]:bg-green-600"
              />
            </div>

            <Separator className="bg-green-100 dark:bg-gray-800" />

            {/* Language */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Globe size={20} className="text-green-600 dark:text-green-400" />
                <div>
                  <Label className="font-medium text-gray-900 dark:text-white">
                    Language
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Currently: English (Arabic support coming soon)
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                disabled
                className="border-green-200 dark:border-gray-600 text-gray-400"
              >
                English
              </Button>
            </div>
          </div>
        </Card>

        {/* Account Actions */}
        <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Account Actions
          </h2>

          <div className="space-y-4">
            <Button
              variant="outline"
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <LogOut size={20} />
              <span>Sign Out</span>
            </Button>

            {!user.isAnonymous && (
              <Button
                variant="outline"
                onClick={handleDeleteAccount}
                className="w-full flex items-center justify-center space-x-2 border-red-300 dark:border-red-600 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 size={20} />
                <span>Delete Account</span>
              </Button>
            )}
          </div>
        </Card>

        {/* App Info */}
        <Card className="p-6 border border-green-100 dark:border-gray-800 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <div className="w-6 h-6 bg-gradient-to-br from-green-400 to-green-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">P</span>
            </div>
            <span className="font-bold text-green-600 dark:text-green-400">Palestine Voice</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Version 1.0.0 • Built with love for Palestine
          </p>
        </Card>
      </div>
    </div>
  );
};

export default SettingsPage;
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Users,
  UserPlus,
  FileDown,
  LogOut,
  Calendar,
  Search,
  UserCheck,
  Briefcase,
  TrendingUp,
  Image as ImageIcon,
  Check,
  Trash2,
  Clock,
  ShieldAlert,
  Download,
  UploadCloud,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { User, AttendanceRecord } from '../types';
import { DEFAULT_AVATARS } from '../initialData';
import { generateAttendancePDF } from '../utils/pdfGenerator';
import { getCloudinaryConfig, saveCloudinaryConfig, uploadToCloudinary } from '../lib/services';

interface AdminPanelProps {
  currentUser: User;
  users: User[];
  attendanceRecords: AttendanceRecord[];
  onAddUser: (username: string, password: string, displayName: string, imgUrl: string) => boolean;
  onDeleteUser: (userId: string) => void;
  onLogout: () => void;
  showToast: (title: string, msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export default function AdminPanel({
  currentUser,
  users,
  attendanceRecords,
  onAddUser,
  onDeleteUser,
  onLogout,
  showToast,
}: AdminPanelProps) {
  // Navigation Tabs for Admin Panel
  const [activeTab, setActiveTab] = useState<'roster' | 'reports'>('roster');

  // Input states for adding new user
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [avatarOption, setAvatarOption] = useState<'preset' | 'url' | 'upload'>('preset');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [uploadedBase64, setUploadedBase64] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // States for generating PDF Reports
  const [dailyReportDate, setDailyReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [individualUserId, setIndividualUserId] = useState('');

  // Search filter for lists
  const [searchTerm, setSearchTerm] = useState('');

  // Cloudinary configuration states
  const [cloudinaryCloud, setCloudinaryCloud] = useState('');
  const [cloudinaryPreset, setCloudinaryPreset] = useState('');
  const [cloudinarySaved, setCloudinarySaved] = useState(false);
  const [uploadingToCloudinary, setUploadingToCloudinary] = useState(false);
  const [cloudinaryUrl, setCloudinaryUrl] = useState('');
  const [showConfigGuide, setShowConfigGuide] = useState(false);

  // Load existing Cloudinary config on mount
  useEffect(() => {
    getCloudinaryConfig()
      .then((cfg) => {
        if (cfg) {
          setCloudinaryCloud(cfg.cloudName || '');
          setCloudinaryPreset(cfg.uploadPreset || '');
          if (cfg.cloudName && cfg.uploadPreset) {
            setCloudinarySaved(true);
          }
        }
      })
      .catch((err) => {
        console.error('Error loading config:', err);
      });
  }, []);

  // Save Cloudinary configure handler
  const handleSaveCloudinaryConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloudinaryCloud.trim() || !cloudinaryPreset.trim()) {
      showToast('Validation Error', 'Cloud Name and Upload Preset are required parameters.', 'warning');
      return;
    }

    try {
      await saveCloudinaryConfig({
        cloudName: cloudinaryCloud.trim(),
        uploadPreset: cloudinaryPreset.trim(),
      });
      setCloudinarySaved(true);
      showToast('Settings Saved', 'Cloudinary media configurations logged securely in Firestore.', 'success');
    } catch (err) {
      console.error('Save config error:', err);
      showToast('Firestore Error', 'Failed to store system config in Firestore.', 'error');
    }
  };

  // Reset/configure new Cloudinary credentials
  const handleEditConfig = () => {
    setCloudinarySaved(false);
  };

  // Handle image upload with automated server-less Cloudinary uploading
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('File Too Large', 'Please upload a image file smaller than 2MB.', 'warning');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        setUploadedBase64(base64Data);

        // Auto trigger Cloudinary if configured and active
        if (cloudinaryCloud.trim() && cloudinaryPreset.trim()) {
          setUploadingToCloudinary(true);
          showToast('Storage Routing', 'Uploading employee profile photo stream to Cloudinary cloud storage...', 'info');

          try {
            const uploadedUrl = await uploadToCloudinary(base64Data, {
              cloudName: cloudinaryCloud.trim(),
              uploadPreset: cloudinaryPreset.trim(),
            });
            setCloudinaryUrl(uploadedUrl);
            showToast('Hosting Success', 'Media successfully hosted on custom Cloudinary library.', 'success');
          } catch (err: any) {
            console.error('Uploading error:', err);
            showToast(
              'Upload Failed',
              'Cloudinary rejected file or credentials. Reverting to persistent memory cache.',
              'warning'
            );
          } finally {
            setUploadingToCloudinary(false);
          }
        } else {
          showToast(
            'Ready (Local Cached)',
            'Media loaded securely. Note: Setup Cloudinary configuration below to utilize live Cloudinary CDN storage!',
            'info'
          );
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Handler for New User
  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newUsername.trim() || !newPassword.trim() || !newDisplayName.trim()) {
      showToast('Validation Failed', 'Please provide valid credentials and details for the user.', 'error');
      return;
    }

    // Determine target avatar image URL
    let targetImg = DEFAULT_AVATARS[selectedPresetIndex];
    if (avatarOption === 'url') {
      targetImg = customAvatarUrl.trim() || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';
    } else if (avatarOption === 'upload') {
      targetImg = cloudinaryUrl || uploadedBase64 || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';
    }

    const success = onAddUser(
      newUsername.trim().toLowerCase(),
      newPassword.trim(),
      newDisplayName.trim(),
      targetImg
    );

    if (success) {
      // Clear inputs
      setNewUsername('');
      setNewPassword('');
      setNewDisplayName('');
      setCustomAvatarUrl('');
      setUploadedBase64('');
      setCloudinaryUrl('');
      setSelectedPresetIndex(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Metric computations
  const totalEmployees = users.filter((u) => u.role === 'employee').length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecords = attendanceRecords.filter((r) => r.date === todayStr);
  const checkedInCount = todayRecords.filter((r) => r.status === 'In Office').length;
  const checkedOutCount = todayRecords.filter((r) => r.status === 'Checked Out').length;

  // Filter users list based on name search
  const filteredUsers = users.filter(
    (u) =>
      u.role === 'employee' &&
      (u.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.username.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // PDF Download Trigger Functions
  const downloadDailyReport = () => {
    const dayRecords = attendanceRecords.filter((r) => r.date === dailyReportDate);
    if (dayRecords.length === 0) {
      showToast('No Data', `Zero attendance stamps registered for date: ${dailyReportDate}`, 'warning');
      return;
    }
    generateAttendancePDF(dayRecords, 'Daily', { dateLabel: dailyReportDate });
    showToast('Success', 'Daily Attendance Report PDF compiled and downloaded.', 'success');
  };

  const downloadCustomReport = () => {
    if (!customStart || !customEnd) {
      showToast('Validation Error', 'Please choose both start and end timeline dates.', 'error');
      return;
    }
    const rangeRecords = attendanceRecords.filter((r) => r.date >= customStart && r.date <= customEnd);
    if (rangeRecords.length === 0) {
      showToast('No Data', `Zero stamp records logged between: ${customStart} and ${customEnd}`, 'warning');
      return;
    }
    generateAttendancePDF(rangeRecords, 'Custom Range', { startDate: customStart, endDate: customEnd });
    showToast('Success', 'Custom Window Attendance PDF compiled and downloaded.', 'success');
  };

  const downloadIndividualReport = () => {
    if (!individualUserId) {
      showToast('Validation Error', 'Please select an employee profile first.', 'error');
      return;
    }
    const matchUser = users.find((u) => u.id === individualUserId);
    if (!matchUser) return;

    const singleRecords = attendanceRecords.filter((r) => r.userId === individualUserId);
    if (singleRecords.length === 0) {
      showToast('No Data', `Employee ${matchUser.displayName} has no check-in stamps on file.`, 'warning');
      return;
    }
    generateAttendancePDF(singleRecords, 'Individual', {
      employeeName: `${matchUser.displayName} (@${matchUser.username})`,
    });
    showToast('Success', `Employee extraction files downloaded for ${matchUser.displayName}.`, 'success');
  };

  const downloadAllRecords = () => {
    if (attendanceRecords.length === 0) {
      showToast('No Data', 'The database has zero active check-ins or records.', 'warning');
      return;
    }
    generateAttendancePDF(attendanceRecords, 'Full History');
    showToast('Success', 'Main Audit trail backup generated and downloaded.', 'success');
  };

  return (
    <div id="admin-panel-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col p-4 md:p-8 font-sans justify-between">
      
      {/* Top Header Navbar */}
      <header id="admin-header" className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row justify-between items-center bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80 backdrop-blur-md mb-8 gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <Briefcase className="h-6 w-6 text-white" />
          </div>
          <div className="text-left">
            <h1 className="text-xl font-bold font-display tracking-tight text-white flex items-center gap-2">
              SyncPass Admin Hub <span className="text-[10px] bg-indigo-500/15 text-indigo-400 font-mono tracking-widest px-2.5 py-0.5 rounded-full border border-indigo-500/30">SECURE SHELL</span>
            </h1>
            <p className="text-xs text-slate-400">Total control system utilizing Cloud Firestore & Cloudinary CDN</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 bg-slate-800/40 px-3.5 py-1.5 rounded-lg border border-slate-800">
            <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse"></span>
            <span className="text-xs text-slate-300 font-mono">{currentUser.displayName}</span>
          </div>

          <button
            id="admin-logout-btn"
            onClick={onLogout}
            className="p-3 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-500/30 rounded-xl transition-all duration-200 shadow-xl flex items-center gap-2 text-xs cursor-pointer"
            title="Exit System admin"
          >
            <LogOut className="h-4 w-4" />
            <span>Close Console</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main id="admin-main" className="max-w-7xl mx-auto w-full flex-1 flex flex-col gap-8 mb-8">
        
        {/* Statistics Cards Row */}
        <section id="admin-metrics-row" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Metric 1 */}
          <div className="bg-slate-900/30 rounded-2xl border border-slate-800/80 p-5 flex items-center justify-between shadow-lg">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block">Total Roster</span>
              <span className="text-3xl font-bold text-white mt-1 block font-display">{totalEmployees}</span>
              <span className="text-[10px] text-slate-500 mt-1 block">Registered Users</span>
            </div>
            <div className="h-10 w-10 bg-slate-800/80 rounded-xl flex items-center justify-center text-indigo-400">
              <Users className="h-5 w-5" />
            </div>
          </div>

          {/* Metric 2 */}
          <div className="bg-slate-900/30 rounded-2xl border border-slate-800/80 p-5 flex items-center justify-between shadow-lg">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block">In Office Now</span>
              <span className="text-3xl font-bold text-emerald-400 mt-1 block font-display">{checkedInCount}</span>
              <span className="text-[10px] text-emerald-500 mt-1 block">Active shifts</span>
            </div>
            <div className="h-10 w-10 bg-emerald-950/40 rounded-xl flex items-center justify-center text-emerald-400">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>

          {/* Metric 3 */}
          <div className="bg-slate-900/30 rounded-2xl border border-slate-800/80 p-5 flex items-center justify-between shadow-lg">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block">Completed Shifts</span>
              <span className="text-3xl font-bold text-blue-400 mt-1 block font-display">{checkedOutCount}</span>
              <span className="text-[10px] text-slate-500 mt-1 block">Tap-outs today</span>
            </div>
            <div className="h-10 w-10 bg-blue-950/40 rounded-xl flex items-center justify-center text-blue-400">
              <Clock className="h-5 w-5" />
            </div>
          </div>

          {/* Metric 4 */}
          <div className="bg-slate-900/30 rounded-2xl border border-slate-800/80 p-5 flex items-center justify-between shadow-lg">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block">Ecosystem DB</span>
              <span className="text-md font-bold text-slate-100 mt-1 block font-mono">FIRESTORE</span>
              <span className="text-[10px] text-indigo-400 mt-1 block font-mono uppercase tracking-widest">REAL-TIME ACTIVE</span>
            </div>
            <div className="h-10 w-10 bg-indigo-950/30 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-900/30">
              <DatabaseIcon className="h-4.5 w-4.5" />
            </div>
          </div>
        </section>

        {/* Navigation Tabs bar */}
        <section id="tab-nav-section" className="flex border-b border-slate-800 gap-6">
          <button
            id="tab-roster-btn"
            onClick={() => setActiveTab('roster')}
            className={`pb-3.5 text-sm font-semibold tracking-wide transition-colors relative cursor-pointer ${
              activeTab === 'roster' ? 'text-indigo-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Roster & Account Creation
            {activeTab === 'roster' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full"></span>
            )}
          </button>
          <button
            id="tab-reports-btn"
            onClick={() => setActiveTab('reports')}
            className={`pb-3.5 text-sm font-semibold tracking-wide transition-colors relative cursor-pointer ${
              activeTab === 'reports' ? 'text-indigo-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            PDF Report Exporting Engine
            {activeTab === 'reports' && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-full"></span>
            )}
          </button>
        </section>

        {/* Tab Content Panels */}
        <div id="tab-panels-wrapper">
          
          {/* TAB 1: ROSTER & USER CREATION */}
          {activeTab === 'roster' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left column: Account Creator Form & Cloudinary settings */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                
                {/* Account Creator Form */}
                <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-6 text-left">
                  <h3 className="text-md font-bold text-white flex items-center gap-2 mb-1">
                    <UserPlus className="h-5 w-5 text-indigo-400" /> Administrative User Builder
                  </h3>
                  <p className="text-xs text-slate-400 mb-6 font-sans">Submit new credentials. Account data syncs instantly onto Firestore database.</p>

                  <form onSubmit={handleCreateUserSubmit} className="space-y-4">
                    
                    {/* Display Name Input */}
                    <div>
                      <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Full Employee Name</label>
                      <input
                        id="input-display"
                        type="text"
                        required
                        placeholder="e.g. Richard Hendricks"
                        value={newDisplayName}
                        onChange={(e) => setNewDisplayName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder-slate-600 font-sans"
                      />
                    </div>

                    {/* Username and Password Only, as specifically requested */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Username</label>
                        <input
                          id="input-username"
                          type="text"
                          required
                          placeholder="richard"
                          value={newUsername}
                          onChange={(e) => setNewUsername(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder-slate-600 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1.5">Password</label>
                        <input
                          id="input-password"
                          type="password"
                          required
                          placeholder="pass123"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder-slate-600 font-mono"
                        />
                      </div>
                    </div>

                    {/* Avatar Picker Choice Section */}
                    <div>
                      <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-2.5">Avatar / Employee Media Profile</label>
                      
                      <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-950/80 rounded-xl border border-slate-800 text-center mb-4 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setAvatarOption('preset')}
                          className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                            avatarOption === 'preset' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Presets
                        </button>
                        <button
                          type="button"
                          onClick={() => setAvatarOption('url')}
                          className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                            avatarOption === 'url' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Web Link
                        </button>
                        <button
                          type="button"
                          onClick={() => setAvatarOption('upload')}
                          className={`py-1.5 rounded-lg transition-colors cursor-pointer ${
                            avatarOption === 'upload' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          Upload
                        </button>
                      </div>

                      {/* Presets visual list */}
                      {avatarOption === 'preset' && (
                        <div className="flex items-center gap-3 py-1">
                          {DEFAULT_AVATARS.map((url, idx) => (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => setSelectedPresetIndex(idx)}
                              className={`relative h-11 w-11 rounded-xl overflow-hidden border-2 transition-transform cursor-pointer hover:scale-105 ${
                                selectedPresetIndex === idx ? 'border-indigo-500 scale-105' : 'border-transparent'
                              }`}
                            >
                              <img src={url} alt="preset" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                              {selectedPresetIndex === idx && (
                                <div className="absolute inset-0 bg-indigo-600/30 flex items-center justify-center">
                                  <Check className="h-4.5 w-4.5 text-white stroke-[3px]" />
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Web Link Input */}
                      {avatarOption === 'url' && (
                        <div>
                          <input
                            type="url"
                            placeholder="https://images.unsplash.com/photo-..."
                            value={customAvatarUrl}
                            onChange={(e) => setCustomAvatarUrl(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder-slate-600 font-sans"
                          />
                        </div>
                      )}

                      {/* File Upload Area */}
                      {avatarOption === 'upload' && (
                        <div className="space-y-3">
                          <div
                            onClick={() => {
                              if (!uploadingToCloudinary) {
                                fileInputRef.current?.click();
                              }
                            }}
                            className={`border border-dashed p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${
                              uploadingToCloudinary
                                ? 'border-yellow-500/50 bg-yellow-950/10 cursor-wait'
                                : (cloudinaryUrl
                                    ? 'border-emerald-500 bg-emerald-950/5 hover:bg-emerald-950/20'
                                    : 'border-slate-800 hover:border-indigo-500/60 bg-slate-950/40 hover:bg-slate-950/80')
                            }`}
                          >
                            {uploadingToCloudinary ? (
                              <div className="relative h-10 w-10 flex items-center justify-center">
                                <div className="h-8 w-8 border-2 border-yellow-500/25 border-t-yellow-500 rounded-full animate-spin"></div>
                              </div>
                            ) : cloudinaryUrl ? (
                              <img
                                src={cloudinaryUrl}
                                alt="Cloudinary Hosted"
                                className="h-10 w-10 rounded-lg object-cover border border-emerald-500"
                                referrerPolicy="no-referrer"
                              />
                            ) : uploadedBase64 ? (
                              <img
                                src={uploadedBase64}
                                alt="Local Preview"
                                className="h-10 w-10 rounded-lg object-cover border border-slate-700"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <UploadCloud className="h-6 w-6 text-slate-500" />
                            )}
                            
                            <span className="text-xs font-semibold text-slate-300 text-center">
                              {uploadingToCloudinary
                                ? 'Streaming to Cloudinary...'
                                : cloudinaryUrl
                                ? 'Hosted on Cloudinary!'
                                : uploadedBase64
                                ? 'Cached Local Photo Image'
                                : 'Select or Drag Employee File'}
                            </span>
                            <span className="text-[10px] text-slate-500">Supports PNG, JPG (Max 2MB)</span>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileChange}
                            disabled={uploadingToCloudinary}
                            className="hidden"
                          />
                        </div>
                      )}
                    </div>

                    {/* Create Button */}
                    <button
                      id="btn-submit-user"
                      type="submit"
                      disabled={uploadingToCloudinary}
                      className={`w-full py-3 px-5 text-white font-semibold text-sm rounded-xl transition-all duration-150 active:scale-[0.99] cursor-pointer shadow-lg ${
                        uploadingToCloudinary
                          ? 'bg-slate-800 cursor-not-allowed text-slate-500'
                          : 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/20'
                      }`}
                    >
                      {uploadingToCloudinary ? 'WAITING FOR CLOUDINARY...' : 'REGISTER EMPLOYEE'}
                    </button>
                  </form>
                </div>

                {/* Cloudinary Integration Settings Card */}
                <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-6 text-left">
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Settings className="h-4 w-4 text-indigo-400" /> Cloudinary Media Config
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowConfigGuide(!showConfigGuide)}
                      className="text-slate-400 hover:text-indigo-400 p-1 rounded transition-colors text-xs flex items-center gap-1 font-mono cursor-pointer"
                      title="Setup instructions"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>{showConfigGuide ? 'Hide Guide' : 'Guide'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">Assign your Cloudinary credentials here. Images uploaded above will stream directly onto your Cloudinary CDN!</p>

                  {showConfigGuide && (
                    <div className="mb-4 p-3 bg-indigo-950/25 border border-indigo-900/30 rounded-xl space-y-1.5 text-slate-300 leading-normal text-[10.5px] font-sans">
                      <p className="font-semibold text-white">How to connect Cloudinary:</p>
                      <p>1. Open your <strong className="text-indigo-300">Cloudinary Console</strong> dashboard.</p>
                      <p>2. Copy your <strong className="text-white">Cloud Name</strong> to the field below.</p>
                      <p>3. Go to <strong className="text-white">Settings &gt; Upload</strong>, find <strong className="text-white">Upload Presets</strong>.</p>
                      <p>4. Add or copy an <strong className="text-indigo-300">Unsigned Upload Preset</strong> and paste it below.</p>
                    </div>
                  )}

                  {cloudinarySaved ? (
                    <div className="p-4 bg-emerald-950/20 rounded-xl border border-emerald-500/30 flex justify-between items-center">
                      <div className="text-left">
                        <span className="text-xs text-emerald-400 font-bold block flex items-center gap-1.5 font-mono uppercase tracking-widest">
                          <Check className="h-4 w-4 text-emerald-400 stroke-[3px]" /> Active Cloudinary Presets
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1 font-mono">
                          Cloud: {cloudinaryCloud.substring(0, 10)}... (Safe Lock)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleEditConfig}
                        className="text-xs bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Modify
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSaveCloudinaryConfig} className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1 font-bold">Cloud Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. dxyz123"
                            value={cloudinaryCloud}
                            onChange={(e) => setCloudinaryCloud(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono text-white placeholder-slate-700"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-1 font-bold">Upload Preset</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. preset_unsigned"
                            value={cloudinaryPreset}
                            onChange={(e) => setCloudinaryPreset(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono text-white placeholder-slate-700"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white text-xs rounded-lg font-mono tracking-wide border border-slate-800 hover:border-slate-700 transition-all cursor-pointer font-semibold uppercase"
                      >
                        SUBMIT CLOUDINARY SECURE PORT
                      </button>
                    </form>
                  )}
                </div>

              </div>

              {/* Roster Database Inspector (Right 7 Columns) */}
              <div className="lg:col-span-7 bg-slate-900/30 border border-slate-800/80 rounded-2xl p-6 text-left flex flex-col h-full min-h-[500px]">
                
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/60 pb-5 mb-5 select-none">
                  <div>
                    <h3 className="text-md font-bold text-white flex items-center gap-2">
                      <Users className="h-5 w-5 text-indigo-400" /> Registered System Roster
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 font-sans">Verify passwords, delete test profiles, view real-time sync states.</p>
                  </div>

                  {/* Search box */}
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Search accounts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 placeholder-slate-600 font-sans"
                    />
                  </div>
                </div>

                {/* Employees list */}
                <div className="space-y-3 overflow-y-auto max-h-[480px] flex-1 pr-1">
                  {filteredUsers.length === 0 ? (
                    <div className="text-center py-16 text-slate-500 select-none">
                      <Users className="mx-auto h-12 w-12 text-slate-700 mb-2" />
                      <p className="text-sm font-semibold">No employees matched query</p>
                      <p className="text-xs text-slate-600 mt-1">Add a new record file utilizing the builder card.</p>
                    </div>
                  ) : (
                    filteredUsers.map((user) => (
                      <div
                        key={user.id}
                        id={`roster-user-${user.id}`}
                        className="p-3 bg-slate-950/40 border border-slate-800/85 rounded-xl flex items-center justify-between gap-4 transition-all duration-150 hover:bg-slate-950/80"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={user.imageUrl}
                            alt={user.displayName}
                            className="h-10 w-10 rounded-lg object-cover border border-slate-800"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <span className="font-bold text-slate-200 text-sm font-sans">{user.displayName}</span>
                            <div className="flex items-center gap-2 mt-0.5 font-mono text-[10px] text-slate-400">
                              <span className="text-indigo-400">@{user.username}</span>
                              <span className="text-slate-700">•</span>
                              <span>Psw: {user.password}</span>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <button
                            id={`btn-delete-${user.id}`}
                            onClick={() => {
                              // Custom floating UI confirm simulation or direct alert
                              if (window.confirm(`Are you sure you want to delete employee: ${user.displayName}?`)) {
                                onDeleteUser(user.id);
                              }
                            }}
                            className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all duration-150 cursor-pointer"
                            title="Purge profile"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/60 bg-indigo-500/5 p-3 rounded-lg flex items-start gap-2.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-indigo-400 shrink-0 mt-0.5" />
                  <span className="text-[10px] text-indigo-300 leading-relaxed font-sans">
                    Deletion of any employee profile instantly locks out their active session and safely deletes associated cloud registers.
                  </span>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: REPORTS PDF ENGINE */}
          {activeTab === 'reports' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch select-none text-left">
              
              {/* Daily and Custom Date Range Exports (Card 1) */}
              <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-md font-bold text-white flex items-center gap-2 mb-1.5">
                    <Calendar className="h-5 w-5 text-indigo-400" /> Date-Centric PDF Reports
                  </h3>
                  <p className="text-xs text-slate-400 mb-6 font-sans">Compile detailed user records and download instantly as compliance ready PDFs.</p>

                  <div className="space-y-6">
                    {/* Daily section */}
                    <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80">
                      <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-2 font-bold focus:shadow-sm">1. Daily Report Compiler</label>
                      <div className="flex gap-3">
                        <input
                          id="report-daily-date"
                          type="date"
                          value={dailyReportDate}
                          onChange={(e) => setDailyReportDate(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono text-white"
                        />
                        <button
                          id="btn-dl-daily"
                          onClick={downloadDailyReport}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition-all cursor-pointer hover:shadow-lg active:scale-[0.98]"
                        >
                          <FileDown className="h-4 w-4" /> Download
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-2 font-sans">Downloads timestamp logs for all active checked-in users on your target date.</p>
                    </div>

                    {/* Custom Date Window */}
                    <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80">
                      <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-2 font-bold text-slate-300">2. Custom Range Report Compiler</label>
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <span className="block text-[10px] text-slate-500 mb-1 font-mono uppercase font-bold tracking-wider">Start Date</span>
                          <input
                            id="report-start-date"
                            type="date"
                            value={customStart}
                            onChange={(e) => setCustomStart(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono text-white"
                          />
                        </div>
                        <div>
                          <span className="block text-[10px] text-slate-500 mb-1 font-mono uppercase font-bold tracking-wider">End Date</span>
                          <input
                            id="report-end-date"
                            type="date"
                            value={customEnd}
                            onChange={(e) => setCustomEnd(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-mono text-white"
                          />
                        </div>
                      </div>

                      <button
                        id="btn-dl-custom"
                        onClick={downloadCustomReport}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-lg active:scale-[0.98]"
                      >
                        <FileDown className="h-4 w-4" /> Compile & Download Window Report
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 mt-6 pt-4 border-t border-slate-800/60 font-mono">
                  CUSTOM DATE RANGES EXTRACT CORRESPONDING TIMESTAMPS FROM THE FIRESTORE LOGS.
                </div>
              </div>

              {/* Individual Queries and Master Log exports (Card 2) */}
              <div className="bg-slate-900/10 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-md font-bold text-white flex items-center gap-2 mb-1.5 font-display">
                    <Users className="h-5 w-5 text-indigo-400" /> Profiling & Full System Trace
                  </h3>
                  <p className="text-xs text-slate-400 mb-6 font-sans flex items-center">Extract individual records regarding isolated employees, or command a master database dump.</p>

                  <div className="space-y-6">
                    {/* Individual employee report */}
                    <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/80">
                      <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-2 font-bold text-slate-300">3. Individual Employee History</label>
                      <div className="flex gap-3">
                        <select
                          id="report-user-select"
                          value={individualUserId}
                          onChange={(e) => setIndividualUserId(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200 font-sans"
                        >
                          <option value="">Select an employee...</option>
                          {users
                            .filter((u) => u.role === 'employee')
                            .map((usr) => (
                              <option key={usr.id} value={usr.id}>
                                {usr.displayName} (@{usr.username})
                              </option>
                            ))}
                        </select>
                        <button
                          id="btn-dl-individual"
                          onClick={downloadIndividualReport}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition-all cursor-pointer hover:shadow-lg active:scale-[0.98]"
                        >
                          <FileDown className="h-4 w-4" /> Extract
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-2 font-sans">Downloads exclusive logs and metrics allocated to the chosen employee.</p>
                    </div>

                    {/* Master Export section */}
                    <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-850/80 bg-gradient-to-br from-indigo-950/10 to-indigo-950/0 flex flex-col gap-3">
                      <div>
                        <span className="block text-xs font-mono text-slate-400 uppercase tracking-widest mb-1 font-bold">4. Complete Database Trace</span>
                        <p className="text-[10px] text-slate-500">Retrieves and prints every recorded action, check-in, check-out timestamp, and duration of all employees across all dates.</p>
                      </div>
                      <button
                        id="btn-dl-all-records"
                        onClick={downloadAllRecords}
                        className="w-full py-3 bg-gradient-to-r from-violet-650 to-indigo-700 hover:from-violet-600 hover:to-indigo-600 text-white font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-950/30"
                      >
                        <Download className="h-4.5 w-4.5" /> EXPORT FULL SYSTEM REGISTER (PDF)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 mt-6 pt-4 border-t border-slate-800/60 font-mono text-center">
                  AUDITED TRACKING INTEGRATION STAMP
                </div>
              </div>

            </div>
          )}

        </div>

      </main>
    </div>
  );
}

// Minimal placeholder Database icon to support visual grid without errors
function DatabaseIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19A9 3 0 0 0 21 19V5" />
      <path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  );
}

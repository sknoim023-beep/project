import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../AuthContext';
import { useState, useEffect, FormEvent, ReactNode, ChangeEvent } from 'react';
import { 
  Users, 
  UserCheck, 
  Calendar, 
  CreditCard, 
  TrendingUp, 
  LogOut, 
  Plus, 
  Search,
  BookOpen,
  LayoutDashboard,
  ClipboardList,
  FileText,
  Menu,
  X,
  Settings,
  Wallet,
  CheckCircle,
  Clock,
  Lock,
  Printer,
  Download,
  GraduationCap,
  Upload,
  Sparkles,
  Bot,
  Heart,
  User,
  UserPlus,
  Check
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  Legend
} from 'recharts';

// --- Components ---

const SidebarLink = ({ to, icon: Icon, label, onClick }: { to: string, icon: any, label: string, onClick?: () => void }) => (
  <Link 
    to={to} 
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 rounded-xl transition-all duration-200 group"
  >
    <Icon size={20} className="group-hover:scale-110 transition-transform" />
    <span className="font-medium">{label}</span>
  </Link>
);

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [logo, setLogo] = useState<string | null>(null);

  useEffect(() => {
    const fetchLogo = async () => {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.school_logo) setLogo(data.school_logo);
    };
    fetchLogo();
  }, []);

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-2">
              {logo ? (
                <img src={logo} alt="Logo" className="w-10 h-10 rounded-lg object-cover shadow-lg shadow-emerald-200" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                  <GraduationCap size={24} />
                </div>
              )}
              <div className="hidden md:block">
                <span className="block font-bold text-gray-900 leading-none">Ayesha Siddiqa</span>
                <span className="block text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Girls Madrasah</span>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-sm text-gray-500 mr-4">
              Logged in as <span className="font-semibold text-emerald-600 capitalize">{user?.role}</span>
            </div>
            <button 
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-500 p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              <SidebarLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={() => setIsOpen(false)} />
              {user?.role === 'principal' && (
                <>
                  <SidebarLink to="/students" icon={Users} label="Students" onClick={() => setIsOpen(false)} />
                  <SidebarLink to="/teachers" icon={UserCheck} label="Teachers" onClick={() => setIsOpen(false)} />
                  <SidebarLink to="/donations" icon={CreditCard} label="Donations" onClick={() => setIsOpen(false)} />
                  <SidebarLink to="/expenses" icon={TrendingUp} label="Expenses" onClick={() => setIsOpen(false)} />
                  <SidebarLink to="/fees" icon={Wallet} label="Billing" onClick={() => setIsOpen(false)} />
                  <SidebarLink to="/settings" icon={Settings} label="Settings" onClick={() => setIsOpen(false)} />
                </>
              )}
              <SidebarLink to="/attendance" icon={ClipboardList} label="Attendance" onClick={() => setIsOpen(false)} />
              <SidebarLink to="/schedule" icon={Calendar} label="Schedule" onClick={() => setIsOpen(false)} />
              <SidebarLink to="/classes" icon={BookOpen} label="Classes" onClick={() => setIsOpen(false)} />
              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 font-medium hover:bg-red-50 rounded-xl transition-all"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Pages ---

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLogo = async () => {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.school_logo) setLogo(data.school_logo);
    };
    fetchLogo();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-emerald-100"
      >
        <div className="text-center mb-8">
          {logo ? (
            <img src={logo} alt="Logo" className="w-20 h-20 rounded-3xl object-cover shadow-2xl shadow-emerald-200 mx-auto mb-4" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-emerald-200 mx-auto mb-4">
              <GraduationCap size={40} />
            </div>
          )}
          <h1 className="text-2xl font-bold text-gray-900">Ayesha Siddiqa</h1>
          <p className="text-emerald-600 font-bold text-sm uppercase tracking-widest">Girls Madrasah Portal</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your username"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your password"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button 
            type="submit"
            className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
          >
            Sign In
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2 text-center">
          <button 
            onClick={() => setIsForgotModalOpen(true)}
            className="text-sm text-emerald-600 hover:underline font-medium"
          >
            Forgot Password?
          </button>
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <span>Don't have an account?</span>
            <button 
              onClick={() => setIsRegisterModalOpen(true)}
              className="text-emerald-600 hover:underline font-bold"
            >
              Create Account
            </button>
          </div>
        </div>
      </motion.div>

      {isForgotModalOpen && <ForgotPasswordModal onClose={() => setIsForgotModalOpen(false)} />}
      {isRegisterModalOpen && <RegisterModal onClose={() => setIsRegisterModalOpen(false)} />}
    </div>
  );
};

const RegisterModal = ({ onClose }: { onClose: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/register/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        onClose();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to submit registration request');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-500">Provide your Admission No or Teacher ID to request an account.</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">User ID (Admission No / Teacher ID)</label>
            <input 
              type="text" 
              required 
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. ADM-2024-0001"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
            <input 
              type="password" 
              required 
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Submitting...' : 'Request Account'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const ForgotPasswordModal = ({ onClose }: { onClose: () => void }) => {
  const [step, setStep] = useState(1); // 1: ID, 2: OTP, 3: New Password
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);

  useEffect(() => {
    let interval: any;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleRequestOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError('');
    setDemoOtp(null);
    try {
      const res = await fetch('/api/forgot-password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (data.success) {
        setMaskedPhone(data.maskedPhone);
        setStep(2);
        setResendTimer(60); // 60 seconds cooldown
        setDemoOtp(data.otp);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to request OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/forgot-password/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, otp }),
      });
      const data = await res.json();
      if (data.success) {
        setStep(3);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to verify OTP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/forgot-password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, otp, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Password reset successfully! Please login with your new password.');
        onClose();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Reset Password</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>

        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <p className="text-sm text-gray-500">Enter your Admission No or Teacher ID to receive an OTP.</p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User ID (Admission No / Teacher ID)</label>
              <input 
                type="text" 
                required 
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. ADM-2024-0001"
              />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Sending...' : 'Request OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-gray-500">Enter the 6-digit OTP sent to your registered mobile number ending in {maskedPhone.slice(-4)}.</p>
            
            {demoOtp && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-1">Demo Mode: Simulated SMS</p>
                <p className="text-2xl font-mono font-bold text-emerald-700">{demoOtp}</p>
                <p className="text-[10px] text-emerald-500 mt-1">In a real system, this would be sent via SMS.</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">OTP</label>
              <input 
                type="text" 
                required 
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 text-center text-2xl tracking-widest font-bold"
                placeholder="000000"
              />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <div className="flex flex-col gap-2">
              <button 
                type="button"
                disabled={isLoading || resendTimer > 0}
                onClick={() => handleRequestOtp()}
                className="w-full text-sm text-emerald-600 font-medium hover:underline disabled:text-gray-400 disabled:no-underline"
              >
                {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
              </button>
              <button 
                type="button"
                onClick={() => setStep(1)}
                className="w-full text-sm text-gray-500 hover:underline"
              >
                Back
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-sm text-gray-500">Verification successful. Please enter your new password.</p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input 
                type="password" 
                required 
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input 
                type="password" 
                required 
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, teachers: 0, donations: 0, expenses: 0 });
  const [chartData, setChartData] = useState<any[]>([]);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);

  const generateAiInsights = async () => {
    setIsAiLoading(true);
    setIsAiModalOpen(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `As an AI School Administrator for Ayesha Siddiqa Girls Madrasah, analyze the following data and provide 3 key insights and 2 recommendations for improvement.
      Data:
      - Total Students: ${stats.students}
      - Total Teachers: ${stats.teachers}
      - Total Donations: ₹${stats.donations}
      - Total Expenses: ₹${stats.expenses}
      
      Format the response in clear bullet points with bold headers.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      setAiResponse(response.text || 'Unable to generate insights at this time.');
    } catch (err) {
      setAiResponse('Error connecting to AI service. Please check your API key.');
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sRes, tRes, rRes] = await Promise.all([
          fetch('/api/students'),
          fetch('/api/teachers'),
          fetch('/api/reports/financial')
        ]);
        
        if (!sRes.ok || !tRes.ok || !rRes.ok) {
          throw new Error('Failed to fetch dashboard data');
        }

        const students = await sRes.json();
        const teachers = await tRes.json();
        const reports = await rRes.json();

        const totalDonations = reports.donations.reduce((acc: number, d: any) => acc + d.amount, 0);
        const totalExpenses = reports.expenses.reduce((acc: number, e: any) => acc + e.amount, 0);

        setStats({
          students: students.length,
          teachers: teachers.length,
          donations: totalDonations,
          expenses: totalExpenses
        });

        // Group by month for chart
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const data = months.map(m => ({ name: m, donations: 0, expenses: 0 }));
        
        reports.donations.forEach((d: any) => {
          const month = new Date(d.date).getMonth();
          data[month].donations += d.amount;
        });
        reports.expenses.forEach((e: any) => {
          const month = new Date(e.date).getMonth();
          data[month].expenses += e.amount;
        });
        setChartData(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back, {user?.username}!</p>
        </div>
        <div className="flex gap-2">
          {user?.role === 'principal' && (
            <button 
              onClick={() => setIsCreateUserModalOpen(true)}
              className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors font-bold shadow-lg shadow-emerald-200"
            >
              <UserPlus size={18} />
              Create User
            </button>
          )}
          <button 
            onClick={generateAiInsights}
            className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl hover:bg-emerald-100 transition-colors font-bold border border-emerald-100"
          >
            <Sparkles size={18} />
            AI Insights
          </button>
          <div className="px-4 py-2 bg-white border border-gray-100 rounded-xl shadow-sm flex items-center gap-2">
            <Calendar size={18} className="text-emerald-600" />
            <span className="text-sm font-medium">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: stats.students, icon: Users, color: 'bg-blue-500' },
          { label: 'Total Teachers', value: stats.teachers, icon: UserCheck, color: 'bg-purple-500' },
          { label: 'Total Donations', value: `₹${stats.donations.toLocaleString()}`, icon: CreditCard, color: 'bg-emerald-500' },
          { label: 'Total Expenses', value: `₹${stats.expenses.toLocaleString()}`, icon: TrendingUp, color: 'bg-red-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4"
          >
            <div className={`${stat.color} p-4 rounded-2xl text-white`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Financial Overview</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="donations" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Monthly Comparison</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.slice(-6)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f9fafb' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" />
                <Bar dataKey="donations" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Insights Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8 max-h-[80vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                  <Bot size={24} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">AI School Assistant</h2>
              </div>
              <button onClick={() => setIsAiModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            
            {isAiLoading ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">Analyzing school data...</p>
              </div>
            ) : (
              <div className="prose prose-emerald max-w-none">
                <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                  {aiResponse}
                </div>
              </div>
            )}
            
            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
              <button 
                onClick={() => setIsAiModalOpen(false)}
                className="bg-gray-100 text-gray-700 px-6 py-2 rounded-xl font-bold hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {user?.role === 'principal' && <RegistrationRequests />}
      {isCreateUserModalOpen && <CreateUserModal onClose={() => setIsCreateUserModalOpen(false)} />}
    </div>
  );
};

const CreateUserModal = ({ onClose }: { onClose: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) {
        alert('User credentials created successfully!');
        onClose();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to create user credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Create User Credentials</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-gray-500">Enter the Admission No or Teacher ID to create login credentials.</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">User ID (Admission No / Teacher ID)</label>
            <input 
              type="text" 
              required 
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. ADM-2024-0001"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Creating...' : 'Create Credentials'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const RegistrationRequests = () => {
  const [requests, setRequests] = useState<any[]>([]);

  const fetchRequests = async () => {
    const res = await fetch('/api/register/requests');
    if (res.ok) {
      const data = await res.json();
      setRequests(data);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (requestId: number) => {
    const res = await fetch('/api/register/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId }),
    });
    if (res.ok) {
      fetchRequests();
    }
  };

  const handleReject = async (requestId: number) => {
    const res = await fetch('/api/register/reject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId }),
    });
    if (res.ok) {
      fetchRequests();
    }
  };

  if (requests.length === 0) return null;

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 mt-8">
      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <UserPlus size={20} className="text-emerald-600" />
        Pending Registration Requests
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider border-bottom border-gray-100">
              <th className="pb-4 px-4">User ID</th>
              <th className="pb-4 px-4">Role</th>
              <th className="pb-4 px-4">Requested At</th>
              <th className="pb-4 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {requests.map((req) => (
              <tr key={req.id} className="group hover:bg-gray-50 transition-colors">
                <td className="py-4 px-4 font-medium text-gray-900">{req.username}</td>
                <td className="py-4 px-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    req.role === 'teacher' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {req.role}
                  </span>
                </td>
                <td className="py-4 px-4 text-sm text-gray-500">
                  {new Date(req.created_at).toLocaleString()}
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => handleApprove(req.id)}
                      className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 transition-colors"
                      title="Approve"
                    >
                      <Check size={18} />
                    </button>
                    <button 
                      onClick={() => handleReject(req.id)}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                      title="Reject"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentsPage = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    photo: '', name: '', phone: '', father_name: '', mother_name: '', dob: '', age: 0, class_id: 1, education_data: ''
  });

  const fetchStudents = async () => {
    const res = await fetch('/api/students');
    if (!res.ok) return;
    const data = await res.json();
    setStudents(data);
  };

  useEffect(() => { fetchStudents(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    setIsModalOpen(false);
    fetchStudents();
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.admission_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
        <div className="flex w-full md:w-auto gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 whitespace-nowrap"
          >
            <Plus size={20} />
            Add Student
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Photo</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Admission No</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Father's Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Class</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    {student.photo ? (
                      <img src={student.photo} alt={student.name} className="w-10 h-10 rounded-full object-cover border border-gray-100" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                        <User size={20} />
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">{student.name}</td>
                  <td className="px-6 py-4 text-gray-500">{student.admission_no}</td>
                  <td className="px-6 py-4 text-gray-500">{student.father_name}</td>
                  <td className="px-6 py-4 text-gray-500">Class {student.class_id}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase">
                      {student.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Student</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 flex flex-col items-center justify-center space-y-4">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                    {formData.photo ? (
                      <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <User size={40} className="text-gray-300" />
                    )}
                  </div>
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity">
                    <Upload size={20} />
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => setFormData({...formData, photo: ev.target?.result as string});
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500 font-medium">Upload Student Photo</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Student Name</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Mobile Number</label>
                <input type="tel" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Father's Name</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, father_name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Mother's Name</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, mother_name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Date of Birth</label>
                <input type="date" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, dob: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Class</label>
                <select className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, class_id: parseInt(e.target.value)})}>
                  {[1,2,3,4,5,6,7,8,9,10].map(c => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-sm font-medium text-gray-700">Education Background</label>
                <textarea className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 h-24" onChange={e => setFormData({...formData, education_data: e.target.value})}></textarea>
              </div>
              <button type="submit" className="md:col-span-2 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors">Save Student Record</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const DonationsPage = () => {
  const [donations, setDonations] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({ donor_name: '', amount: '', date: new Date().toISOString().split('T')[0], purpose: '' });
  const [receipt, setReceipt] = useState<any>(null);

  const fetchDonations = async () => {
    const res = await fetch('/api/donations');
    if (!res.ok) return;
    const data = await res.json();
    setDonations(data);
  };

  const fetchSettings = async () => {
    const res = await fetch('/api/settings');
    const data = await res.json();
    setSettings(data);
  };

  useEffect(() => { 
    fetchDonations();
    fetchSettings();
  }, []);

  const handlePrint = (d: any) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      let template = settings.donation_template || `
        <html>
          <head><title>Donation Receipt</title></head>
          <body style="font-family: sans-serif; padding: 40px;">
            <h1>Donation Receipt</h1>
            <hr/>
            <p><strong>Receipt No:</strong> #REC-{{RECEIPT_NO}}</p>
            <p><strong>Donor Name:</strong> {{DONOR_NAME}}</p>
            <p><strong>Amount:</strong> ₹{{AMOUNT}}</p>
            <p><strong>Date:</strong> {{DATE}}</p>
            <p><strong>Purpose:</strong> {{PURPOSE}}</p>
            <br/><br/>
            <p>Thank you for your contribution!</p>
            <script>window.print();</script>
          </body>
        </html>
      `;
      
      const replacements: any = {
        '{{DONOR_NAME}}': d.donor_name,
        '{{AMOUNT}}': d.amount.toLocaleString(),
        '{{DATE}}': new Date(d.date).toLocaleDateString(),
        '{{PURPOSE}}': d.purpose,
        '{{RECEIPT_NO}}': d.receipt_no,
        '{{LOGO}}': settings.school_logo ? `<img src="${settings.school_logo}" style="width: 60px; height: 60px; border-radius: 10px; object-fit: cover; margin-bottom: 10px;" />` : ''
      };

      Object.keys(replacements).forEach(key => {
        template = template.replaceAll(key, replacements[key]);
      });

      printWindow.document.write(template);
      printWindow.document.close();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    const res = await fetch('/api/donations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    setReceipt(data);
    setIsGenerating(false);
    fetchDonations();
  };

  const filteredDonations = donations.filter(d => 
    d.donor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.receipt_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <h1 className="text-2xl font-bold text-gray-900">Donation Records</h1>
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search donations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
        <button 
          onClick={() => { setReceipt(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 whitespace-nowrap"
        >
          <Plus size={20} />
          Record Donation
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Donor Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Amount</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Purpose</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Receipt No</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredDonations.map((d) => (
                <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{d.donor_name}</td>
                  <td className="px-6 py-4 text-emerald-600 font-bold">₹{d.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-500">{new Date(d.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-gray-500">{d.purpose}</td>
                  <td className="px-6 py-4 text-gray-500 font-mono text-xs">{d.receipt_no}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handlePrint(d)}
                      className="text-emerald-600 hover:text-emerald-700 p-2 rounded-lg hover:bg-emerald-50 transition-colors"
                      title="Print Receipt"
                    >
                      <Printer size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto"
          >
            {!receipt ? (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Record New Donation</h2>
                  <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Donor Name</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, donor_name: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Amount (₹)</label>
                      <input type="number" required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, amount: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Date</label>
                      <input type="date" required value={formData.date} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, date: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Purpose</label>
                    <input type="text" required placeholder="e.g. Building Fund, Scholarship" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, purpose: e.target.value})} />
                  </div>
                  <button 
                    type="submit" 
                    disabled={isGenerating}
                    className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                  >
                    {isGenerating ? 'Generating AI Bill...' : 'Generate AI Receipt'}
                  </button>
                </form>
              </>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-emerald-600">Receipt Generated!</h2>
                  <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
                </div>
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 font-mono text-sm whitespace-pre-wrap">
                  {receipt.ai_bill_content}
                </div>
                <div className="flex gap-4">
                  <button onClick={() => handlePrint(receipt)} className="flex-1 bg-gray-900 text-white font-bold py-3 rounded-xl hover:bg-black transition-colors">Print Receipt</button>
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors">Done</button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};

const TeachersPage = () => {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    photo: '', name: '', phone: '', dob: '', qualification: '', subject: '', family_members: [], family_condition: '', joining_date: new Date().toISOString().split('T')[0]
  });

  const fetchTeachers = async () => {
    const res = await fetch('/api/teachers');
    if (!res.ok) return;
    const data = await res.json();
    setTeachers(data);
  };

  useEffect(() => { fetchTeachers(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    setIsModalOpen(false);
    fetchTeachers();
  };

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.teacher_id && t.teacher_id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Teacher Management</h1>
        <div className="flex w-full md:w-auto gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search teachers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 whitespace-nowrap"
          >
            <Plus size={20} />
            Add Teacher
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Photo</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">ID</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Name</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Subject</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Qualification</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Joining Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTeachers.map((teacher) => (
                <tr key={teacher.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    {teacher.photo ? (
                      <img src={teacher.photo} alt={teacher.name} className="w-10 h-10 rounded-full object-cover border border-gray-100" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                        <User size={20} />
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-mono text-xs">{teacher.teacher_id}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{teacher.name}</td>
                  <td className="px-6 py-4 text-gray-500">{teacher.subject}</td>
                  <td className="px-6 py-4 text-gray-500">{teacher.qualification}</td>
                  <td className="px-6 py-4 text-gray-500">{new Date(teacher.joining_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase">
                      {teacher.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Teacher</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 flex flex-col items-center justify-center space-y-4">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                    {formData.photo ? (
                      <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <User size={40} className="text-gray-300" />
                    )}
                  </div>
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-opacity">
                    <Upload size={20} />
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (ev) => setFormData({...formData, photo: ev.target?.result as string});
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                  </label>
                </div>
                <p className="text-xs text-gray-500 font-medium">Upload Teacher Photo</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Teacher Name</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Mobile Number</label>
                <input type="tel" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Qualification</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, qualification: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Subject</label>
                <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, subject: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Date of Birth</label>
                <input type="date" required className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, dob: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Joining Date</label>
                <input type="date" required value={formData.joining_date} className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, joining_date: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Family Condition</label>
                <input type="text" className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, family_condition: e.target.value})} />
              </div>
              <button type="submit" className="md:col-span-2 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors">Save Teacher Record</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const AttendancePage = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const [sRes, aRes] = await Promise.all([
        fetch('/api/students'),
        fetch(`/api/attendance?date=${date}&type=student`)
      ]);
      const sData = await sRes.json();
      const aData = await aRes.json();
      setStudents(sData);
      
      const attMap: Record<number, string> = {};
      aData.forEach((rec: any) => attMap[rec.entity_id] = rec.status);
      setAttendance(attMap);
    };
    fetchData();
  }, [date]);

  const handleStatusChange = (studentId: number, status: string) => {
    setAttendance({ ...attendance, [studentId]: status });
  };

  const saveAttendance = async () => {
    setIsSaving(true);
    const records = Object.entries(attendance).map(([id, status]) => ({
      entity_id: parseInt(id),
      status
    }));
    await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, type: 'student', records }),
    });
    setIsSaving(false);
    alert('Attendance saved successfully!');
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.admission_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <h1 className="text-2xl font-bold text-gray-900">Daily Attendance</h1>
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Filter students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)}
            className="flex-1 md:w-auto px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button 
            onClick={saveAttendance}
            disabled={isSaving}
            className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {isSaving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Student Name</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Admission No</th>
              <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredStudents.map((student) => (
              <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-900">{student.name}</td>
                <td className="px-6 py-4 text-gray-500">{student.admission_no}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {['present', 'absent', 'leave'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(student.id, status)}
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-all ${
                          attendance[student.id] === status
                            ? status === 'present' ? 'bg-emerald-600 text-white' : status === 'absent' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'
                            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ amount: '', date: new Date().toISOString().split('T')[0], category: '', description: '' });
  const [settings, setSettings] = useState<any>({});

  const fetchData = async () => {
    const [eRes, sRes] = await Promise.all([
      fetch('/api/expenses'),
      fetch('/api/settings')
    ]);
    if (eRes.ok) setExpenses(await eRes.json());
    if (sRes.ok) setSettings(await sRes.json());
  };

  useEffect(() => { fetchData(); }, []);

  const handlePrint = (expense: any) => {
    let template = settings.expense_template || '';
    
    const replacements: Record<string, string> = {
      '{{EXPENSE_ID}}': expense.id.toString(),
      '{{CATEGORY}}': expense.category,
      '{{AMOUNT}}': expense.amount.toLocaleString(),
      '{{DATE}}': new Date(expense.date).toLocaleDateString(),
      '{{DESCRIPTION}}': expense.description,
      '{{LOGO}}': settings.school_logo ? `<img src="${settings.school_logo}" style="height:60px;margin-bottom:10px;" />` : ''
    };

    Object.entries(replacements).forEach(([key, value]) => {
      template = template.replaceAll(key, value);
    });

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(template);
      printWindow.document.close();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, approved_by: 1 }),
    });
    setIsModalOpen(false);
    fetchData();
  };

  const filteredExpenses = expenses.filter(e => 
    e.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <h1 className="text-2xl font-bold text-gray-900">Expense Records</h1>
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-100 whitespace-nowrap"
        >
          <Plus size={20} />
          Record Expense
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Category</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Amount</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Description</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredExpenses.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{e.category}</td>
                  <td className="px-6 py-4 text-red-600 font-bold">₹{e.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-500">{new Date(e.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-gray-500">{e.description}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handlePrint(e)}
                      className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-colors"
                      title="Print Voucher"
                    >
                      <Printer size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Record New Expense</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Category</label>
                <select required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, category: e.target.value})}>
                  <option value="">Select Category</option>
                  <option value="Salaries">Salaries</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Supplies">Supplies</option>
                  <option value="Events">Events</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Amount (₹)</label>
                  <input type="number" required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Date</label>
                  <input type="date" required value={formData.date} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Description</label>
                <textarea required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500 h-24" onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <button type="submit" className="w-full bg-red-600 text-white font-bold py-4 rounded-xl hover:bg-red-700 transition-colors">Record Expense</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const ClassesPage = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', section: '', class_teacher_id: '' });

  const fetchData = async () => {
    const [cRes, tRes] = await Promise.all([
      fetch('/api/classes'),
      fetch('/api/teachers')
    ]);
    setClasses(await cRes.json());
    setTeachers(await tRes.json());
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    setIsModalOpen(false);
    fetchData();
  };

  const deleteClass = async (id: number) => {
    if (confirm('Are you sure you want to delete this class?')) {
      await fetch(`/api/classes/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Class Management</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
        >
          <Plus size={20} />
          Add Class
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((c) => (
          <motion.div 
            key={c.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative group"
          >
            <button 
              onClick={() => deleteClass(c.id)}
              className="absolute top-4 right-4 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={18} />
            </button>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
                <BookOpen size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{c.name}</h3>
                <p className="text-sm text-gray-500">Section {c.section}</p>
              </div>
            </div>
            <div className="pt-4 border-t border-gray-50">
              <p className="text-xs font-bold text-gray-400 uppercase mb-1">Class Teacher</p>
              <p className="text-sm font-medium text-gray-700">
                {teachers.find(t => t.id === Number(c.class_teacher_id))?.name || 'Not Assigned'}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add New Class</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Class Name</label>
                <input type="text" required placeholder="e.g. Grade 10" className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Section</label>
                <input type="text" required placeholder="e.g. A" className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, section: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Class Teacher</label>
                <select className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, class_teacher_id: e.target.value})}>
                  <option value="">Select Teacher</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors mt-4">Create Class</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const SchedulePage = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ teacher_id: '', subject: '', day: 'Monday', period: 1, room: '' });

  const fetchData = async () => {
    const [cRes, tRes, sRes] = await Promise.all([
      fetch('/api/classes'),
      fetch('/api/teachers'),
      fetch('/api/schedules')
    ]);
    const cData = await cRes.json();
    setClasses(cData);
    setTeachers(await tRes.json());
    setSchedules(await sRes.json());
    if (cData.length > 0 && !selectedClassId) setSelectedClassId(cData[0].id);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) return;
    await fetch('/api/schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, class_id: selectedClassId }),
    });
    setIsModalOpen(false);
    fetchData();
  };

  const deleteSchedule = async (id: number) => {
    if (confirm('Delete this period?')) {
      await fetch(`/api/schedules/${id}`, { method: 'DELETE' });
      fetchData();
    }
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8];

  const getSchedule = (day: string, period: number) => {
    return schedules.find(s => s.class_id === selectedClassId && s.day === day && s.period === period);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Class Routine</h1>
          <p className="text-sm text-gray-500">Manage weekly schedules for each class</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            value={selectedClassId || ''} 
            onChange={e => setSelectedClassId(parseInt(e.target.value))}
            className="flex-1 md:w-48 px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {classes.map(c => <option key={c.id} value={c.id}>{c.name} - {c.section}</option>)}
          </select>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
          >
            <Plus size={20} />
            Add Period
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-left w-32">Day / Period</th>
                {periods.map(p => (
                  <th key={p} className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center min-w-[150px]">
                    Period {p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {days.map(day => (
                <tr key={day} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-700 bg-gray-50/30">{day}</td>
                  {periods.map(period => {
                    const s = getSchedule(day, period);
                    return (
                      <td key={period} className="px-4 py-4 border-l border-gray-50">
                        {s ? (
                          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl relative group">
                            <button 
                              onClick={() => deleteSchedule(s.id)}
                              className="absolute -top-2 -right-2 bg-white text-red-500 p-1 rounded-full shadow-sm border border-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X size={12} />
                            </button>
                            <p className="font-bold text-emerald-900 text-sm mb-1">{s.subject}</p>
                            <p className="text-[10px] text-emerald-600 font-medium uppercase tracking-wider mb-1">
                              {teachers.find(t => t.id === Number(s.teacher_id))?.name || 'Unknown'}
                            </p>
                            {s.room && (
                              <div className="flex items-center gap-1 text-[10px] text-emerald-500">
                                <span className="opacity-60">Room:</span> {s.room}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="h-20 flex items-center justify-center border-2 border-dashed border-gray-50 rounded-2xl text-gray-200">
                            <Plus size={16} />
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add Routine Period</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Day</label>
                  <select className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" value={formData.day} onChange={e => setFormData({...formData, day: e.target.value})}>
                    {days.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Period</label>
                  <select className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" value={formData.period} onChange={e => setFormData({...formData, period: parseInt(e.target.value)})}>
                    {periods.map(p => <option key={p} value={p}>Period {p}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Subject</label>
                <input type="text" required placeholder="e.g. Mathematics" className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, subject: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Teacher</label>
                <select className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, teacher_id: e.target.value})}>
                  <option value="">Select Teacher</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Room (Optional)</label>
                <input type="text" placeholder="e.g. Room 101" className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, room: e.target.value})} />
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 transition-colors mt-4">Save Period</button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const SettingsPage = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<any>({});
  const [isLoading, setIsLoading] = useState(true);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');
  const [templateFile, setTemplateFile] = useState<File | null>(null);

  const fetchSettings = async () => {
    const res = await fetch('/api/settings');
    const data = await res.json();
    setSettings(data);
    setIsLoading(false);
  };

  useEffect(() => { fetchSettings(); }, []);

  const updateSetting = async (key: string, value: any) => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
    fetchSettings();
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (passwords.new !== passwords.confirm) {
      setPassError('New passwords do not match');
      return;
    }

    const res = await fetch('/api/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user?.id,
        currentPassword: passwords.current,
        newPassword: passwords.new
      }),
    });

    const data = await res.json();
    if (data.success) {
      setPassSuccess('Password updated successfully');
      setPasswords({ current: '', new: '', confirm: '' });
    } else {
      setPassError(data.message || 'Failed to update password');
    }
  };

  const handleTemplateUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      let content = event.target?.result as string;
      
      if (file.type.startsWith('image/')) {
        content = `
          <html>
            <head>
              <style>
                body { margin: 0; padding: 0; display: flex; justify-content: center; }
                .container { position: relative; width: 210mm; background: white; }
                .bg-img { width: 100%; display: block; }
                .overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; font-family: sans-serif; }
                .field { position: absolute; font-weight: bold; color: #000; }
                .student-name { top: 20%; left: 10%; font-size: 24px; }
                .amount { top: 25%; left: 10%; font-size: 20px; }
                .date { top: 15%; right: 10%; font-size: 16px; }
              </style>
            </head>
            <body>
              <div class="container">
                <img src="${content}" class="bg-img" />
                <div class="overlay">
                  <div class="field student-name">{{STUDENT_NAME}}</div>
                  <div class="field amount">₹{{AMOUNT}}</div>
                  <div class="field date">{{ISSUE_DATE}}</div>
                </div>
              </div>
              <script>window.print();</script>
            </body>
          </html>
        `;
      } else if (file.type === 'application/pdf') {
        content = `
          <html>
            <body style="margin:0; padding:0;">
              <embed src="${content}" type="application/pdf" width="100%" height="100%" />
              <script>window.print();</script>
            </body>
          </html>
        `;
      }
      
      await updateSetting('invoice_template', content);
      alert('Invoice template updated successfully!');
    };
    
    if (file.type === 'text/html') {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const handleDonationTemplateUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      let content = event.target?.result as string;
      
      if (file.type.startsWith('image/')) {
        content = `
          <html>
            <head>
              <style>
                body { margin: 0; padding: 0; display: flex; justify-content: center; }
                .container { position: relative; width: 210mm; background: white; }
                .bg-img { width: 100%; display: block; }
                .overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; font-family: sans-serif; }
                .field { position: absolute; font-weight: bold; color: #000; }
                .donor-name { top: 20%; left: 10%; font-size: 24px; }
                .amount { top: 25%; left: 10%; font-size: 20px; }
                .date { top: 15%; right: 10%; font-size: 16px; }
                .receipt-no { top: 10%; right: 10%; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <img src="${content}" class="bg-img" />
                <div class="overlay">
                  <div class="field donor-name">{{DONOR_NAME}}</div>
                  <div class="field amount">₹{{AMOUNT}}</div>
                  <div class="field date">{{DATE}}</div>
                  <div class="field receipt-no">#REC-{{RECEIPT_NO}}</div>
                </div>
              </div>
              <script>window.print();</script>
            </body>
          </html>
        `;
      } else if (file.type === 'application/pdf') {
        content = `
          <html>
            <body style="margin:0; padding:0;">
              <embed src="${content}" type="application/pdf" width="100%" height="100%" />
              <script>window.print();</script>
            </body>
          </html>
        `;
      }
      
      await updateSetting('donation_template', content);
      alert('Donation template updated successfully!');
    };
    
    if (file.type === 'text/html') {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const handleExpenseTemplateUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      let content = event.target?.result as string;
      
      if (file.type.startsWith('image/')) {
        content = `
          <html>
            <head>
              <style>
                body { margin: 0; padding: 0; display: flex; justify-content: center; }
                .container { position: relative; width: 210mm; background: white; }
                .bg-img { width: 100%; display: block; }
                .overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; font-family: sans-serif; }
                .field { position: absolute; font-weight: bold; color: #000; }
                .category { top: 20%; left: 10%; font-size: 24px; }
                .amount { top: 25%; left: 10%; font-size: 20px; }
                .date { top: 15%; right: 10%; font-size: 16px; }
                .expense-id { top: 10%; right: 10%; font-size: 14px; }
                .description { top: 30%; left: 10%; font-size: 16px; }
              </style>
            </head>
            <body>
              <div class="container">
                <img src="${content}" class="bg-img" />
                <div class="overlay">
                  <div class="field category">{{CATEGORY}}</div>
                  <div class="field amount">₹{{AMOUNT}}</div>
                  <div class="field date">{{DATE}}</div>
                  <div class="field expense-id">#EXP-{{EXPENSE_ID}}</div>
                  <div class="field description">{{DESCRIPTION}}</div>
                </div>
              </div>
              <script>window.print();</script>
            </body>
          </html>
        `;
      } else if (file.type === 'application/pdf') {
        content = `
          <html>
            <body style="margin:0; padding:0;">
              <embed src="${content}" type="application/pdf" width="100%" height="100%" />
              <script>window.print();</script>
            </body>
          </html>
        `;
      }
      
      await updateSetting('expense_template', content);
      alert('Expense template updated successfully!');
    };
    
    if (file.type === 'text/html') {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      await updateSetting('school_logo', content);
      alert('School logo updated successfully!');
      window.location.reload(); // Reload to update navbar logo
    };
    reader.readAsDataURL(file);
  };

  if (isLoading) return <div>Loading settings...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">Auto Billing</h3>
              <p className="text-sm text-gray-500">Automatically generate monthly fee records for all students.</p>
            </div>
            <button 
              onClick={() => updateSetting('auto_billing_enabled', settings.auto_billing_enabled === 'true' ? 'false' : 'true')}
              className={`w-14 h-8 rounded-full transition-colors relative ${settings.auto_billing_enabled === 'true' ? 'bg-emerald-600' : 'bg-gray-200'}`}
            >
              <motion.div 
                animate={{ x: settings.auto_billing_enabled === 'true' ? 24 : 4 }}
                className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm"
              />
            </button>
          </div>
          
          <div className="pt-4 border-t border-gray-50">
            <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Fee Amount (₹)</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                defaultValue={settings.monthly_fee_amount}
                onBlur={(e) => updateSetting('monthly_fee_amount', e.target.value)}
                className="flex-1 px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText size={20} className="text-emerald-600" />
            <h3 className="font-bold text-gray-900">Invoice Template</h3>
          </div>
          <p className="text-sm text-gray-500">Upload a custom HTML, PDF, or Image template for student invoices. Use placeholders like <code>{`{{STUDENT_NAME}}`}</code>, <code>{`{{AMOUNT}}`}</code>, etc.</p>
          
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500 font-semibold">Click to upload template</p>
                <p className="text-xs text-gray-400">HTML, PDF, or Images</p>
              </div>
              <input type="file" className="hidden" accept=".html,.pdf,image/*" onChange={handleTemplateUpload} />
            </label>
          </div>
          <button 
            onClick={() => {
              const blob = new Blob([settings.invoice_template], { type: 'text/html' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'invoice-template.html';
              a.click();
            }}
            className="text-emerald-600 text-sm font-bold flex items-center gap-1 hover:underline"
          >
            <Download size={14} />
            Download Current Template
          </button>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Heart size={20} className="text-emerald-600" />
            <h3 className="font-bold text-gray-900">Donation Template</h3>
          </div>
          <p className="text-sm text-gray-500">Upload a custom HTML, PDF, or Image template for donation receipts. Use placeholders like <code>{`{{DONOR_NAME}}`}</code>, <code>{`{{AMOUNT}}`}</code>, etc.</p>
          
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500 font-semibold">Click to upload template</p>
                <p className="text-xs text-gray-400">HTML, PDF, or Images</p>
              </div>
              <input type="file" className="hidden" accept=".html,.pdf,image/*" onChange={handleDonationTemplateUpload} />
            </label>
          </div>
          <button 
            onClick={() => {
              const blob = new Blob([settings.donation_template], { type: 'text/html' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'donation-template.html';
              a.click();
            }}
            className="text-emerald-600 text-sm font-bold flex items-center gap-1 hover:underline"
          >
            <Download size={14} />
            Download Current Template
          </button>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={20} className="text-emerald-600" />
            <h3 className="font-bold text-gray-900">Expense Template</h3>
          </div>
          <p className="text-sm text-gray-500">Upload a custom HTML, PDF, or Image template for expense vouchers. Use placeholders like <code>{`{{CATEGORY}}`}</code>, <code>{`{{AMOUNT}}`}</code>, etc.</p>
          
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500 font-semibold">Click to upload template</p>
                <p className="text-xs text-gray-400">HTML, PDF, or Images</p>
              </div>
              <input type="file" className="hidden" accept=".html,.pdf,image/*" onChange={handleExpenseTemplateUpload} />
            </label>
          </div>
          <button 
            onClick={() => {
              const blob = new Blob([settings.expense_template], { type: 'text/html' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'expense-template.html';
              a.click();
            }}
            className="text-emerald-600 text-sm font-bold flex items-center gap-1 hover:underline"
          >
            <Download size={14} />
            Download Current Template
          </button>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Lock size={20} className="text-emerald-600" />
            <h3 className="font-bold text-gray-900">Change Password</h3>
          </div>
          
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Current Password</label>
              <input 
                type="password" 
                required
                value={passwords.current}
                onChange={e => setPasswords({...passwords, current: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase mb-1">New Password</label>
              <input 
                type="password" 
                required
                value={passwords.new}
                onChange={e => setPasswords({...passwords, new: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase mb-1">Confirm New Password</label>
              <input 
                type="password" 
                required
                value={passwords.confirm}
                onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            {passError && <p className="text-red-500 text-xs">{passError}</p>}
            {passSuccess && <p className="text-emerald-600 text-xs">{passSuccess}</p>}
            <button 
              type="submit"
              className="w-full bg-emerald-600 text-white font-bold py-2 rounded-xl hover:bg-emerald-700 transition-colors"
            >
              Update Password
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Bot size={20} className="text-emerald-600" />
            <h3 className="font-bold text-gray-900">School Logo</h3>
          </div>
          <p className="text-sm text-gray-500">Update the school logo used in the portal and invoices.</p>
          
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {settings.school_logo ? (
                  <img src={settings.school_logo} alt="Current Logo" className="w-16 h-16 rounded-lg object-cover mb-2" referrerPolicy="no-referrer" />
                ) : (
                  <Upload className="w-8 h-8 mb-3 text-gray-400" />
                )}
                <p className="mb-2 text-sm text-gray-500 font-semibold">Click to upload logo</p>
                <p className="text-xs text-gray-400">PNG, JPG or SVG</p>
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

const FeesPage = () => {
  const { user } = useAuth();
  const [fees, setFees] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [formData, setFormData] = useState({ student_id: '', template_id: '', amount: '', due_date: new Date().toISOString().split('T')[0], description: 'Monthly Tuition Fee' });
  const [bulkData, setBulkData] = useState({ templateId: '', due_date: new Date().toISOString().split('T')[0] });
  const [templateData, setTemplateData] = useState({ name: '', amount: '', description: '', template_content: '' });
  const [settings, setSettings] = useState<any>({});

  const fetchData = async () => {
    try {
      const [fRes, sRes, tRes, setRes] = await Promise.all([
        fetch('/api/fees'),
        fetch('/api/students'),
        fetch('/api/billing-templates'),
        fetch('/api/settings')
      ]);
      
      if (!fRes.ok || !sRes.ok || !tRes.ok || !setRes.ok) {
        throw new Error('One or more requests failed');
      }

      setFees(await fRes.json());
      setStudents(await sRes.json());
      setTemplates(await tRes.json());
      const sets = await setRes.json();
      setSettings(sets);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/fees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    setIsModalOpen(false);
    fetchData();
  };

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/fees/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const handleBulkSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/fees/bulk-generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bulkData),
    });
    setIsBulkModalOpen(false);
    fetchData();
    alert('Bulk invoices generated successfully!');
  };

  const handleTemplateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await fetch('/api/billing-templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(templateData),
    });
    setIsTemplateModalOpen(false);
    fetchData();
  };

  const deleteTemplate = async (id: number) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    await fetch(`/api/billing-templates/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const filteredFees = fees.filter(f => 
    f.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <h1 className="text-2xl font-bold text-gray-900">Student Billing & Fees</h1>
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search invoices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
        {user?.role === 'principal' && (
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setIsTemplateModalOpen(true)}
              className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Settings size={18} />
              Manage Templates
            </button>
            <button 
              onClick={() => setIsBulkModalOpen(true)}
              className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl hover:bg-emerald-100 transition-colors font-bold"
            >
              <Plus size={18} />
              Bulk Generate
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100 font-bold"
            >
              <Plus size={18} />
              Create Invoice
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Student</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Amount</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Due Date</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredFees.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{f.student_name}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">₹{f.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-500">{new Date(f.due_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      f.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {f.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {f.status === 'pending' && (
                        <button 
                          onClick={() => updateStatus(f.id, 'paid')}
                          className="text-emerald-600 hover:text-emerald-700 font-medium text-sm flex items-center gap-1"
                        >
                          <CheckCircle size={16} />
                          Mark as Paid
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          const printWindow = window.open('', '_blank');
                          if (printWindow) {
                            let template = f.template_content || settings.invoice_template || `
                              <html>
                                <head>
                                  <title>Fee Invoice - {{INVOICE_ID}}</title>
                                  <style>
                                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
                                    body { font-family: 'Inter', sans-serif; padding: 0; margin: 0; color: #333; }
                                    .container { max-width: 800px; margin: 40px auto; padding: 40px; border: 1px solid #eee; border-radius: 20px; box-shadow: 0 0 20px rgba(0,0,0,0.05); }
                                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #059669; padding-bottom: 30px; margin-bottom: 30px; }
                                    .logo-text h1 { margin: 0; color: #059669; font-size: 28px; }
                                    .logo-text p { margin: 5px 0 0; color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; }
                                    .invoice-info { text-align: right; }
                                    .invoice-info h2 { margin: 0; font-size: 32px; color: #999; text-transform: uppercase; }
                                    .details { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
                                    .bill-to h3 { color: #059669; font-size: 14px; text-transform: uppercase; margin-bottom: 15px; }
                                    .bill-to p { margin: 5px 0; font-weight: bold; }
                                    .table { w-full; border-collapse: collapse; margin-bottom: 40px; width: 100%; }
                                    .table th { background: #f9fafb; text-align: left; padding: 15px; border-bottom: 2px solid #eee; color: #666; font-size: 12px; text-transform: uppercase; }
                                    .table td { padding: 15px; border-bottom: 1px solid #eee; }
                                    .total-section { display: flex; justify-content: flex-end; }
                                    .total-box { background: #059669; color: white; padding: 20px 40px; border-radius: 15px; text-align: right; }
                                    .total-box p { margin: 0; font-size: 14px; opacity: 0.8; }
                                    .total-box h3 { margin: 5px 0 0; font-size: 24px; }
                                    .footer { margin-top: 60px; text-align: center; color: #999; font-size: 12px; border-top: 1px solid #eee; padding-top: 20px; }
                                    .status-stamp { display: inline-block; padding: 5px 15px; border: 3px solid {{STATUS_COLOR}}; color: {{STATUS_COLOR}}; border-radius: 10px; font-weight: bold; text-transform: uppercase; transform: rotate(-15deg); margin-top: 20px; }
                                  </style>
                                </head>
                                <body>
                                  <div class="container">
                                    <div class="header">
                                      <div class="logo-text">
                                        {{LOGO}}
                                        <h1>Ayesha Siddiqa</h1>
                                        <p>Girls Madrasah & Educational Trust</p>
                                      </div>
                                      <div class="invoice-info">
                                        <h2>Invoice</h2>
                                        <p>#INV-{{INVOICE_ID}}</p>
                                      </div>
                                    </div>
                                    
                                    <div class="details">
                                      <div class="bill-to">
                                        <h3>Bill To</h3>
                                        <p>{{STUDENT_NAME}}</p>
                                        <p>Student ID: {{STUDENT_ID}}</p>
                                      </div>
                                      <div class="bill-to" style="text-align: right;">
                                        <h3>Date Details</h3>
                                        <p>Issue Date: {{ISSUE_DATE}}</p>
                                        <p>Due Date: {{DUE_DATE}}</p>
                                      </div>
                                    </div>

                                    <table class="table">
                                      <thead>
                                        <tr>
                                          <th>Description</th>
                                          <th style="text-align: right;">Amount</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        <tr>
                                          <td>{{DESCRIPTION}}</td>
                                          <td style="text-align: right;">₹{{AMOUNT}}</td>
                                        </tr>
                                      </tbody>
                                    </table>

                                    <div class="total-section">
                                      <div style="text-align: left; flex: 1;">
                                        <div class="status-stamp" style="color:{{STATUS_COLOR}};border-color:{{STATUS_COLOR}}">{{STATUS}}</div>
                                      </div>
                                      <div class="total-box">
                                        <p>Total Amount</p>
                                        <h3>₹{{AMOUNT}}</h3>
                                      </div>
                                    </div>

                                    <div class="footer">
                                      <p>This is a computer generated invoice. No signature required.</p>
                                      <p>Contact: +91 XXXXXXXXXX | Email: info@ayeshasiddiqa.org</p>
                                    </div>
                                  </div>
                                  <script>window.print();</script>
                                </body>
                              </html>
                            `;

                            const replacements: any = {
                              '{{INVOICE_ID}}': f.id,
                              '{{STUDENT_NAME}}': f.student_name,
                              '{{STUDENT_ID}}': f.student_id,
                              '{{ISSUE_DATE}}': new Date().toLocaleDateString(),
                              '{{DUE_DATE}}': new Date(f.due_date).toLocaleDateString(),
                              '{{DESCRIPTION}}': f.description,
                              '{{AMOUNT}}': f.amount.toLocaleString(),
                              '{{STATUS}}': f.status,
                              '{{STATUS_COLOR}}': f.status === 'paid' ? '#059669' : '#dc2626',
                              '{{LOGO}}': settings.school_logo ? `<img src="${settings.school_logo}" style="width: 60px; height: 60px; border-radius: 10px; object-fit: cover; margin-bottom: 10px;" />` : ''
                            };

                            Object.keys(replacements).forEach(key => {
                              template = template.replaceAll(key, replacements[key]);
                            });

                            printWindow.document.write(template);
                            printWindow.document.close();
                          }
                        }}
                        className="text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        title="Print Invoice"
                      >
                        <Printer size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Create New Invoice</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Select Template (Optional)</label>
                <select className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => {
                  const t = templates.find(temp => temp.id === parseInt(e.target.value));
                  if (t) {
                    setFormData({...formData, template_id: t.id, amount: t.amount, description: t.name});
                  } else {
                    setFormData({...formData, template_id: ''});
                  }
                }}>
                  <option value="">Custom / No Template</option>
                  {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Select Student</label>
                <select required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, student_id: e.target.value})}>
                  <option value="">Select Student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.admission_no})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Amount (₹)</label>
                  <input type="number" required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, amount: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Due Date</label>
                  <input type="date" required value={formData.due_date} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, due_date: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Description</label>
                <input type="text" required value={formData.description} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-colors">Create Invoice</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Bulk Generate Modal */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Bulk Generate Invoices</h2>
              <button onClick={() => setIsBulkModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            <p className="text-sm text-gray-500 mb-6">This will create invoices for all active students based on the selected template.</p>
            <form onSubmit={handleBulkSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Select Template</label>
                <select required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setBulkData({...bulkData, templateId: e.target.value})}>
                  <option value="">Select Template</option>
                  {templates.map(t => <option key={t.id} value={t.id}>{t.name} (₹{t.amount})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Due Date</label>
                <input type="date" required value={bulkData.due_date} className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-emerald-500" onChange={e => setBulkData({...bulkData, due_date: e.target.value})} />
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl hover:bg-emerald-700 transition-colors">Generate Invoices</button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Manage Templates Modal */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Billing Templates</h2>
              <button onClick={() => setIsTemplateModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-bold text-gray-700">Create New Template</h3>
                <form onSubmit={handleTemplateSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Template Name</label>
                    <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200" onChange={e => setTemplateData({...templateData, name: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Amount (₹)</label>
                    <input type="number" required className="w-full px-4 py-2 rounded-xl border border-gray-200" onChange={e => setTemplateData({...templateData, amount: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
                    <input type="text" required className="w-full px-4 py-2 rounded-xl border border-gray-200" onChange={e => setTemplateData({...templateData, description: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Invoice Template (HTML, PDF, Image)</label>
                    <input 
                      type="file" 
                      accept=".html,.pdf,image/*" 
                      className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          let content = event.target?.result as string;
                          if (file.type.startsWith('image/')) {
                            content = `<html><head><style>body{margin:0;padding:0;display:flex;justify-content:center}.container{position:relative;width:210mm;background:white}.bg-img{width:100%;display:block}.overlay{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;font-family:sans-serif}.field{position:absolute;font-weight:bold;color:#000}.student-name{top:20%;left:10%;font-size:24px}.amount{top:25%;left:10%;font-size:20px}.date{top:15%;right:10%;font-size:16px}</style></head><body><div class="container"><img src="${content}" class="bg-img"/><div class="overlay"><div class="field student-name">{{STUDENT_NAME}}</div><div class="field amount">₹{{AMOUNT}}</div><div class="field date">{{ISSUE_DATE}}</div></div></div><script>window.print();</script></body></html>`;
                          } else if (file.type === 'application/pdf') {
                            content = `<html><body style="margin:0;padding:0;"><embed src="${content}" type="application/pdf" width="100%" height="100%"/><script>window.print();</script></body></html>`;
                          }
                          setTemplateData({...templateData, template_content: content});
                        };
                        if (file.type === 'text/html') reader.readAsText(file);
                        else reader.readAsDataURL(file);
                      }} 
                    />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white font-bold py-2 rounded-xl">Save Template</button>
                </form>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-gray-700">Existing Templates</h3>
                <div className="space-y-2">
                  {templates.map(t => (
                    <div key={t.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold text-gray-900">{t.name}</p>
                          <p className="text-xs text-emerald-600 font-bold">₹{t.amount}</p>
                        </div>
                        <button onClick={() => deleteTemplate(t.id)} className="text-red-500 hover:text-red-700"><X size={18} /></button>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="flex-1 bg-white border border-gray-200 px-3 py-1 rounded-lg text-xs font-bold text-gray-600 cursor-pointer hover:bg-gray-50 text-center">
                          {t.template_content ? 'Update Template' : 'Upload Template'}
                          <input 
                            type="file" 
                            className="hidden" 
                            accept=".html,.pdf,image/*" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = async (event) => {
                                let content = event.target?.result as string;
                                if (file.type.startsWith('image/')) {
                                  content = `<html><head><style>body{margin:0;padding:0;display:flex;justify-content:center}.container{position:relative;width:210mm;background:white}.bg-img{width:100%;display:block}.overlay{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;font-family:sans-serif}.field{position:absolute;font-weight:bold;color:#000}.student-name{top:20%;left:10%;font-size:24px}.amount{top:25%;left:10%;font-size:20px}.date{top:15%;right:10%;font-size:16px}</style></head><body><div class="container"><img src="${content}" class="bg-img"/><div class="overlay"><div class="field student-name">{{STUDENT_NAME}}</div><div class="field amount">₹{{AMOUNT}}</div><div class="field date">{{ISSUE_DATE}}</div></div></div><script>window.print();</script></body></html>`;
                                } else if (file.type === 'application/pdf') {
                                  content = `<html><body style="margin:0;padding:0;"><embed src="${content}" type="application/pdf" width="100%" height="100%"/><script>window.print();</script></body></html>`;
                                }
                                await fetch(`/api/billing-templates/${t.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ template_content: content }),
                                });
                                fetchData();
                                alert('Template updated for ' + t.name);
                              };
                              if (file.type === 'text/html') reader.readAsText(file);
                              else reader.readAsDataURL(file);
                            }} 
                          />
                        </label>
                        {t.template_content && (
                          <button 
                            onClick={() => {
                              const blob = new Blob([t.template_content], { type: 'text/html' });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `${t.name}-template.html`;
                              a.click();
                            }}
                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                          >
                            <Download size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// --- Main Layout ---

const Layout = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 space-y-2 shrink-0">
          <SidebarLink to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
          {user?.role === 'principal' && (
            <>
              <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Management</div>
              <SidebarLink to="/students" icon={Users} label="Students" />
              <SidebarLink to="/teachers" icon={UserCheck} label="Teachers" />
              <SidebarLink to="/donations" icon={CreditCard} label="Donations" />
              <SidebarLink to="/expenses" icon={TrendingUp} label="Expenses" />
              <SidebarLink to="/fees" icon={Wallet} label="Billing" />
              <SidebarLink to="/settings" icon={Settings} label="Settings" />
            </>
          )}
          <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Academic</div>
          <SidebarLink to="/attendance" icon={ClipboardList} label="Attendance" />
          <SidebarLink to="/schedule" icon={Calendar} label="Schedule" />
          <SidebarLink to="/classes" icon={BookOpen} label="Classes" />
        </aside>
        
        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return <Layout>{children}</Layout>;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/students" element={<ProtectedRoute><StudentsPage /></ProtectedRoute>} />
          <Route path="/teachers" element={<ProtectedRoute><TeachersPage /></ProtectedRoute>} />
          <Route path="/donations" element={<ProtectedRoute><DonationsPage /></ProtectedRoute>} />
          <Route path="/expenses" element={<ProtectedRoute><ExpensesPage /></ProtectedRoute>} />
          <Route path="/fees" element={<ProtectedRoute><FeesPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><AttendancePage /></ProtectedRoute>} />
          <Route path="/classes" element={<ProtectedRoute><ClassesPage /></ProtectedRoute>} />
          <Route path="/schedule" element={<ProtectedRoute><SchedulePage /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

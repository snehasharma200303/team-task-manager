import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { KanbanSquare } from 'lucide-react';

export default function Login() {
    const { login, register } = useContext(AuthContext);

    const [isLoginView, setIsLoginView] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        let res;
        if (isLoginView) {
            res = await login(formData.email, formData.password);
        } else {
            res = await register(formData.name, formData.email, formData.password);
        }

        if (!res.success) {
            setError(res.message);
        }
        setLoading(false);
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    return (
        <div className="h-full w-full flex items-center justify-center my-auto min-h-[75vh]">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 relative">
                {/* Top Aesthetic Gradient Accent Bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"></div>

                <div className="p-8 sm:p-10">
                    <div className="text-center mb-8 flex flex-col items-center">
                        <KanbanSquare className="h-12 w-12 text-indigo-600 mb-4 p-2 bg-indigo-50 rounded-xl" />
                        <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
                            {isLoginView ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p className="text-slate-500 mt-2 text-sm">
                            {isLoginView ? 'Sign in to manage your engineering tasks.' : 'Join the workflow workspace.'}
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-50/80 text-red-600 p-3.5 rounded-lg text-sm mb-6 border border-red-200 flex items-center">
                            <span className="font-medium">{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {!isLoginView && (
                            <div className="relative group">
                                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                    placeholder="John Doe"
                                />
                            </div>
                        )}

                        <div className="relative group">
                            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                placeholder="you@company.com"
                            />
                        </div>

                        <div className="relative group">
                            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Password</label>
                            <input
                                type="password"
                                name="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold transition-all shadow-md shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center mt-2 group-hover:shadow-lg"
                        >
                            {loading ? <span className="animate-pulse flex items-center"><KanbanSquare className="h-4 w-4 mr-2 animate-spin" /> Processing...</span> : (isLoginView ? 'Sign In Securely' : 'Register Account')}
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-slate-500 border-t border-slate-100 pt-6">
                        {isLoginView ? "Don't have an account? " : "Already have an account? "}
                        <button
                            onClick={() => { setIsLoginView(!isLoginView); setError(''); }}
                            className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors"
                        >
                            {isLoginView ? 'Sign up here' : 'Sign in here'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

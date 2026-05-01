import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { KanbanSquare, LogOut, User as UserIcon } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useContext(AuthContext);

    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    {/* Brand Identity / Logo Section */}
                    <div className="flex items-center space-x-2">
                        <KanbanSquare className="h-8 w-8 text-indigo-600 border border-indigo-100 rounded-md p-1 bg-indigo-50" />
                        <span className="font-bold text-xl tracking-tight text-slate-800">TeamTasker</span>
                    </div>

                    {/* User Auth Info & Logout Context */}
                    <div className="flex items-center space-x-4">
                        <div className="hidden sm:flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 shadow-inner">
                            <UserIcon className="h-4 w-4 text-slate-500" />
                            <span className="text-sm font-medium text-slate-700">{user?.name}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide bg-indigo-100 text-indigo-700 border border-indigo-200">
                                {user?.role}
                            </span>
                        </div>

                        <button
                            onClick={logout}
                            className="flex items-center space-x-1 text-slate-500 hover:text-red-600 transition-colors p-2 rounded-md hover:bg-red-50 focus:outline-none"
                            title="Logout session"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}

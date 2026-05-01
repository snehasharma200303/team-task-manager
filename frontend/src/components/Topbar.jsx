import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

export default function Topbar() {
    const { user, logout } = useContext(AuthContext);

    return (
        <div className="flex items-center justify-between h-16 px-6 bg-white shrink-0">
            <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-6 h-6 bg-brand-orange">
                    <div className="w-2 h-2 bg-brand-black"></div>
                </div>
                <h1 className="text-[1.35rem] font-black tracking-tighter leading-none">TASKFORGE</h1>
                <span className="text-gray-400 text-[10px] font-bold tracking-[0.2em] uppercase ml-2 pt-1 border-l border-gray-300 pl-3">
                    Team Workspace
                </span>
            </div>

            <div className="flex items-center space-x-6">
                <span className="text-[10px] tracking-[0.2em] font-bold text-gray-400 uppercase">Member</span>
                <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 bg-emerald-500 flex items-center justify-center text-white font-black text-lg border border-brand-black">
                        {user?.name?.charAt(0).toUpperCase() || 'S'}
                    </div>
                    <div className="flex flex-col leading-none">
                        <span className="font-bold text-xs">{user?.name || 'sneha'}</span>
                        <span className="text-[9px] text-gray-500 font-mono tracking-tighter mt-0.5">{user?.email || 'snchasharma200383@gmail.com'}</span>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="flex items-center space-x-2 border border-brand-black px-3 py-1.5 font-bold text-[10px] uppercase hover:bg-brand-black hover:text-white transition-colors"
                >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
}

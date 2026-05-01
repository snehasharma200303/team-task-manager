import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Folder, CheckSquare, Activity } from 'lucide-react';

export default function Sidebar() {
    const navItems = [
        { name: 'DASHBOARD', path: '/dashboard', icon: LayoutDashboard },
        { name: 'PROJECTS', path: '/projects', icon: Folder },
        { name: 'MY TASKS', path: '/my-tasks', icon: CheckSquare },
        { name: 'ACTIVITY', path: '/activity', icon: Activity },
    ];

    return (
        <div className="w-56 bg-white flex flex-col pt-6 shrink-0 h-full border-r border-brand-black">
            <nav className="space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center space-x-3 px-6 py-3 font-bold text-[10px] tracking-[0.15em] transition-colors ${isActive
                                ? 'bg-brand-black text-white'
                                : 'text-brand-black hover:bg-gray-100'
                            }`
                        }
                    >
                        <item.icon className="w-4 h-4" strokeWidth={2.5} />
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}

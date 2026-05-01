import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { Layers, Clock, CheckCircle, AlertTriangle, User, ListTodo, Boxes } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white border-[1.5px] border-brand-black p-3.5 text-xs font-semibold leading-relaxed shadow-sm">
                <p className="text-brand-black mb-3">{label}</p>
                <p className="text-brand-orange">
                    completed : {payload.find(p => p.dataKey === 'completed')?.value || 0}
                </p>
                <p className="text-brand-black mt-1">
                    created : {payload.find(p => p.dataKey === 'created')?.value || 0}
                </p>
            </div>
        );
    }
    return null;
};

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);

    // Create Task Modal variables
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', description: '', projectId: '', priority: 'MEDIUM', status: 'TODO' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [taskRes, projRes] = await Promise.all([api.get('/tasks'), api.get('/projects')]);
            setTasks(taskRes.data);
            setProjects(projRes.data);
        } catch (e) {
            console.error("Dashboard engine failure:", e);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await api.post('/tasks', newTask);
            await fetchData(); // Resync Live Engine
            setShowTaskModal(false);
            setNewTask({ title: '', description: '', projectId: '', priority: 'MEDIUM', status: 'TODO' });
        } catch (err) {
            console.error("Create task operation rejection:", err);
        }
    }

    const getOverdueCount = () => tasks.filter(t => new Date(t.deadline) < new Date() && t.status !== 'DONE').length;
    const inProgressCount = tasks.filter(t => t.status === 'IN_PROGRESS').length;
    const completedCount = tasks.filter(t => t.status === 'DONE').length;
    const myTasksCount = tasks.filter(t => t.assignedTo?._id === user?._id).length;
    const todoCount = tasks.filter(t => t.status === 'TODO').length;

    const generateChartData = () => {
        const dataMap = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
            dataMap.push({ name: dayName, created: 0, completed: 0, dateStr: d.toDateString() });
        }

        tasks.forEach(task => {
            const createdMatch = dataMap.find(d => d.dateStr === new Date(task.createdAt).toDateString());
            if (createdMatch) createdMatch.created += 1;

            if (task.status === 'DONE') {
                const updateMatch = dataMap.find(d => d.dateStr === new Date(task.updatedAt).toDateString());
                if (updateMatch) updateMatch.completed += 1;
            }
        });
        return dataMap;
    };
    const chartData = generateChartData();

    const generateActivityFeed = () => {
        const events = [];
        projects.forEach(p => {
            events.push({
                id: `p-create-${p._id}`,
                user: p.createdBy?.name || 'Administrator',
                action: 'created project',
                text: `Project '${p.name}' created`,
                timestamp: new Date(p.createdAt)
            });
        });
        tasks.forEach(t => {
            events.push({
                id: `t-create-${t._id}`,
                user: t.assignedTo?.name || 'Administrator',
                action: 'created task',
                text: `Task '${t.title}' in '${t.projectId?.name || 'Global Node'}'`,
                status: t.status,
                timestamp: new Date(t.createdAt)
            });
            if (new Date(t.updatedAt).getTime() - new Date(t.createdAt).getTime() > 2000) {
                events.push({
                    id: `t-update-${t._id}`,
                    user: t.assignedTo?.name || 'Administrator',
                    action: 'updated task state',
                    text: `Task '${t.title}' recently modified.`,
                    status: t.status,
                    timestamp: new Date(t.updatedAt)
                });
            }
        });
        events.sort((a, b) => b.timestamp - a.timestamp);
        return events.slice(0, 5); // Display top 5 chronological mutations
    };
    const recentActivities = generateActivityFeed();

    return (
        <div className="w-full h-full max-w-6xl mx-auto flex flex-col space-y-6 relative">
            <div className="flex justify-between items-end border-b border-brand-black pb-4 mb-2">
                <div>
                    <div className="text-[9px] font-bold tracking-[0.2em] text-gray-500 mb-2 uppercase">/ Overview</div>
                    <h1 className="text-4xl font-black tracking-tighter leading-none mb-2">Good day, {user?.name?.split(' ')[0] || 'User'}.</h1>
                    <p className="text-sm font-medium text-gray-500">Here's what your team is working on this week — updated live from the API.</p>
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={() => setShowTaskModal(true)} className="bg-white text-brand-black px-4 py-2.5 font-bold text-[10px] tracking-widest uppercase flex items-center border border-brand-black hover:bg-gray-50 transition-colors">
                        + Generate Task
                    </button>
                    <button onClick={() => navigate('/projects')} className="bg-brand-black text-white px-4 py-2.5 font-bold text-[10px] tracking-widest uppercase flex items-center border border-brand-black hover:bg-white hover:text-brand-black transition-colors">
                        + New Project <span className="ml-2 font-serif text-base leading-none transform -translate-y-px">↗</span>
                    </button>
                </div>
            </div>

            {/* Main 4 Metric Cards */}
            <div className="grid grid-cols-4 gap-0 border border-brand-black bg-brand-black gap-px">
                <div className="flex flex-col justify-between bg-white p-6 relative">
                    <div className="flex justify-between items-start mb-10">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400">Total Tasks</span>
                        <Layers className="w-4 h-4 text-gray-400" />
                    </div>
                    <span className="text-6xl font-black tracking-tighter">{tasks.length}</span>
                </div>

                <div className="flex flex-col justify-between bg-brand-orange text-white p-6 relative">
                    <div className="flex justify-between items-start mb-10">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/90">In Progress</span>
                        <Clock className="w-4 h-4 text-white/80" />
                    </div>
                    <span className="text-6xl font-black tracking-tighter">{inProgressCount}</span>
                </div>

                <div className="flex flex-col justify-between bg-brand-black text-white p-6 relative">
                    <div className="flex justify-between items-start mb-10">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-400">Completed</span>
                        <CheckCircle className="w-4 h-4 text-gray-500" />
                    </div>
                    <span className="text-6xl font-black tracking-tighter">{completedCount}</span>
                </div>

                <div className="flex flex-col justify-between bg-brand-pink p-6 relative">
                    <div className="flex justify-between items-start mb-10">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-red-400">Overdue</span>
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                    </div>
                    <span className="text-6xl font-black tracking-tighter text-red-500">{getOverdueCount()}</span>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-2">
                {/* Chart Section */}
                <div className="col-span-2 border border-brand-black p-6 bg-white min-h-[320px] flex flex-col">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <div className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-1">Weekly Throughput</div>
                            <h2 className="text-lg font-black tracking-tight">Created vs Completed</h2>
                        </div>
                        <div className="flex space-x-4 text-[9px] font-bold tracking-widest uppercase">
                            <div className="flex items-center"><div className="w-2 h-2 bg-brand-black mr-2"></div>Created</div>
                            <div className="flex items-center"><div className="w-2 h-2 bg-brand-orange mr-2"></div>Completed</div>
                        </div>
                    </div>
                    <div className="flex-1 w-full -ml-6">
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={{ stroke: '#cbd5e1' }} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontFamily: 'monospace' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontFamily: 'monospace' }} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                                <Bar dataKey="created" fill="#1a1a1a" barSize={12} radius={[0, 0, 0, 0]} />
                                <Bar dataKey="completed" fill="#ff4d00" barSize={12} radius={[0, 0, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Activity Feed Section */}
                <div className="border border-brand-black p-6 bg-white flex flex-col h-full overflow-hidden">
                    <div className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-1">Activity Feed</div>
                    <h2 className="text-lg font-black tracking-tight mb-8">What's happening</h2>

                    <div className="space-y-6 overflow-y-auto custom-scrollbar flex-1 pr-2">
                        {recentActivities.length === 0 ? (
                            <div className="text-xs text-gray-400 font-medium p-6 border border-dashed border-gray-200 text-center">No recent activity detected.</div>
                        ) : recentActivities.map((event) => (
                            <div key={event.id} className="border-b border-gray-100 pb-5 last:border-0 relative pl-4 border-l-2 border-transparent">
                                <div className="absolute left-[-1px] top-1 w-1.5 h-1.5 bg-brand-orange"></div>
                                <div className="font-bold text-xs mb-1 text-brand-black flex items-center justify-between">
                                    <span>{event.user}</span>
                                    {event.status && (
                                        <span className={`px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest ${event.status === 'DONE' ? 'bg-brand-black text-white' : event.status === 'IN_PROGRESS' ? 'bg-brand-orange text-white' : 'bg-gray-200 text-gray-600'}`}>
                                            {event.status.replace('_', ' ')}
                                        </span>
                                    )}
                                </div>
                                <div className="text-xs text-gray-500 mb-1 leading-relaxed">
                                    <span className="text-gray-900 font-medium">{event.action}</span> — {event.text}
                                </div>
                                <div className="text-[9px] font-mono text-gray-400 mt-2">
                                    {event.timestamp.toLocaleString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Functional Action Bottom 3 Navigation Cards */}
            <div className="grid grid-cols-3 gap-6">
                <div onClick={() => navigate('/my-tasks')} className="border border-brand-black p-5 flex items-center justify-between bg-white hover:bg-gray-50 cursor-pointer hover:shadow-[4px_4px_0_0_rgba(26,26,26,1)] transition-all">
                    <div className="flex items-center space-x-4">
                        <User className="w-5 h-5 text-gray-700" strokeWidth={2.5} />
                        <div className="flex flex-col">
                            <div className="text-[8px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-0.5">My Tasks</div>
                            <div className="text-2xl font-black tracking-tighter leading-none">{myTasksCount}</div>
                        </div>
                    </div>
                </div>
                <div onClick={() => navigate('/my-tasks')} className="border border-brand-black p-5 flex items-center justify-between bg-white hover:bg-gray-50 cursor-pointer hover:shadow-[4px_4px_0_0_rgba(26,26,26,1)] transition-all">
                    <div className="flex items-center space-x-4">
                        <ListTodo className="w-5 h-5 text-gray-700" strokeWidth={2.5} />
                        <div className="flex flex-col">
                            <div className="text-[8px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-0.5">Todo Engine</div>
                            <div className="text-2xl font-black tracking-tighter leading-none">{todoCount}</div>
                        </div>
                    </div>
                </div>
                <div onClick={() => navigate('/projects')} className="border border-brand-black p-5 flex items-center justify-between bg-white hover:bg-gray-50 cursor-pointer hover:shadow-[4px_4px_0_0_rgba(26,26,26,1)] transition-all">
                    <div className="flex items-center space-x-4">
                        <Boxes className="w-5 h-5 text-gray-700" strokeWidth={2.5} />
                        <div className="flex flex-col">
                            <div className="text-[8px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-0.5">Projects Array</div>
                            <div className="text-2xl font-black tracking-tighter leading-none">{projects.length}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Universal Task Creation Modal Context */}
            {showTaskModal && (
                <div className="fixed inset-0 bg-brand-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white border-2 border-brand-black p-10 w-full max-w-md shadow-2xl">
                        <div className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-2">/ DATABASE INJECTION</div>
                        <h2 className="text-2xl font-black tracking-tight mb-8 leading-none">Compile New Task Node</h2>
                        <form onSubmit={handleCreateTask} className="space-y-5">
                            <div>
                                <label className="block text-[9px] font-bold tracking-widest uppercase text-brand-black mb-2">Process Header</label>
                                <input type="text" required value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} className="w-full text-sm font-medium border border-gray-300 p-2.5 bg-gray-50 focus:bg-white focus:border-brand-black focus:outline-none" />
                            </div>
                            <div>
                                <label className="block text-[9px] font-bold tracking-widest uppercase text-brand-black mb-2">Target Dependency Root (Project)</label>
                                <select required value={newTask.projectId} onChange={e => setNewTask({ ...newTask, projectId: e.target.value })} className="w-full text-sm border border-gray-300 p-2.5 bg-gray-50 justify-between items-center focus:outline-none focus:border-brand-black appearance-none">
                                    <option value="" disabled>Select Core Node...</option>
                                    {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[9px] font-bold tracking-widest uppercase text-brand-black mb-2">Threat / Priority Level</label>
                                <select value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })} className="w-full text-sm border border-gray-300 p-2.5 bg-gray-50 focus:outline-none focus:border-brand-black appearance-none">
                                    <option value="LOW">Low (Background Task)</option>
                                    <option value="MEDIUM">Medium (Standard Execution)</option>
                                    <option value="HIGH">High (Immediate Resolve)</option>
                                </select>
                            </div>
                            <div className="flex justify-end space-x-6 pt-6 border-t border-gray-100 mt-2">
                                <button type="button" onClick={() => setShowTaskModal(false)} className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-brand-black transition-colors">Abort Execution</button>
                                <button type="submit" className="bg-brand-black text-white px-6 py-3 text-[10px] font-bold uppercase tracking-widest border border-brand-black hover:bg-white hover:text-brand-black transition-colors">Inject Payload</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

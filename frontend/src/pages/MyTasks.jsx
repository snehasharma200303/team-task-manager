import { useState, useEffect, useContext } from 'react';
import api from '../api/axiosInstance';
import { Search, AlertTriangle, Calendar, Edit3, User, Clock } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function MyTasks() {
    const { user } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    // Advanced Toolkit Filters 
    const [searchQuery, setSearchQuery] = useState('');
    const [overdueFilter, setOverdueFilter] = useState(false);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/tasks');
            setTasks(data);
        } catch (e) {
            console.error('Data sync failed:', e);
        } finally {
            setLoading(false);
        }
    };

    /** 
     * KANBAN DRAG & DROP ENGINE 
     **/
    const handleDragStart = (e, taskId) => {
        e.dataTransfer.setData('taskId', taskId);
        // Stylistic ghost effect
        e.target.style.opacity = '0.5';
    };

    const handleDragEnd = (e) => {
        e.target.style.opacity = '1';
    };

    const handleDragOver = (e) => {
        e.preventDefault(); // allow drop
    };

    const handleDrop = async (e, newStatus) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        if (!taskId) return;

        const targetTask = tasks.find(t => t._id === taskId);
        if (!targetTask || targetTask.status === newStatus) return;

        // Verify RBAC natively before making call
        if (user?.role !== 'Admin' && targetTask.assignedTo?._id !== user?._id) {
            alert("ACCESS DENIED: Standard operations locked - You can only modify explicitly mapped dependencies.");
            return;
        }

        // OPTIMISTIC SYNC: Reflect UI changes instantly
        const originalTasks = [...tasks];
        const updatedTasks = tasks.map(t => t._id === taskId ? { ...t, status: newStatus } : t);
        setTasks(updatedTasks);

        try {
            // Commit to Database securely
            await api.put(`/tasks/${taskId}`, { status: newStatus });
        } catch (err) {
            // Revert state if DB commit fails
            setTasks(originalTasks);
            alert(err.response?.data?.message || 'Server Rejected Kanban Migration Hook.');
        }
    };


    const filteredTasks = tasks.filter(task => {
        let matches = true;
        if (searchQuery) matches = task.title.toLowerCase().includes(searchQuery.toLowerCase());
        if (overdueFilter) matches = matches && new Date(task.deadline) < new Date() && task.status !== 'DONE';
        return matches;
    });

    const KanbanColumn = ({ status, heading }) => {
        const columnTasks = filteredTasks.filter(t => t.status === status);

        return (
            <div
                className={`flex-1 flex flex-col border-[3px] border-brand-black bg-gray-50 max-h-[70vh] transition-colors`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, status)}
            >
                <div className="bg-brand-black text-white px-5 py-4 flex justify-between items-center border-b-[3px] border-brand-black">
                    <h2 className="text-xs font-black tracking-[0.2em] uppercase">{heading}</h2>
                    <span className="text-[10px] font-mono tracking-widest px-2 py-0.5 bg-white text-brand-black font-black leading-none">
                        {columnTasks.length}
                    </span>
                </div>

                <div className="p-3 space-y-3 overflow-y-auto custom-scrollbar flex-1">
                    {loading ? (
                        <div className="text-center text-[10px] font-bold tracking-widest text-gray-400 mt-8 uppercase animate-pulse">Syncing...</div>
                    ) : columnTasks.length === 0 ? (
                        <div className="w-full h-full min-h-[100px] border-2 border-dashed border-gray-300 flex items-center justify-center text-[10px] uppercase tracking-widest font-bold text-gray-400">
                            DROP ZONE
                        </div>
                    ) : (
                        columnTasks.map(task => {
                            const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'DONE';
                            const draggableAllowed = user?.role === 'Admin' || task.assignedTo?._id === user?._id;

                            return (
                                <div
                                    key={task._id}
                                    draggable={draggableAllowed}
                                    onDragStart={(e) => handleDragStart(e, task._id)}
                                    onDragEnd={handleDragEnd}
                                    className={`bg-white border-2 border-brand-black p-4 relative group hover:shadow-[4px_4px_0_0_rgba(26,26,26,1)] transition-all ${!draggableAllowed ? 'cursor-not-allowed opacity-80' : 'cursor-grab active:cursor-grabbing'} ${task.status === 'DONE' ? 'opacity-70 bg-gray-50' : ''}`}
                                >
                                    {isOverdue && (
                                        <div className="absolute -top-3 -right-2 bg-brand-pink border-2 border-brand-black px-2 py-0.5 flex items-center text-red-600 shadow-[2px_2px_0_0_rgba(26,26,26,1)] z-10 hover:scale-105 transition-transform">
                                            <AlertTriangle className="w-3 h-3 mr-1 font-black" />
                                            <span className="text-[9px] font-black tracking-widest uppercase">OVERDUE</span>
                                        </div>
                                    )}

                                    <h3 className={`text-sm font-bold tracking-tight mb-2 pr-4 leading-tight ${task.status === 'DONE' ? 'line-through text-gray-500' : 'text-brand-black'}`}>
                                        {task.title}
                                    </h3>

                                    <div className="text-[10px] font-mono uppercase text-gray-500 mb-4 bg-gray-100 inline-block px-1.5 py-0.5 border border-gray-200">
                                        {task.projectId?.name || 'Local Matrix'}
                                    </div>

                                    <div className="flex justify-between items-center border-t-2 border-gray-100 pt-3 mt-auto">
                                        <div className="flex items-center text-[9px] font-black uppercase tracking-widest text-brand-black truncate max-w-[50%]">
                                            <User className="w-3 h-3 mr-1 text-gray-400 stroke-[3px]" />
                                            {task.assignedTo?.name?.split(' ')[0] || 'Unassigned'}
                                        </div>

                                        <div className="flex items-center text-[9px] font-mono font-bold tracking-widest relative group">
                                            <input
                                                type="date"
                                                value={task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : ''}
                                                onMouseDown={(e) => e.stopPropagation()}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    const newDeadline = e.target.value;
                                                    const originalTasks = [...tasks];
                                                    const updatedTasks = tasks.map(t => t._id === task._id ? { ...t, deadline: newDeadline } : t);
                                                    setTasks(updatedTasks);

                                                    api.put(`/tasks/${task._id}`, { deadline: newDeadline }).catch(err => {
                                                        setTasks(originalTasks);
                                                        alert(err.response?.data?.message || 'Data Sync execution failed.');
                                                    });
                                                }}
                                                className={`outline-none border-none bg-transparent cursor-pointer font-black ${isOverdue ? 'text-red-600' : 'text-gray-400'} focus:ring-0`}
                                            />
                                        </div>
                                    </div>

                                    {/* EXPLICIT STATUS UPDATER */}
                                    <div className="mt-3 pt-3 border-t-2 border-gray-100 flex items-center justify-between">
                                        <span className="text-[8px] font-black tracking-widest uppercase text-gray-400">Status Control</span>
                                        <select
                                            value={task.status}
                                            onMouseDown={(e) => e.stopPropagation()}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                const newStatus = e.target.value;
                                                const originalTasks = [...tasks];
                                                const updatedTasks = tasks.map(t => t._id === task._id ? { ...t, status: newStatus } : t);
                                                setTasks(updatedTasks);

                                                api.put(`/tasks/${task._id}`, { status: newStatus }).catch(err => {
                                                    setTasks(originalTasks);
                                                    alert(err.response?.data?.message || 'Data Sync execution failed. Access Denied.');
                                                });
                                            }}
                                            className={`outline-none cursor-pointer border-2 border-brand-black text-[9px] uppercase tracking-widest font-black py-1 px-2 ${task.status === 'DONE' ? 'bg-brand-black text-white' : 'bg-white text-brand-black hover:bg-gray-100'}`}
                                        >
                                            <option value="TODO">To Do</option>
                                            <option value="IN_PROGRESS">In Progress</option>
                                            <option value="DONE">Completed</option>
                                        </select>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="w-full h-full max-w-7xl mx-auto flex flex-col pt-1">
            <div className="mb-6 border-b-[3px] border-brand-black pb-5">
                <div className="flex justify-between items-end">
                    <div>
                        <div className="text-[9px] font-bold tracking-[0.2em] text-gray-500 mb-2 uppercase">/ KANBAN ENGINE</div>
                        <h1 className="text-[2.75rem] font-black tracking-tighter leading-none mb-3">Live Interactive Pipeline</h1>
                        <p className="text-sm font-semibold text-gray-500">Drag and drop dependencies physically to manipulate database entries intuitively.</p>
                    </div>
                </div>
            </div>

            {/* Tactical Control Bar */}
            <div className="flex items-center space-x-4 mb-6">
                <div className="flex-1 relative max-w-md shadow-sm">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 stroke-[3px]" />
                    <input
                        type="text"
                        placeholder="Search matrix nodes by Title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full border-2 border-brand-black pl-12 pr-4 py-3 text-sm font-bold focus:outline-none placeholder-gray-400 focus:bg-gray-50 transition-colors"
                    />
                </div>

                <button
                    onClick={() => setOverdueFilter(!overdueFilter)}
                    className={`border-2 border-brand-black px-6 py-3 text-xs font-black tracking-widest uppercase flex items-center transition-all ${overdueFilter ? 'bg-brand-pink text-red-600 shadow-[3px_3px_0_0_rgba(26,26,26,1)] translate-x-[-1px] translate-y-[-1px]' : 'bg-white hover:bg-gray-50 text-brand-black'}`}
                >
                    <AlertTriangle className="w-4 h-4 mr-2 stroke-[2.5px]" />
                    OVERDUE FILTER
                </button>
            </div>

            {/* Core Drag & Drop Container */}
            <div className="flex gap-6 flex-1 min-h-[50vh] pb-8">
                <KanbanColumn status="TODO" heading="Todo Matrix" />
                <KanbanColumn status="IN_PROGRESS" heading="In Execution" />
                <KanbanColumn status="DONE" heading="Completed Flow" />
            </div>
        </div>
    );
}

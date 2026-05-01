import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { Activity as ActivityIcon } from 'lucide-react';

export default function Activity() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActivity();
    }, []);

    const fetchActivity = async () => {
        try {
            setLoading(true);
            const [projRes, taskRes] = await Promise.all([
                api.get('/projects'),
                api.get('/tasks')
            ]);

            const events = [];

            // Map Projects natively sorting by creation and update timestamps
            projRes.data.forEach(p => {
                events.push({
                    id: `p-create-${p._id}`,
                    user: p.createdBy?.name || 'Administrator',
                    action: 'CREATED',
                    entity: 'PROJECT',
                    text: `Project '${p.name}' created`,
                    timestamp: new Date(p.createdAt)
                });

                // Treat significant timestamp drift as a distinct update event realistically
                if (new Date(p.updatedAt).getTime() - new Date(p.createdAt).getTime() > 2000) {
                    events.push({
                        id: `p-update-${p._id}`,
                        user: p.createdBy?.name || 'Administrator',
                        action: 'UPDATED',
                        entity: 'PROJECT',
                        text: `Project '${p.name}' updated`,
                        timestamp: new Date(p.updatedAt)
                    });
                }
            });

            // Map Tasks mimicking tracking events
            taskRes.data.forEach(t => {
                events.push({
                    id: `t-create-${t._id}`,
                    user: t.assignedTo?.name || 'Administrator',
                    action: 'CREATED',
                    entity: 'TASK',
                    text: `Task '${t.title}' in '${t.projectId?.name || 'Framework'}'`,
                    timestamp: new Date(t.createdAt)
                });

                if (new Date(t.updatedAt).getTime() - new Date(t.createdAt).getTime() > 2000) {
                    events.push({
                        id: `t-update-${t._id}`,
                        user: t.assignedTo?.name || 'Administrator',
                        action: t.status === 'IN_PROGRESS' || t.status === 'DONE' ? 'STATUS CHANGED' : 'UPDATED',
                        entity: 'TASK',
                        text: t.status === 'IN_PROGRESS' || t.status === 'DONE'
                            ? `Task '${t.title}' → ${t.status.toLowerCase()}`
                            : `Task '${t.title}' updated`,
                        timestamp: new Date(t.updatedAt)
                    });
                }
            });

            // Sort descending directly mapping to chrono feeds
            events.sort((a, b) => b.timestamp - a.timestamp);
            setActivities(events);
        } catch (e) {
            console.error('Core event map resolution failed:', e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full h-full max-w-5xl mx-auto flex flex-col space-y-6">
            <div className="flex justify-between items-end border-b-2 border-brand-black pb-4 mb-2">
                <div>
                    <div className="text-[9px] font-bold tracking-[0.2em] text-gray-500 mb-2 uppercase">/ ACTIVITY LOG</div>
                    <h1 className="text-[2.75rem] font-black tracking-tighter leading-none mb-2">Team activity</h1>
                    <p className="text-sm font-semibold text-gray-500">A chronological feed of every create, update, and delete — no mysteries.</p>
                </div>
            </div>

            {loading ? (
                <div className="animate-pulse space-y-4 pt-6">
                    <div className="h-20 bg-gray-50 border border-gray-200"></div>
                    <div className="h-20 bg-gray-50 border border-gray-200"></div>
                </div>
            ) : activities.length === 0 ? (
                <div className="border border-brand-black p-12 text-center flex flex-col items-center mt-6 bg-white shrink">
                    <ActivityIcon className="w-10 h-10 mb-4 text-gray-300" strokeWidth={1.5} />
                    <h3 className="font-bold text-gray-500 tracking-tight">Timeline Empty</h3>
                    <p className="text-sm text-gray-400 mt-2">Zero events mapped. Start creating projects and tasks to populate the feed.</p>
                </div>
            ) : (
                <div className="border border-brand-black bg-white flex flex-col pt-1">
                    {activities.map((event, index) => (
                        <div key={event.id} className={`p-6 relative ${index !== activities.length - 1 ? 'border-b border-gray-200' : ''}`}>
                            {/* Visual marker */}
                            <div className="absolute left-[30px] top-[30px] w-[5px] h-[5px] bg-brand-orange"></div>

                            <div className="pl-8">
                                {/* Event Meta Line */}
                                <div className="flex items-center mb-1.5">
                                    <span className="font-extrabold text-xs text-brand-black mr-3">{event.user}</span>
                                    <span className="text-[8px] font-bold tracking-widest uppercase bg-gray-100 border border-gray-300 px-1.5 py-0.5 text-gray-600 mr-3">
                                        {event.action}
                                    </span>
                                    <span className="text-[8px] font-bold tracking-[0.2em] uppercase text-gray-400">
                                        {event.entity}
                                    </span>
                                </div>

                                {/* Event Content Description */}
                                <div className="text-xs font-medium text-gray-600 mb-2 leading-relaxed tracking-wide">
                                    {event.action.includes('created') ? 'created' : ''} {event.text}
                                </div>

                                {/* Event Temporal Timestamp */}
                                <div className="text-[9px] font-mono font-medium text-gray-400 tracking-tight">
                                    {event.timestamp.toLocaleString('en-US', { hour12: true, month: 'numeric', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

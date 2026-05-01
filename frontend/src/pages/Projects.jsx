import { useState, useEffect } from 'react';
import api from '../api/axiosInstance';
import { Folder } from 'lucide-react';

export default function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    // Creation State Management Module
    const [showModal, setShowModal] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', description: '' });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/projects');
            setProjects(data);
        } catch (error) {
            console.error('Projects sync failed:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('/projects', newProject);
            setProjects([...projects, data]);
            setShowModal(false);
            setNewProject({ name: '', description: '' });
        } catch (e) {
            console.error('Build failure:', e);
        }
    };

    return (
        <div className="w-full h-full max-w-6xl mx-auto flex flex-col space-y-6">
            <div className="flex justify-between items-end border-b border-brand-black pb-4 mb-2">
                <div>
                    <div className="text-[9px] font-bold tracking-[0.2em] text-gray-500 mb-2 uppercase">/ Projects Registry</div>
                    <h1 className="text-4xl font-black tracking-tighter leading-none mb-2">Centralized Hub</h1>
                    <p className="text-sm font-medium text-gray-500">Cross-communicate securely via segregated project directories.</p>
                </div>
                <button onClick={() => setShowModal(true)} className="bg-brand-black text-white px-4 py-2.5 font-bold text-[10px] tracking-widest uppercase flex items-center border border-brand-black hover:bg-white hover:text-brand-black transition-colors">
                    + New Workspace Module <span className="ml-2 font-serif text-base leading-none transform -translate-y-px">↗</span>
                </button>
            </div>

            {loading ? (
                <div className="animate-pulse flex space-x-6 pt-4">
                    <div className="h-32 bg-gray-50 border border-gray-200 w-1/2"></div>
                    <div className="h-32 bg-gray-50 border border-gray-200 w-1/2"></div>
                </div>
            ) : projects.length === 0 ? (
                <div className="border border-brand-black p-12 text-center flex flex-col items-center mt-6 bg-white">
                    <Folder className="w-12 h-12 mb-6 text-gray-300 stroke-1" />
                    <h3 className="font-bold tracking-tight text-gray-600">Directory Absent</h3>
                    <p className="text-sm text-gray-400 mt-2">Initialize your root project to allow team injection operations.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-6 mt-4">
                    {projects.map((proj) => (
                        <div key={proj._id} className="border border-brand-black p-6 bg-white hover:bg-gray-50 hover:shadow-[4px_4px_0_0_rgba(26,26,26,1)] transition-all cursor-pointer relative group">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-xl font-black tracking-tight">{proj.name}</h2>
                                <div className="w-2 h-2 bg-brand-orange mt-1"></div>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed mb-6">{proj.description}</p>
                            <div className="flex items-center justify-between border-t border-gray-200 pt-4 mt-auto">
                                <div className="text-[9px] font-bold tracking-widest uppercase text-gray-400">Total Members // {proj.members?.length || 0}</div>
                                <div className="text-[9px] font-mono text-gray-400">EPOCH. {new Date(proj.createdAt).toLocaleDateString()}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Creation Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-brand-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white border-2 border-brand-black p-10 w-full max-w-md shadow-2xl relative">
                        <div className="text-[9px] font-bold tracking-[0.2em] text-gray-400 uppercase mb-2">/ INITIALIZATION SEQUENCE</div>
                        <h2 className="text-2xl font-black tracking-tight mb-8 leading-none">Scaffold Project Node</h2>
                        <form onSubmit={handleCreate} className="space-y-6">
                            <div>
                                <label className="block text-[9px] font-bold tracking-widest uppercase text-brand-black mb-2">Protocol Identifier (Name)</label>
                                <input type="text" required value={newProject.name} onChange={e => setNewProject({ ...newProject, name: e.target.value })} className="w-full text-sm font-medium border border-gray-300 p-3 bg-gray-50 focus:bg-white focus:border-brand-black focus:outline-none transition-colors" placeholder="e.g. Apollo Mission Analytics" />
                            </div>
                            <div>
                                <label className="block text-[9px] font-bold tracking-widest uppercase text-brand-black mb-2">Operational Goal (Description)</label>
                                <textarea required value={newProject.description} onChange={e => setNewProject({ ...newProject, description: e.target.value })} className="w-full text-sm border border-gray-300 p-3 bg-gray-50 focus:bg-white focus:border-brand-black focus:outline-none h-28 resize-none transition-colors"></textarea>
                            </div>
                            <div className="flex justify-end space-x-6 pt-4 border-t border-gray-100">
                                <button type="button" onClick={() => setShowModal(false)} className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-brand-black transition-colors">Abort Execution</button>
                                <button type="submit" className="bg-brand-black text-white px-6 py-3 text-[10px] font-bold uppercase tracking-widest border border-brand-black hover:bg-white hover:text-brand-black transition-colors">Launch Module</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

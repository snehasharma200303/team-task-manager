import Topbar from './Topbar';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
    return (
        <div className="flex flex-col h-screen bg-white text-brand-black font-sans overflow-hidden">
            <Topbar />
            <div className="flex flex-1 overflow-hidden border-t border-brand-black">
                <Sidebar />
                <main className="flex-1 overflow-y-auto px-10 py-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

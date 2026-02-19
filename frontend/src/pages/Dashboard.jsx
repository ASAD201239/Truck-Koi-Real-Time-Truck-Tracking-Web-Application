import { Truck, Users, MapPin, Activity } from 'lucide-react';

const stats = [
    { label: 'Total Trucks', value: '24', icon: Truck, color: 'bg-blue-500' },
    { label: 'Active Drivers', value: '18', icon: Users, color: 'bg-emerald-500' },
    { label: 'Live Trips', value: '7', icon: MapPin, color: 'bg-orange-500' },
    { label: 'Efficiency', value: '94%', icon: Activity, color: 'bg-purple-500' },
];

export default function Dashboard() {
    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.label} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
                            </div>
                            <div className={`${stat.color} p-3 rounded-xl text-white`}>
                                <stat.icon size={24} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Trips</h3>
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-slate-100">
                                        <Truck size={18} className="text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-800">TR-8820</p>
                                        <p className="text-xs text-slate-500">To: Port Terminal A</p>
                                    </div>
                                </div>
                                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">In Transit</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <button className="p-4 bg-blue-50 text-blue-700 rounded-xl font-bold hover:bg-blue-100 transition-colors">
                            Add New Truck
                        </button>
                        <button className="p-4 bg-emerald-50 text-emerald-700 rounded-xl font-bold hover:bg-emerald-100 transition-colors">
                            Register Driver
                        </button>
                        <button className="p-4 bg-orange-50 text-orange-700 rounded-xl font-bold hover:bg-orange-100 transition-colors">
                            Assign Trip
                        </button>
                        <button className="p-4 bg-purple-50 text-purple-700 rounded-xl font-bold hover:bg-purple-100 transition-colors">
                            Export Stats
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

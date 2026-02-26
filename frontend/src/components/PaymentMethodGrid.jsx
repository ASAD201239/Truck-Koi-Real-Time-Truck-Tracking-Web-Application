import { Phone, Info, ShieldCheck } from 'lucide-react';

/**
 * Improved Logo Components with official-like styling
 */

function BkashLogo() {
    return (
        <div className="relative w-14 h-14 flex items-center justify-center rounded-2xl bg-[#E2136E] overflow-hidden shadow-inner group-hover:shadow-lg transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
            <svg viewBox="0 0 100 100" className="w-10 h-10 drop-shadow-md">
                <path d="M15,20 L85,20 L85,80 L15,80 Z" fill="none" stroke="white" strokeWidth="4" />
                <text x="50" y="55" textAnchor="middle" fill="white" fontSize="24" fontWeight="900" fontFamily="sans-serif">bKash</text>
            </svg>
        </div>
    );
}

function NagadLogo() {
    return (
        <div className="relative w-14 h-14 flex items-center justify-center rounded-2xl bg-[#ED1C24] overflow-hidden shadow-inner group-hover:shadow-lg transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-[#F7941D]/50" />
            <svg viewBox="0 0 100 100" className="w-10 h-10 drop-shadow-md">
                <circle cx="50" cy="50" r="40" fill="none" stroke="white" strokeWidth="4" />
                <text x="50" y="55" textAnchor="middle" fill="white" fontSize="22" fontWeight="900" fontFamily="sans-serif">নগদ</text>
            </svg>
        </div>
    );
}

function RocketLogo() {
    return (
        <div className="relative w-14 h-14 flex items-center justify-center rounded-2xl bg-[#8C3494] overflow-hidden shadow-inner group-hover:shadow-lg transition-all duration-500">
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
            <svg viewBox="0 0 100 100" className="w-11 h-11 drop-shadow-md">
                <path d="M50,15 L80,85 L20,85 Z" fill="none" stroke="white" strokeWidth="4" />
                <text x="50" y="75" textAnchor="middle" fill="white" fontSize="18" fontWeight="900" fontFamily="sans-serif">Rocket</text>
            </svg>
        </div>
    );
}

const paymentMethods = [
    {
        id: 'bkash',
        name: 'bKash',
        bnName: 'বিকাশ',
        tagline: 'সবচেয়ে জনপ্রিয়',
        number: '01XXXXXXXXX',
        type: 'Personal',
        color: '#E2136E',
        gradient: 'from-[#E2136E] to-[#D12053]',
        light: 'bg-pink-50',
        text: 'text-[#E2136E]',
        Logo: BkashLogo,
    },
    {
        id: 'nagad',
        name: 'Nagad',
        bnName: 'নগদ',
        tagline: 'দ্রুত ও সহজ',
        number: '01XXXXXXXXX',
        type: 'Merchant',
        color: '#F7941D',
        gradient: 'from-[#F7941D] to-[#ED1C24]',
        light: 'bg-orange-50',
        text: 'text-[#F7941D]',
        Logo: NagadLogo,
    },
    {
        id: 'rocket',
        name: 'Rocket',
        bnName: 'রকেট',
        tagline: 'ডাচ-বাংলা ব্যাংক',
        number: '01XXXXXXXXX',
        type: 'Personal',
        color: '#8C3494',
        gradient: 'from-[#8C3494] to-[#702978]',
        light: 'bg-purple-50',
        text: 'text-[#8C3494]',
        Logo: RocketLogo,
    },
];

export default function PaymentMethodGrid({ selected, onSelect }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {paymentMethods.map((method) => {
                const isSelected = selected === method.id;
                return (
                    <div
                        key={method.id}
                        onClick={() => onSelect(method.id)}
                        className={`
                            relative group cursor-pointer overflow-hidden rounded-[2rem] border-2 transition-all duration-500
                            ${isSelected
                                ? 'border-transparent shadow-2xl scale-[1.03] -translate-y-1'
                                : 'border-slate-100 hover:border-slate-200 bg-white hover:shadow-xl hover:-translate-y-1'
                            }
                        `}
                    >
                        {/* Gradient Background for Selected State */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${method.gradient} opacity-0 transition-opacity duration-500 ${isSelected ? 'opacity-100' : 'group-hover:opacity-5'}`} />

                        <div className="relative z-10 p-7 flex flex-col items-center gap-4">
                            {/* Logo Wrapper */}
                            <div className={`
                                p-1 rounded-[1.5rem] transition-all duration-500
                                ${isSelected ? 'bg-white shadow-lg rotate-0' : 'bg-slate-50 rotate-[-5deg] group-hover:rotate-0'}
                            `}>
                                <method.Logo />
                            </div>

                            {/* Center Content */}
                            <div className="text-center">
                                <h3 className={`text-2xl font-black tracking-tight mb-0.5 transition-colors duration-300 ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                                    {method.bnName}
                                </h3>
                                <p className={`text-[10px] font-black uppercase tracking-[0.2em] opacity-60 ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                                    {method.name} Pay
                                </p>
                            </div>

                            {/* Status Badges */}
                            <div className="flex flex-col items-center gap-2">
                                <div className={`
                                    px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-300
                                    ${isSelected ? 'bg-white/20 text-white backdrop-blur-md' : 'bg-slate-100 text-slate-500'}
                                `}>
                                    {method.tagline}
                                </div>
                            </div>

                            {/* Divider */}
                            <div className={`w-8 h-1 rounded-full ${isSelected ? 'bg-white/40' : 'bg-slate-100'}`} />

                            {/* Contact Info */}
                            <div className={`flex items-center gap-2 transition-colors duration-300 ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                                <Phone size={14} className={isSelected ? 'text-white' : 'text-slate-300'} />
                                <span className="text-xs font-black tracking-wider">{method.number}</span>
                                <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded border ${isSelected ? 'border-white/40' : 'border-slate-100'}`}>
                                    {method.type}
                                </span>
                            </div>
                        </div>

                        {/* Selected Tick Icon */}
                        {isSelected && (
                            <div className="absolute top-4 right-4 bg-white text-emerald-500 p-1.5 rounded-full shadow-lg animate-in zoom-in duration-300">
                                <ShieldCheck size={16} />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

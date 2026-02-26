import { useState } from 'react';
import { CheckCircle2, Phone } from 'lucide-react';

/**
 * Inline SVG logos for Bangladeshi mobile payment gateways
 * Using simple, clean branded representations
 */

function BkashLogo() {
    return (
        <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
            <rect width="60" height="60" rx="16" fill="#D12053" />
            <text x="50%" y="58%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="14" fontWeight="900" fontFamily="Arial, sans-serif">bKash</text>
        </svg>
    );
}

function NagadLogo() {
    return (
        <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
            <rect width="60" height="60" rx="16" fill="#F7941D" />
            <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="14" fontWeight="900" fontFamily="Arial, sans-serif">Nagad</text>
        </svg>
    );
}

function RocketLogo() {
    return (
        <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
            <rect width="60" height="60" rx="16" fill="#8533A1" />
            <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="11" fontWeight="900" fontFamily="Arial, sans-serif">Rocket</text>
        </svg>
    );
}

const paymentMethods = [
    {
        id: 'bkash',
        name: 'bKash',
        bnName: 'বিকাশ',
        tagline: 'সবচেয়ে জনপ্রিয়',
        number: '01XXXXXXXXX',
        color: '#D12053',
        bg: 'bg-[#D12053]',
        border: 'border-[#D12053]',
        light: 'bg-pink-50',
        text: 'text-[#D12053]',
        Logo: BkashLogo,
    },
    {
        id: 'nagad',
        name: 'Nagad',
        bnName: 'নগদ',
        tagline: 'দ্রুত ও সহজ',
        number: '01XXXXXXXXX',
        color: '#F7941D',
        bg: 'bg-[#F7941D]',
        border: 'border-[#F7941D]',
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
        color: '#8533A1',
        bg: 'bg-[#8533A1]',
        border: 'border-[#8533A1]',
        light: 'bg-purple-50',
        text: 'text-[#8533A1]',
        Logo: RocketLogo,
    },
];

export default function PaymentMethodGrid({ selected, onSelect }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {paymentMethods.map((method) => {
                const isSelected = selected === method.id;
                return (
                    <button
                        key={method.id}
                        onClick={() => onSelect(method.id)}
                        className={`
                            relative overflow-hidden rounded-2xl border-2 p-6
                            flex flex-col items-center gap-3
                            transition-all duration-300 cursor-pointer
                            group focus:outline-none focus:ring-2 focus:ring-offset-2
                            ${isSelected
                                ? `${method.border} shadow-xl scale-[1.02]`
                                : 'border-slate-100 hover:border-slate-200 bg-white hover:shadow-md'
                            }
                        `}
                    >
                        {/* Selected indicator */}
                        {isSelected && (
                            <div
                                className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: method.color }}
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4 text-white fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </div>
                        )}

                        {/* Top colored bar */}
                        <div
                            className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl transition-all duration-300"
                            style={{ backgroundColor: isSelected ? method.color : 'transparent' }}
                        />

                        {/* Logo */}
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${isSelected ? method.light : 'bg-slate-50'}`}>
                            <method.Logo />
                        </div>

                        {/* Bengali Name - big and prominent */}
                        <div className="text-center">
                            <p className={`text-2xl font-black tracking-tight transition-colors ${isSelected ? method.text : 'text-slate-800'}`}>
                                {method.bnName}
                            </p>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                {method.name}
                            </p>
                        </div>

                        {/* Tagline badge */}
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${isSelected
                            ? `text-white ${method.bg}`
                            : 'bg-slate-100 text-slate-500'
                            }`}>
                            {method.tagline}
                        </span>

                        {/* Mobile number hint */}
                        <div className="flex items-center gap-1.5 text-slate-400">
                            <Phone size={11} />
                            <span className="text-[11px] font-medium">{method.number}</span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}

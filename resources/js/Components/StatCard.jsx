
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function StatCard({
    title,
    amount,
    change,
    icon: Icon,
    color,
    positive = true,
}) {
    return (
        <div className="group rounded-2xl border border-white/5 bg-[#191c2d] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/30 hover:shadow-xl hover:shadow-violet-950/20">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-slate-400">{title}</p>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-white md:text-2xl">
                        {amount}
                    </h3>
                </div>

                <div className={`rounded-xl p-3 ${color}`}>
                    <Icon size={21} />
                </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
                <span className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold ${
                    positive
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-rose-500/10 text-rose-400'
                }`}>
                    {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {change}
                </span>
                <span className="text-xs text-slate-500">dari bulan lalu</span>
            </div>
        </div>
    );
}

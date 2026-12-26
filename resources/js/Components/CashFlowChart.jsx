
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Filler,
    Legend,
} from 'chart.js';

import { Line } from 'react-chartjs-2';
import { formatCurrency } from '../Utils/formatCurrency';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip,
    Filler,
    Legend
);

export default function CashFlowChart({ data }) {
    const labels = data?.labels ?? [];
    const income = data?.income ?? [];
    const expense = data?.expense ?? [];

    const isDark = document.documentElement.dataset.theme === 'dark';

    const mutedColor = isDark ? '#A1B2BB' : '#718096';
    const gridColor = isDark
        ? 'rgba(255,255,255,0.07)'
        : 'rgba(36,55,70,0.08)';

    const chartData = {
        labels,
        datasets: [
            {
                label: 'Pemasukan',
                data: income,
                borderColor: '#0F9D70',
                backgroundColor: 'rgba(15, 157, 112, 0.10)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: '#0F9D70',
            },
            {
                label: 'Pengeluaran',
                data: expense,
                borderColor: '#E15B64',
                backgroundColor: 'rgba(225, 91, 100, 0.08)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 7,
                pointBackgroundColor: '#E15B64',
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            intersect: false,
            mode: 'index',
        },
        plugins: {
            legend: {
                display: true,
                position: 'top',
                align: 'end',
                labels: {
                    color: mutedColor,
                    usePointStyle: true,
                    pointStyle: 'circle',
                    padding: 20,
                },
            },
            tooltip: {
                backgroundColor: isDark ? '#21343E' : '#FFFFFF',
                titleColor: isDark ? '#EAF2F4' : '#243746',
                bodyColor: isDark ? '#A1B2BB' : '#718096',
                padding: 12,
                borderColor: isDark ? '#344A55' : '#E3EAED',
                borderWidth: 1,
                callbacks: {
                    label: (context) => {
                        const val = Number(context.raw) || 0;
                        return `${context.dataset.label}: ${formatCurrency(val)}`;
                    },
                },
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: mutedColor,
                },
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: gridColor,
                },
                ticks: {
                    color: mutedColor,
                    callback: (value) => {
                        const num = Number(value) || 0;

                        if (num >= 1000000) {
                            return `Rp${(num / 1000000).toFixed(1)}jt`;
                        }

                        if (num >= 1000) {
                            return `Rp${(num / 1000).toFixed(0)}rb`;
                        }

                        return formatCurrency(num);
                    },
                },
            },
        },
    };

    return (
        <div className="h-[320px] w-full">
            <Line data={chartData} options={options} />
        </div>
    );
}

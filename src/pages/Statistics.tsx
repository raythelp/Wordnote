import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  BarElement
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useStore } from '../store/useStore';
import { Download, Upload } from 'lucide-react';
import { format, subDays } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Statistics() {
  const { cards, logs, importCards } = useStore();

  const labels = Array.from({ length: 7 }, (_, i) => format(subDays(new Date(), 6 - i), 'MMM dd'));
  
  const dailyData = labels.map(dateStr => {
    // Hacky match, logs use YYYY-MM-DD
    const correspondingLogDate = format(new Date(dateStr), 'yyyy-MM-dd');
    const row = logs.find(l => l.date === correspondingLogDate);
    return row ? row.count : 0;
  });

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
      },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } }, // Ensure no lines behind labels
    },
    elements: {
      line: { tension: 0.4 },
    }
  };

  const lineData = {
    labels,
    datasets: [
      {
        fill: true,
        label: 'Cards Reviewed',
        data: dailyData,
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        borderWidth: 2,
      },
    ],
  };

  const successRate = cards.length > 0 
    ? Math.round((cards.filter(c => c.easeFactor > 2).length / cards.length) * 100) 
    : 0;

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cards));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `wordnote_backup_${format(new Date(), 'yyyyMMdd')}.json`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          importCards(json);
          alert('Data imported successfully!');
        }
      } catch (err) {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-end">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Your Statistics</h1>
          <p className="text-gray-500 mt-2">Track your learning progress over time.</p>
        </div>
        <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-3 sm:gap-4">
          <label className="flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors shadow-sm">
            <Upload size={16} /> Import JSON
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button onClick={handleExport} className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-lg text-sm font-medium hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
            <Download size={16} /> Export JSON
          </button>
        </div>
      </header>

      <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm p-5 sm:p-6 md:p-8 min-h-[360px]">
        <h2 className="text-lg sm:text-xl font-semibold mb-5 sm:mb-6 text-gray-800 dark:text-gray-100">Learning Curve (Last 7 Days)</h2>
        <div className="h-64 sm:h-72 w-full relative">
          <Line options={chartOptions as any} data={lineData} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-medium text-gray-500">Total Cards Active</h3>
            <p className="text-5xl sm:text-6xl font-bold mt-4 tracking-tight text-gray-900 dark:text-gray-100">{cards.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-medium text-gray-500">Global Success Rate</h3>
            <div className="relative mt-4">
                <svg className="w-28 h-28 sm:w-32 sm:h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-100 dark:text-gray-800" />
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="351.85" strokeDashoffset={351.85 - (351.85 * successRate) / 100} className="text-indigo-500 transition-all duration-1000 ease-out" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl sm:text-3xl font-bold">{successRate}%</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
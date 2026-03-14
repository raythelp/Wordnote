import { useStore } from '../store/useStore';
import { BookOpen, CheckCircle, BarChart2, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { cards } = useStore();
  
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayCards = cards.filter(card => card.reviewDate <= Date.now());
  
  const totalCards = cards.length;
  const todayAdded = cards.filter(c => c.learnedAt >= todayStart.getTime()).length;
  const toReviewCount = todayCards.length;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Overview</h1>
        <p className="text-gray-500 mt-2">Welcome back. Here is your learning progress.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
        <StatCard title="Cards to Review" value={toReviewCount.toString()} icon={<BookOpen size={24} className="text-indigo-500" />} />
        <StatCard title="Total Cards" value={totalCards.toString()} icon={<BarChart2 size={24} className="text-blue-500" />} />
        <StatCard title="Added Today" value={todayAdded.toString()} icon={<CalendarDays size={24} className="text-green-500" />} />
        <StatCard title="Success Rate" value={totalCards > 0 ? `${Math.round((cards.filter(c => c.easeFactor > 2).length / totalCards) * 100)}%` : '0%'} icon={<CheckCircle size={24} className="text-purple-500" />} />
      </div>

      <div className="mt-6 md:mt-8 bg-white dark:bg-gray-900 rounded-3xl p-5 sm:p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-6">
          <h2 className="text-xl font-semibold">Today's Session</h2>
          {toReviewCount > 0 && (
            <Link to="/study" className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-medium transition-colors">
              Start Studying
            </Link>
          )}
        </div>
        
        {toReviewCount === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">You're all caught up!</h3>
            <p className="text-gray-500 mt-2">No more cards to review today. Take a break or add new words.</p>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <p className="text-gray-600 dark:text-gray-400">
              You currently have <span className="font-bold text-gray-900 dark:text-white">{toReviewCount}</span> cards waiting for review.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-900 p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm flex items-center gap-3 sm:gap-4">
      <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-2xl">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className="text-xl sm:text-2xl font-bold mt-1 tracking-tight">{value}</p>
      </div>
    </div>
  );
}
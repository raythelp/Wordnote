import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { format } from 'date-fns';

export default function WordList() {
  const { cards, deleteCard } = useStore();
  const [search, setSearch] = useState('');
  const [sortParam, setSortParam] = useState<'reviewDate' | 'learnedAt'>('learnedAt');

  const sortedCards = [...cards].sort((a, b) => (b[sortParam] || 0) - (a[sortParam] || 0));
  const filteredCards = sortedCards.filter(card => {
    const wordStr = card.word ? card.word.toLowerCase() : '';
    const transStr = card.translation ? card.translation.toLowerCase() : '';
    const defStr = card.definition ? card.definition.toLowerCase() : '';
    const searchStr = search.toLowerCase();
    
    return wordStr.includes(searchStr) || 
           transStr.includes(searchStr) ||
           defStr.includes(searchStr);
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Word Library</h1>
          <p className="text-gray-500 mt-2">Manage your vocabulary.</p>
        </div>
        <Link to="/add" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-medium transition-colors">
          Add Word
        </Link>
      </header>

      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search words..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-gray-100 placeholder:text-gray-400"
          />
        </div>
        <select 
          value={sortParam}
          onChange={(e) => setSortParam(e.target.value as any)}
          className="px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-700 dark:text-gray-300 transition-all"
        >
          <option value="learnedAt">Recently Added</option>
          <option value="reviewDate">Next Review Date</option>
        </select>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/20 text-gray-500 dark:text-gray-400 text-sm tracking-wide">
              <th className="py-4 px-6 font-medium">Word</th>
              <th className="py-4 px-6 font-medium">Translation</th>
              <th className="py-4 px-6 font-medium">Next Review</th>
              <th className="py-4 px-6 font-medium">Reviews</th>
              <th className="py-4 px-6 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {filteredCards.length > 0 ? (
              filteredCards.map((card) => (
                <tr key={card.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/10 transition-colors group">
                  <td className="py-4 px-6 font-medium text-gray-900 dark:text-gray-100">{card.word}</td>
                  <td className="py-4 px-6 text-gray-600 dark:text-gray-400">{card.translation}</td>
                  <td className="py-4 px-6 text-gray-500 text-sm">{format(card.reviewDate, 'MMM d, yyyy')}</td>
                  <td className="py-4 px-6 text-gray-500 text-sm">{card.reviewCount}</td>
                  <td className="py-4 px-6 text-right">
                    <button 
                      onClick={() => deleteCard(card.id)}
                      className="text-red-500 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity text-sm font-medium px-3 py-1 bg-red-50 dark:bg-red-900/10 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-12 text-center text-gray-500">
                  No words found. Try adding some!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
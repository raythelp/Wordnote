import { useState } from 'react';
import { useStore } from '../store/useStore';
import { createCard } from '../utils/sm2';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export default function AddWord() {
  const { addCard } = useStore();
  const navigate = useNavigate();

  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAutoFetch = async () => {
    if (!word) return;
    if (translation && definition) return; // both filled
    
    setLoading(true);
    setError('');
    
    try {
      // 1. Fetch Definition (Free Dictionary API)
      if (!definition) {
        try {
          const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
          if (dictRes.ok) {
            const dictData = await dictRes.json();
            if (dictData?.[0]?.meanings?.[0]?.definitions?.[0]?.definition) {
              setDefinition(dictData[0].meanings[0].definitions[0].definition);
            }
          }
        } catch (e) {
          console.warn("Dictionary API failed", e);
        }
      }

      // 2. Fetch Translation (MyMemory Free API for EN -> ZH-TW)
      if (!translation) {
        try {
          const transRes = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|zh-TW`);
          if (transRes.ok) {
            const transData = await transRes.json();
            if (transData?.responseData?.translatedText) {
              const result = transData.responseData.translatedText;
              if (result !== word && !result.includes("LIMIT EXCEEDED")) {
                setTranslation(result);
              }
            }
          }
        } catch (e) {
          console.warn("Translation API failed", e);
        }
      }

    } catch (err: any) {
      setError('Auto-fetch encountered an error.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word) return;

    if (!translation && !definition) {
      setError('Please provide at least a translation or definition');
      return;
    }

    const newCard = createCard(word, translation, definition, example);
    addCard(newCard);
    
    setWord('');
    setTranslation('');
    setDefinition('');
    setExample('');
    navigate('/list');
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Add New Word</h1>
        <p className="text-gray-500 mt-2">Expand your vocabulary base.</p>
      </header>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 p-5 sm:p-6 md:p-8 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Word (English)</label>
          <input 
            type="text" 
            value={word}
            onChange={(e) => setWord(e.target.value)}
            onBlur={handleAutoFetch}
            placeholder="e.g. Obfuscate"
            required
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-gray-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Translation (Chinese)</label>
            {loading && <Loader2 className="animate-spin text-gray-400" size={16} />}
          </div>
          <input 
            type="text" 
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="Auto-translates to Traditional Chinese on blur"
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-gray-100"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Definition (English)</label>
          <textarea 
            value={definition}
            onChange={(e) => setDefinition(e.target.value)}
            placeholder="Auto-fetches English definition on blur"
            rows={2}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-gray-100 resize-none"
          />
          {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Example (Optional)</label>
          <textarea 
            value={example}
            onChange={(e) => setExample(e.target.value)}
            placeholder="The code was obfuscated to prevent reverse engineering..."
            rows={3}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all dark:text-gray-100 resize-none"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading || !word}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-medium transition-colors"
        >
          Add to Cards
        </button>
      </form>
    </div>
  );
}
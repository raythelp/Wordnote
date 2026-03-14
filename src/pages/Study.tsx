import { useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { calculateNextReview, ReviewGrade } from '../utils/sm2';
import clsx from 'clsx';
import { CheckCircle2 } from 'lucide-react';

const FALLBACK_CHOICES = ['這是錯誤選項', '這不是正確翻譯', '請選擇最接近的翻譯'];

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export default function Study() {
  const { cards, updateCard, logStudy } = useStore();
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  // Study mode now focuses on choosing Chinese translation.
  const dueCards = useMemo(
    () => cards.filter(card => card.reviewDate <= Date.now() && card.translation.trim()),
    [cards],
  );

  const currentCard = dueCards[0];
  const isAnswered = selectedChoice !== null;
  const isCorrect = isAnswered && selectedChoice === currentCard?.translation;

  const choices = useMemo(() => {
    if (!currentCard) return [];

    const correct = currentCard.translation.trim();
    const pool = cards
      .filter(card => card.id !== currentCard.id && card.translation.trim())
      .map(card => card.translation.trim())
      .filter((text, index, arr) => arr.indexOf(text) === index && text !== correct);

    const distractors = shuffle(pool).slice(0, 3);
    let fallbackIdx = 0;
    while (distractors.length < 3) {
      distractors.push(FALLBACK_CHOICES[fallbackIdx % FALLBACK_CHOICES.length]);
      fallbackIdx += 1;
    }

    return shuffle([correct, ...distractors]);
  }, [cards, currentCard]);

  const handleGrade = (grade: ReviewGrade) => {
    if (!currentCard) return;

    const nextState = calculateNextReview(currentCard, grade);
    updateCard(currentCard.id, nextState);
    logStudy();

    // Current card leaves today's queue after scheduling; next due card becomes index 0.
    setSelectedChoice(null);
  };

  const handleSelectChoice = (choice: string) => {
    if (isAnswered) return;
    setSelectedChoice(choice);
  };

  if (dueCards.length === 0 || !currentCard) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={40} />
        </div>
        <h2 className="text-3xl font-bold tracking-tight mb-2">Session Complete!</h2>
        <p className="text-gray-500 max-w-sm">You have reviewed all your pending cards for today. Great job!</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center justify-center h-full min-h-[70vh] animate-in fade-in duration-500">
      <div className="w-full bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xl p-5 sm:p-8 md:p-12 text-center">
        <span className="text-gray-400 text-sm tracking-widest uppercase">Word</span>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mt-4 break-words">{currentCard.word}</h1>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-2 sm:gap-3 text-left">
          {choices.map(choice => (
            <button
              key={choice}
              onClick={() => handleSelectChoice(choice)}
              className={clsx(
                'w-full rounded-xl px-4 py-3 border transition-all text-sm sm:text-base',
                !isAnswered && 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-500',
                isAnswered && choice === currentCard.translation && 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700 text-green-700 dark:text-green-300',
                isAnswered && selectedChoice === choice && choice !== currentCard.translation && 'bg-red-50 dark:bg-red-900/20 border-red-300 dark:border-red-700 text-red-700 dark:text-red-300',
                isAnswered && selectedChoice !== choice && choice !== currentCard.translation && 'opacity-70 border-gray-200 dark:border-gray-700',
              )}
              disabled={isAnswered}
            >
              {choice}
            </button>
          ))}
        </div>
      </div>

      <div className={clsx('mt-6 text-sm font-medium', !isAnswered && 'text-gray-500 dark:text-gray-400')}>
        {!isAnswered && '請選擇正確的中文翻譯'}
        {isAnswered && isCorrect && '答對了，請選擇這張卡的記憶難度'}
        {isAnswered && !isCorrect && `答錯了，正確答案是：${currentCard.translation}`}
      </div>

      {isAnswered && (
        <div className="w-full mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 transition-all duration-300">
          <button onClick={() => handleGrade('Again')} className="py-3.5 rounded-2xl font-medium bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors border border-red-100 dark:border-red-900/30">Again</button>
          <button onClick={() => handleGrade('Hard')} className="py-3.5 rounded-2xl font-medium bg-orange-50 text-orange-600 hover:bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400 dark:hover:bg-orange-900/40 transition-colors border border-orange-100 dark:border-orange-900/30">Hard</button>
          <button onClick={() => handleGrade('Good')} className="py-3.5 rounded-2xl font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors border border-blue-100 dark:border-blue-900/30">Good</button>
          <button onClick={() => handleGrade('Easy')} className="py-3.5 rounded-2xl font-medium bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 transition-colors border border-green-100 dark:border-green-900/30">Easy</button>
        </div>
      )}

      <div className="mt-8 text-gray-400 text-sm">
        Remaining: {dueCards.length} Cards
      </div>
    </div>
  );
}
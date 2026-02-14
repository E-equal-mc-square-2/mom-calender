import { useState, useEffect, useCallback, useRef } from 'react';
import {
  westernToMyanmar,
  formatMyanmarDate,
  getAstrologicalStatus,
  toMyanmarNumber,
  type AstrologicalStatus
} from './utils/myanmarCalendar';

function App() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isToday, setIsToday] = useState(true);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Update the date check
  useEffect(() => {
    const today = new Date();
    const isSameDay = 
      currentDate.getDate() === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear();
    setIsToday(isSameDay);
  }, [currentDate]);

  // Auto-update at midnight
  useEffect(() => {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();

    const timeout = setTimeout(() => {
      if (isToday) {
        setCurrentDate(new Date());
      }
    }, msUntilMidnight);

    return () => clearTimeout(timeout);
  }, [currentDate, isToday]);

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  const goToPreviousDay = useCallback(() => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  }, [currentDate]);

  const goToNextDay = useCallback(() => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  }, [currentDate]);

  // Touch handlers for swipe navigation
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    
    const diff = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (Math.abs(diff) > minSwipeDistance) {
      if (diff > 0) {
        // Swiped left - go to next day
        goToNextDay();
      } else {
        // Swiped right - go to previous day
        goToPreviousDay();
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
  }, [goToNextDay, goToPreviousDay]);

  // Calculate Myanmar date info
  const myanmarDate = westernToMyanmar(currentDate);
  const myanmarFullDate = formatMyanmarDate(currentDate);
  const astrology = getAstrologicalStatus(currentDate);

  // English date formatting
  const englishDay = currentDate.getDate();
  const englishMonth = currentDate.toLocaleDateString('en-US', { month: 'long' });
  const englishYear = currentDate.getFullYear();
  const englishDayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });

  // Background colors based on astrological status
  const getBackgroundClass = (status: AstrologicalStatus): string => {
    switch (status) {
      case 'auspicious':
        return 'bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-950';
      case 'inauspicious':
        return 'bg-gradient-to-b from-red-900 via-red-800 to-red-950';
      default:
        return 'bg-gradient-to-b from-amber-50 via-amber-100 to-orange-100';
    }
  };

  const getTextClass = (status: AstrologicalStatus): string => {
    switch (status) {
      case 'auspicious':
      case 'inauspicious':
        return 'text-white';
      default:
        return 'text-amber-900';
    }
  };

  const getBadgeClass = (status: AstrologicalStatus): string => {
    switch (status) {
      case 'auspicious':
        return 'bg-emerald-500 text-white shadow-emerald-400/50';
      case 'inauspicious':
        return 'bg-red-500 text-white shadow-red-400/50';
      default:
        return 'bg-amber-200 text-amber-800 shadow-amber-300/50';
    }
  };

  const getButtonClass = (status: AstrologicalStatus): string => {
    switch (status) {
      case 'auspicious':
        return 'bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-500';
      case 'inauspicious':
        return 'bg-red-700 hover:bg-red-600 text-white border-red-500';
      default:
        return 'bg-amber-200 hover:bg-amber-300 text-amber-900 border-amber-400';
    }
  };

  const getTodayButtonClass = (status: AstrologicalStatus): string => {
    switch (status) {
      case 'auspicious':
        return 'bg-white text-emerald-800 hover:bg-emerald-100';
      case 'inauspicious':
        return 'bg-white text-red-800 hover:bg-red-100';
      default:
        return 'bg-amber-800 text-white hover:bg-amber-700';
    }
  };

  const getSecondaryTextClass = (status: AstrologicalStatus): string => {
    switch (status) {
      case 'auspicious':
        return 'text-emerald-200';
      case 'inauspicious':
        return 'text-red-200';
      default:
        return 'text-amber-700';
    }
  };

  return (
    <div 
      className={`min-h-screen min-h-dvh w-full flex flex-col items-center justify-center p-4 transition-colors duration-500 select-none ${getBackgroundClass(astrology.status)}`}
      style={{ fontFamily: "'Pyidaungsu', 'Noto Sans Myanmar', 'Myanmar Text', sans-serif" }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Main Container */}
      <div className="w-full max-w-md flex flex-col items-center justify-center gap-3 md:gap-5">
        
        {/* Astrological Status Badge */}
        <div 
          className={`px-8 py-3 rounded-full text-2xl md:text-3xl font-bold shadow-xl ${getBadgeClass(astrology.status)}`}
        >
          {astrology.label}
        </div>

        {/* Main Date Display */}
        <div className="text-center">
          {/* Massive English Day */}
          <div className={`text-[8rem] sm:text-9xl md:text-[11rem] font-black leading-none tracking-tight ${getTextClass(astrology.status)}`}>
            {englishDay}
          </div>
          
          {/* Myanmar Day Name */}
          <div className={`text-4xl sm:text-5xl md:text-6xl font-bold mt-1 ${getTextClass(astrology.status)}`}>
            {myanmarDate.dayName}
          </div>
        </div>

        {/* English Date Info */}
        <div className={`text-center ${getSecondaryTextClass(astrology.status)}`}>
          <div className="text-lg md:text-xl font-medium">
            {englishDayName}, {englishMonth} {englishYear}
          </div>
        </div>

        {/* Full Myanmar Date */}
        <div 
          className={`text-center text-xl sm:text-2xl md:text-3xl font-semibold px-5 py-3 rounded-2xl ${
            astrology.status === 'normal' 
              ? 'bg-amber-200/60 text-amber-900' 
              : 'bg-white/15 ' + getTextClass(astrology.status)
          }`}
        >
          {myanmarFullDate}
        </div>

        {/* Moon Phase Info */}
        <div className={`text-center text-lg md:text-xl font-medium ${getSecondaryTextClass(astrology.status)}`}>
          {myanmarDate.moonPhase} {toMyanmarNumber(myanmarDate.fortnightDay)} ရက်နေ့
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-center gap-4 mt-4 w-full px-4">
          <button
            onClick={goToPreviousDay}
            className={`w-20 h-16 md:h-18 rounded-2xl text-3xl font-bold border-2 transition-transform active:scale-90 ${getButtonClass(astrology.status)}`}
            aria-label="Previous day"
          >
            ◀
          </button>
          
          {!isToday && (
            <button
              onClick={goToToday}
              className={`flex-1 max-w-[180px] h-16 md:h-18 rounded-2xl text-2xl md:text-3xl font-bold transition-transform active:scale-95 shadow-xl ${getTodayButtonClass(astrology.status)}`}
            >
              ယနေ့
            </button>
          )}
          
          <button
            onClick={goToNextDay}
            className={`w-20 h-16 md:h-18 rounded-2xl text-3xl font-bold border-2 transition-transform active:scale-90 ${getButtonClass(astrology.status)}`}
            aria-label="Next day"
          >
            ▶
          </button>
        </div>

        {/* Swipe hint */}
        <div className={`text-xs md:text-sm ${getSecondaryTextClass(astrology.status)} opacity-60 mt-2`}>
          ← ပွတ်ဆွဲ၍ ရက်ပြောင်းပါ →
        </div>

        {/* Date indicator if not today */}
        {!isToday && (
          <div className={`text-base font-medium ${getSecondaryTextClass(astrology.status)} opacity-80`}>
            (ယနေ့မဟုတ်ပါ)
          </div>
        )}
      </div>
    </div>
  );
}

export { App };

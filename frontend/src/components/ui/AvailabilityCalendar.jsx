import { useMemo, useState, useCallback } from 'react';

const MONTHS_PL = [
  'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
  'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień',
];

const DAYS_PL = [
  'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela',
];

// ── Pomocnicze ───────────────────────────────────────────────────────────────

function toYMD(date) {
  if (typeof date === 'string') return date.substring(0, 10);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function classifyDay(ymd, bookedRanges, todayYMD) {
  if (ymd < todayYMD) return { kind: 'past' };
  if (ymd === todayYMD) return { kind: 'today' };

  for (const range of bookedRanges) {
    const startYMD = toYMD(range.startDate);
    const endExcl = new Date(range.endDate);
    const endIncl = new Date(endExcl.getFullYear(), endExcl.getMonth(), endExcl.getDate() - 1);
    const endYMD = toYMD(endIncl);
    if (ymd >= startYMD && ymd <= endYMD) {
      return { kind: 'booked', isRangeStart: ymd === startYMD, isRangeEnd: ymd === endYMD };
    }
  }

  return { kind: 'available' };
}

function buildMonthMatrix(year, month) {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const totalVisibleCells = startOffset + daysInMonth;
  let weekCount = Math.ceil(totalVisibleCells / 7);
  if (weekCount <= 4) weekCount = 4;
  else if (weekCount <= 5) weekCount = 5;
  else weekCount = 6;

  const cells = Array.from({ length: weekCount * 7 }, (_, i) => {
    const dayNumber = i - startOffset + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) return { date: null, inMonth: false };
    return { date: new Date(year, month, dayNumber), inMonth: true };
  });

  return Array.from({ length: weekCount }, (_, row) =>
    cells.slice(row * 7, row * 7 + 7)
  );
}

function getSelectionState(ymd, { startDate, endDate }, hoverDate) {
  if (!startDate) return null;

  if (ymd === startDate) return 'sel-start';

  if (endDate) {
    if (ymd === endDate) return 'sel-end';
    if (ymd > startDate && ymd < endDate) return 'sel-mid';
    return null;
  }

  // Podgląd zakresu podczas najeżdżania (tylko gdy wybrano datę od)
  if (hoverDate && hoverDate > startDate) {
    if (ymd === hoverDate) return 'sel-hover-end';
    if (ymd > startDate && ymd < hoverDate) return 'sel-hover-mid';
  }

  return null;
}

// ── Mapy wizualne ────────────────────────────────────────────────────────────

const CELL_BG = {
  'sel-start': 'bg-blue-100',
  'sel-end': 'bg-blue-100',
  'sel-mid': 'bg-blue-50',
  'sel-hover-end': 'bg-blue-50',
  'sel-hover-mid': 'bg-blue-50/50',
  past: 'bg-white',
  today: 'bg-amber-50',
  booked: 'bg-red-100 hover:bg-red-200 transition-colors duration-150',
  available: 'bg-green-50 hover:bg-green-100 transition-colors duration-150',
};

const CIRCLE_CLS = {
  'sel-start': 'bg-blue-600 text-white font-bold ring-4 ring-blue-200 shadow-md',
  'sel-end': 'bg-blue-600 text-white font-bold ring-4 ring-blue-200 shadow-md',
  'sel-mid': 'text-blue-700 font-medium',
  'sel-hover-end': 'bg-blue-300 text-white',
  'sel-hover-mid': 'text-blue-400',
  past: 'text-gray-300',
  today: 'bg-amber-400 text-white font-bold ring-4 ring-amber-100 shadow-md shadow-amber-200/60',
  booked: 'text-red-700 font-semibold',
  available: 'text-green-800',
};

// ── Komórka dnia ─────────────────────────────────────────────────────────────

function DayCell({ date, inMonth, bookedRanges, todayYMD, selectedRange, hoverDate, onDaySelect, onHoverChange }) {
  if (!date || !inMonth) {
    return (
      <td className="h-20 align-top border border-gray-200 bg-gray-50/40">
        <div className="h-full w-full" />
      </td>
    );
  }

  const ymd = toYMD(date);
  const { kind } = classifyDay(ymd, bookedRanges, todayYMD);
  const isClickable = kind !== 'past' && kind !== 'booked';
  const selState = isClickable ? getSelectionState(ymd, selectedRange, hoverDate) : null;
  const visual = selState || kind;

  return (
    <td
      className={[
        'relative h-20 w-[14.285%] align-top border border-gray-200',
        CELL_BG[visual] ?? 'bg-white',
        isClickable && onDaySelect ? 'cursor-pointer' : '',
      ].join(' ')}
      onClick={() => isClickable && onDaySelect?.(ymd)}
      onMouseEnter={() => {
        if (!onHoverChange) return;
        onHoverChange(isClickable ? ymd : null);
      }}
    >
      <div className="flex h-full flex-col p-2">
        <div
          className={[
            'flex h-9 w-9 items-center justify-center rounded-full text-sm select-none transition-colors duration-100',
            CIRCLE_CLS[visual] ?? 'text-gray-700',
          ].join(' ')}
        >
          {date.getDate()}
        </div>
      </div>
    </td>
  );
}

// ── Główny komponent ─────────────────────────────────────────────────────────

export default function AvailabilityCalendar({
  bookedRanges = [],
  selectedRange = { startDate: '', endDate: '' },
  onDaySelect,
}) {
  const now = new Date();

  const [offset, setOffset] = useState(() => {
    if (!selectedRange.startDate) return 0;
    const start = new Date(selectedRange.startDate + 'T12:00:00');
    const months =
      (start.getFullYear() - now.getFullYear()) * 12 +
      (start.getMonth() - now.getMonth());
    return Math.max(0, months);
  });

  const [hoverDate, setHoverDate] = useState(null);

  const todayYMD = toYMD(now);
  const current = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const year = current.getFullYear();
  const month = current.getMonth();

  const rows = useMemo(() => buildMonthMatrix(year, month), [year, month]);

  const handleHoverChange = useCallback((ymd) => {
    if (!onDaySelect || !selectedRange.startDate || selectedRange.endDate) {
      setHoverDate(null);
    } else {
      setHoverDate(ymd);
    }
  }, [onDaySelect, selectedRange.startDate, selectedRange.endDate]);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

      {/* Pasek nawigacji */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50/60 px-5 py-3">
        <NavButton
          direction="prev"
          onClick={() => setOffset(o => Math.max(0, o - 1))}
          disabled={offset === 0}
        />
        <h3 className="text-base font-semibold text-gray-800 select-none">
          {MONTHS_PL[month]} {year}
        </h3>
        <NavButton direction="next" onClick={() => setOffset(o => o + 1)} />
      </div>

      {/* Tabela kalendarza */}
      <div className="overflow-x-auto">
        <table
          className="w-full table-fixed border-collapse"
          onMouseLeave={() => setHoverDate(null)}
        >
          <thead>
            <tr className="bg-gray-50/50">
              {DAYS_PL.map((day, index) => (
                <th
                  key={day}
                  scope="col"
                  className={[
                    'h-12 border border-gray-200 px-2 text-center text-xs font-semibold uppercase tracking-wider',
                    index >= 5 ? 'text-red-400' : 'text-gray-500',
                  ].join(' ')}
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map(({ date, inMonth }, columnIndex) => (
                  <DayCell
                    key={date ? toYMD(date) : `empty-${rowIndex}-${columnIndex}`}
                    date={date}
                    inMonth={inMonth}
                    bookedRanges={bookedRanges}
                    todayYMD={todayYMD}
                    selectedRange={selectedRange}
                    hoverDate={hoverDate}
                    onDaySelect={onDaySelect}
                    onHoverChange={handleHoverChange}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legenda */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-gray-100 bg-gray-50/60 px-5 py-3">
        <LegendItem cell="bg-blue-100" dot="bg-blue-600 ring-4 ring-blue-200" label="Wybrany zakres" />
        <LegendItem cell="bg-amber-50" dot="bg-amber-400 ring-[3px] ring-amber-100" label="Dzisiaj" />
        <LegendItem cell="bg-red-100" dot="bg-red-100" label="Zajęty" />
        <LegendItem cell="bg-green-50" dot="bg-green-50" label="Dostępny" />
        <LegendItem cell="bg-gray-50" dot="bg-white" label="Puste pole" />
      </div>
    </div>
  );
}

// ── Podkomponenty ────────────────────────────────────────────────────────────

function NavButton({ direction, onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === 'prev' ? 'Poprzedni miesiąc' : 'Następny miesiąc'}
      className={[
        'flex h-8 w-8 items-center justify-center rounded-full',
        'text-xl font-light text-gray-500',
        'transition-all duration-150 hover:bg-white hover:text-gray-800 hover:shadow-sm',
        'disabled:cursor-not-allowed disabled:opacity-25',
        'disabled:hover:bg-transparent disabled:hover:text-gray-500 disabled:hover:shadow-none',
      ].join(' ')}
    >
      {direction === 'prev' ? '‹' : '›'}
    </button>
  );
}

function LegendItem({ cell, dot, label }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-gray-200 ${cell}`}>
        <div className={`h-3.5 w-3.5 rounded-full ${dot}`} />
      </div>
      <span className="whitespace-nowrap text-xs text-gray-500">{label}</span>
    </div>
  );
}

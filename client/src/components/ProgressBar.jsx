const ProgressBar = ({ current, total }) => {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Question {current} of {total}
        </span>
        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{pct}%</span>
      </div>
      <div className="w-full h-2.5 rounded-full bg-slate-200/70 dark:bg-slate-700/70 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;

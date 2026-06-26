const Loader = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4">
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-200 dark:border-slate-700" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 dark:border-t-indigo-400 animate-spin" />
      </div>
      <p className="text-slate-600 dark:text-slate-300 font-semibold text-center animate-fade-in">
        {message}
      </p>
    </div>
  );
};

export default Loader;

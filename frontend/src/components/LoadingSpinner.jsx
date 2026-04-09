export default function LoadingSpinner({ className = '' }) {
  return (
    <div className={`flex justify-center items-center py-12 ${className}`}>
      <div className="w-10 h-10 border-2 border-laresa-warm border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

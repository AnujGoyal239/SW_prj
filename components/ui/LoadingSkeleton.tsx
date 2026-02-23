// Loading Skeleton Component for better UX

interface LoadingSkeletonProps {
  variant?: 'card' | 'text' | 'circle' | 'button' | 'form';
  count?: number;
  className?: string;
}

export default function LoadingSkeleton({ 
  variant = 'card', 
  count = 1,
  className = '' 
}: LoadingSkeletonProps) {
  const skeletons = Array.from({ length: count }, (_, i) => i);

  const renderSkeleton = () => {
    switch (variant) {
      case 'card':
        return (
          <div className={`bg-white/5 border border-white/10 rounded-3xl p-8 animate-pulse ${className}`}>
            <div className="h-4 bg-white/10 rounded-full w-1/3 mb-4"></div>
            <div className="h-8 bg-white/10 rounded-full w-2/3 mb-3"></div>
            <div className="h-3 bg-white/10 rounded-full w-full mb-2"></div>
            <div className="h-3 bg-white/10 rounded-full w-4/5"></div>
          </div>
        );
      
      case 'text':
        return (
          <div className={`animate-pulse ${className}`}>
            <div className="h-4 bg-white/10 rounded-full w-full mb-2"></div>
            <div className="h-4 bg-white/10 rounded-full w-5/6"></div>
          </div>
        );
      
      case 'circle':
        return (
          <div className={`w-12 h-12 bg-white/10 rounded-full animate-pulse ${className}`}></div>
        );
      
      case 'button':
        return (
          <div className={`h-14 bg-white/10 rounded-3xl animate-pulse ${className}`}></div>
        );
      
      case 'form':
        return (
          <div className={`space-y-6 ${className}`}>
            <div className="animate-pulse">
              <div className="h-3 bg-white/10 rounded-full w-1/4 mb-2"></div>
              <div className="h-12 bg-white/10 rounded-2xl"></div>
            </div>
            <div className="animate-pulse">
              <div className="h-3 bg-white/10 rounded-full w-1/4 mb-2"></div>
              <div className="h-12 bg-white/10 rounded-2xl"></div>
            </div>
            <div className="h-14 bg-white/10 rounded-3xl animate-pulse"></div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <>
      {skeletons.map((i) => (
        <div key={i}>{renderSkeleton()}</div>
      ))}
    </>
  );
}

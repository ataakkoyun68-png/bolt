import { Loader } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function LoadingSpinner({
  message = 'Yükleniyor...',
  size = 'md',
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex items-center justify-center h-96">
      <div className="text-center">
        <Loader
          className={`${sizeClasses[size]} text-blue-600 animate-spin mx-auto mb-4`}
        />
        <p className="text-gray-600 font-medium">{message}</p>
      </div>
    </div>
  );
}

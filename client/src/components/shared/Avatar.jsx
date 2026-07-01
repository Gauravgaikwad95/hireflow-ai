import { getInitials } from '../../utils/formatters.js';

const sizeMap = { xs: 'w-6 h-6 text-xs', sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-base', xl: 'w-20 h-20 text-xl' };

export default function Avatar({ src, name, size = 'md', className = '' }) {
  if (src) return <img src={src} alt={name} className={`${sizeMap[size]} rounded-full object-cover ${className}`} />;
  return (
    <div className={`${sizeMap[size]} rounded-full bg-gradient-to-br from-primary-400 to-brand-500 flex items-center justify-center text-white font-semibold flex-shrink-0 ${className}`}>
      {getInitials(name)}
    </div>
  );
}

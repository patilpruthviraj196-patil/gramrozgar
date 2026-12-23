import React from 'react';
import { motion } from 'framer-motion';
import { getAvailabilityColor, getAvailabilityLabel } from '../../utils/helpers';
import useLanguageStore from '../../store/languageStore';

export default function AvailabilityBadge({ status, size = 'md', showDot = true }) {
  const { language } = useLanguageStore();
  const colors = getAvailabilityColor(status);
  const label = getAvailabilityLabel(status, language);
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-3 py-1', lg: 'text-base px-4 py-1.5' };

  return (
    <span className={`inline-flex items-center rounded-full font-semibold border ${colors.bg} ${colors.text} ${colors.border} ${sizes[size]}`}>
      {showDot && (
        <motion.span
          animate={status === 'available_today' ? { scale: [1, 1.3, 1] } : {}}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className={`w-2 h-2 rounded-full mr-1.5 ${colors.dot}`}
        />
      )}
      {label}
    </span>
  );
}

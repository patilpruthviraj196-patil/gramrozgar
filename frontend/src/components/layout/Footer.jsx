import React from 'react';
import { Link } from 'react-router-dom';
import useLanguageStore from '../../store/languageStore';

export default function Footer() {
  const { t } = useLanguageStore();
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 gradient-green rounded-xl flex items-center justify-center text-white font-bold">ग्र</div>
              <div>
                <div className="font-bold text-white text-lg">GramRozgar</div>
                <div className="text-xs text-gray-400">{t('appName')}</div>
              </div>
            </div>
            <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
              {t('heroDescription')}
            </p>
            <p className="text-xs text-gray-500 mt-3">{t('footerTagline')}</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">{t('footerPlatform')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/how-it-works" className="hover:text-primary-400 transition-colors">{t('howItWorks')}</Link></li>
              <li><Link to="/about" className="hover:text-primary-400 transition-colors">{t('about')}</Link></li>
              <li><Link to="/success-stories" className="hover:text-primary-400 transition-colors">{t('successStories')}</Link></li>
              <li><Link to="/contact" className="hover:text-primary-400 transition-colors">{t('contact')}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">{t('footerForUsers')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register" className="hover:text-primary-400 transition-colors">{t('joinAsFarmer')}</Link></li>
              <li><Link to="/register" className="hover:text-primary-400 transition-colors">{t('joinAsWorker')}</Link></li>
              <li><Link to="/register" className="hover:text-primary-400 transition-colors">{t('registerAsTeamLeader')}</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">© 2024 GramRozgar. {t('footerRights')}</p>
          <p className="text-xs text-gray-500">🌾 {t('appTagline')}</p>
        </div>
      </div>
    </footer>
  );
}

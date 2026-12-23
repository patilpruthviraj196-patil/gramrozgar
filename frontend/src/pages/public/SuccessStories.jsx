import React from 'react';
import { motion } from 'framer-motion';
import DynamicText from '../../components/ui/DynamicText';
import useLanguageStore from '../../store/languageStore';

const stories = [
  { name: 'Ramesh Patil', roleKey: 'farmer', village: 'Pandharpur, Solapur', rating: 5, story: 'Before GramRozgar, I used to spend half a day calling workers one by one. Last season during sugarcane cutting, I found 8 workers in 10 minutes. My entire 15-acre field was harvested on time!', image: '👨‍🌾', saving: 'Saved 2 days of searching' },
  { name: 'Vijay Kamble', roleKey: 'worker', village: 'Kurduwadi, Solapur', rating: 5, story: 'I used to sit idle for days waiting for work. After joining GramRozgar, I get 3-4 job requests every week. My monthly income has doubled. Now my family is financially stable.', image: '👷', saving: '₹8,000 extra/month' },
  { name: 'Suresh Salunke', roleKey: 'teamLeader', village: 'Pandharpur, Solapur', rating: 5, story: 'I manage a team of 12 workers. Before, I struggled to get bulk contracts. Now farmers directly contact my team through GramRozgar. We completed 95 jobs last season!', image: '👥', saving: '95 jobs completed' },
  { name: 'Anita Yadav', roleKey: 'worker', village: 'Barshi, Solapur', rating: 4, story: 'As a woman worker specializing in animal care, I was difficult to find. GramRozgar helped me showcase my skills. Now I have regular clients who call me every month.', image: '👩‍🌾', saving: 'Stable monthly income' },
];

export default function SuccessStories() {
  const { t } = useLanguageStore();

  return (
    <div className="page-container py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-2">{t('successStories')}</h1>
        <p className="text-gray-500 text-lg">{t('successStoriesSubtitle')}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stories.map((s, i) => (
          <motion.div key={s.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
            className="card hover:shadow-lg transition-all"
          >
            <div className="flex items-start gap-4">
              <div className="text-5xl">{s.image}</div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg"><DynamicText text={s.name} type="name" /></h3>
                <p className="text-sm text-gray-500">{t(s.roleKey)} • <DynamicText text={s.village} /></p>
                <div className="text-yellow-400 text-sm mt-0.5">{'★'.repeat(s.rating)}</div>
              </div>
            </div>
            <p className="mt-4 text-gray-600 leading-relaxed italic">"<DynamicText text={s.story} />"</p>
            <div className="mt-4 bg-primary-50 rounded-xl px-4 py-2 inline-block">
              <span className="text-primary-700 font-semibold text-sm">✅ <DynamicText text={s.saving} /></span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

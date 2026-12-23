import { useEffect, useState } from 'react';
import useLanguageStore from '../../store/languageStore';
import { translateDynamic } from '../../utils/dynamicTranslate';

export default function DynamicText({ text, type = 'auto' }) {
  const { language } = useLanguageStore();
  const [output, setOutput] = useState(text);

  useEffect(() => {
    let active = true;
    setOutput(text);
    if (!text) return;

    translateDynamic(text, language, type)
      .then(res => {
        if (active && res) setOutput(res);
      })
      .catch(() => {
        if (active) setOutput(text);
      });
    return () => { active = false; };
  }, [text, language, type]);

  return output || null;
}
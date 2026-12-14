'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { I18N_LANGUAGES } from '@/i18n/config';
import { DirectionProvider as RadixDirectionProvider } from '@radix-ui/react-direction';

const LanguageContext = createContext(undefined);

// Safe browser check
const isBrowser = typeof window !== 'undefined';

function I18nProvider({ children }) {
  // Use state initializer function to avoid direct window access during initialization
  const [languageCode, setLanguageCode] = useState('en'); // Default to 'en'

  // Load from localStorage only after component mounts
  useEffect(() => {
    if (isBrowser) {
      const savedLanguage = localStorage.getItem('language');
      if (savedLanguage) {
        setLanguageCode(savedLanguage);
      }
    }
  }, []);

  // Find the current language configuration based on the language code
  const language =
    I18N_LANGUAGES.find((lang) => lang.code === languageCode) ||
    I18N_LANGUAGES[0];

  useEffect(() => {
    if (isBrowser) {
      localStorage.setItem('language', languageCode);
      
      if (language?.direction) {
        document.documentElement.setAttribute('dir', language.direction);
      }
    }
  }, [languageCode, language]);

  const changeLanguage = (code) => {
    setLanguageCode(code);
  };

  return (
    <LanguageContext.Provider
      value={{ languageCode, changeLanguage, language }}
    >
      <RadixDirectionProvider dir={language.direction}>
        {children}
      </RadixDirectionProvider>
    </LanguageContext.Provider>
  );
}

const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within an I18nProvider');
  }
  return context;
};

export { I18nProvider, useLanguage };

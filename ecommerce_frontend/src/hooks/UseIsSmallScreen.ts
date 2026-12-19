import { useEffect, useState } from 'react';

// true below 1024px , the same query as tailwind max-lg , where touch screens have no hover so cards show open
export default function useIsSmallScreen() {
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(window.matchMedia('(width < 1024px)').matches);

  useEffect(() => {
    const query = window.matchMedia('(width < 1024px)');
    function handleChange() {
      setIsSmallScreen(query.matches);
    }
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return isSmallScreen;
}

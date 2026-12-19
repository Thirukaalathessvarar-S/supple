import { useEffect } from 'react';


export default function useScrollLock() {
  useEffect(() => {
    // a modal opened over another one finds the page locked already , the first lock undoes it
    if (document.body.classList.contains('overflow-hidden')) {
      return;
    }
    // the page is pinned where it is and the scrollbar stays , so nothing changes width or shifts
    const scrollY = window.scrollY;
    const hasScrollbar = window.innerWidth > document.documentElement.clientWidth;
    if (hasScrollbar) {
      document.documentElement.style.overflowY = 'scroll';
    }
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.classList.add('overflow-hidden');
    return () => {
      document.body.classList.remove('overflow-hidden');
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.documentElement.style.overflowY = '';
      window.scrollTo({ top: scrollY, behavior: 'instant' });
    };
  }, []);
}

import { useEffect, useRef, useState } from 'react';

// true when a sideways scrolling row is at its end or has nothing to scroll , so its edge fade can go
export default function useScrollEnd() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isAtEnd, setIsAtEnd] = useState<boolean>(false);

  function checkEnd() {
    const row = scrollRef.current;
    if (!row) return;
    setIsAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
  }

  useEffect(() => {
    checkEnd();
    window.addEventListener('resize', checkEnd);
    return () => window.removeEventListener('resize', checkEnd);
  }, []);

  return { scrollRef, isAtEnd, checkEnd };
}

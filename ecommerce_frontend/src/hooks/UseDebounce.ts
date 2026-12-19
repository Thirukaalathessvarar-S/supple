import { useEffect, useState } from 'react';

// the value once typing has stopped for delay ms , so a search box sends one request , not one per key
export default function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState<string>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value]);

  return debounced;
}

import { useEffect } from 'react';

// every page gets its own browser tab title , so tabs , history and search results tell the pages apart
export default function usePageTitle(title: string, description?: string) {
  useEffect(() => {
    document.title = title === '' ? 'Supple' : `${title} | Supple`;
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    }
  }, [title, description]);
}

import { useEffect, useState } from 'react';
export default function useJson(url) {
  const [d, setD] = useState(null);
  useEffect(() => { fetch(url).then((r) => r.json()).then(setD); }, [url]);
  return d;
}

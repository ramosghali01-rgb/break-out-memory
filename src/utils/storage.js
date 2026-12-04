const K = 'cassesite_run', D = 'cassesite_done';
export const fresh = () => ({ recovered: [], score: 0, lives: 3, destroyed: 0 });
export const loadRun = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
export const saveRun = (s) => { try { localStorage.setItem(K, JSON.stringify(s)); } catch { /* ignore */ } };
export const clearRun = () => { try { localStorage.removeItem(K); localStorage.removeItem(D); } catch { /* ignore */ } };
export const isDone = () => { try { return localStorage.getItem(D) === '1'; } catch { return false; } };
export const setDone = () => { try { localStorage.setItem(D, '1'); } catch { /* ignore */ } };

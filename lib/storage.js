// utils/storage.ts
export const setData = (key, value) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
};

export const getData = (key) => {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(key);
  try {
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const removeData = (key) => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(key);
};

import { useEffect, useState } from 'react';

/** 仅保存在本浏览器的偏好（API Key 也走这里，不写死、不上传） */
export function useLocalStorage(key: string, initial = ''): [string, (v: string) => void] {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch {
      /* 隐私模式下 localStorage 可能不可用，静默忽略 */
    }
  }, [key, value]);
  return [value, setValue];
}

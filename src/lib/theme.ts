import { useEffect, useState } from "react";
const KEY = "labpilot.theme";
export function useTheme() {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    setDark(localStorage.getItem(KEY) !== "light");
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("light", !dark);
  }, [dark]);
  const toggle = (v: boolean) => {
    setDark(v);
    localStorage.setItem(KEY, v ? "dark" : "light");
  };
  return { dark, toggle };
}

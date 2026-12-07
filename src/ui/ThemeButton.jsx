import { Monitor, Moon, Sun } from 'lucide-react';
import useTheme from '../hooks/useTheme';

const themes = { light: [Sun, 'dark'], dark: [Moon, 'system'], system: [Monitor, 'light'] };

/** Steps through light, dark and system. Settings has all three side by side. */
const ThemeButton = ({ className = '' }) => {
  const { choice, setTheme } = useTheme();
  const [Icon, next] = themes[choice] || themes.system;
  const label = `Theme: ${choice}. Switch to ${next}`;
  return (
    <button type="button" onClick={() => setTheme(next)} className={`icon-btn ${className}`} aria-label={label} title={label}>
      <Icon size={18} />
    </button>
  );
};

export default ThemeButton;

import { Monitor, Moon, Sun } from 'lucide-react';

export const THEMES = [
  { value: 'light', label: 'Light', shortLabel: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', shortLabel: 'Dark', icon: Moon },
  { value: 'system', label: 'Same as this device', shortLabel: 'Device', icon: Monitor },
] as const;

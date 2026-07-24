import React from 'react';
import * as Icons from 'lucide-react';
import { getWMOCodeInfo } from '../utils/wmoCodes';

interface WeatherIconProps {
  name?: string;
  wmoCode?: number;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  name,
  wmoCode,
  className = 'w-6 h-6',
  size = 24,
}) => {
  let iconName = name;

  if (wmoCode !== undefined && !iconName) {
    const info = getWMOCodeInfo(wmoCode);
    iconName = info.iconName;
  }

  if (!iconName) {
    iconName = 'Cloud';
  }

  // @ts-ignore
  const IconComponent = Icons[iconName] || Icons.Cloud;

  return <IconComponent className={className} size={size} />;
};

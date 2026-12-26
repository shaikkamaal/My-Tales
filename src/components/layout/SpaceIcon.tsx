import {
  BookMarked,
  BookOpen,
  Clapperboard,
  Compass,
  Feather,
  GraduationCap,
  Network,
  Settings,
} from 'lucide-react';
import type { SpaceIconKey } from '../../config/navigation';

interface SpaceIconProps {
  name: SpaceIconKey;
  size?: number;
  className?: string;
}

export function SpaceIcon({ name, size = 18, className }: SpaceIconProps) {
  const props = { size, strokeWidth: 1.65, className, 'aria-hidden': true as const };
  switch (name) {
    case 'sanctuary':
      return <Compass {...props} />;
    case 'library':
      return <BookOpen {...props} />;
    case 'writing-studio':
      return <Feather {...props} />;
    case 'screenplay':
      return <Clapperboard {...props} />;
    case 'bioscope':
      return <BookMarked {...props} />;
    case 'connections':
      return <Network {...props} />;
    case 'learn':
      return <GraduationCap {...props} />;
    case 'settings':
      return <Settings {...props} />;
  }
}

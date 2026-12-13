import { BookOpen, BookHeart, Lightbulb, Quote, ScrollText } from 'lucide-react';
import type { LibraryCategory } from '../../types/library';

interface CategoryIconProps {
  category: LibraryCategory;
  size?: number;
  className?: string;
}

export function CategoryIcon({ category, size = 16, className }: CategoryIconProps) {
  const props = { size, strokeWidth: 1.7, className, 'aria-hidden': true as const };
  switch (category) {
    case 'story':
      return <BookOpen {...props} />;
    case 'storyline':
      return <ScrollText {...props} />;
    case 'quote':
      return <Quote {...props} />;
    case 'idea':
      return <Lightbulb {...props} />;
    case 'journal':
      return <BookHeart {...props} />;
  }
}

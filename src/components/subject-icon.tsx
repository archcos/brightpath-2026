import { IconTile, type IconName } from '@/components/ui/icon';
import type { Subject } from '@/types/api';

const ICON: Record<string, IconName> = {
  Mathematics: 'function',
  Science: 'science',
  English: 'letters',
  Filipino: 'sun',
  'Araling Panlipunan': 'map',
  MAPEH: 'palette',
  GMRC: 'heart',
};

/** The subject's color lives here, not in text: several subject colors are too light to read on white. */
export function SubjectIcon({ subject, size }: { subject: Pick<Subject, 'name' | 'color'>; size?: number }) {
  return <IconTile icon={ICON[subject.name] ?? 'lessons'} background={subject.color} size={size} />;
}

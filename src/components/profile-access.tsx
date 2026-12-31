import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { ListRow } from '@/components/ui/list-row';
import { Switch } from '@/components/ui/switch';

type Props = { allowed: boolean; onChange: (allowed: boolean) => void; saving: boolean; error: Error | null };

/** School admin's / super admin's switch on a teacher's page: teachers can't edit their own profile until it's on. */
export function ProfileAccess({ allowed, onChange, saving, error }: Props) {
  return (
    <Card>
      <ListRow
        icon="edit"
        title="Can edit own profile"
        subtitle="Name, sex and avatar color"
        right={
          <Switch
            value={allowed}
            onValueChange={onChange}
            disabled={saving}
            accessibilityLabel="Can edit own profile"
          />
        }
      />
      {error && (
        <ThemedText type="caption" themeColor="danger">
          {error.message}
        </ThemedText>
      )}
    </Card>
  );
}

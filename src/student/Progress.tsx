import { useStore } from '../store';
import { PageHead } from '../components/ui';
import { StudentStats } from '../components/StudentStats';

export function ProgressPage() {
  const { me } = useStore();
  return <div><PageHead title="📊 My Progress" sub="See how you're growing — every answer counts!" /><StudentStats sid={me!.id} /></div>;
}

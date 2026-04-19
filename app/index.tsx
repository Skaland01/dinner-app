import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store';

export default function Index() {
  const session = useAuthStore((s) => s.session);
  const loading = useAuthStore((s) => s.isLoading);

  if (loading) {
    return null;
  }

  if (session) {
    return <Redirect href="/recipes" />;
  }

  return <Redirect href="/login" />;
}

import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store';

export default function AppLayout() {
  const session = useAuthStore((s) => s.session);
  const loading = useAuthStore((s) => s.isLoading);

  if (loading) {
    return null;
  }

  if (!session) {
    return <Redirect href="/login" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="recipe/[id]" />
      <Stack.Screen
        name="add-recipe"
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </Stack>
  );
}

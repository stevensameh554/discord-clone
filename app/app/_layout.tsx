import { Stack } from 'expo-router';
import { Provider } from 'urql';
import { client } from '@/graphql/client';

export default function RootLayout() {
  return (
    <Provider value={client}>
      <Stack screenOptions={{ headerShown: false }} />
    </Provider>
  );
}

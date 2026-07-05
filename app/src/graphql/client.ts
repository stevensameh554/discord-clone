import { Platform } from 'react-native';
import { Client, cacheExchange, fetchExchange, subscriptionExchange } from 'urql';
import { createClient as createWSClient } from 'graphql-ws';
import { getAuthToken } from '@/state/auth';

const httpURL = process.env.EXPO_PUBLIC_GRAPHQL_HTTP_URL ?? 'http://127.0.0.1:8080/graphql';
const wsURL = process.env.EXPO_PUBLIC_GRAPHQL_WS_URL ?? 'ws://127.0.0.1:8080/graphql';

const wsClient = createWSClient({
  url: wsURL,
  connectionParams: () => {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  },
});

export const client = new Client({
  url: httpURL,
  exchanges: [
    cacheExchange,
    subscriptionExchange({
      forwardSubscription: (operation) => ({
        subscribe: (sink) => ({
          unsubscribe: wsClient.subscribe(operation as never, sink),
        }),
      }),
    }),
    fetchExchange,
  ],
  fetchOptions: () => {
    const token = getAuthToken();
    const headers: Record<string, string> = {
      'X-Client-Platform': Platform.OS,
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return {
      headers,
    };
  },
});

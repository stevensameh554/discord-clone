import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
};

export type AuthPayload = {
  __typename?: 'AuthPayload';
  token: Scalars['String']['output'];
  user: User;
};

export type Channel = {
  __typename?: 'Channel';
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  position: Scalars['Int']['output'];
  serverId: Scalars['ID']['output'];
};

export type Message = {
  __typename?: 'Message';
  author: User;
  channelId: Scalars['ID']['output'];
  content: Scalars['String']['output'];
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
};

export type MessageConnection = {
  __typename?: 'MessageConnection';
  edges: Array<Message>;
  pageInfo: PageInfo;
};

export type Mutation = {
  __typename?: 'Mutation';
  createChannel: Channel;
  createServer: Server;
  deleteChannel: Scalars['Boolean']['output'];
  deleteServer: Scalars['Boolean']['output'];
  joinByInvite: Server;
  joinServer: Server;
  sendMessage: Message;
  signIn: AuthPayload;
  signUp: AuthPayload;
};


export type MutationCreateChannelArgs = {
  name: Scalars['String']['input'];
  serverId: Scalars['ID']['input'];
};


export type MutationCreateServerArgs = {
  channels: Array<Scalars['String']['input']>;
  isPublic: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationDeleteChannelArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteServerArgs = {
  id: Scalars['ID']['input'];
};


export type MutationJoinByInviteArgs = {
  code: Scalars['String']['input'];
};


export type MutationJoinServerArgs = {
  serverId: Scalars['ID']['input'];
};


export type MutationSendMessageArgs = {
  channelId: Scalars['ID']['input'];
  content: Scalars['String']['input'];
};


export type MutationSignInArgs = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};


export type MutationSignUpArgs = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
  username: Scalars['String']['input'];
};

export type PageInfo = {
  __typename?: 'PageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
};

export type PresenceEvent = {
  __typename?: 'PresenceEvent';
  serverId: Scalars['ID']['output'];
  status: PresenceStatus;
  user: User;
};

export enum PresenceStatus {
  Offline = 'OFFLINE',
  Online = 'ONLINE'
}

export type Query = {
  __typename?: 'Query';
  channel: Channel;
  me?: Maybe<User>;
  messages: MessageConnection;
  myServers: Array<Server>;
  searchServers: Array<Server>;
  server: Server;
};


export type QueryChannelArgs = {
  id: Scalars['ID']['input'];
};


export type QueryMessagesArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  channelId: Scalars['ID']['input'];
  limit?: InputMaybe<Scalars['Int']['input']>;
};


export type QuerySearchServersArgs = {
  query: Scalars['String']['input'];
};


export type QueryServerArgs = {
  id: Scalars['ID']['input'];
};

export type Server = {
  __typename?: 'Server';
  channels: Array<Channel>;
  id: Scalars['ID']['output'];
  inviteCode?: Maybe<Scalars['String']['output']>;
  isPublic: Scalars['Boolean']['output'];
  memberCount: Scalars['Int']['output'];
  members: Array<User>;
  name: Scalars['String']['output'];
  owner: User;
  viewerIsMember: Scalars['Boolean']['output'];
  viewerIsOwner: Scalars['Boolean']['output'];
};

export type Subscription = {
  __typename?: 'Subscription';
  messageAdded: Message;
  presenceChanged: PresenceEvent;
};


export type SubscriptionMessageAddedArgs = {
  channelId: Scalars['ID']['input'];
};


export type SubscriptionPresenceChangedArgs = {
  serverId: Scalars['ID']['input'];
};

export type User = {
  __typename?: 'User';
  createdAt: Scalars['String']['output'];
  email: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  presence: PresenceStatus;
  username: Scalars['String']['output'];
};

export type SignInMutationVariables = Exact<{
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
}>;


export type SignInMutation = { __typename?: 'Mutation', signIn: { __typename?: 'AuthPayload', token: string, user: { __typename?: 'User', id: string, email: string, username: string } } };

export type ChatQueryVariables = Exact<{
  serverId: Scalars['ID']['input'];
  channelId: Scalars['ID']['input'];
}>;


export type ChatQuery = { __typename?: 'Query', me?: { __typename?: 'User', id: string, username: string } | null, server: { __typename?: 'Server', id: string, name: string, channels: Array<{ __typename?: 'Channel', id: string, name: string, position: number }>, members: Array<{ __typename?: 'User', id: string, username: string, presence: PresenceStatus }> }, messages: { __typename?: 'MessageConnection', edges: Array<{ __typename?: 'Message', id: string, content: string, createdAt: string, author: { __typename?: 'User', id: string, username: string } }> } };

export type SendMessageMutationVariables = Exact<{
  channelId: Scalars['ID']['input'];
  content: Scalars['String']['input'];
}>;


export type SendMessageMutation = { __typename?: 'Mutation', sendMessage: { __typename?: 'Message', id: string, content: string, createdAt: string, author: { __typename?: 'User', id: string, username: string } } };

export type MessageAddedSubscriptionVariables = Exact<{
  channelId: Scalars['ID']['input'];
}>;


export type MessageAddedSubscription = { __typename?: 'Subscription', messageAdded: { __typename?: 'Message', id: string, content: string, createdAt: string, author: { __typename?: 'User', id: string, username: string } } };

export type PresenceChangedSubscriptionVariables = Exact<{
  serverId: Scalars['ID']['input'];
}>;


export type PresenceChangedSubscription = { __typename?: 'Subscription', presenceChanged: { __typename?: 'PresenceEvent', serverId: string, status: PresenceStatus, user: { __typename?: 'User', id: string, username: string } } };

export type SignUpMutationVariables = Exact<{
  email: Scalars['String']['input'];
  username: Scalars['String']['input'];
  password: Scalars['String']['input'];
}>;


export type SignUpMutation = { __typename?: 'Mutation', signUp: { __typename?: 'AuthPayload', token: string, user: { __typename?: 'User', id: string, email: string, username: string } } };

export type MyServersQueryVariables = Exact<{ [key: string]: never; }>;


export type MyServersQuery = { __typename?: 'Query', me?: { __typename?: 'User', id: string, username: string } | null, myServers: Array<{ __typename?: 'Server', id: string, name: string, isPublic: boolean, viewerIsOwner: boolean, memberCount: number }> };

export type ServerQueryVariables = Exact<{
  serverId: Scalars['ID']['input'];
}>;


export type ServerQuery = { __typename?: 'Query', me?: { __typename?: 'User', id: string, username: string } | null, server: { __typename?: 'Server', id: string, name: string, isPublic: boolean, inviteCode?: string | null, viewerIsOwner: boolean, viewerIsMember: boolean, memberCount: number, owner: { __typename?: 'User', id: string, username: string }, channels: Array<{ __typename?: 'Channel', id: string, name: string, position: number }>, members: Array<{ __typename?: 'User', id: string, username: string, presence: PresenceStatus }> } };

export type MessagesQueryVariables = Exact<{
  channelId: Scalars['ID']['input'];
}>;


export type MessagesQuery = { __typename?: 'Query', messages: { __typename?: 'MessageConnection', edges: Array<{ __typename?: 'Message', id: string, content: string, createdAt: string, author: { __typename?: 'User', id: string, username: string } }> } };

export type SearchServersQueryVariables = Exact<{
  query: Scalars['String']['input'];
}>;


export type SearchServersQuery = { __typename?: 'Query', searchServers: Array<{ __typename?: 'Server', id: string, name: string, isPublic: boolean, memberCount: number, viewerIsMember: boolean, owner: { __typename?: 'User', id: string, username: string } }> };

export type CreateServerMutationVariables = Exact<{
  name: Scalars['String']['input'];
  isPublic: Scalars['Boolean']['input'];
  channels: Array<Scalars['String']['input']> | Scalars['String']['input'];
}>;


export type CreateServerMutation = { __typename?: 'Mutation', createServer: { __typename?: 'Server', id: string, name: string } };

export type DeleteServerMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteServerMutation = { __typename?: 'Mutation', deleteServer: boolean };

export type CreateChannelMutationVariables = Exact<{
  serverId: Scalars['ID']['input'];
  name: Scalars['String']['input'];
}>;


export type CreateChannelMutation = { __typename?: 'Mutation', createChannel: { __typename?: 'Channel', id: string, name: string } };

export type DeleteChannelMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteChannelMutation = { __typename?: 'Mutation', deleteChannel: boolean };

export type JoinServerMutationVariables = Exact<{
  serverId: Scalars['ID']['input'];
}>;


export type JoinServerMutation = { __typename?: 'Mutation', joinServer: { __typename?: 'Server', id: string, name: string } };

export type JoinByInviteMutationVariables = Exact<{
  code: Scalars['String']['input'];
}>;


export type JoinByInviteMutation = { __typename?: 'Mutation', joinByInvite: { __typename?: 'Server', id: string, name: string } };


export const SignInDocument = gql`
    mutation SignIn($email: String!, $password: String!) {
  signIn(email: $email, password: $password) {
    token
    user {
      id
      email
      username
    }
  }
}
    `;

export function useSignInMutation() {
  return Urql.useMutation<SignInMutation, SignInMutationVariables>(SignInDocument);
};
export const ChatDocument = gql`
    query Chat($serverId: ID!, $channelId: ID!) {
  me {
    id
    username
  }
  server(id: $serverId) {
    id
    name
    channels {
      id
      name
      position
    }
    members {
      id
      username
      presence
    }
  }
  messages(channelId: $channelId, limit: 40) {
    edges {
      id
      content
      createdAt
      author {
        id
        username
      }
    }
  }
}
    `;

export function useChatQuery(options: Omit<Urql.UseQueryArgs<ChatQueryVariables>, 'query'>) {
  return Urql.useQuery<ChatQuery, ChatQueryVariables>({ query: ChatDocument, ...options });
};
export const SendMessageDocument = gql`
    mutation SendMessage($channelId: ID!, $content: String!) {
  sendMessage(channelId: $channelId, content: $content) {
    id
    content
    createdAt
    author {
      id
      username
    }
  }
}
    `;

export function useSendMessageMutation() {
  return Urql.useMutation<SendMessageMutation, SendMessageMutationVariables>(SendMessageDocument);
};
export const MessageAddedDocument = gql`
    subscription MessageAdded($channelId: ID!) {
  messageAdded(channelId: $channelId) {
    id
    content
    createdAt
    author {
      id
      username
    }
  }
}
    `;

export function useMessageAddedSubscription<TData = MessageAddedSubscription>(options: Omit<Urql.UseSubscriptionArgs<MessageAddedSubscriptionVariables>, 'query'>, handler?: Urql.SubscriptionHandler<MessageAddedSubscription, TData>) {
  return Urql.useSubscription<MessageAddedSubscription, TData, MessageAddedSubscriptionVariables>({ query: MessageAddedDocument, ...options }, handler);
};
export const PresenceChangedDocument = gql`
    subscription PresenceChanged($serverId: ID!) {
  presenceChanged(serverId: $serverId) {
    serverId
    status
    user {
      id
      username
    }
  }
}
    `;

export function usePresenceChangedSubscription<TData = PresenceChangedSubscription>(options: Omit<Urql.UseSubscriptionArgs<PresenceChangedSubscriptionVariables>, 'query'>, handler?: Urql.SubscriptionHandler<PresenceChangedSubscription, TData>) {
  return Urql.useSubscription<PresenceChangedSubscription, TData, PresenceChangedSubscriptionVariables>({ query: PresenceChangedDocument, ...options }, handler);
};
export const SignUpDocument = gql`
    mutation SignUp($email: String!, $username: String!, $password: String!) {
  signUp(email: $email, username: $username, password: $password) {
    token
    user {
      id
      email
      username
    }
  }
}
    `;

export function useSignUpMutation() {
  return Urql.useMutation<SignUpMutation, SignUpMutationVariables>(SignUpDocument);
};
export const MyServersDocument = gql`
    query MyServers {
  me {
    id
    username
  }
  myServers {
    id
    name
    isPublic
    viewerIsOwner
    memberCount
  }
}
    `;

export function useMyServersQuery(options?: Omit<Urql.UseQueryArgs<MyServersQueryVariables>, 'query'>) {
  return Urql.useQuery<MyServersQuery, MyServersQueryVariables>({ query: MyServersDocument, ...options });
};
export const ServerDocument = gql`
    query Server($serverId: ID!) {
  me {
    id
    username
  }
  server(id: $serverId) {
    id
    name
    isPublic
    inviteCode
    viewerIsOwner
    viewerIsMember
    memberCount
    owner {
      id
      username
    }
    channels {
      id
      name
      position
    }
    members {
      id
      username
      presence
    }
  }
}
    `;

export function useServerQuery(options: Omit<Urql.UseQueryArgs<ServerQueryVariables>, 'query'>) {
  return Urql.useQuery<ServerQuery, ServerQueryVariables>({ query: ServerDocument, ...options });
};
export const MessagesDocument = gql`
    query Messages($channelId: ID!) {
  messages(channelId: $channelId, limit: 50) {
    edges {
      id
      content
      createdAt
      author {
        id
        username
      }
    }
  }
}
    `;

export function useMessagesQuery(options: Omit<Urql.UseQueryArgs<MessagesQueryVariables>, 'query'>) {
  return Urql.useQuery<MessagesQuery, MessagesQueryVariables>({ query: MessagesDocument, ...options });
};
export const SearchServersDocument = gql`
    query SearchServers($query: String!) {
  searchServers(query: $query) {
    id
    name
    isPublic
    memberCount
    viewerIsMember
    owner {
      id
      username
    }
  }
}
    `;

export function useSearchServersQuery(options: Omit<Urql.UseQueryArgs<SearchServersQueryVariables>, 'query'>) {
  return Urql.useQuery<SearchServersQuery, SearchServersQueryVariables>({ query: SearchServersDocument, ...options });
};
export const CreateServerDocument = gql`
    mutation CreateServer($name: String!, $isPublic: Boolean!, $channels: [String!]!) {
  createServer(name: $name, isPublic: $isPublic, channels: $channels) {
    id
    name
  }
}
    `;

export function useCreateServerMutation() {
  return Urql.useMutation<CreateServerMutation, CreateServerMutationVariables>(CreateServerDocument);
};
export const DeleteServerDocument = gql`
    mutation DeleteServer($id: ID!) {
  deleteServer(id: $id)
}
    `;

export function useDeleteServerMutation() {
  return Urql.useMutation<DeleteServerMutation, DeleteServerMutationVariables>(DeleteServerDocument);
};
export const CreateChannelDocument = gql`
    mutation CreateChannel($serverId: ID!, $name: String!) {
  createChannel(serverId: $serverId, name: $name) {
    id
    name
  }
}
    `;

export function useCreateChannelMutation() {
  return Urql.useMutation<CreateChannelMutation, CreateChannelMutationVariables>(CreateChannelDocument);
};
export const DeleteChannelDocument = gql`
    mutation DeleteChannel($id: ID!) {
  deleteChannel(id: $id)
}
    `;

export function useDeleteChannelMutation() {
  return Urql.useMutation<DeleteChannelMutation, DeleteChannelMutationVariables>(DeleteChannelDocument);
};
export const JoinServerDocument = gql`
    mutation JoinServer($serverId: ID!) {
  joinServer(serverId: $serverId) {
    id
    name
  }
}
    `;

export function useJoinServerMutation() {
  return Urql.useMutation<JoinServerMutation, JoinServerMutationVariables>(JoinServerDocument);
};
export const JoinByInviteDocument = gql`
    mutation JoinByInvite($code: String!) {
  joinByInvite(code: $code) {
    id
    name
  }
}
    `;

export function useJoinByInviteMutation() {
  return Urql.useMutation<JoinByInviteMutation, JoinByInviteMutationVariables>(JoinByInviteDocument);
};
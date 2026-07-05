import { gql } from 'urql';

export const SIGN_IN_MUTATION = gql`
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

export const SIGN_UP_MUTATION = gql`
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

export const MY_SERVERS_QUERY = gql`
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

export const SERVER_QUERY = gql`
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

export const MESSAGES_QUERY = gql`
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

export const SEARCH_SERVERS_QUERY = gql`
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

export const CREATE_SERVER_MUTATION = gql`
  mutation CreateServer($name: String!, $isPublic: Boolean!, $channels: [String!]!) {
    createServer(name: $name, isPublic: $isPublic, channels: $channels) {
      id
      name
    }
  }
`;

export const DELETE_SERVER_MUTATION = gql`
  mutation DeleteServer($id: ID!) {
    deleteServer(id: $id)
  }
`;

export const CREATE_CHANNEL_MUTATION = gql`
  mutation CreateChannel($serverId: ID!, $name: String!) {
    createChannel(serverId: $serverId, name: $name) {
      id
      name
    }
  }
`;

export const DELETE_CHANNEL_MUTATION = gql`
  mutation DeleteChannel($id: ID!) {
    deleteChannel(id: $id)
  }
`;

export const JOIN_SERVER_MUTATION = gql`
  mutation JoinServer($serverId: ID!) {
    joinServer(serverId: $serverId) {
      id
      name
    }
  }
`;

export const JOIN_BY_INVITE_MUTATION = gql`
  mutation JoinByInvite($code: String!) {
    joinByInvite(code: $code) {
      id
      name
    }
  }
`;

export const SEND_MESSAGE_MUTATION = gql`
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

export const MESSAGE_ADDED_SUBSCRIPTION = gql`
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

export const PRESENCE_CHANGED_SUBSCRIPTION = gql`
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

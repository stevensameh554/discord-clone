export type Presence = 'ONLINE' | 'OFFLINE';

export type Member = {
  id: string;
  username: string;
  presence?: Presence;
};

export type Channel = {
  id: string;
  name: string;
  position?: number;
};

export type Message = {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; username: string };
};

export type ServerSummary = {
  id: string;
  name: string;
  isPublic: boolean;
  viewerIsOwner?: boolean;
  memberCount?: number;
};

export type ServerDetail = {
  id: string;
  name: string;
  isPublic: boolean;
  inviteCode?: string | null;
  viewerIsOwner: boolean;
  viewerIsMember: boolean;
  memberCount: number;
  owner: { id: string; username: string };
  channels: Channel[];
  members: Member[];
};

export type DiscoverResult = {
  id: string;
  name: string;
  isPublic: boolean;
  memberCount: number;
  viewerIsMember: boolean;
  owner: { id: string; username: string };
};

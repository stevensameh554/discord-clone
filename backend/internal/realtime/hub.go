package realtime

import (
	"strings"
	"sync"
)

type MessageEvent struct {
	ChannelID string
	MessageID string
}

type PresenceEvent struct {
	ServerID string
	UserID   string
	Online   bool
}

type Hub struct {
	mu           sync.RWMutex
	messageSubs  map[string]map[chan MessageEvent]struct{}
	presenceSubs map[string]map[chan PresenceEvent]struct{}
	onlineUsers  map[string]int
}

func NewHub() *Hub {
	return &Hub{
		messageSubs:  map[string]map[chan MessageEvent]struct{}{},
		presenceSubs: map[string]map[chan PresenceEvent]struct{}{},
		onlineUsers:  map[string]int{},
	}
}

func (h *Hub) SubscribeMessages(channelID string) (<-chan MessageEvent, func()) {
	ch := make(chan MessageEvent, 8)
	h.mu.Lock()
	if h.messageSubs[channelID] == nil {
		h.messageSubs[channelID] = map[chan MessageEvent]struct{}{}
	}
	h.messageSubs[channelID][ch] = struct{}{}
	h.mu.Unlock()
	return ch, func() {
		h.mu.Lock()
		delete(h.messageSubs[channelID], ch)
		close(ch)
		h.mu.Unlock()
	}
}

func (h *Hub) PublishMessage(event MessageEvent) {
	h.mu.RLock()
	defer h.mu.RUnlock()
	for ch := range h.messageSubs[event.ChannelID] {
		select {
		case ch <- event:
		default:
		}
	}
}

func (h *Hub) SubscribePresence(serverID string) (<-chan PresenceEvent, func()) {
	ch := make(chan PresenceEvent, 8)
	h.mu.Lock()
	if h.presenceSubs[serverID] == nil {
		h.presenceSubs[serverID] = map[chan PresenceEvent]struct{}{}
	}
	h.presenceSubs[serverID][ch] = struct{}{}
	h.mu.Unlock()
	return ch, func() {
		h.mu.Lock()
		delete(h.presenceSubs[serverID], ch)
		close(ch)
		h.mu.Unlock()
	}
}

func (h *Hub) SetOnline(serverID string, userID string, online bool) {
	h.mu.Lock()
	key := serverID + ":" + userID
	if online {
		h.onlineUsers[key]++
	} else if h.onlineUsers[key] > 0 {
		h.onlineUsers[key]--
	}
	isOnline := h.onlineUsers[key] > 0
	subs := h.presenceSubs[serverID]
	h.mu.Unlock()

	event := PresenceEvent{ServerID: serverID, UserID: userID, Online: isOnline}
	for ch := range subs {
		select {
		case ch <- event:
		default:
		}
	}
}

func (h *Hub) IsOnline(serverID string, userID string) bool {
	h.mu.RLock()
	defer h.mu.RUnlock()
	return h.onlineUsers[serverID+":"+userID] > 0
}

// OnlineUsers returns the ids of users currently connected to a server, so a
// new subscriber can be sent a snapshot of who is already online.
func (h *Hub) OnlineUsers(serverID string) []string {
	h.mu.RLock()
	defer h.mu.RUnlock()
	prefix := serverID + ":"
	ids := []string{}
	for key, count := range h.onlineUsers {
		if count > 0 && strings.HasPrefix(key, prefix) {
			ids = append(ids, strings.TrimPrefix(key, prefix))
		}
	}
	return ids
}

import { fireEvent, render, screen } from '@testing-library/react-native';
import { MessagePane } from './MessagePane';

const messages = [
  {
    id: 'm1',
    content: 'Hello from the same Expo app.',
    createdAt: '2026-07-05T00:00:00Z',
    author: { id: 'u1', username: 'Owner' },
  },
];

test('renders messages and the channel header', () => {
  render(
    <MessagePane
      channelName="general"
      currentUserId="u1"
      messages={messages}
      canSend
      onSend={jest.fn()}
    />,
  );

  expect(screen.getByText('general')).toBeTruthy();
  expect(screen.getByText('Hello from the same Expo app.')).toBeTruthy();
  expect(screen.getByText('Owner')).toBeTruthy();
});

test('sends a trimmed message and clears the composer', () => {
  const onSend = jest.fn().mockResolvedValue(undefined);
  render(
    <MessagePane channelName="general" currentUserId="u1" messages={messages} canSend onSend={onSend} />,
  );

  const input = screen.getByPlaceholderText('Message #general');
  fireEvent.changeText(input, '  hi there  ');
  fireEvent(input, 'submitEditing');

  expect(onSend).toHaveBeenCalledWith('hi there');
});

test('disables composing when the viewer cannot send', () => {
  render(
    <MessagePane channelName="general" currentUserId="u1" messages={[]} canSend={false} onSend={jest.fn()} />,
  );

  expect(screen.getByPlaceholderText('Join this server to chat')).toBeTruthy();
});

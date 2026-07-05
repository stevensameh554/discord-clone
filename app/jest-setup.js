// Render @expo/vector-icons as simple no-op text nodes in tests. The real icon
// sets rely on font loading that isn't available in the jest environment.
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const Icon = (props) => React.createElement(Text, { ...props, children: null });
  return new Proxy(
    { __esModule: true },
    { get: (target, prop) => (prop in target ? target[prop] : Icon) },
  );
});

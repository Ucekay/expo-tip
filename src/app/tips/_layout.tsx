import { Stack } from 'expo-router';

export default function TipsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="index" />
      <Stack.Screen
        name="flatlist-entering-animation"
        options={{ headerShown: true, title: 'FlatList Entering Animation', headerTransparent: true }}
      />
    </Stack>
  );
}

---
name: flatlist-entering-animation
description: "Apply entering animations (FadeIn, SlideIn, etc.) only to newly added items in FlatList — not to recycled items that re-mount on scroll. Use this skill whenever implementing list item animations with react-native-reanimated, especially when items are dynamically added to a list. Triggers on: FlatList entering animation, list item fade-in on add, Animated.FlatList, preventing animation on scroll, reanimated entering prop on list items, addItem animation, list data insertion animation. Also use when the user reports that their list animations replay on scroll or that entering animations fire on recycled cells."
---

# FlatList Entering Animation for Newly Added Items Only

## The Problem

When you put an `entering` animation (e.g. `FadeIn`) on a FlatList item component, it fires **every time the component mounts** — not just when the data is first created. Because FlatList **recycles views** (unmounting off-screen items and re-mounting them as they scroll back into view), your entering animation replays on every scroll. This creates a distracting flicker for items the user has already seen.

Reference: [react-native-reanimated#6748](https://github.com/software-mansion/react-native-reanimated/discussions/6748)

## The Solution: Track Animated Item IDs with a Set

Use a `useRef` holding a `Set` to track which item IDs have already animated. When `renderItem` encounters an ID not in the set, animate it and add it to the set. On subsequent mounts (from recycling), the ID is already tracked so no animation plays.

### Why a Set in `useRef`

- **`useRef`** so it doesn't cause re-renders when updated
- **`Set`** so each ID is tracked independently — even the most recently added item won't re-animate after its first mount

## Implementation

### Step 1: Initialize the Set with existing item IDs

```tsx
import { useRef, useCallback, useState } from 'react';

interface ListItem {
  id: number;
  label: string;
}

const INITIAL_ITEMS: ListItem[] = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  label: `Item ${i}`,
}));

function MyScreen() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const animatedIds = useRef(new Set(INITIAL_ITEMS.map((item) => item.id)));

  const addItem = useCallback(() => {
    // No need to update the ref here — renderItem handles it
    const newId = INITIAL_ITEMS.length + items.length; // or use a counter
    setItems((prev) => [{ id: newId, label: `Item ${newId}` }, ...prev]);
  }, [items.length]);
}
```

### Step 2: Create a row component with conditional animation

```tsx
import Animated, { FadeIn } from 'react-native-reanimated';

function AnimatedRow({
  item,
  isNew,
}: {
  item: ListItem;
  isNew: boolean;
}) {
  return (
    <Animated.View entering={isNew ? FadeIn : undefined}>
      <View className="mx-4 mb-2 rounded-2xl bg-white px-4 py-4 shadow-sm">
        <Text className="text-base font-medium">{item.label}</Text>
      </View>
    </Animated.View>
  );
}
```

### Step 3: Determine `isNew` in renderItem and track the ID

```tsx
const renderItem = useCallback(
  ({ item }: { item: ListItem }) => {
    const isNew = !animatedIds.current.has(item.id);
    if (isNew) animatedIds.current.add(item.id);
    return <AnimatedRow item={item} isNew={isNew} />;
  },
  []
);
```

The first time a new item mounts, `isNew` is `true` (not in the set), so it animates and gets added to the set. When that item is recycled and re-mounts, it's already in the set, so `isNew` is `false` and no animation plays.

### Step 4: Use with Animated.FlatList

```tsx
<Animated.FlatList
  data={items}
  keyExtractor={(item) => String(item.id)}
  renderItem={renderItem}
/>
```

## Complete Example

```tsx
import Animated, { FadeIn } from 'react-native-reanimated';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

interface ListItem {
  id: number;
  label: string;
}

const INITIAL_ITEMS = Array.from({ length: 5 }, (_, i) => ({
  id: i,
  label: `Item ${i}`,
}));

let nextId = INITIAL_ITEMS.length;

function AnimatedRow({
  item,
  isNew,
}: {
  item: ListItem;
  isNew: boolean;
}) {
  return (
    <Animated.View entering={isNew ? FadeIn : undefined}>
      <View className="mx-4 mb-2 rounded-2xl bg-white px-4 py-4 shadow-sm">
        <Text className="text-base font-medium">{item.label}</Text>
      </View>
    </Animated.View>
  );
}

export default function ListScreen() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const animatedIds = useRef(new Set(INITIAL_ITEMS.map((item) => item.id)));

  const addItem = useCallback(() => {
    const newId = nextId++;
    setItems((prev) => [{ id: newId, label: `Item ${newId}` }, ...prev]);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: ListItem }) => {
      const isNew = !animatedIds.current.has(item.id);
      if (isNew) animatedIds.current.add(item.id);
      return <AnimatedRow item={item} isNew={isNew} />;
    },
    []
  );

  return (
    <View className="flex-1 bg-white">
      <Animated.FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingTop: 60, paddingBottom: 100 }}
      />
      <Pressable onPress={addItem} className="mx-4 mb-6 rounded-xl bg-blue-500 px-4 py-3">
        <Text className="text-center text-base font-semibold text-white">+ Add Item</Text>
      </Pressable>
    </View>
  );
}
```

## Performance Notes

- Use `memo()` on row components when lists are large (>50 items) — pass only primitive props
- Hoist `renderItem` with `useCallback` to avoid re-renders from parent state changes
- Keep the `entering` animation lightweight — use only transform/opacity (GPU-composited properties)
- `keyExtractor` must return a stable, unique string per item (not the index)

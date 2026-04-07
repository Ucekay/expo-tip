import { SafeAreaView } from "react-native-screens/experimental"
import { AnimatedLegendList } from '@legendapp/list/reanimated';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

const INITIAL_ITEMS = Array.from({ length: 15 }, (_, i) => ({
  id: i,
  label: `Item ${i}`,
}));

let nextId = INITIAL_ITEMS.length;

interface DemoItem {
  id: number;
  label: string;
}

function AlwaysAnimatedRow({
  item,
  backgroundElement,
  textColor,
}: {
  item: DemoItem;
  backgroundElement: string;
  textColor: string;
}) {
  return (
    <Animated.View entering={FadeInDown}>
      <View className="mx-4 mb-2 rounded-card shadow-card border-continuous px-4 py-4" style={{ backgroundColor: backgroundElement }}>
        <Text className="text-base font-medium" style={{ color: textColor }}>
          {item.label}
        </Text>
      </View>
    </Animated.View>
  );
}

function SelectiveAnimatedRow({
  item,
  isNew,
  backgroundElement,
  textColor,
}: {
  item: DemoItem;
  isNew: boolean;
  backgroundElement: string;
  textColor: string;
}) {
  return (
    <Animated.View entering={isNew ? FadeInDown : undefined}>
      <View className="mx-4 mb-2 rounded-card shadow-card border-continuous px-4 py-4" style={{ backgroundColor: backgroundElement }}>
        <Text className="text-base font-medium" style={{ color: textColor }}>
          {item.label}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function FlatlistEnteringAnimationScreen() {
  const theme = useTheme();
  const [items, setItems] = useState(INITIAL_ITEMS);
  const lastAnimatedIndex = useRef(-1);
  const [animateAll, setAnimateAll] = useState(false);

  const addItem = useCallback(() => {
    const newId = nextId++;
    lastAnimatedIndex.current = newId;
    setItems((prev) => [...prev, { id: newId, label: `Item ${newId}` },]);
  }, []);

  const toggleAnimateAll = useCallback(() => {
    setAnimateAll((prev) => !prev);
  }, []);

  const keyExtractor = useCallback((item: DemoItem) => String(item.id), []);

  const renderItem = useCallback(({ item }: { item: DemoItem }) => {
    if (animateAll) {
      return (
        <AlwaysAnimatedRow
          item={item}
          backgroundElement={theme.backgroundElement}
          textColor={theme.text}
        />
      );
    }
    return (
      <SelectiveAnimatedRow
        item={item}
        isNew={item.id >= lastAnimatedIndex.current}
        backgroundElement={theme.backgroundElement}
        textColor={theme.text}
      />
    );
  }, [animateAll, theme.backgroundElement, theme.text]);

  return (
    <SafeAreaView edges={{ bottom: true, left: true, right: true }}>
      <AnimatedLegendList
        contentInsetAdjustmentBehavior='automatic'
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        itemLayoutAnimation={LinearTransition}
        alignItemsAtEnd
        initialScrollAtEnd
        maintainScrollAtEnd={{ animated: true }}
        maintainScrollAtEndThreshold={0.1}
      />

      <View className="gap-1 px-4 pb-6">
        <Text className="text-xl font-bold" style={{ color: theme.text }}>
          Entering Animation Demo
        </Text>
        <Text className="text-sm" style={{ color: theme.textSecondary }}>
          Only newly added items fade in. Scroll to see recycled items render without animation.
        </Text>
        <View className="mt-2 flex-row gap-2">
          <Pressable
            onPress={addItem}
            className="rounded-standard border-continuous px-4 py-2.5"
            style={{ backgroundColor: theme.backgroundElement }}>
            <Text className="text-base font-semibold" style={{ color: theme.text }}>
              + Add Item
            </Text>
          </Pressable>
          <Pressable
            onPress={toggleAnimateAll}
            className="rounded-standard border-continuous px-4 py-2.5"
            style={{ backgroundColor: animateAll ? theme.backgroundSelected : theme.backgroundElement }}>
            <Text className="text-base font-semibold" style={{ color: theme.text }}>
              {animateAll ? 'All items fade in' : 'New items only'}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

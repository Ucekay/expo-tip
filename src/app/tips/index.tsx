import { LegendList, type LegendListRenderItemProps } from '@legendapp/list/react-native';
import { Link } from 'expo-router';
import React, { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';

import { type Tip, tips } from '@/data/tips';
import { useTheme } from '@/hooks/use-theme';

const TipCard = memo(function TipCard({ item }: { item: Tip }) {
  const theme = useTheme();

  return (
    <Link href={item.route as any} asChild>
      <Pressable className="mx-4 mb-3 rounded-card shadow-card border-continuous p-4" style={{ backgroundColor: theme.backgroundElement }}>
        <Text className="text-base font-semibold leading-6" style={{ color: theme.text }}>
          {item.title}
        </Text>
        <Text className="mt-2 text-sm leading-5" style={{ color: theme.textSecondary }} numberOfLines={2}>
          {item.summary}
        </Text>
        <View className="mt-3 flex-row gap-2">
          {item.tags.map((tag) => (
            <View key={tag} className="rounded-full border-continuous px-2.5 py-0.5" style={{ backgroundColor: theme.backgroundSelected }}>
              <Text className="text-xs font-medium" style={{ color: theme.textSecondary }}>
                {tag}
              </Text>
            </View>
          ))}
        </View>
      </Pressable>
    </Link>
  );
});

export default function TipsScreen() {
  const keyExtractor = useCallback((item: Tip) => item.id, []);

  return (
    <LegendList
      contentInsetAdjustmentBehavior="automatic"
      data={tips}
      estimatedItemSize={120}
      keyExtractor={keyExtractor}
      renderItem={({ item }: LegendListRenderItemProps<Tip>) => (
        <TipCard item={item} />
      )}
    />
  );
}

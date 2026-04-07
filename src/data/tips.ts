export interface Tip {
  id: string;
  title: string;
  summary: string;
  source: {
    title: string;
    url: string;
  };
  tags: string[];
  route: string;
}

export const tips: Tip[] = [
  {
    id: 'flatlist-entering-animation',
    title: 'Entering animation only for newly added data',
    summary:
      'Track the last rendered item index in a ref to apply entering animations only when data is actually added, not when the list recycles views on scroll.',
    source: {
      title: 'react-native-reanimated #6748',
      url: 'https://github.com/software-mansion/react-native-reanimated/issues/6748',
    },
    tags: ['Reanimated', 'Animation'],
    route: '/tips/flatlist-entering-animation',
  },
];

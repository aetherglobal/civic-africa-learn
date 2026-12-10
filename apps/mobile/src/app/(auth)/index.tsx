import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components';
import { useColors } from '@/theme';

// Course cover photos from Unsplash; credits in assets/welcome/CREDITS.txt.
const rows: ImageSourcePropType[][] = [
  [
    require('../../../assets/welcome/01.jpg'),
    require('../../../assets/welcome/02.jpg'),
    require('../../../assets/welcome/03.jpg'),
    require('../../../assets/welcome/04.jpg'),
    require('../../../assets/welcome/05.jpg'),
    require('../../../assets/welcome/06.jpg'),
  ],
  [
    require('../../../assets/welcome/07.jpg'),
    require('../../../assets/welcome/08.jpg'),
    require('../../../assets/welcome/09.jpg'),
    require('../../../assets/welcome/10.jpg'),
    require('../../../assets/welcome/11.jpg'),
    require('../../../assets/welcome/12.jpg'),
  ],
];

const TILE = 132;
const GAP = 10;
const SECONDS_PER_LOOP = 45;

// One row of tiles drawn twice side by side; sliding it by exactly one copy's width loops seamlessly.
function PhotoRow({
  photos,
  reverse,
  still,
}: {
  photos: ImageSourcePropType[];
  reverse?: boolean;
  still: boolean;
}) {
  const span = photos.length * (TILE + GAP);
  const [x] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(
      Animated.timing(x, {
        toValue: 1,
        duration: SECONDS_PER_LOOP * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [still, x]);

  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: reverse ? [-span, 0] : [0, -span] });

  return (
    <Animated.View style={[styles.row, { transform: [{ translateX }], marginLeft: reverse ? -TILE / 2 : 0 }]}>
      {[...photos, ...photos].map((source, i) => (
        <Image key={i} source={source} style={styles.tile} />
      ))}
    </Animated.View>
  );
}

export default function Welcome() {
  const c = useColors();
  const size = Math.round((useWindowDimensions().width - 48) * 0.13);
  const [still, setStill] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: c.background }]}>
      <View style={styles.photos} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <PhotoRow photos={rows[0]} still={still} />
        <PhotoRow photos={rows[1]} reverse still={still} />
      </View>

      <View style={styles.copy}>
        <Text
          accessibilityRole="header"
          style={[styles.headline, { color: c.text, fontSize: size, lineHeight: size * 1.05 }]}
        >
          How your country <Text style={[styles.italic, { color: c.primary }]}>really</Text> works.
        </Text>
        <Text style={[styles.subtitle, { color: c.muted }]}>
          Short lessons, quizzes and a certificate at the end.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="Create an account" onPress={() => router.push('/sign-up')} />
        <Button title="I already have an account" variant="ghost" onPress={() => router.push('/sign-in')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  photos: { flex: 1, justifyContent: 'center', gap: GAP, overflow: 'hidden' },
  row: { flexDirection: 'row', gap: GAP },
  tile: { width: TILE, height: TILE, borderRadius: 12 },
  copy: { paddingHorizontal: 24, paddingBottom: 28 },
  headline: { fontFamily: 'PlayfairDisplay_900Black', letterSpacing: -0.5 },
  italic: { fontFamily: 'PlayfairDisplay_700Bold_Italic' },
  subtitle: { fontSize: 17, lineHeight: 24, marginTop: 12 },
  actions: { paddingHorizontal: 24, paddingBottom: 12, gap: 12 },
});

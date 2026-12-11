import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Polygon } from 'react-native-svg';

import { Button } from '@/components';
import { Doodles } from '@/doodles';
import { font, useColors } from '@/theme';

// Cut-out portraits from Unsplash, all on the same 900x1080 canvas; credits in assets/welcome/CREDITS.txt.
const slides = [
  require('../../../assets/welcome/01.webp'),
  require('../../../assets/welcome/02.webp'),
  require('../../../assets/welcome/03.webp'),
];
const ASPECT = 900 / 1080;
const SECONDS_PER_SLIDE = 4;

// The website hero's diagonal bands. Same colours in light and dark mode, as the photos are cut for them.
function Bands() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none">
      <Polygon points="55,0 100,0 100,100 0,100 0,92" fill="#93D0A0" />
      <Polygon points="100,16 100,100 54,100" fill="#1B3A2A" />
    </Svg>
  );
}

function Slider({ paused }: { paused: boolean }) {
  const c = useColors();
  const { width } = useWindowDimensions();
  const scroller = useRef<ScrollViewInstance>(null);
  const [height, setHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [scrollX] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (paused || dragging) return;
    const timer = setTimeout(
      () => scroller.current?.scrollTo({ x: (index + 1) * width, animated: true }),
      SECONDS_PER_SLIDE * 1000,
    );
    return () => clearTimeout(timer);
  }, [paused, dragging, index, width]);

  // The first slide is repeated at the end; landing on it jumps back to the start, so the loop only moves forward.
  const settle = (x: number) => {
    const page = Math.round(x / width);
    if (page === slides.length) scroller.current?.scrollTo({ x: 0, animated: false });
    setIndex(page % slides.length);
    setDragging(false);
  };

  const imageWidth = Math.min(width, height * 0.86 * ASPECT);

  return (
    <View style={styles.flex} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.stage} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
        <Bands />
        <Doodles page={Animated.divide(scrollX, width)} still={paused} />
        {/* Only as tall as the portraits: iOS blurs the bands behind any scroll view that reaches the status bar. */}
        <Animated.ScrollView
          ref={scroller}
          style={[styles.scroller, { height: imageWidth / ASPECT }]}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: true,
          })}
          onScrollBeginDrag={() => setDragging(true)}
          onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.x)}
        >
          {[...slides, slides[0]].map((source, i) => (
            <View key={i} style={[styles.slide, { width }]}>
              <Image source={source} style={{ width: imageWidth, height: imageWidth / ASPECT }} />
            </View>
          ))}
        </Animated.ScrollView>
      </View>
      <View style={styles.bars}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.bar, { backgroundColor: i === index ? c.primary : c.border }]} />
        ))}
      </View>
    </View>
  );
}

export default function Welcome() {
  const c = useColors();
  const focused = useIsFocused();
  const [still, setStill] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaView edges={['bottom']} style={[styles.flex, { backgroundColor: c.background }]}>
      {/* The slider behind the status bar is light in both themes. */}
      {focused ? <StatusBar style="dark" /> : null}
      <Slider paused={still || !focused} />

      <View style={styles.copy}>
        <Text accessibilityRole="header" style={[styles.headline, { color: c.text }]}>
          How your country really works.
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
  stage: { flex: 1, overflow: 'hidden', backgroundColor: '#EAF4EF' },
  scroller: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  slide: { alignItems: 'center', justifyContent: 'flex-end' },
  bars: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingTop: 20 },
  bar: { width: 24, height: 3, borderRadius: 2 },
  copy: { paddingHorizontal: 32, paddingTop: 24, paddingBottom: 32 },
  headline: { fontFamily: font, fontSize: 24, fontWeight: '600', textAlign: 'center' },
  subtitle: { fontFamily: font, fontSize: 16, lineHeight: 22, marginTop: 10, textAlign: 'center' },
  actions: { paddingHorizontal: 24, paddingBottom: 24, gap: 12 },
});

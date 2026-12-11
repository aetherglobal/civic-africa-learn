import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

const PINE = '#1B3A2A';
const MINT = '#93D0A0';
const MARIGOLD = '#E3A92F';
const CORAL = '#E8826B';

function Float({
  children,
  style,
  seconds,
  still,
}: {
  children: ReactNode;
  style: ViewStyle;
  seconds: number;
  still: boolean;
}) {
  const [y] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (still) return;
    const half = { duration: seconds * 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -8, ...half }),
        Animated.timing(y, { toValue: 0, ...half }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [seconds, still, y]);

  return <Animated.View style={[style, { transform: [{ translateY: y }] }]}>{children}</Animated.View>;
}

// The website hero's hand-drawn icons (apps/web/src/components/landing/Hero.jsx), placed clear of the portraits.
export function Doodles({ still }: { still: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Ballot tick, for voting */}
      <Float still={still} seconds={7} style={styles.tick}>
        <Svg
          width={46}
          height={46}
          viewBox="0 0 56 56"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={styles.tiltLeft}
        >
          <Path
            d="M10 14 C 20 11, 36 10, 46 12 C 47 24, 47 36, 45 46 C 33 47, 20 47, 11 45 C 9 34, 9 24, 10 14 Z"
            stroke={PINE}
            strokeWidth={2}
            opacity={0.6}
          />
          <Path d="M17 29 L 26 38 L 52 6" stroke={MARIGOLD} strokeWidth={3.5} />
        </Svg>
      </Float>

      {/* Rising sun on the green band */}
      <View style={styles.sun}>
        <Svg width={70} height={42} viewBox="0 0 80 48" fill="none" stroke="#fff" strokeLinecap="round">
          <Path d="M18 44 A 22 22 0 0 1 62 44" strokeWidth={2.5} />
          <G strokeWidth={2} opacity={0.85}>
            <Path d="M40 14 V 4" />
            <Path d="M24 20 L 18 12" />
            <Path d="M56 20 L 62 12" />
            <Path d="M14 32 L 5 28" />
            <Path d="M66 32 L 75 28" />
          </G>
        </Svg>
      </View>

      {/* Speech bubble: a citizen's voice */}
      <Float still={still} seconds={8} style={styles.bubble}>
        <Svg
          width={50}
          height={41}
          viewBox="0 0 64 52"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={styles.tiltRight}
        >
          <Path
            d="M8 8 C 24 5, 44 5, 58 8 C 60 18, 60 26, 57 34 C 46 36, 36 36, 28 36 L 16 46 L 18 36 C 14 35, 10 35, 7 34 C 5 26, 5 16, 8 8 Z"
            stroke={PINE}
            strokeWidth={2}
            opacity={0.6}
          />
          <Circle cx={22} cy={21} r={3} fill={CORAL} />
          <Circle cx={33} cy={21} r={3} fill={MARIGOLD} />
          <Circle cx={44} cy={21} r={3} fill={MINT} />
        </Svg>
      </Float>
    </View>
  );
}

const styles = StyleSheet.create({
  tick: { position: 'absolute', left: '26%', top: '11%' },
  sun: { position: 'absolute', left: '62%', top: '11%' },
  bubble: { position: 'absolute', left: '4%', top: '22%' },
  tiltLeft: { transform: [{ rotate: '-8deg' }] },
  tiltRight: { transform: [{ rotate: '6deg' }] },
});

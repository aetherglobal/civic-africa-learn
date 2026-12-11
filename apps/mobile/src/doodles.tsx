import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

const PINE = '#1B3A2A';
const MINT = '#93D0A0';
const MARIGOLD = '#E3A92F';
const CORAL = '#E8826B';

// Outline strokes share the website hero's look: thin, slightly wobbly, softened pine.
const ink = { stroke: PINE, strokeWidth: 2, opacity: 0.6 };

type Doodle = {
  width: number;
  box: [number, number];
  tilt: number;
  at: ViewStyle;
  seconds: number;
  art: ReactNode;
};

// One set per welcome slide, each placed clear of that slide's portrait.
const sets: Doodle[][] = [
  // Having a say: ballot tick, rising sun, speech bubble (from apps/web/src/components/landing/Hero.jsx)
  [
    {
      width: 46,
      box: [56, 56],
      tilt: -8,
      at: { left: '26%', top: '12%' },
      seconds: 7,
      art: (
        <>
          <Path
            d="M10 14 C 20 11, 36 10, 46 12 C 47 24, 47 36, 45 46 C 33 47, 20 47, 11 45 C 9 34, 9 24, 10 14 Z"
            {...ink}
          />
          <Path d="M17 29 L 26 38 L 52 6" stroke={MARIGOLD} strokeWidth={3.5} />
        </>
      ),
    },
    {
      width: 70,
      box: [80, 48],
      tilt: 0,
      at: { left: '60%', top: '13%' },
      seconds: 9,
      art: (
        <G stroke="#fff">
          <Path d="M18 44 A 22 22 0 0 1 62 44" strokeWidth={2.5} />
          <Path
            d="M40 14 V 4 M24 20 L 18 12 M56 20 L 62 12 M14 32 L 5 28 M66 32 L 75 28"
            strokeWidth={2}
            opacity={0.85}
          />
        </G>
      ),
    },
    {
      width: 52,
      box: [64, 52],
      tilt: 6,
      at: { left: '7%', top: '29%' },
      seconds: 8,
      art: (
        <>
          <Path
            d="M8 8 C 24 5, 44 5, 58 8 C 60 18, 60 26, 57 34 C 46 36, 36 36, 28 36 L 16 46 L 18 36 C 14 35, 10 35, 7 34 C 5 26, 5 16, 8 8 Z"
            {...ink}
          />
          <Circle cx={22} cy={21} r={3} fill={CORAL} />
          <Circle cx={33} cy={21} r={3} fill={MARIGOLD} />
          <Circle cx={44} cy={21} r={3} fill={MINT} />
        </>
      ),
    },
  ],
  // Learning: open book, lightbulb, stack of coins
  [
    {
      width: 58,
      box: [68, 52],
      tilt: -7,
      at: { left: '5%', top: '16%' },
      seconds: 8,
      art: (
        <>
          <Path
            d="M34 13 C 26 7, 15 6, 6 8 C 5 19, 5 30, 6 41 C 16 39, 26 40, 34 46 C 42 40, 52 39, 62 41 C 63 30, 63 19, 62 8 C 53 6, 42 7, 34 13 Z"
            {...ink}
          />
          <Path d="M34 13 C 33 24, 33 35, 34 46" {...ink} />
          <Path
            d="M13 18 C 18 17, 23 18, 27 20 M13 27 C 18 26, 23 27, 27 29"
            stroke={CORAL}
            strokeWidth={2.5}
          />
          <Path
            d="M41 20 C 45 18, 50 17, 55 18 M41 29 C 45 27, 50 26, 55 27"
            stroke={MARIGOLD}
            strokeWidth={2.5}
          />
        </>
      ),
    },
    {
      width: 48,
      box: [64, 68],
      tilt: 8,
      at: { left: '72%', top: '16%' },
      seconds: 7,
      art: (
        <G stroke="#fff">
          <Path
            d="M25 46 C 25 39, 17 36, 17 26 C 17 17, 24 11, 32 11 C 40 11, 47 17, 47 26 C 47 36, 39 39, 39 46 Z"
            strokeWidth={2.5}
          />
          <Path d="M26 52 C 30 53, 34 53, 38 52 M28 58 C 31 59, 33 59, 36 58" strokeWidth={2.5} />
          <Path d="M27 27 L 30 31 L 34 26 L 37 30" strokeWidth={2} />
          <Path
            d="M32 5 V 1 M12 12 L 8 8 M52 12 L 56 8 M9 28 H 4 M55 28 H 60"
            strokeWidth={2}
            opacity={0.85}
          />
        </G>
      ),
    },
    {
      width: 38,
      box: [48, 48],
      tilt: -6,
      at: { left: '34%', top: '11%' },
      seconds: 9,
      art: (
        <>
          <Path d="M7 13 C 7 4, 41 4, 41 13 C 41 22, 7 22, 7 13 Z" stroke={MARIGOLD} strokeWidth={3} />
          <Path d="M7 13 V 23 C 8 32, 40 32, 41 23 V 13 M7 23 V 33 C 8 42, 40 42, 41 33 V 23" {...ink} />
        </>
      ),
    },
  ],
  // Taking part: megaphone, award rosette, star
  [
    {
      width: 58,
      box: [68, 56],
      tilt: -8,
      at: { left: '4%', top: '14%' },
      seconds: 7,
      art: (
        <>
          <Path
            d="M8 22 C 18 22, 30 17, 43 8 C 45 20, 45 34, 43 46 C 31 38, 19 34, 9 34 C 7 30, 7 26, 8 22 Z"
            {...ink}
          />
          <Path d="M16 35 C 17 41, 19 47, 22 51 C 25 51, 27 50, 28 49 C 26 45, 25 41, 25 37" {...ink} />
          <Path d="M52 18 L 60 13 M53 27 H 63 M52 36 L 60 41" stroke={CORAL} strokeWidth={3} />
        </>
      ),
    },
    {
      width: 50,
      box: [56, 68],
      tilt: 7,
      at: { left: '60%', top: '22%' },
      seconds: 8,
      art: (
        <>
          <Path
            d="M19 39 L 13 61 L 23 56 L 29 64 L 33 42 M37 39 L 44 60 L 35 57 L 30 63"
            stroke="#fff"
            strokeWidth={2.5}
          />
          <Path
            d="M28 5 C 40 4, 48 13, 47 25 C 46 36, 38 43, 27 43 C 16 42, 8 34, 9 23 C 10 13, 18 5, 28 5 Z"
            stroke="#fff"
            strokeWidth={2.5}
            fill={MINT}
          />
          <Path d="M19 24 L 26 31 L 38 16" stroke="#fff" strokeWidth={3.5} />
        </>
      ),
    },
    {
      width: 34,
      box: [48, 48],
      tilt: 10,
      at: { left: '31%', top: '11%' },
      seconds: 9,
      art: (
        <Path
          d="M24 5 C 26 11, 28 15, 30 18 C 35 18, 40 18, 45 19 C 41 23, 37 26, 34 29 C 35 34, 37 39, 38 44 C 33 41, 28 38, 24 36 C 20 38, 15 41, 10 44 C 11 39, 13 34, 14 29 C 11 26, 7 23, 3 19 C 8 18, 13 18, 18 18 C 20 15, 22 11, 24 5 Z"
          stroke={MARIGOLD}
          strokeWidth={3}
        />
      ),
    },
  ],
];

function Float({ doodle, still }: { doodle: Doodle; still: boolean }) {
  const { width, box, tilt, at, seconds, art } = doodle;
  const [y] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (still) return;
    const half = { duration: seconds * 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -6, ...half }),
        Animated.timing(y, { toValue: 0, ...half }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [seconds, still, y]);

  return (
    <Animated.View style={[styles.doodle, at, { transform: [{ translateY: y }, { rotate: `${tilt}deg` }] }]}>
      <Svg
        width={width}
        height={(width * box[1]) / box[0]}
        viewBox={`0 0 ${box[0]} ${box[1]}`}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {art}
      </Svg>
    </Animated.View>
  );
}

// `page` is the slider position in slides. Each set is gone by the halfway point, so two never overlap.
// The slider repeats its first slide at the end, so the first set shows there too.
export function Doodles({ page, still }: { page: Animated.AnimatedInterpolation<number>; still: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {sets.map((set, i) => {
        const opacity = page.interpolate(
          i === 0
            ? {
                inputRange: [0, 0.45, sets.length - 0.45, sets.length],
                outputRange: [1, 0, 0, 1],
                extrapolate: 'clamp',
              }
            : { inputRange: [i - 0.45, i, i + 0.45], outputRange: [0, 1, 0], extrapolate: 'clamp' },
        );
        return (
          <Animated.View key={i} style={[StyleSheet.absoluteFill, { opacity }]}>
            {set.map((doodle, j) => (
              <Float key={j} doodle={doodle} still={still} />
            ))}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  doodle: { position: 'absolute' },
});

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { colors } from '../constants/theme';

export function SplashScreen({ navigation }) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const holdMs = 450;
    const fadeMs = 220;

    const t = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: fadeMs,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) navigation.replace('Chat');
      });
    }, holdMs);

    return () => clearTimeout(t);
  }, [navigation]);

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Text style={styles.logo}>AsherGPT</Text>
      <Text style={styles.tagline}>A minimal chat UI</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  logo: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  tagline: {
    marginTop: 10,
    color: colors.subtext,
    fontSize: 14,
  },
});


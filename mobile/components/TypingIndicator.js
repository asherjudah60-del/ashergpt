import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export function TypingIndicator() {
  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Text style={styles.text}>AI is typing...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  bubble: {
    backgroundColor: colors.assistantBubble,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  text: {
    color: colors.subtext,
    fontSize: 14,
  },
});


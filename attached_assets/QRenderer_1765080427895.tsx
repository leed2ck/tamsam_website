// src/components/QRenderer.tsx
import React from 'react';
import { View, Text, Image, StyleSheet, Platform } from 'react-native';
import type { Problem } from '../types/problem';

const makeBreakAll = (text: string) => {
  if (Platform.OS !== 'android') return text;
  return text.split('').join('\u200B');
};

export default function QRenderer({ problem }: { problem: Problem }) {
  switch (problem.type) {
    // ======================
    // 1) OX + 텍스트만 있는 문제
    // ======================
    case 'OXText':
      return (
        <View style={styles.oxTextContainer}>
          <Text
            style={styles.oxTextQuestion}
            numberOfLines={0}
            adjustsFontSizeToFit={false}
          >
            {makeBreakAll(problem.question)}
          </Text>
        </View>
      );

    // ======================
    // 2) OX + 이미지가 있는 문제
    // ======================
    case 'OXImage':
      return (
        <View style={styles.oxImageContainer}>
          <View style={styles.oxImageQuestionBox}>
          <Text
            style={styles.oxImageQuestion}
            numberOfLines={0}
            adjustsFontSizeToFit={false}
          >
            {makeBreakAll(problem.question)}
          </Text>
          </View>

          {problem.imageUrl && (
            <Image
              source={
                typeof problem.imageUrl === 'string'
                  ? { uri: problem.imageUrl }
                  : problem.imageUrl
              }
              style={styles.oxImage}
              resizeMode="contain"
            />
          )}
        </View>
      );

    // ======================
    // 3) 4지선다 + 텍스트만 있는 문제
    // ======================
    case 'ChoiceText':
      return (
        <View style={styles.choiceTextContainer}>
          <Text
            style={styles.choiceTextQuestion}
            numberOfLines={0}
            adjustsFontSizeToFit={false}
          >
            {makeBreakAll(problem.question)}
          </Text>
        </View>
      );

    // ======================
    // 4) 4지선다 + 이미지가 있는 문제
    // ======================
    case 'ChoiceImage':
      return (
        <View style={styles.choiceImageContainer}>
          <View style={styles.choiceImageTextWrapper}>
          <Text
            style={styles.choiceImageQuestion}
            numberOfLines={0}
            adjustsFontSizeToFit={false}
          >
            {makeBreakAll(problem.question)}
          </Text>
          </View>

          {problem.imageUrl && (
            <Image
              source={
                typeof problem.imageUrl === 'string'
                  ? { uri: problem.imageUrl }
                  : problem.imageUrl
              }
              style={styles.choiceImage}
              resizeMode="contain"
            />
          )}
        </View>
      );

    default:
      return null;
  }
}

const styles = StyleSheet.create({
  // ======================
  // OX + TextOnly (기존 QOXText 스타일 그대로)
  // ======================
  oxTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 12,
    width: '100%',
  },
  oxTextQuestion: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    flexWrap: 'wrap',
    width: '100%',
    lineHeight: 24,
  },

  // ======================
  // OX + Image (기존 QOXImage 스타일 그대로)
  // ======================
  oxImageContainer: {
    alignItems: 'center',
    borderRadius: 8,
    width: '100%',
    height: '110%',
  },
  oxImageQuestionBox: {
    height: 72,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 10,
  },
  oxImageQuestion: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    flexWrap: 'wrap',
    width: 320,
    lineHeight: 24,
  },
  oxImage: {
    backgroundColor: '#fff',
    width: '90%',
    height: '70%',
    marginBottom: -20,
    marginTop: 10,
  },

  // ======================
  // Choice + TextOnly (기존 QChoiceText 스타일 그대로)
  // ======================
  choiceTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    borderRadius: 8,
    width: '100%',
  },
  choiceTextQuestion: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    marginHorizontal: 5,
    textAlign: 'center',
    flexWrap: 'wrap',
    lineHeight: 24,
  },

  // ======================
  // Choice + Image (기존 QChoiceImage 스타일 그대로)
  // ======================
  choiceImageContainer: {
    alignItems: 'center',
    borderRadius: 8,
    width: '100%',
    paddingTop: 10,
    paddingBottom: 20,
  },
  choiceImageTextWrapper: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 10,
  },
  choiceImageQuestion: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    flexWrap: 'wrap',
    marginTop: 10,
    marginHorizontal: '5%',
    lineHeight: 24,
  },
  choiceImage: {
    backgroundColor: '#fff',
    width: '90%',
    height: '75%',
    marginVertical: 10,
  },
});

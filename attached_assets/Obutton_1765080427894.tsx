// components/Obutton.tsx
import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface Props {
  width: number | string;
  height?: number | string;
  isPressed: boolean;
  isCorrect: boolean | null;
  onPress: () => void;
  disabled: boolean;
}

export default function Obutton({ width, height, isPressed, isCorrect, onPress, disabled }: Props) {
  // isCorrect가 null(아직 채점 안 됨)일 때를 고려하여 색상 결정
  const correctColor = isCorrect === true ? '#277EEE' : '#FF415B';
  const correctBgColor = isCorrect === true ? '#E9F2FD' : '#FFECF0';

  // ✅ 타입 단언을 사용하여 타입 오류 회피
  const dynamicStyle = { width, height } as ViewStyle;

  return (
    <TouchableOpacity
      style={[styles.container, dynamicStyle]}
      onPress={onPress}
      disabled={disabled}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 164 163"
        fill="none"
      >
        {isPressed ? (
          // ✅ 눌렸을 때: isCorrect 상태에 따라 색상 변경
          <>
            <Path
              d="M16 1H147.5C155.784 1 162.5 7.71573 162.5 16V147C162.5 155.284 155.784 162 147.5 162H16C7.71573 162 1 155.284 1 147V16C1 7.71573 7.71573 1 16 1Z"
              fill={isCorrect !== null ? correctBgColor : '#E5E5E5'} // 채점 여부에 따라 배경색 결정
              fillOpacity={isCorrect !== null ? "1" : "0.1"}
              stroke={isCorrect !== null ? correctColor : '#BABABA'} // 채점 여부에 따라 테두리색 결정
              strokeWidth="2"
            />
            <Path
              d="M82 57C95.8071 57 107 68.1929 107 82C107 95.8071 95.8071 107 82 107C68.1929 107 57 95.8071 57 82C57 68.1929 68.1929 57 82 57Z"
              stroke={isCorrect !== null ? correctColor : '#BABABA'} // 채점 여부에 따라 아이콘색 결정
              strokeWidth="10"
            />
          </>
        ) : (
          // ✅ 눌리지 않았을 때: 기본 회색 상태
          <>
            <Path
              d="M0 16C0 7.16344 7.16344 0 16 0H147.5C156.337 0 163.5 7.16344 163.5 16V147C163.5 155.837 156.337 163 147.5 163H16C7.16344 163 0 155.837 0 147V16Z"
              fill="#E5E5E5"
            />
            <Path
              d="M82 57C95.8071 57 107 68.1929 107 82C107 95.8071 95.8071 107 82 107C68.1929 107 57 95.8071 57 82C57 68.1929 68.1929 57 82 57Z"
              stroke="#BABABA"
              strokeWidth="10"
            />
          </>
        )}
      </Svg>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
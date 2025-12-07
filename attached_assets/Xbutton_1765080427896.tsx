// components/Xbutton.tsx
import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

interface Props {
  width: number | string;
  height?: number | string;
  isPressed: boolean;
  isCorrect: boolean | null;
  onPress: () => void; // ✅ onPress 핸들러 추가
  disabled: boolean; // ✅ disabled 속성 추가
}

export default function Xbutton({ width, height, isPressed, isCorrect, onPress, disabled }: Props) {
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
        // ✅ 부모 컨테이너 크기에 맞춰 100%로 설정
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
              fill={isCorrect !== null ? correctBgColor : '#E5E5E5'}
              fillOpacity={isCorrect !== null ? '1' : '0.1'}
              stroke={isCorrect !== null ? correctColor : '#BABABA'}
              strokeWidth="2"
            />
            <Path
              d="M60.1584 104.14L103.842 60.4561M103.842 104.14L60.1584 60.4561"
              stroke={isCorrect !== null ? correctColor : '#BABABA'}
              strokeWidth="10"
              strokeLinecap="round"
            />
          </>
        ) : (
          // ✅ 눌리지 않았을 때: 기본 회색 상태
          <>
            <Path
              d="M0.5 16C0.5 7.16344 7.66344 0 16.5 0H148C156.837 0 164 7.16344 164 16V147C164 155.837 156.837 163 148 163H16.5C7.66344 163 0.5 155.837 0.5 147V16Z"
              fill="#E5E5E5"
            />
            {/* Rect 대신 Path로 X 아이콘을 그리는 것이 더 안정적일 수 있습니다. */}
            <Path
              d="M60.1584 104.14L103.842 60.4561M103.842 104.14L60.1584 60.4561"
              stroke="#BABABA"
              strokeWidth="10"
              strokeLinecap="round"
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
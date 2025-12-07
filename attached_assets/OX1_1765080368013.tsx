// src/screens/OX1Screen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  TouchableWithoutFeedback,
  Animated,
  Easing,
  PanResponder,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, OX1RouteProp } from '../types/navigation';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AntDesign from 'react-native-vector-icons/AntDesign';

import MaterialRenderer from '../components/MaterialRenderer';
import QRenderer from '../components/QRenderer';
import Obutton from '../components/Obutton';
import Xbutton from '../components/Xbutton';

import Obottom from '../assets/Obottom.svg';
import Xbottom from '../assets/Xbottom.svg';
import MoreIcon from '../assets/more-horizontal.svg';
import ReportIcon from '../assets/reportIcon.svg';

// ✅ 서버 채점 API
import { checkQuestion } from '../api/api';

// =======================
// Constants
// =======================
const { height: screenHeight, width: screenWidth } = Dimensions.get('window');
const SHEET_MAX = Math.min(screenHeight * 0.6, 560);

// =======================
// Component
// =======================
export default function OX1Screen() {
  // ---------- Navigation / Route ----------
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<OX1RouteProp>();
  const insets = useSafeAreaInsets();

  // ---------- Guard: route params ----------
  if (!route.params?.problem) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text>문제 정보를 불러올 수 없습니다.</Text>
      </SafeAreaView>
    );
  }

  // ---------- Destructure params / Derived ----------
  const { problem, problems, correctCount = 0, originScreen, quizSetId } = route.params;

  // 문제 목록(반드시 OX-0에서 받은 리스트 사용)
  const problemList = problems ?? [];
  const currentIndex = problemList.findIndex((p) => p.id === problem.id);

  // ---------- UI States ----------
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [explainMenuVisible, setExplainMenuVisible] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [deleteToastVisible, setDeleteToastVisible] = useState(false);
  const toastOpacity = React.useRef(new Animated.Value(0)).current;
  const toastTranslateY = React.useRef(new Animated.Value(12)).current;
  const [serverExplain, setServerExplain] = useState<string>('');
  const [serverAnswer, setServerAnswer] = useState<string | number | null>(null);
  const [isLastQuestion, setIsLastQuestion] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  // 바텀시트 슬라이드 애니메이션
  const slideAnim = React.useRef(new Animated.Value(0)).current;

  // ---------- Type flags ----------
  const isOX = problem.type.startsWith('OX');
  const isChoice = problem.type.startsWith('Choice');

  // =======================
  // Handlers (Navigation / Actions)
  // =======================

  // 외부 링크(오류 신고 등)
  const handleOpenLink = () => {
    Linking.openURL('https://your-external-link.com');
  };

  // 사용자 응답 → 서버 포맷 변환
  const toApiAnswer = (answer: string) => {
    if (isOX) {
      // O → '1', X → '0', 모름 → ''
      if (answer === 'O') return '1';
      if (answer === 'X') return '0';
      if (answer === 'unknown') return 'U'; 
      return '';
    } else {
      // 4지선다: 보기 텍스트를 index+1 문자열로 변환 ("1"|"2"|"3"|"4")
      if (answer === 'unknown') return 'U';
      const idx = problem.choices?.findIndex((c) => c === answer) ?? -1;
      return idx >= 0 ? String(idx + 1) : '';
    }
  };

  // ✅ 정답/오답(토스트/버튼색) 즉시 반영 → 바텀시트 관련은 한 프레임 뒤 + 토스트 1초 유지
  const handleAnswer = async (answer: string) => {
    try {
      if (!quizSetId) {
        Alert.alert('오류', '퀴즈 진행 ID가 없습니다.');
        return;
      }
      if (submitting) return;

      // 1) 먼저 즉시 반영되어야 하는 UI 상태만 세팅 (선페인트 확보)
      setSelectedAnswer(answer);

      setSubmitting(true);

      const resp = await checkQuestion({
        id: String(problem.id),
        quizSetId: String(quizSetId),
        a: toApiAnswer(answer),
      });
      

     // (중략) const resp = await checkQuestion(...);

    const correct = !!resp?.correct;

    // 2) 🔵 급한 것: 정답 여부(버튼 색) + 토스트 ON
    setIsCorrect(correct);
    setToastVisible(true);

    // ✅ 진행도 로컬 캐시 저장 (서버는 checkQuestion에서 이미 upsert됨)
    // nextIndex = 현재 문제를 풀었으니 currentIndex + 1
    const answeredNextIndex = Math.min(currentIndex + 1, problemList.length);
    saveResumeCache(answeredNextIndex).catch(() => {});

    // 3) 🟡 덜 급한 것: 해설/정답값/마지막여부/바텀시트 오픈
    requestAnimationFrame(() => {
      setServerExplain(resp?.explain ?? '');
      setServerAnswer(resp?.answer ?? null);

      const isLast = !!resp?.isLastQuestion;
      setIsLastQuestion(isLast);

      // ✅ 마지막 문제면 캐시 정리
      if (isLast) {
        AsyncStorage.removeItem('lastQuizSet').catch(() => {});
      }

      setTimeout(() => {
        openExplanation();
      }, 600);
    });

    } catch (e) {
      console.error('채점 실패:', e);

      // 실패 시에도 동일 전략 (가능하면 로컬 정답 비교)
      const local = answer === problem.correctAnswer;
      setIsCorrect(local);
      setToastVisible(true);

      requestAnimationFrame(() => {
        setServerExplain(problem.explanation ?? '');
        setServerAnswer(problem.correctAnswer ?? null);

        setTimeout(() => {
          setToastVisible(false);
          openExplanation();
        }, 1000);
      });
    } finally {
      setSubmitting(false);
    }
  };

  // 뒤로가기(중단 모달에서 확인 누르면 호출)
  const goBack = () => {
    if (originScreen === 'M-3') {
      navigation.goBack();
      return;
    }
    if (originScreen === 'M-1') return navigation.navigate('M-1');
    if (originScreen === 'M-2') return navigation.navigate('M-2');
    navigation.navigate('M-3', { activeTab: 'wrongNote' });
  };

  // 다음 문제/결과로 이동
  const handleNextQuestion = () => {
    const lastByServer = isLastQuestion === true;
    const lastByList = currentIndex === problemList.length - 1;
    const reallyLast = lastByServer || lastByList;
  
    if (reallyLast) {
      // 마지막 → 캐시 삭제
      AsyncStorage.removeItem('lastQuizSet').catch(() => {});
  
      navigation.navigate('OX-4', {
        correctCount: isCorrect ? correctCount + 1 : correctCount,
        totalQuestions: problemList.length,
        subject: problem.subject,
        originScreen: originScreen!,
      });
    } else {
      const next = problemList[currentIndex + 1];
  
      // 다음 인덱스로 캐시 갱신 (서버는 이미 upsert 되었지만 폴백 보장)
      saveResumeCache(currentIndex + 1).catch(() => {});
  
      navigation.replace('OX-1', {
        problem: next,
        problems: problemList,
        correctCount: isCorrect ? correctCount + 1 : correctCount,
        originScreen,
        quizSetId,
        subject: route.params.subject, 
      });
    }
  };
  

  // 루트페이지가 오답노트(M-3)일때
  const isFromWrongNote = originScreen === 'M-3';

  // =======================
  // Bottom Sheet (Explanation)
  // =======================
  const openExplanation = () => {
    setShowExplanation(true);
    // InteractionManager 제거: 바로 애니메이션 시작
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.out(Easing.ease),
    }).start();
  };

  const closeExplanation = () => {
    setExplainMenuVisible(false);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
      easing: Easing.in(Easing.ease),
    }).start(() => setShowExplanation(false));
  };

  const handleRemoveFromWrongNote = () => {
    setDeleteToastVisible(true);

    Animated.parallel([
      Animated.timing(toastOpacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.timing(toastTranslateY, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(toastOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.timing(toastTranslateY, { toValue: 12, duration: 200, useNativeDriver: true }),
        ]).start(() => {
          setDeleteToastVisible(false);
          handleNextQuestion();
        });
      }, 1200);
    });
  };

  // 바깥 스와이프 닫기 제스처
  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 10 && g.dy > 0,
    onPanResponderRelease: (_, g) => {
      if (g.dy > 100) closeExplanation();
    },
  });

  // 중단 확인 모달
  const [showExitModal, setShowExitModal] = useState(false);

  // 문제 바뀔 때 초기화
  useEffect(() => {
    setSelectedAnswer(null);
    setIsCorrect(null);
    setToastVisible(false);
  }, [problem.id]);

  // 진행도 로컬 캐시 저장 (서버 폴백용)
const saveResumeCache = async (overrideIndex?: number) => {
  try {
    if (!quizSetId) return;
    const nextIndex =
      Number.isFinite(overrideIndex) ? (overrideIndex as number) : currentIndex;

    const payload = {
      quizSetId: String(quizSetId),
      subjectName: problem.subject ?? '',
      category2Id: undefined, // 있으면 OX-0에서 넘겨 받아 추가 가능
      nextIndex,              // 다음에 시작할 인덱스(= solvedCount와 동일한 개념)
      progress: {
        solvedCount: nextIndex,
        total: problemList.length,
      },
      lastUnitName: problem.unit ?? undefined,
    };
    await AsyncStorage.setItem('lastQuizSet', JSON.stringify(payload));
  } catch (e) {
    console.warn('saveResumeCache failed:', e);
  }
};


  // =======================
  // Render
  // =======================
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* ---------- 드롭다운 ---------- */}
      {dropdownVisible && (
        <TouchableWithoutFeedback onPress={() => setDropdownVisible(false)}>
          <View style={styles.dropdownOverlay}>
            <View style={styles.dropdownMenu}>
              <TouchableOpacity
                onPress={handleOpenLink}
                style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 }}
              >
                <ReportIcon width={14} height={14} style={{ marginRight: 3 }} />
                <Text style={styles.dropdownItem}>오류 신고</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* ---------- 해설 바텀시트 ---------- */}
      {showExplanation && (
        <View style={styles.dimBackground}>
          {/* 바깥 영역 터치 시 닫기 */}
          <TouchableWithoutFeedback onPress={closeExplanation}>
            <View style={styles.touchOutside} />
          </TouchableWithoutFeedback>

          {/* 바텀시트 본체 */}
          <Animated.View
            {...panResponder.panHandlers}
            style={[
              styles.explanationPopup,
              {
                transform: [
                  {
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [screenHeight * 0.4, 0],
                    }),
                  },
                ],
                paddingBottom: Platform.OS === 'android' ? insets.bottom - 10 : 0,
              },
            ]}
          >
            {/* 그립 핸들 */}
            <View style={styles.handleBar} />

            {/* 제목 + more 버튼 */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                marginVertical: 10,
              }}
            >
              <Text style={styles.explanationHeader}>정답</Text>
              <TouchableOpacity
                onPress={() => setExplainMenuVisible((v) => !v)}
                style={styles.moreButton}
              >
                <MoreIcon width={24} height={24} />
              </TouchableOpacity>
            </View>

            {/* 정답 아이콘/텍스트 */}
            <View style={styles.iconWrapper}>
              {isOX ? (
                isCorrect ? <Obottom width={64} height={64} /> : <Xbottom width={64} height={64} />
              ) : (
                <View style={styles.choiceIcon}>
                  <Text style={styles.choiceIconText}>
                    {String(serverAnswer ?? selectedAnswer ?? '')}
                  </Text>
                </View>
              )}
            </View>

            {/* 해설 텍스트 */}
            <View style={{ paddingVertical: '1%' }}>
              <Text style={styles.explanationText}>
                {(serverExplain || '').split('**').map((part, idx) =>
                  idx % 2 === 1 ? (
                    <Text key={idx} style={styles.highlightedText}>
                      {part}
                    </Text>
                  ) : (
                    <Text key={idx}>{part}</Text>
                  ),
                )}
              </Text>
            </View>

            {/* 다음 버튼 */}
            <View
              style={[
                styles.buttonContainer,
              ]}
            >
              <TouchableOpacity onPress={handleNextQuestion} style={styles.nextButton}>
                <Text style={styles.nextButtonText}>
                  {currentIndex === problemList.length - 1 ? '결과 보기' : '다음'}
                </Text>
              </TouchableOpacity>

              {/* 오답노트에서 온 경우에만 삭제 버튼 표시 */}
              {isFromWrongNote && (
                <TouchableOpacity
                  onPress={() => setShowRemoveModal(true)}
                  style={styles.deleteButton}
                  activeOpacity={0.8}
                >
                  <Text style={styles.deleteButtonText}>오답노트에서 삭제</Text>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        </View>
      )}

      {/* 해설 전용 드롭다운 */}
      {explainMenuVisible && (
        <View style={styles.localDropdownRoot}>
          <TouchableWithoutFeedback onPress={() => setExplainMenuVisible(false)}>
            <View style={styles.localDropdownOverlay} />
          </TouchableWithoutFeedback>

          <View
            style={[styles.localDropdownMenu, originScreen === 'M-3' && { top: -20 }]}
          >
            <TouchableOpacity
              onPress={handleOpenLink}
              style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 }}
            >
              <ReportIcon width={14} height={14} style={{ marginRight: 3 }} />
              <Text style={styles.dropdownItem}>해설 오류 신고</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ---------- 중단 확인 모달 ---------- */}
      {showExitModal && (
        <TouchableWithoutFeedback onPress={() => setShowExitModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
              <Text style={styles.progressText}>
                진행도 {currentIndex + 1}/{problemList.length}
              </Text>

              <Text style={styles.modalTitle}>문제 풀기를 중단하시겠어요?</Text>
              <Text style={styles.modalSubtitle}>
                학습 기록을 저장해둘게요.{'\n'}언제든 이어서 학습하실 수 있어요.
              </Text>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  onPress={() => setShowExitModal(false)}
                  style={[
                    styles.modalButton,
                    { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E5E5' },
                  ]}
                >
                  <Text style={[styles.modalButtonText, { color: '#000' }]}>취소</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={async () => {
                    // 아직 정답 제출 안했을 수 있으니 현재 인덱스로 저장 (서버는 안 올랐어도 폴백 보장)
                    await saveResumeCache(currentIndex).catch(() => {});
                    goBack();
                  }}
                  style={[styles.modalButton, { backgroundColor: '#277EEE' }]}
                >
                  <Text style={[styles.modalButtonText, { color: '#fff' }]}>확인</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* 오답노트 삭제 확인 모달 */}
      {showRemoveModal && (
        <TouchableWithoutFeedback onPress={() => setShowRemoveModal(false)}>
          <View style={[styles.modalOverlay]}>
            <View
              style={[styles.modalContent, { height: 160 }]}
              onStartShouldSetResponder={() => true}
            >
              <Text style={styles.modalTitle}>삭제하시겠습니까?</Text>
              <Text style={styles.modalSubtitle}>오답노트에서 이 문제를 삭제할까요?</Text>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  onPress={() => setShowRemoveModal(false)}
                  style={[
                    styles.deletemodalButton,
                    { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E5E5' },
                  ]}
                >
                  <Text style={[styles.modalButtonText, { color: '#000' }]}>취소</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setShowRemoveModal(false);
                    handleRemoveFromWrongNote();
                  }}
                  style={[styles.deletemodalButton, { backgroundColor: '#277EEE' }]}
                >
                  <Text style={[styles.modalButtonText, { color: '#fff' }]}>삭제</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* ---------- 헤더 ---------- */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setShowExitModal(true)} style={styles.backButton}>
          <AntDesign name="left" size={22} color="#121212" />
        </TouchableOpacity>
        <Text style={styles.subject}>{problem.subject}</Text>
        <TouchableOpacity onPress={() => setDropdownVisible((prev) => !prev)} style={styles.backButton}>
          <MoreIcon width={24} height={24} />
        </TouchableOpacity>
      </View>

      {/* ---------- 상단 진행 바 ---------- */}
      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${((currentIndex + 1) / problemList.length) * 100}%` },
          ]}
        />
      </View>

      {/* ---------- 문제 번호 ---------- */}
      <View style={styles.rowContainer}>
        <View style={styles.questionIndexWrapper}>
          <Text style={styles.questionIndexNumber}>{currentIndex + 1}</Text>
          <Text style={styles.questionIndexTotal}> / {problemList.length}</Text>
        </View>
      </View>

      {/* ---------- 문제 본문 ---------- */}
      <View style={styles.questionContainer}>
        <QRenderer key={problem.type} problem={problem} />
        <MaterialRenderer data={problem.material} />
      </View>

      {/* ✅ 버튼/토스트 영역 */}
      <View style={styles.buttonLayoutWrapper}>
        <View style={[isOX ? styles.toastContainerOX : styles.toastContainerchoice]}>
          <Animated.Text
            style={[
              styles.toastText,
              {
                opacity: toastVisible ? 1 : 0,
                color:
                  selectedAnswer === 'unknown'
                    ? '#000'
                    : isCorrect === true
                    ? '#277EEE'
                    : isCorrect === false
                    ? '#FF415B'
                    : '#000',
              },
            ]}
          >
            {selectedAnswer === 'unknown'
              ? '괜찮아요! 이제 배워보자구요'
              : isCorrect === true
              ? '정답이에요!'
              : isCorrect === false
              ? '오답이에요!'
              : ''}
          </Animated.Text>
        </View>

        {/* ---------- OX 선택지 ---------- */}
        {isOX && (
          <View style={styles.oxButtonsContainer}>
            <View style={styles.answerButtons}>
              <Obutton
                width={'46%'}
                isPressed={selectedAnswer === 'O'}
                isCorrect={isCorrect}
                onPress={() => handleAnswer('O')}
                disabled={!!selectedAnswer || submitting}
              />
              <Xbutton
                width={'46%'}
                isPressed={selectedAnswer === 'X'}
                isCorrect={isCorrect}
                onPress={() => handleAnswer('X')}
                disabled={!!selectedAnswer || submitting}
              />
            </View>
            <View style={styles.dontKnowWrapper}>
              <TouchableOpacity
                style={[styles.dontKnowButton, selectedAnswer === 'unknown' && styles.unknownButton]}
                onPress={() => handleAnswer('unknown')}
                disabled={!!selectedAnswer || submitting}
              >
                <Text style={styles.dontKnowText}>잘 모르겠어요</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ---------- 4지선다 선택지 ---------- */}
        {isChoice && (
          <View style={styles.choiceContainer}>
            {problem.choices?.map((choice, idx) => {
              const isSelected = selectedAnswer === choice;
              const isAnswerCorrect = isSelected && isCorrect === true;
              const isAnswerWrong = isSelected && isCorrect === false;

              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.choiceButton,
                    isAnswerCorrect && styles.choiceButtonCorrect,
                    isAnswerWrong && styles.choiceButtonWrong,
                  ]}
                  onPress={() => handleAnswer(choice)}
                  disabled={!!selectedAnswer || submitting}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      (isAnswerCorrect || isAnswerWrong) && { color: '#000' },
                    ]}
                  >
                    {choice}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <View
              style={[
                styles.dontKnowWrapper,
                { transform: [{ translateY: Platform.OS === 'android' ? -10 : 0 }] },
              ]}
            >
              <TouchableOpacity
                style={[styles.dontKnowButton, selectedAnswer === 'unknown' && styles.unknownButton]}
                onPress={() => handleAnswer('unknown')}
                disabled={!!selectedAnswer || submitting}
              >
                <Text style={styles.dontKnowText}>잘 모르겠어요</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* ---------- 해설 축소 바(닫힌 상태에서만 표시) ---------- */}
      {!showExplanation && selectedAnswer && (
        <TouchableOpacity
          onPress={openExplanation}
          activeOpacity={0.8}
          style={[
            styles.collapsedBar,
            { bottom: 0, paddingBottom: Platform.OS === 'android' ? insets.bottom + 30 : insets.bottom },
          ]}
        >
          <View style={[styles.handleBar, { marginTop: Platform.OS === 'android' ? 30 : 20 }]} />
        </TouchableOpacity>
      )}

      {/* ---------- 삭제되었습니다 팝업 ---------- */}
      {deleteToastVisible && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: '55%',
            alignSelf: 'center',
            alignItems: 'center',
            justifyContent: 'center',
            height: '5%',
            width: '70%',
            borderRadius: 8,
            backgroundColor: 'rgba(0,0,0,0.5)',
            opacity: toastOpacity,
            transform: [{ translateY: toastTranslateY }],
            zIndex: 1000,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>오답노트에서 삭제되었습니다</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

// =======================
// Styles
// =======================
const styles = StyleSheet.create({
  // 공통
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // 헤더
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { paddingHorizontal: 5, paddingTop: 5, flexDirection: 'row' },
  subject: { fontSize: 20, fontWeight: 'bold' },

  // 드롭다운
  dropdownOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 999 },
  dropdownMenu: {
    position: 'absolute',
    top: 70,
    right: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    padding: 3,
    elevation: 5,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  dropdownItem: {
    paddingVertical: 5,
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },

  // 진행바
  progressBarContainer: {
    height: 4,
    width: '90%',
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
    marginTop: 15,
    alignSelf: 'center',
  },
  progressBarFill: { height: '100%', backgroundColor: '#1473FF', borderRadius: 3 },

  // 문제 번호
  rowContainer: { flexDirection: 'row', justifyContent: 'flex-end', width: '95%', alignItems: 'center' },
  questionIndexWrapper: { flexDirection: 'row', marginRight: 0 },
  questionIndexNumber: { fontSize: 16, color: '#1473ff', fontWeight: 'bold' },
  questionIndexTotal: { fontSize: 16, color: '#d5d5d5', fontWeight: 'bold' },

  // 문제 본문
  questionContainer: { flex: 1, paddingVertical: '1%', justifyContent: 'flex-start', alignItems: 'center' },

  // 버튼 레이아웃 스타일
  buttonLayoutWrapper: {
    justifyContent: 'flex-end',
    marginBottom: 15,
  },
  toastContainerchoice: {
    position: 'relative',
    left: 0,
    right: 0,
    marginBottom: 15,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  toastContainerOX: {
    position: 'relative',
    height: '9%',
    marginBottom: -5,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },
  toastText: {
    fontSize: 16,
    fontWeight: 'bold',
  },

  // OX 버튼
  oxButtonsContainer: {
    flexDirection: 'column',
    justifyContent: 'flex-end',
    paddingVertical: 10,
    marginBottom: '5%',
  },
  answerButtons: { flexDirection: 'row', justifyContent: 'space-around', maxHeight: 150 },

  // 모름 버튼
  dontKnowWrapper: { alignItems: 'center', paddingTop: '2%' },
  dontKnowButton: { borderRadius: 8, alignSelf: 'center' },
  dontKnowText: {
    textAlign: 'center',
    color: '#767676',
    fontSize: 14,
    fontWeight: '500',
    borderBottomColor: '#767676',
    borderBottomWidth: 1,
  },
  dontKnowTextPressed: { fontWeight: 'bold' },
  unknownButton: { borderRadius: 10 },

  // 4지선다
  choiceContainer: {
    flexDirection: 'column',
    width: '100%',
    alignSelf: 'center',
    rowGap: 10,
  },
  choiceButton: {
    width: '100%',
    paddingVertical: 10,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBCED4',
    alignItems: 'center',
  },
  choiceButtonCorrect: {
    backgroundColor: '#277EEE1A',
    borderColor: '#277EEE',
    borderWidth: 2,
  },
  choiceButtonWrong: {
    backgroundColor: '#FF415B1A',
    borderColor: '#FF415B',
    borderWidth: 2,
  },
  correctButNotSelectedButton: {
    backgroundColor: '#277EEE1A',
    borderColor: '#277EEE',
    borderWidth: 2,
  },
  correctButNotSelectedText: {
    color: '#277EEE',
  },
  choiceText: { fontSize: 14, letterSpacing: 0.2, textAlign: 'center', color: '#000', fontWeight: 'bold' },

  // 해설 바깥 영역
  dimBackground: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.4)', justifyContent: 'flex-end', zIndex: 10 },
  touchOutside: { flex: 1, backgroundColor: 'transparent' },

  // 해설 바텀시트
  explanationPopup: {
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: '2%',
    backgroundColor: '#fff',
    maxHeight: SHEET_MAX,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  collapsedBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    zIndex: 5,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderColor: '#e0e0e0',
    borderWidth: 0.5,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  handleBar: { alignSelf: 'center', marginTop: 10, marginBottom: 5, width: 40, height: 5, borderRadius: 100, backgroundColor: '#ccC' },
  explanationHeader: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', color: '#000' },
  moreButton: {
    position: 'absolute',
    right: 0,
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  iconWrapper: { alignItems: 'center', justifyContent: 'center', marginBottom: 10, height: '20%' },
  choiceIcon: { minWidth: '90%', paddingVertical: 15, borderRadius: 12, backgroundColor: '#F0F4FF', alignItems: 'center', justifyContent: 'center' },
  choiceIconText: { fontSize: 18, paddingHorizontal: 10, fontWeight: 'bold', color: '#277EEE' },
  explanationText: {
    fontSize: 16,
    maxWidth: '90%',
    flexWrap: 'wrap',
    fontWeight: '500',
    textAlign: 'center',
    alignSelf: 'center',
    lineHeight: 22,
    color: '#000',
  },
  highlightedText: { color: '#1473FF', fontWeight: 'bold' },
  buttonContainer: {
    paddingHorizontal: '2%',
    paddingTop: '4%',
    gap: 8,
    justifyContent: 'flex-start',
  },

  // 다음 버튼
  nextButton: {
    paddingVertical: 11,
    width: '100%',
    backgroundColor: '#277EEE',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  deleteButton: {
    paddingVertical: 11,
    width: '100%',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d7d7d7',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#000',
    fontSize: 15,
    fontWeight: 'bold',
  },
  localDropdownRoot: {
    position: 'absolute',
    left: 0,
    right: 7,
    top: '70%',
    bottom: 0,
    zIndex: 20,
  },
  localDropdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  localDropdownMenu: {
    position: 'absolute',
    top: 36,
    right: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    padding: 3,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  // 중단 모달
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 100 },
  modalContent: {
    width: '85%',
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingTop: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 13,
    backgroundColor: '#E9F2FD',
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 4,
    color: '#277EEE',
    letterSpacing: 0.2,
    marginBottom: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, textAlign: 'center', color: '#000' },
  modalSubtitle: { fontSize: 16, textAlign: 'center', color: '#000', marginBottom: 20 },
  modalButtons: { flexDirection: 'row', gap: 10 },
  modalButton: { flex: 1, paddingVertical: 10, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  deletemodalButton: { flex: 1, height: '75%', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  modalButtonText: { fontSize: 16, fontWeight: 'bold' },
});

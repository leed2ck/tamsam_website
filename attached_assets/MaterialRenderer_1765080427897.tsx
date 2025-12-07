// src/components/MaterialRenderer.tsx
import React from 'react';
import { View, Text, Image, StyleSheet, Platform } from 'react-native';
// ✅ 분리한 타입 파일에서 import
import type { ProblemMaterial } from '../types/material'; 

const makeBreakAll = (text: string) => {
    if (Platform.OS !== 'android') return text; 
    return text.split('').join('\u200B'); 
}

interface Props {
  data?: ProblemMaterial; // 데이터가 없을 수도 있으니 optional
}

export default function MaterialRenderer({ data }: Props) {
  if (!data) return null; // 데이터 없으면 아무것도 안 그림

  switch (data.type) {
    // ------------------------------------------------
    // 1. 표 (Table) 렌더링
    // ------------------------------------------------
    case 'table':
      return (
        <View style={styles.container}>
          {data.title ? <Text style={styles.title}>{`< ${data.title} >`}</Text> : null}
          <View style={styles.tableBorder}>
            {/* 헤더 */}
            <View style={[styles.tableRow, styles.tableHeader]}>
              {data.headers.map((h, i) => (
                <View key={i} style={[styles.cell, { flex: 1 }]}>
                  <Text style={styles.headerText}>{h}</Text>
                </View>
              ))}
            </View>
            {/* 데이터 로우 */}
            {data.rows.map((row, rIdx) => (
              <View key={rIdx} style={styles.tableRow}>
                {row.map((cell, cIdx) => (
                  <View key={cIdx} style={[styles.cell, { flex: 1 }]}>
                    <Text style={styles.cellText}>{cell}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
          {data.note && <Text style={styles.note}>{data.note}</Text>}
        </View>
      );

    // ------------------------------------------------
    // 2. 대화 (Conversation) 렌더링
    // ------------------------------------------------
    case 'conversation':
      return (
        <View style={styles.container}>
          <View style={styles.conversationBox}>            
          {data.lines.map((line, i) => (
            <View
                key={i}
                style={[
                styles.chatRow,
                i !== data.lines.length - 1 && { marginBottom: 8 }, // 마지막 줄만 제외
                ]}
            >
                <Text style={styles.speaker}>{line.speaker}: </Text>
                <Text style={styles.chatText}>{makeBreakAll(line.text)}</Text>
            </View>
            ))}
          </View>
        </View>
      );

    // ------------------------------------------------
    // 3. 텍스트 박스 (지문) 렌더링
    // ------------------------------------------------
    case 'text_box':
      return (
        <View style={styles.container}>
          <View style={styles.textBox}>
            {data.title ? <Text style={styles.boxTitle}>{data.title}</Text> : null}
            <Text style={styles.boxContent}>
            {makeBreakAll(data.content)}
            </Text>
          </View>
        </View>
      );

    // ------------------------------------------------
    // 4. 차트 (Chart) - 간단한 막대 그래프 구현
    // ------------------------------------------------
    case 'chart':
      const maxVal = Math.max(...data.data.values, 1); // 0 나누기 방지
      return (
        <View style={styles.container}>
           {data.title && <Text style={styles.title}>{data.title}</Text>}
           <View style={styles.chartContainer}>
             {data.data.values.map((val, i) => (
               <View key={i} style={styles.barWrapper}>
                 <View style={[styles.bar, { height: (val / maxVal) * 100 }]} />
                 <Text style={styles.barLabel}>{data.data.labels[i]}</Text>
                 <Text style={styles.barValue}>{val}</Text>
               </View>
             ))}
           </View>
        </View>
      );

    // ------------------------------------------------
    // 5. 이미지 (Image)
    // ------------------------------------------------
    case 'image':
      // url이 숫자면 require(), 문자열이면 uri
      const source = typeof data.url === 'number' 
        ? data.url 
        : { uri: data.url };
        
      return (
        <View style={styles.container}>
          <Image source={source} style={styles.image} resizeMode="contain" />
          {data.alt_text && <Text style={styles.note}>{data.alt_text}</Text>}
        </View>
      );

    default:
      return null;
  }
}

const styles = StyleSheet.create({
  container: { width: '100%', paddingHorizontal: 5 },
  title: { fontSize: 16, fontWeight: 600, marginBottom: 4, textAlign: 'center', color: '#333' },
  note: { fontSize: 12, color: '#888', marginTop: 4, textAlign: 'right' },
  
  // Table Style
  tableBorder: { borderWidth: 1, borderColor: '#ddd', borderRadius: 4, overflow: 'hidden' },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', },
  tableHeader: { backgroundColor: '#f9f9f9' },
  cell: { paddingHorizontal: 5, paddingVertical: 8, justifyContent: 'center', alignItems: 'flex-start', borderRightWidth: 1, borderRightColor: '#eee' },
  headerText: { fontWeight: 'bold', fontSize: 14, color: '#333' },
  cellText: { fontSize: 14, color: '#555' },

  // Conversation Style
  conversationBox: {
    backgroundColor: '#f8f8f8', 
    width: '100%',
    borderRadius: 8,           
    padding: 12,              
    borderWidth: 1,
    borderColor: '#eee',       
  },
  chatRow: {
    flexDirection: 'row',     
    alignItems: 'flex-start',
  },
  speaker: { fontSize: 15, lineHeight: 22, color: '#555' },
  chatText: { fontSize: 15, lineHeight: 22, flexShrink: 1, color: '#222' },

  // TextBox Style
  textBox: { padding: 15, borderRadius: 6, backgroundColor: '#f6f6f6' },
  boxTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 8 },
  boxContent: { fontSize: 15, lineHeight: 24, color: '#333', },

  // Chart Style
  chartContainer: { flexDirection: 'row', height: 160, alignItems: 'flex-end', justifyContent: 'space-around', borderBottomWidth: 1, borderColor: '#ccc', paddingBottom: 5 },
  barWrapper: { alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { width: 30, backgroundColor: '#277EEE', borderRadius: 4, marginBottom: 5, minHeight: 2 },
  barLabel: { fontSize: 12, color: '#333', fontWeight: '500' },
  barValue: { fontSize: 11, color: '#666', marginBottom: 2 },

  // Image Style
  image: { width: '100%', height: 200, borderRadius: 8 },
});
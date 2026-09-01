// mobile/app/components/Charts.tsx
import React from 'react';
import { View, Dimensions, Text } from 'react-native';
import Svg, { Rect, G, Circle, Text as SvgText, Polyline } from 'react-native-svg';
import { Colors } from '../styles/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');


// --- Bar Chart ---
export const BarChart = ({ label, value, color }: { label: string; value: number; color: string }) => {
  const percent = Math.round(value * 100);
  return (
    <View style={{ marginBottom: 12, width: '100%' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
        <Text style={{ fontSize: 13, color: Colors.textSecondary }}>{label}</Text>
        <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.text }}>{percent}%</Text>
      </View>
      <View style={{ 
        height: 8, 
        backgroundColor: Colors.border, 
        borderRadius: 4, 
        overflow: 'hidden',
        width: '100%'
      }}>
        <View style={{ 
          height: '100%', 
          width: `${percent}%`, 
          backgroundColor: color, 
          borderRadius: 4 
        }} />
      </View>
    </View>
  );
};

// --- Pie Chart ---
export const PieChart = ({ red, blue, title }: { red: number; blue: number; title: string }) => {
  const total = red + blue;
  const redPercent = total > 0 ? red / total : 0;
  const bluePercent = total > 0 ? blue / total : 0;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  const redArc = redPercent * circumference;
  const blueArc = bluePercent * circumference;

  return (
    <View style={{ alignItems: 'center', marginBottom: 12, marginHorizontal: 8 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 6 }}>{title}</Text>
      <Svg width={100} height={100} viewBox="0 0 100 100">
        {/* Red arc - from 0 to redPercent */}
        {redPercent > 0 && (
          <Circle
            cx={50}
            cy={50}
            r={radius}
            stroke="#e74c3c"
            strokeWidth={14}
            fill="none"
            strokeDasharray={`${redArc} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="butt"
            rotation="-90"
            origin="50, 50"
          />
        )}
        {/* Blue arc - continues from red */}
        {bluePercent > 0 && (
          <Circle
            cx={50}
            cy={50}
            r={radius}
            stroke="#3498db"
            strokeWidth={14}
            fill="none"
            strokeDasharray={`${blueArc} ${circumference}`}
            strokeDashoffset={-redArc}
            strokeLinecap="butt"
            rotation="-90"
            origin="50, 50"
          />
        )}
        <Circle cx={50} cy={50} r={18} fill={Colors.surface} stroke={Colors.border} strokeWidth={1} />
        <SvgText x={50} y={48} fontSize={14} fontWeight="bold" fill={Colors.text} textAnchor="middle">
          {total}
        </SvgText>
        <SvgText x={50} y={62} fontSize={9} fill={Colors.textSecondary} textAnchor="middle">
          total
        </SvgText>
      </Svg>
      <View style={{ flexDirection: 'row', marginTop: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 12 }}>
          <View style={{ width: 10, height: 10, backgroundColor: '#e74c3c', borderRadius: 2, marginRight: 4 }} />
          <Text style={{ fontSize: 11, color: Colors.textSecondary }}>R ({red})</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 10, height: 10, backgroundColor: '#3498db', borderRadius: 2, marginRight: 4 }} />
          <Text style={{ fontSize: 11, color: Colors.textSecondary }}>B ({blue})</Text>
        </View>
      </View>
    </View>
  );
};

// --- Multi-Line Chart (5 metrics over time) ---
export const LineChart = ({ 
  data, 
  xLabels 
}: { 
  data: Array<{ 
    honesty: number; 
    trust: number; 
    deduction: number; 
    pickPrediction: number; 
    guessPrediction: number 
  }>;
  xLabels: string[];
}) => {
  if (!data || data.length < 2) {
    return (
      <View style={{ padding: 16, alignItems: 'center' }}>
        <Text style={{ color: Colors.textSecondary, fontSize: 13 }}>Need at least 2 sessions for trends</Text>
      </View>
    );
  }

  const chartWidth = SCREEN_WIDTH - 48; // padding margins
  const chartHeight = 180;
  const padding = { top: 20, bottom: 30, left: 35, right: 10 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Find global min/max across all metrics
  let allValues: number[] = [];
  data.forEach(d => {
    Object.values(d).forEach(v => allValues.push(v));
  });
  const maxVal = Math.max(...allValues, 1);
  const minVal = Math.min(...allValues, 0);
  const range = maxVal - minVal || 1;

  const lineColors = ['#2ecc71', '#3498db', '#9b59b6', '#f39c12', '#e67e22'];
  const lineLabels = ['Honesty', 'Trust', 'Deduction', 'Pick Pred', 'Guess Pred'];
  const metricKeys = ['honesty', 'trust', 'deduction', 'pickPrediction', 'guessPrediction'];

  const getPoints = (metricKey: string) => {
    return data.map((d, i) => {
      const x = padding.left + (i / (data.length - 1)) * innerWidth;
      const y = chartHeight - padding.bottom - ((d[metricKey as keyof typeof d] || 0) - minVal) / range * innerHeight;
      return `${x},${y}`;
    }).join(' ');
  };

  const getDots = (metricKey: string) => {
    return data.map((d, i) => {
      const x = padding.left + (i / (data.length - 1)) * innerWidth;
      const y = chartHeight - padding.bottom - ((d[metricKey as keyof typeof d] || 0) - minVal) / range * innerHeight;
      return { x, y };
    });
  };

  return (
    <View style={{ 
      marginBottom: 12, 
      width: '100%', 
      overflow: 'hidden',
      paddingHorizontal: 16,
    }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 4 }}>
        Performance Trends
      </Text>
      <View style={{ 
        width: '100%', 
        overflow: 'hidden', 
        alignItems: 'center' 
      }}>
        <Svg height={chartHeight} width={chartWidth}>
          {/* Grid lines - horizontal */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = chartHeight - padding.bottom - ratio * innerHeight;
            return (
              <React.Fragment key={ratio}>
                <Rect
                  x={padding.left}
                  y={y}
                  width={innerWidth}
                  height={0.5}
                  fill={Colors.border}
                />
                <SvgText
                  x={2}
                  y={y + 3}
                  fontSize={8}
                  fill={Colors.textSecondary}
                >
                  {Math.round((minVal + ratio * range) * 100)}%
                </SvgText>
              </React.Fragment>
            );
          })}

          {/* X-axis labels */}
          {xLabels.map((label, i) => {
            const x = padding.left + (i / (data.length - 1)) * innerWidth;
            return (
              <SvgText
                key={i}
                x={x}
                y={chartHeight - 4}
                fontSize={7}
                fill={Colors.textSecondary}
                textAnchor="middle"
              >
                {label}
              </SvgText>
            );
          })}

          {/* 5 Lines */}
          {lineLabels.map((label, idx) => {
            const metricKey = metricKeys[idx];
            const points = getPoints(metricKey);
            const dots = getDots(metricKey);
            const color = lineColors[idx];
            
            return (
              <React.Fragment key={idx}>
                <Polyline
                  points={points}
                  fill="none"
                  stroke={color}
                  strokeWidth={2}
                />
                {dots.map((dot, dotIdx) => (
                  <Circle
                    key={dotIdx}
                    cx={dot.x}
                    cy={dot.y}
                    r={3}
                    fill={color}
                  />
                ))}
              </React.Fragment>
            );
          })}
        </Svg>

        {/* Legend */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
          {lineLabels.map((label, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 12, marginBottom: 4 }}>
              <View style={{ width: 12, height: 3, backgroundColor: lineColors[i], marginRight: 4 }} />
              <Text style={{ fontSize: 10, color: Colors.textSecondary }}>{label}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};
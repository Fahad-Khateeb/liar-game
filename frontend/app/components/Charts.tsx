import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { ChartColors, Colors, getHeatmapColor } from '../styles/colors';
import { ChartStyles } from '../styles';
import { useWindowDimensions } from 'react-native';
import { getPercentage, getPiePercentages, getChallengeSeries, getCriticalSeries,
  getSocialSeries, parseChallengeStats, parseClassicStats } from '../utils';

export const ProfileCharts: React.FC<{
  mode: 0 | 1;
  challenge: ReturnType<typeof parseChallengeStats>;
  classic: ReturnType<typeof parseClassicStats>;
}> = ({ mode, challenge, classic }) => {
  const data = mode === 0 ? challenge : classic;

  if (data.totalSessions === 0) {
    return (
      <View style={ChartStyles.empty}>
        <Text style={ChartStyles.emptyText}>📈 No {mode===0 ? 'challenge' : 'classic'} data yet</Text>
      </View>
    );
  }

  const criticalSeries = getCriticalSeries(data);
  const socialSeries = getSocialSeries(data);

  return (
    <View style={ChartStyles.container}>
      {mode === 0 && <ChallengeCharts challenge={challenge} />}
      <Text style={ChartStyles.title}>🧠 Reasoning</Text>
      <MultiLineChart series={criticalSeries} />
      <Text style={ChartStyles.title}>❤️ Emotion Trends</Text>
      <MultiLineChart series={socialSeries} />
      <Text style={ChartStyles.title}>📊 Linguistic Heatmap</Text>
      <Heatmap
        values={data.linguistic}
        label="96 features · presence rate across sessions"
      />
    </View>
  );
};

export const ChallengeCharts: React.FC<{
  challenge: ReturnType<typeof parseChallengeStats>;
}> = ({ challenge }) => (
  <>
    <Text style={ChartStyles.title}>🎯 Challenge Metrics</Text>
    <BarChart label="Honesty" value={challenge.honesty} color={ChartColors.honesty} />
    <BarChart label="Trust" value={challenge.trust} color={ChartColors.trust} />
    <BarChart label="Intuition" value={challenge.intuition} color={ChartColors.intuition} />
    <BarChart label="Deduction" value={challenge.deduction} color={ChartColors.deduction} />
    <BarChart label="Doubt" value={challenge.doubt} color={ChartColors.doubt} />
    <BarChart label="Pick Prediction" value={challenge.pickPrediction} color={ChartColors.pickPrediction} />
    <BarChart label="Guess Prediction" value={challenge.guessPrediction} color={ChartColors.guessPrediction} />
    <BarChart label="Consistency" value={challenge.consistency} color={ChartColors.consistency} />

    <Text style={ChartStyles.title}>💓 Session Trends</Text>
    {getChallengeSeries(challenge).map(series => (
      <ECGChart
        key={series.label}
        label={series.label}
        color={series.color}
        data={series.data}
      />
    ))}

    <View style={ChartStyles.pieRow}>
      <PieChart
        red={challenge.originalPickPreference.red}
        blue={challenge.originalPickPreference.blue}
        title="Original Pick"
      />
      <PieChart
        red={challenge.finalPickPreference.red}
        blue={challenge.finalPickPreference.blue}
        title="Final Pick"
      />
    </View>
  </>
);

export const BarChart = ({ label, value, color }: { label: string; value: number; color: string }) => {
  const percent = getPercentage(value);

  return (
    <View style={ChartStyles.bar}>
      <View style={ChartStyles.barLabels}>
        <Text style={ChartStyles.barLabel}>{label}</Text>
        <Text style={ChartStyles.barValue}>{percent}%</Text>
      </View>
      <Svg width="100%" height={8}>
        <Rect x={0} y={0} width="100%" height={8} rx={4} fill={Colors.border} />
        <Rect x={0} y={0} width={`${percent}%`} height={8} rx={4} fill={color} />
      </Svg>
    </View>
  );
};

export const PieChart = ({ red, blue, title }: { red: number; blue: number; title: string }) => {
  const { total, redPercent, bluePercent } = getPiePercentages(red, blue);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const redArc = redPercent * circumference;
  const blueArc = bluePercent * circumference;

  return (
    <View style={ChartStyles.pie}>
      <Text style={ChartStyles.pieTitle}>{title}</Text>
      <Svg width={100} height={100} viewBox="0 0 100 100">
        {redPercent > 0 && (
          <Circle cx={50} cy={50} r={radius} stroke={ChartColors.red} strokeWidth={14} fill="none"
            strokeDasharray={`${redArc} ${circumference}`} strokeLinecap="butt" rotation="-90" origin="50, 50" />
        )}
        {bluePercent > 0 && (
          <Circle cx={50} cy={50} r={radius} stroke={ChartColors.blue} strokeWidth={14} fill="none"
            strokeDasharray={`${blueArc} ${circumference}`} strokeDashoffset={-redArc}
            strokeLinecap="butt" rotation="-90" origin="50, 50" />
        )}
        <Circle cx={50} cy={50} r={18} fill={Colors.surface} stroke={Colors.border} strokeWidth={1} />
        <SvgText x={50} y={48} fontSize={14} fontWeight="bold" fill={Colors.text} textAnchor="middle">{total}</SvgText>
        <SvgText x={50} y={62} fontSize={9} fill={Colors.textSecondary} textAnchor="middle">total</SvgText>
      </Svg>
      <View style={ChartStyles.pieLegend}>
        <View style={ChartStyles.pieLegendItem}>
          <Svg width={10} height={10}>
            <Rect width={10} height={10} rx={2} fill={ChartColors.red} />
          </Svg>
          <Text style={ChartStyles.pieLegendText}>R ({red})</Text>
        </View>
        <View style={ChartStyles.pieLegendItemLast}>
          <Svg width={10} height={10}>
            <Rect width={10} height={10} rx={2} fill={ChartColors.blue} />
          </Svg>
          <Text style={ChartStyles.pieLegendText}>B ({blue})</Text>
        </View>
      </View>
    </View>
  );
};

export const ECGChart: React.FC<{ data: number[]; label: string; color: string }> = ({ data, label, color }) => {
  const width = useWindowDimensions().width - 48;
  const height = 40;
  const mid = height / 2;
  const step = data.length > 1 ? width / (data.length - 1) : width;
  const points = data.map((value, index) => `${index * step},${value ? mid * 0.1 : mid * 1.9}`).join(' ');

  return (
    <View style={ChartStyles.ecg}>
      <Text style={ChartStyles.ecgLabel}>{label}</Text>
      <Svg width={width} height={height}>
        <Line x1={0} y1={mid} x2={width} y2={mid} stroke={Colors.border} strokeWidth={1} />
        <Polyline points={points} fill="none" stroke={color} strokeWidth={1.5} />
      </Svg>
    </View>
  );
};

export const MultiLineChart: React.FC<{
  series: { label: string; color: string; data: number[] }[];
}> = ({ series }) => {
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.max(0, screenWidth - 48);
  const height = 180;
  const padding = 8;
  const maxLength = Math.max(...series.map(item => item.data.length), 1);

  const xFor = (index: number) =>
    padding + (maxLength <= 1
      ? 0
      : (index / (maxLength - 1)) * (width - 2 * padding));

  const yFor = (value: number) => {
    const normalized = Math.max(0, Math.min(1, value));
    return height - padding - normalized * (height - 2 * padding);
  };

  return (
    <View style={ChartStyles.multiLine}>
      <Svg width={width} height={height}>
        {series.map((seriesItem, seriesIndex) => {
          const points = seriesItem.data
            .map((value, index) => `${xFor(index)},${yFor(value)}`)
            .join(' ');

          return (
            <React.Fragment key={seriesIndex}>
              <Polyline
                points={points}
                fill="none"
                stroke={seriesItem.color}
                strokeWidth={2}
              />
              {seriesItem.data.map((value, index) => (
                <Circle
                  key={`${seriesIndex}-${index}`}
                  cx={xFor(index)}
                  cy={yFor(value)}
                  r={4}
                  fill={seriesItem.color}
                />
              ))}
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={ChartStyles.legend}>
        {series.map((seriesItem, index) => (
          <View key={index} style={ChartStyles.legendItem}>
            <Svg width={8} height={8}>
              <Rect width={8} height={8} fill={seriesItem.color} />
            </Svg>
            <Text style={ChartStyles.legendText}>{seriesItem.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export const Heatmap: React.FC<{ values: number[]; label: string }> = ({ values, label }) => {
  const columns = 16;
  const cellSize = 16;

  return (
    <View style={ChartStyles.heatmap}>
      <Text style={ChartStyles.heatmapLabel}>{label}</Text>
      <Svg width={columns * cellSize} height={Math.ceil(values.length / columns) * cellSize}>
        {values.map((value, index) => (
          <Rect
            key={index}
            x={(index % columns) * cellSize + 1}
            y={Math.floor(index / columns) * cellSize + 1}
            width={14}
            height={14}
            fill={getHeatmapColor(value)}
          />
        ))}
      </Svg>
    </View>
  );
};
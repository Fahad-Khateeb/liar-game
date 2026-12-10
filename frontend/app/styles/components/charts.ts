import { StyleSheet } from 'react-native';
import { Colors } from '../colors';

export const ChartStyles = StyleSheet.create({
  container: { width: '100%', paddingHorizontal: 16, alignItems: 'center' },
  empty: { width: '100%', alignItems: 'center', paddingVertical: 20 },
  emptyText: { fontSize: 13, textAlign: 'center', color: Colors.textSecondary },
  title: { marginTop: 12, marginBottom: 6, fontSize: 15, fontWeight: '700', color: Colors.text },
  pieRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginTop: 8 },
  bar: { width: '100%', marginBottom: 12 },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  barLabel: { fontSize: 13, color: Colors.textSecondary },
  barValue: { fontSize: 13, fontWeight: '600', color: Colors.text },
  pie: { alignItems: 'center', marginBottom: 12, marginHorizontal: 8 },
  pieTitle: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: Colors.text },
  pieLegend: { flexDirection: 'row', marginTop: 4 },
  pieLegendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
  pieLegendItemLast: { flexDirection: 'row', alignItems: 'center' },
  pieLegendText: { fontSize: 11, color: Colors.textSecondary },
  ecg: { marginBottom: 8 },
  ecgLabel: { fontSize: 12, marginBottom: 2, color: Colors.textSecondary },
  multiLine: { width: '100%', alignItems: 'center', marginBottom: 8 },
  legend: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 10 },
  legendDot: { width: 8, height: 8, marginRight: 3 },
  legendText: { fontSize: 10, color: Colors.textSecondary },
  heatmap: { marginBottom: 8 },
  heatmapLabel: { fontSize: 12, marginBottom: 4, color: Colors.textSecondary },
});

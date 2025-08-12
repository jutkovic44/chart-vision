"use client";
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { Analysis } from "@/lib/state";

const styles = StyleSheet.create({
  page: { padding: 24, fontSize: 11 },
  h1: { fontSize: 16, marginBottom: 8 },
  item: { marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #ddd' }
});

function Report({analysis}:{analysis:Analysis}){
  const ts = new Date(analysis.meta.processedAt).toLocaleString();
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Chart Vision Zero — Report</Text>
        <Text>Processed: {ts}</Text>
        <Text>Size: {analysis.meta.width} × {analysis.meta.height}</Text>
        <Text>Disclaimer: Educational only. Not financial advice.</Text>
        <View style={{marginTop: 12}}>
          {analysis.detected.map((d,i)=> (
            <View key={i} style={styles.item}>
              <Text>{d.pattern} — conf {Math.round(d.confidence*100)}%</Text>
              <Text>{d.explanation}</Text>
              <Text>Evidence: {d.evidence.join(", ")}</Text>
              <Text>Targets: {d.targets.map(t=>t.label).join(", ")}</Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}

export function ExportPDFButton({analysis}:{analysis:Analysis}){
  return (
    <PDFDownloadLink document={<Report analysis={analysis}/>} fileName="analysis.pdf" className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20">
      {({ loading }) => loading ? "Preparing PDF…" : "Download PDF"}
    </PDFDownloadLink>
  );
}
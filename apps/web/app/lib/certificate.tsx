import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

// Register fonts (optional - for better styling)
// Font.register({
//   family: "Roboto",
//   src: "https://fonts.gstatic.com/s/roboto/v27/KFOmCnqEu92Fr1Mu4mxP.ttf",
// });

const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    padding: 60,
  },
  border: {
    border: "4pt solid #3b82f6",
    borderRadius: 8,
    padding: 40,
    height: "100%",
  },
  header: {
    textAlign: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  content: {
    textAlign: "center",
    marginTop: 30,
    marginBottom: 30,
  },
  text: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 12,
  },
  name: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 20,
    marginBottom: 20,
  },
  courseName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3b82f6",
    marginTop: 12,
    marginBottom: 12,
  },
  footer: {
    marginTop: "auto",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 40,
    borderTop: "1pt solid #e2e8f0",
  },
  footerItem: {
    textAlign: "center",
  },
  footerLabel: {
    fontSize: 10,
    color: "#94a3b8",
    marginBottom: 4,
  },
  footerValue: {
    fontSize: 12,
    color: "#1e293b",
    fontWeight: "bold",
  },
  signature: {
    borderTop: "1pt solid #94a3b8",
    paddingTop: 4,
    width: 120,
  },
  seal: {
    textAlign: "center",
    marginTop: 20,
  },
  sealCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    border: "3pt solid #3b82f6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto",
  },
  sealText: {
    fontSize: 10,
    color: "#3b82f6",
    fontWeight: "bold",
  },
});

interface CertificatePDFProps {
  studentName: string;
  courseName: string;
  completionDate: string;
  certificateId: string;
  instructorName?: string;
}

export function CertificatePDF({
  studentName,
  courseName,
  completionDate,
  certificateId,
  instructorName = "Course Instructor",
}: CertificatePDFProps) {
  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.border}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.subtitle}>Certificate of Completion</Text>
            <Text style={styles.title}>Edumentis</Text>
          </View>

          {/* Content */}
          <View style={styles.content}>
            <Text style={styles.text}>This is to certify that</Text>
            <Text style={styles.name}>{studentName}</Text>
            <Text style={styles.text}>
              has successfully completed the course
            </Text>
            <Text style={styles.courseName}>{courseName}</Text>
            <Text style={styles.text}>
              demonstrating exceptional dedication and mastery of the subject
              matter
            </Text>
          </View>

          {/* Seal */}
          <View style={styles.seal}>
            <View style={styles.sealCircle}>
              <Text style={styles.sealText}>CERTIFIED</Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerItem}>
              <Text style={styles.footerLabel}>Completion Date</Text>
              <Text style={styles.footerValue}>{completionDate}</Text>
            </View>

            <View style={styles.footerItem}>
              <View style={styles.signature}>
                <Text style={styles.footerLabel}>Instructor</Text>
                <Text style={styles.footerValue}>{instructorName}</Text>
              </View>
            </View>

            <View style={styles.footerItem}>
              <Text style={styles.footerLabel}>Certificate ID</Text>
              <Text style={styles.footerValue}>{certificateId}</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

import * as DocumentPicker from 'expo-document-picker';
import { FileText, Image, Upload } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/ui/AppHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppBadge } from '@/components/ui/AppBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { documentService, type UploadedDoc } from '@/services/document.service';
import { useApi } from '@/hooks/useApi';
import { COLORS, BorderRadius, Spacing } from '@/constants/theme';

const APPROVAL_VARIANT: Record<string, 'success' | 'warning' | 'error'> = {
  approved: 'success',
  pending: 'warning',
  rejected: 'error',
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DocIcon({ fileType }: { fileType: string }) {
  const isPdf = fileType === 'PDF';
  const isImage = ['JPG', 'JPEG', 'PNG'].includes(fileType);
  return (
    <View style={[styles.docIcon, { backgroundColor: isPdf ? COLORS.error + '15' : isImage ? COLORS.blue + '15' : COLORS.orange + '15' }]}>
      {isPdf ? <FileText size={22} color={COLORS.error} /> : isImage ? <Image size={22} color={COLORS.blue} /> : <FileText size={22} color={COLORS.orange} />}
    </View>
  );
}

export default function DocumentsScreen() {
  const { data, loading, error, refresh } = useApi(documentService.getMyDocuments);
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  React.useEffect(() => {
    if (data) setDocs(data);
  }, [data]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  async function handleUpload() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'application/msword',
               'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const file = result.assets[0];

      if (file.size && file.size > 10 * 1024 * 1024) {
        Alert.alert('File Too Large', 'Maximum file size is 10 MB.');
        return;
      }

      const optimistic: UploadedDoc = {
        id: `temp-${Date.now()}`,
        file_name: file.name,
        file_type: file.mimeType?.split('/')[1]?.toUpperCase() ?? 'FILE',
        file_size: file.size ?? 0,
        file_url: '',
        upload_status: 'uploading',
        approval_status: 'pending',
        uploaded_at: new Date().toISOString(),
      };
      setDocs((prev) => [optimistic, ...prev]);
      setUploading(true);

      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType ?? 'application/octet-stream',
      } as unknown as Blob);

      const uploaded = await documentService.uploadDocument(formData);
      setDocs((prev) => prev.map((d) => d.id === optimistic.id ? uploaded : d));
      Alert.alert('Uploaded', `${file.name} uploaded and pending review.`);
    } catch (err) {
      setDocs((prev) => prev.filter((d) => !d.id.startsWith('temp-')));
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to upload file.');
    } finally {
      setUploading(false);
    }
  }

  if (loading && !refreshing) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Documents" subtitle="Your uploaded files" />
      <LoadingState message="Loading documents..." />
    </SafeAreaView>
  );

  if (error && docs.length === 0) return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Documents" subtitle="Your uploaded files" />
      <ErrorState message={error} onRetry={refresh} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader title="Documents" subtitle={`${docs.length} uploaded`} />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.orange]} />}>
        <AppButton
          label={uploading ? 'Uploading...' : 'Upload Document'}
          onPress={handleUpload}
          loading={uploading}
          icon={<Upload size={18} color={COLORS.white} />}
        />

        <AppCard style={styles.rulesCard}>
          <Text style={styles.rulesTitle}>Upload Guidelines</Text>
          <Text style={styles.rule}>• Supported: PDF, JPG, PNG, DOC, DOCX</Text>
          <Text style={styles.rule}>• Maximum file size: 10 MB</Text>
          <Text style={styles.rule}>• Files are reviewed by your manager</Text>
        </AppCard>

        <Text style={styles.sectionHeader}>Uploaded Files</Text>
        {docs.map((doc) => (
          <AppCard key={doc.id} style={styles.docCard}>
            <DocIcon fileType={doc.file_type} />
            <View style={styles.docInfo}>
              <Text style={styles.docName} numberOfLines={1}>{doc.file_name}</Text>
              <Text style={styles.docMeta}>
                {doc.file_type} • {formatSize(doc.file_size)} • {new Date(doc.uploaded_at).toDateString()}
              </Text>
              <View style={styles.statusRow}>
                {doc.upload_status === 'uploading' && (
                  <View style={styles.uploadingRow}>
                    <ActivityIndicator size="small" color={COLORS.orange} />
                    <Text style={styles.uploadingText}>Uploading...</Text>
                  </View>
                )}
                {doc.upload_status !== 'uploading' && (
                  <AppBadge
                    label={doc.approval_status}
                    variant={APPROVAL_VARIANT[doc.approval_status] ?? 'gray'}
                    size="sm"
                  />
                )}
              </View>
            </View>
          </AppCard>
        ))}

        {docs.length === 0 && !loading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📂</Text>
            <Text style={styles.emptyTitle}>No Documents Yet</Text>
            <Text style={styles.emptySubtitle}>Upload your first document above</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.beige },
  content: { padding: Spacing.three, gap: Spacing.two, paddingBottom: 40 },
  rulesCard: { backgroundColor: COLORS.blueLight, gap: 4, borderLeftWidth: 4, borderLeftColor: COLORS.orange },
  rulesTitle: { fontSize: 13, fontWeight: '700', color: COLORS.blue, marginBottom: 2 },
  rule: { fontSize: 12, color: COLORS.blue, lineHeight: 20 },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: COLORS.blue },
  docCard: { flexDirection: 'row', gap: Spacing.two, alignItems: 'flex-start' },
  docIcon: { width: 48, height: 48, borderRadius: BorderRadius.medium, alignItems: 'center', justifyContent: 'center' },
  docInfo: { flex: 1, gap: 4 },
  docName: { fontSize: 14, fontWeight: '700', color: COLORS.grayDark },
  docMeta: { fontSize: 11, color: COLORS.gray },
  statusRow: { flexDirection: 'row', gap: Spacing.one, marginTop: 4 },
  uploadingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  uploadingText: { fontSize: 12, color: COLORS.orange, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 40, gap: Spacing.two },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.grayDark },
  emptySubtitle: { fontSize: 13, color: COLORS.gray },
});

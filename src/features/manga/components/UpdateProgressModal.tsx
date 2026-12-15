import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Minus, Plus, Star, Trash2, X } from 'lucide-react-native';
import { SakuraButton } from '../../../components';
import { extractApiError } from '../../../services/axiosClient';
import { TrackerEntry, trackerApi } from '../../../services/trackerApi';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import {
  MediaType,
  TRACKER_STATUS_OPTIONS,
  TrackerStatus,
} from '../../../utils/constants';

export interface TrackerModalTarget {
  existingId?: string;
  malId: number;
  mediaType: MediaType;
  title: string;
  coverUrl?: string | null;
  status?: TrackerStatus;
  progress?: number;
  totalUnits?: number | null;
  personalScore?: number | null;
  note?: string | null;
}

interface UpdateProgressModalProps {
  visible: boolean;
  target: TrackerModalTarget | null;
  onClose: () => void;
  onSaved: (entry?: TrackerEntry) => void;
}

export function UpdateProgressModal({
  visible,
  target,
  onClose,
  onSaved,
}: UpdateProgressModalProps) {
  const { colors } = useAppTheme();
  const [status, setStatus] = useState<TrackerStatus>('PLAN_TO');
  const [progress, setProgress] = useState(0);
  const [personalScore, setPersonalScore] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (target) {
      setStatus(target.status ?? 'IN_PROGRESS');
      setProgress(target.progress ?? 0);
      setPersonalScore(target.personalScore ?? null);
      setNote(target.note ?? '');
    }
  }, [target]);

  if (!target) {
    return null;
  }

  const unitLabel =
    target.mediaType === 'ANIME'
      ? 'tập'
      : target.mediaType === 'LIGHT_NOVEL'
        ? 'tập/vol'
        : 'chương';

  function adjustProgress(delta: number) {
    setProgress(prev => {
      const next = Math.max(0, prev + delta);
      if (target?.totalUnits && target.totalUnits > 0) {
        return Math.min(next, target.totalUnits);
      }
      return next;
    });
  }

  async function handleSave() {
    if (!target) {
      return;
    }
    setSaving(true);
    try {
      let saved: TrackerEntry;
      if (target.existingId) {
        saved = await trackerApi.update(target.existingId, {
          status,
          progress,
          totalUnits: target.totalUnits ?? null,
          personalScore,
          note: note.trim() || null,
        });
      } else {
        saved = await trackerApi.save({
          malId: target.malId,
          mediaType: target.mediaType,
          title: target.title,
          coverUrl: target.coverUrl ?? null,
          status,
          progress,
          totalUnits: target.totalUnits ?? null,
          personalScore,
          note: note.trim() || null,
        });
      }
      onSaved(saved);
      onClose();
    } catch (err) {
      Alert.alert('Không thể lưu nhật ký', extractApiError(err));
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!target?.existingId) {
      return;
    }
    Alert.alert('Xóa khỏi nhật ký', `Xóa "${target.title}" khỏi thư viện?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          setSaving(true);
          try {
            await trackerApi.remove(target.existingId!);
            onSaved();
            onClose();
          } catch (err) {
            Alert.alert('Lỗi xóa mục', extractApiError(err));
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={styles.sheetHeader}>
            <Text
              style={[
                typography.h3,
                styles.sheetTitle,
                { color: colors.textPrimary },
              ]}
              numberOfLines={2}>
              {target.title}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text
              style={[
                typography.caption,
                styles.label,
                { color: colors.textPrimary },
              ]}>
              Trạng thái theo dõi
            </Text>
            <View style={styles.statusGrid}>
              {TRACKER_STATUS_OPTIONS.map(opt => {
                const active = status === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => setStatus(opt.key)}
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: active
                          ? colors.primary
                          : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}>
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: active
                            ? colors.textOnPrimary
                            : colors.textPrimary,
                        },
                      ]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text
              style={[
                typography.caption,
                styles.label,
                { color: colors.textPrimary },
              ]}>
              Tiến độ ({unitLabel})
            </Text>
            <View
              style={[
                styles.stepperRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}>
              <TouchableOpacity
                onPress={() => adjustProgress(-1)}
                style={[styles.stepBtn, { backgroundColor: colors.surface }]}>
                <Minus size={18} color={colors.primary} />
              </TouchableOpacity>
              <Text style={[typography.h2, { color: colors.textPrimary }]}>
                {progress}
                {target.totalUnits ? ` / ${target.totalUnits}` : ''}
              </Text>
              <TouchableOpacity
                onPress={() => adjustProgress(1)}
                style={[styles.stepBtn, { backgroundColor: colors.primary }]}>
                <Plus size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <Text
              style={[
                typography.caption,
                styles.label,
                { color: colors.textPrimary },
              ]}>
              Chấm điểm cá nhân (1–10)
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.scoreRow}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(score => {
                const selected = personalScore === score;
                return (
                  <TouchableOpacity
                    key={score}
                    onPress={() =>
                      setPersonalScore(prev => (prev === score ? null : score))
                    }
                    style={[
                      styles.scorePill,
                      {
                        backgroundColor: selected
                          ? colors.primary
                          : colors.background,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}>
                    <Star
                      size={12}
                      color={selected ? '#FFFFFF' : colors.warning}
                      fill={selected ? '#FFFFFF' : colors.warning}
                    />
                    <Text
                      style={[
                        typography.caption,
                        styles.scoreText,
                        selected
                          ? styles.whiteText
                          : { color: colors.textPrimary },
                      ]}>
                      {score}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text
              style={[
                typography.caption,
                styles.label,
                { color: colors.textPrimary },
              ]}>
              Ghi chú ngắn
            </Text>
            <TextInput
              multiline
              placeholder="Cảm nhận tập mới nhất, nhân vật yêu thích..."
              placeholderTextColor={colors.textSecondary}
              value={note}
              onChangeText={setNote}
              maxLength={500}
              style={[
                typography.body,
                styles.noteInput,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />

            <View style={styles.actionsRow}>
              {target.existingId ? (
                <TouchableOpacity
                  onPress={handleDelete}
                  disabled={saving}
                  style={[
                    styles.deleteBtn,
                    {
                      backgroundColor: `${colors.error}18`,
                      borderColor: `${colors.error}44`,
                    },
                  ]}>
                  <Trash2 size={18} color={colors.error} />
                </TouchableOpacity>
              ) : null}
              <SakuraButton
                title="Lưu nhật ký"
                onPress={handleSave}
                loading={saving}
                style={styles.saveBtn}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    maxHeight: '88%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  sheetTitle: {
    flex: 1,
    marginRight: spacing.md,
  },
  closeBtn: {
    padding: 4,
  },
  label: {
    fontWeight: '700',
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statusChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  stepBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreRow: {
    gap: spacing.xs,
    paddingVertical: 4,
    marginBottom: spacing.sm,
  },
  scorePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  scoreText: {
    marginLeft: 4,
    fontWeight: '700',
  },
  whiteText: {
    color: '#FFFFFF',
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 84,
    textAlignVertical: 'top',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  deleteBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    flex: 1,
  },
});

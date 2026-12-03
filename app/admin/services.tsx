import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { TextField } from '@/components/ui/TextField';
import { confirmAsync, notify } from '@/utils/dialog';
import { STRINGS, formatAuthError } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import {
  createService,
  deleteService,
  subscribeServices,
  updateService,
} from '@/services/services';
import type { Service } from '@/types/models';

export default function AdminServicesScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();

  const [items, setItems] = useState<Service[]>([]);
  const [ready, setReady] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = subscribeServices(
      (list) => {
        setItems(list);
        setReady(true);
      },
      () => setReady(true)
    );
    return unsub;
  }, []);

  const selected = useMemo(
    () => (selectedId ? items.find((x) => x.id === selectedId) ?? null : null),
    [items, selectedId]
  );

  useEffect(() => {
    // If the selected service was deleted elsewhere, reset the form.
    if (selectedId && !selected) {
      setSelectedId(null);
      setTitle('');
      setDescription('');
      setIcon('');
    }
  }, [selectedId, selected]);

  function onSelect(item: Service) {
    setSelectedId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setIcon(item.icon ?? '');
  }

  function onCancelEdit() {
    setSelectedId(null);
    setTitle('');
    setDescription('');
    setIcon('');
  }

  async function onSave() {
    if (!user) return;
    if (!title.trim() || !description.trim()) {
      notify(STRINGS.common.validation, STRINGS.admin.enterTitleAndDescription);
      return;
    }
    setSaving(true);
    try {
      if (selectedId) {
        await updateService(selectedId, {
          title,
          description,
          icon: icon.trim() || undefined,
        });
        notify(STRINGS.common.saved, STRINGS.admin.serviceSaved);
        return;
      }

      await createService({
        title,
        description,
        icon: icon.trim() || undefined,
      });
      notify(STRINGS.common.saved, STRINGS.admin.serviceSaved);
      onCancelEdit();
    } catch (e: unknown) {
      notify(STRINGS.common.error, formatAuthError(e));
    } finally {
      setSaving(false);
    }
  }

  async function onDeleteSelected() {
    if (!selectedId) return;
    const ok = await confirmAsync(
      STRINGS.admin.deleteServiceConfirmTitle,
      STRINGS.admin.deleteServiceConfirmMessage,
      {
        confirmText: STRINGS.admin.deleteService,
        cancelText: STRINGS.admin.cancelEdit,
        destructive: true,
      }
    );
    if (!ok) return;
    setSaving(true);
    try {
      await deleteService(selectedId);
      notify(STRINGS.common.saved, STRINGS.admin.serviceDeleted);
      onCancelEdit();
    } catch (e: unknown) {
      notify(STRINGS.common.error, formatAuthError(e));
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <Screen>
        <Loading message={STRINGS.admin.loadingServices} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.admin.servicesPanelTitle}</Text>
      <Text style={[styles.hint, { color: palette.icon }]}>{STRINGS.admin.servicesManageHint}</Text>

      <View style={[styles.panel, { borderColor: palette.tabIconDefault }]}>
        <Text style={[styles.panelTitle, { color: palette.text }]}>{selectedId ? STRINGS.admin.editServiceTitle : STRINGS.admin.createServiceTitle}</Text>
        <TextField
          label={STRINGS.admin.serviceTitleField}
          value={title}
          onChangeText={setTitle}
          autoCapitalize="words"
        />
        <TextField
          label={STRINGS.admin.serviceDescriptionField}
          value={description}
          onChangeText={setDescription}
          multiline
          style={styles.area}
        />
        <TextField
          label={STRINGS.admin.serviceIconField}
          value={icon}
          onChangeText={setIcon}
          placeholder="Ej: build-outline"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <View style={styles.buttons}>
          <Button
            title={STRINGS.admin.saveService}
            onPress={onSave}
            loading={saving}
            disabled={saving}
          />
          {selectedId ? (
            <Button title={STRINGS.admin.deleteService} variant="secondary" onPress={onDeleteSelected} disabled={saving} />
          ) : null}
          {selectedId ? (
            <Button title={STRINGS.admin.cancelEdit} variant="ghost" onPress={onCancelEdit} disabled={saving} />
          ) : null}
        </View>
      </View>

      <Text style={[styles.listTitle, { color: palette.text }]}>{'Servicios disponibles'}</Text>

      {items.length ? (
        items.map((s) => {
          const iconName = (s.icon ?? '').trim();
          const isSelected = s.id === selectedId;
          return (
            <Pressable
              key={s.id}
              onPress={() => onSelect(s)}
              style={[
                styles.card,
                {
                  borderColor: isSelected ? palette.tint : colorScheme === 'dark' ? '#333' : '#e2e8ec',
                  backgroundColor: colorScheme === 'dark' ? '#1c1f21' : '#f7f9fa',
                },
              ]}>
              <View style={styles.row}>
                <View
                  style={[
                    styles.iconWrap,
                    { borderColor: palette.tint, backgroundColor: `${palette.tint}22` },
                  ]}>
                  {iconName ? <Ionicons name={iconName as any} size={20} color={palette.tint} /> : null}
                </View>
                <View style={styles.cardBody}>
                  <Text style={[styles.serviceTitle, { color: palette.text }]}>{s.title}</Text>
                  <Text style={[styles.serviceDesc, { color: palette.text }]}>{s.description}</Text>
                </View>
              </View>
            </Pressable>
          );
        })
      ) : (
        <Text style={[styles.empty, { color: palette.icon }]}>{STRINGS.admin.servicesEmpty}</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  hint: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  panel: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 16, gap: 8 },
  panelTitle: { fontSize: 16, fontWeight: '700' },
  area: { minHeight: 120, textAlignVertical: 'top', paddingTop: 12 },
  buttons: { gap: 12 },
  listTitle: { fontSize: 16, fontWeight: '800', marginTop: 8, marginBottom: 12 },
  empty: { fontSize: 16, textAlign: 'center', marginTop: 24 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1, gap: 6 },
  serviceTitle: { fontSize: 16, fontWeight: '800' },
  serviceDesc: { fontSize: 15, lineHeight: 22, opacity: 0.95 },
});


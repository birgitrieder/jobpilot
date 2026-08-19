import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { Application, APPLICATION_STATES } from '../types';

interface Props {
  application: Application | null;
  onDone: () => void;
  onCancel: () => void;
}

export default function ApplicationFormScreen({
  application,
  onDone,
  onCancel,
}: Props) {
  const [company, setCompany] = useState(application?.company ?? '');
  const [role, setRole] = useState(application?.role ?? '');
  const [link, setLink] = useState(application?.link ?? '');
  const [contactPerson, setContactPerson] = useState(
    application?.contact_person ?? ''
  );
  const [note, setNote] = useState(application?.note ?? '');
  const [state, setState] = useState(application?.state ?? 'suggested');
  const [percentageFrom, setPercentageFrom] = useState(
    application?.percentage_from != null ? String(application.percentage_from) : ''
  );
  const [percentageTo, setPercentageTo] = useState(
    application?.percentage_to != null ? String(application.percentage_to) : ''
  );
  const [saving, setSaving] = useState(false);

  function parsePercentage(value: string): number | null {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? Math.round(n) : null;
  }

  async function handleSave() {
    if (!company.trim() || !role.trim()) {
      Alert.alert('Missing info', 'Company and role are required.');
      return;
    }

    const from = parsePercentage(percentageFrom);
    const to = parsePercentage(percentageTo);

    if (
      (percentageFrom.trim() && from === null) ||
      (percentageTo.trim() && to === null)
    ) {
      Alert.alert('Invalid percentage', 'Percentage must be a number.');
      return;
    }
    if ((from !== null && (from < 0 || from > 100)) || (to !== null && (to < 0 || to > 100))) {
      Alert.alert('Invalid percentage', 'Percentage must be between 0 and 100.');
      return;
    }
    if (from !== null && to !== null && from > to) {
      Alert.alert('Invalid percentage', '"From" must not be greater than "To".');
      return;
    }

    setSaving(true);

    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;

    const payload = {
      company: company.trim(),
      role: role.trim(),
      link: link.trim() || null,
      contact_person: contactPerson.trim() || null,
      note: note.trim() || null,
      state,
      percentage_from: from,
      percentage_to: to,
    };

    const { error } = application
      ? await supabase.from('applications').update(payload).eq('id', application.id)
      : await supabase.from('applications').insert({ ...payload, user_id: userId });

    setSaving(false);
    if (error) {
      Alert.alert('Error saving', error.message);
      return;
    }
    onDone();
  }

  async function handleDelete() {
    if (!application) return;
    Alert.alert('Delete application?', `${application.company} — ${application.role}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase
            .from('applications')
            .delete()
            .eq('id', application.id);
          if (error) {
            Alert.alert('Error deleting', error.message);
            return;
          }
          onDone();
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>
        {application ? 'Edit Application' : 'New Application'}
      </Text>

      <Text style={styles.label}>Company *</Text>
      <TextInput style={styles.input} value={company} onChangeText={setCompany} />

      <Text style={styles.label}>Role *</Text>
      <TextInput style={styles.input} value={role} onChangeText={setRole} />

      <Text style={styles.label}>Link</Text>
      <TextInput
        style={styles.input}
        value={link}
        onChangeText={setLink}
        autoCapitalize="none"
        keyboardType="url"
      />

      <Text style={styles.label}>Workload % (e.g. 60–100)</Text>
      <View style={styles.percentageRow}>
        <TextInput
          style={[styles.input, styles.percentageInput]}
          value={percentageFrom}
          onChangeText={setPercentageFrom}
          keyboardType="number-pad"
          placeholder="From"
        />
        <Text style={styles.percentageSeparator}>–</Text>
        <TextInput
          style={[styles.input, styles.percentageInput]}
          value={percentageTo}
          onChangeText={setPercentageTo}
          keyboardType="number-pad"
          placeholder="To"
        />
        <Text style={styles.percentageSign}>%</Text>
      </View>

      <Text style={styles.label}>Contact person</Text>
      <TextInput
        style={styles.input}
        value={contactPerson}
        onChangeText={setContactPerson}
      />

      <Text style={styles.label}>State</Text>
      <View style={styles.stateRow}>
        {APPLICATION_STATES.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.stateChip, state === s && styles.stateChipActive]}
            onPress={() => setState(s)}
          >
            <Text
              style={[
                styles.stateChipText,
                state === s && styles.stateChipTextActive,
              ]}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Note</Text>
      <TextInput
        style={[styles.input, styles.noteInput]}
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="e.g. Applied on 12.08.2026, follow up in 2 weeks"
      />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
        <Text style={styles.saveButtonText}>{saving ? 'Saving…' : 'Save'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>

      {application && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 60, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  label: { fontSize: 13, color: '#666', marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  noteInput: { minHeight: 90, textAlignVertical: 'top' },
  percentageRow: { flexDirection: 'row', alignItems: 'center' },
  percentageInput: { flex: 1, textAlign: 'center' },
  percentageSeparator: { marginHorizontal: 8, fontSize: 16, color: '#666' },
  percentageSign: { marginLeft: 8, fontSize: 16, color: '#666' },
  stateRow: { flexDirection: 'row', flexWrap: 'wrap' },
  stateChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
    marginBottom: 8,
  },
  stateChipActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  stateChipText: { color: '#333', fontSize: 13 },
  stateChipTextActive: { color: '#fff' },
  saveButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancelButton: { padding: 14, alignItems: 'center' },
  cancelButtonText: { color: '#666', fontSize: 15 },
  deleteButton: { padding: 14, alignItems: 'center' },
  deleteButtonText: { color: '#ef4444', fontSize: 15, fontWeight: '600' },
});

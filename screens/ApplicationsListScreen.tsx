import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { Application } from '../types';

function formatPercentage(item: Application): string | null {
  const { percentage_from, percentage_to } = item;
  if (percentage_from == null && percentage_to == null) return null;
  if (percentage_from != null && percentage_to != null) {
    return percentage_from === percentage_to
      ? `${percentage_from}%`
      : `${percentage_from}–${percentage_to}%`;
  }
  return `${percentage_from ?? percentage_to}%`;
}

const STATE_COLORS: Record<string, string> = {
  suggested: '#9ca3af',
  applied: '#3b82f6',
  interviewing: '#f59e0b',
  offer: '#22c55e',
  rejected: '#ef4444',
};

interface Props {
  reloadSignal: number;
  onAdd: () => void;
  onEdit: (application: Application) => void;
  onLogout: () => void;
}

export default function ApplicationsListScreen({
  reloadSignal,
  onAdd,
  onEdit,
  onLogout,
}: Props) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (error) {
      Alert.alert('Error loading applications', error.message);
      return;
    }
    setApplications(data ?? []);
  }

  useEffect(() => {
    load();
  }, [reloadSignal]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Applications</Text>
        <TouchableOpacity onPress={onLogout}>
          <Text style={styles.logout}>Log out</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={applications}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        contentContainerStyle={
          applications.length === 0 ? styles.emptyContainer : undefined
        }
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>
              No applications yet. Tap + to add your first one.
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => onEdit(item)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.company}>{item.company}</Text>
              <Text style={styles.role}>
                {item.role}
                {formatPercentage(item) ? `  ·  ${formatPercentage(item)}` : ''}
              </Text>
            </View>
            <View
              style={[
                styles.badge,
                { backgroundColor: STATE_COLORS[item.state] ?? '#9ca3af' },
              ]}
            >
              <Text style={styles.badgeText}>{item.state}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={onAdd}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  title: { fontSize: 24, fontWeight: '700' },
  logout: { color: '#2563eb', fontSize: 14 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { color: '#888', fontSize: 15, paddingHorizontal: 40, textAlign: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#eee',
  },
  company: { fontSize: 17, fontWeight: '600' },
  role: { fontSize: 14, color: '#666', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 36,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 30 },
});

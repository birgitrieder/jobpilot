import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { Application } from './types';
import AuthScreen from './screens/AuthScreen';
import ApplicationsListScreen from './screens/ApplicationsListScreen';
import ApplicationFormScreen from './screens/ApplicationFormScreen';

type Screen = 'list' | 'form';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [screen, setScreen] = useState<Screen>('list');
  const [editingApplication, setEditingApplication] = useState<Application | null>(
    null
  );
  const [reloadSignal, setReloadSignal] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setInitializing(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  if (initializing) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  if (screen === 'form') {
    return (
      <ApplicationFormScreen
        application={editingApplication}
        onDone={() => {
          setReloadSignal((n) => n + 1);
          setScreen('list');
        }}
        onCancel={() => setScreen('list')}
      />
    );
  }

  return (
    <ApplicationsListScreen
      reloadSignal={reloadSignal}
      onAdd={() => {
        setEditingApplication(null);
        setScreen('form');
      }}
      onEdit={(app) => {
        setEditingApplication(app);
        setScreen('form');
      }}
      onLogout={() => supabase.auth.signOut()}
    />
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

import Tabs from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CatModal } from '../components/CatModal';
import { TabIcon } from '../components/TabIcon';
import { StepSync } from '../lib/steps';
import { StoreProvider, useStore } from '../lib/store';
import { useColors } from '../lib/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StepSync>
          <AppTabs />
          <UnlockWatcher />
        </StepSync>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function AppTabs() {
  const c = useColors();
  return (
    <>
      <StatusBar style="auto" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: c.accent,
          tabBarInactiveTintColor: c.sub,
          tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line },
          sceneStyle: { backgroundColor: c.bg },
          tabBarLabelStyle: { fontWeight: '700' },
        }}>
        <Tabs.Screen name="index" options={{ title: '今天', tabBarIcon: ({ color }) => <TabIcon name="today" color={color} size={24} /> }} />
        <Tabs.Screen name="cats" options={{ title: '貓貓圖鑑', tabBarIcon: ({ color }) => <TabIcon name="cats" color={color} size={24} /> }} />
        <Tabs.Screen name="postcards" options={{ title: '明信片', tabBarIcon: ({ color }) => <TabIcon name="postcards" color={color} size={24} /> }} />
      </Tabs>
    </>
  );
}

/** 累積步數達標時，一隻一隻跳出解鎖畫面 */
function UnlockWatcher() {
  const { pendingUnlock, markSeen } = useStore();
  return <CatModal cat={pendingUnlock} isNew onClose={() => pendingUnlock && markSeen(pendingUnlock.id)} />;
}

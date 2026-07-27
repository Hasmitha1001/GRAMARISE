import React from 'react';
import "./global.css";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native'; // Added this
import AppNavigator from './src/navigation/AppNavigator';
import { ErrorBoundary } from './src/components/common/ErrorBoundary';

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <NavigationContainer> {/* Lifted up to wrap the navigator */}
          <AppNavigator />
        </NavigationContainer> {/* Lifted up */}
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
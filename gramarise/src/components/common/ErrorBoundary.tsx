import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { AlertOctagon } from 'lucide-react-native';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught app error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView className="flex-1 bg-[#0f172a] justify-center items-center px-6">
          <AlertOctagon color="#ef4444" size={64} className="mb-4" />
          <Text className="text-white font-bold text-2xl mb-2 text-center">Something went wrong</Text>
          <Text className="text-white/60 text-center mb-8">
            An unexpected error occurred. Please restart the app or retry.
          </Text>
          <TouchableOpacity 
            onPress={this.handleReset}
            className="bg-primary px-8 py-3.5 rounded-full shadow-md"
          >
            <Text className="text-white font-bold text-base">Reload Application</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

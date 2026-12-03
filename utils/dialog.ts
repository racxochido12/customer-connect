import { Alert, Platform } from 'react-native';

/**
 * Cross-platform dialogs.
 * On web, react-native-web's Alert.alert is a no-op, so we fall back to the browser dialogs.
 */

export function notify(title: string, message?: string): void {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

export function confirmAsync(
  title: string,
  message: string,
  options: { confirmText: string; cancelText: string; destructive?: boolean }
): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: options.cancelText, style: 'cancel', onPress: () => resolve(false) },
        {
          text: options.confirmText,
          style: options.destructive ? 'destructive' : 'default',
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}

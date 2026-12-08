import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

/** True when `name` exists in the Ionicons set (avoids rendering a "?" glyph for typos). */
export function isValidIonicon(name: string): name is IoniconName {
  return Object.prototype.hasOwnProperty.call(Ionicons.glyphMap, name);
}

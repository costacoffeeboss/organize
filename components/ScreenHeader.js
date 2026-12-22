// =====================================================================
//  ScreenHeader — the serif title block every tab shares.
//  Optional: onMenu shows a ☰ button on the left; right is any element
//  to sit at the far right.
// =====================================================================

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles, SERIF } from '../theme';

export default function ScreenHeader({ title, subtitle, onMenu, right }) {
  const { COLORS, styles } = useThemedStyles(makeStyles);
  return (
    <View style={styles.header}>
      {onMenu ? (
        <TouchableOpacity
          style={styles.menuBtn}
          onPress={onMenu}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Open lists"
        >
          <Ionicons name="menu" size={22} color={COLORS.espresso} />
        </TouchableOpacity>
      ) : null}
      <View style={styles.text}>
        <Text style={styles.title} numberOfLines={onMenu ? 1 : undefined}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right || null}
    </View>
  );
}

const makeStyles = (COLORS) => StyleSheet.create({
  header: { marginTop: 12, marginBottom: 18, flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1 },
  menuBtn: {
    width: 42, height: 42, borderRadius: 13, marginRight: 13,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.line,
  },
  title: {
    color: COLORS.ink, fontSize: 30, fontWeight: '600',
    letterSpacing: -0.5, fontFamily: SERIF,
  },
  subtitle: { color: COLORS.muted, fontSize: 14, marginTop: 2 },
});

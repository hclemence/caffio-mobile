import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';

export type TextProps = RNTextProps & {
  fontWeight?: 'thin' | 'extralight' | 'light' | 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  italic?: boolean;
};

export function Text({ style, fontWeight = 'regular', italic = false, ...props }: TextProps) {
  const fontFamilyMap = {
    thin: italic ? 'WorkSans_100Thin_Italic' : 'WorkSans_100Thin',
    extralight: italic ? 'WorkSans_200ExtraLight_Italic' : 'WorkSans_200ExtraLight',
    light: italic ? 'WorkSans_300Light_Italic' : 'WorkSans_300Light',
    regular: italic ? 'WorkSans_400Regular_Italic' : 'WorkSans_400Regular',
    medium: italic ? 'WorkSans_500Medium_Italic' : 'WorkSans_500Medium',
    semibold: italic ? 'WorkSans_600SemiBold_Italic' : 'WorkSans_600SemiBold',
    bold: italic ? 'WorkSans_700Bold_Italic' : 'WorkSans_700Bold',
    extrabold: italic ? 'WorkSans_800ExtraBold_Italic' : 'WorkSans_800ExtraBold',
    black: italic ? 'WorkSans_900Black_Italic' : 'WorkSans_900Black',
  };

  const fontFamily = fontFamilyMap[fontWeight];

  return <RNText style={[styles.defaultText, { fontFamily }, style]} {...props} />;
}

const styles = StyleSheet.create({
  defaultText: {
    fontFamily: 'WorkSans_400Regular',
  },
});

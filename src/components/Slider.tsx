import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, Text, View } from 'react-native';
import { colors, font } from '../theme';

/** Touch slider (big thumb). `log` makes it logarithmic, useful for epsilon. */
export function Slider({ value, min, max, onChange, log = false, label, format = (v) => String(Math.round(v * 1000) / 1000), color = colors.accent }: { value: number; min: number; max: number; onChange: (v: number) => void; log?: boolean; label?: string; format?: (v: number) => string; color?: string }) {
  const [width, setWidth] = useState(280);
  const startFrac = useRef(0);
  const toFrac = (v: number) => (log ? (Math.log(v) - Math.log(min)) / (Math.log(max) - Math.log(min)) : (v - min) / (max - min));
  const fromFrac = (f: number) => {
    const c = Math.max(0, Math.min(1, f));
    return log ? Math.exp(Math.log(min) + c * (Math.log(max) - Math.log(min))) : min + c * (max - min);
  };
  const frac = Math.max(0, Math.min(1, toFrac(value)));
  const fracRef = useRef(frac);
  fracRef.current = frac;
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          const f = e.nativeEvent.locationX / width;
          startFrac.current = f;
          onChange(fromFrac(f));
        },
        onPanResponderMove: (_, g) => onChange(fromFrac(startFrac.current + g.dx / width)),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [width, min, max, log, onChange],
  );
  return (
    <View style={{ marginVertical: 8 }}>
      {label ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ color: colors.textDim, fontSize: font.small }}>{label}</Text>
          <Text style={{ color, fontWeight: '800', fontSize: font.body }}>{format(value)}</Text>
        </View>
      ) : null}
      <View style={{ height: 44, justifyContent: 'center' }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} {...responder.panHandlers}>
        <View style={{ height: 6, backgroundColor: colors.border, borderRadius: 3 }}>
          <View style={{ width: `${frac * 100}%`, height: 6, backgroundColor: color, borderRadius: 3 }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: frac * width - 14, width: 28, height: 28, borderRadius: 14, backgroundColor: color, borderWidth: 3, borderColor: colors.bg }} />
      </View>
    </View>
  );
}

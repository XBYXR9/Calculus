import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme';
import { Button, Row } from './ui';

/** Scratch pad for finger or Apple Pencil: work out the sketch on "paper" before entering it. */
export function DrawPad({ height = 260, background }: { height?: number; background?: React.ReactNode }) {
  const [strokes, setStrokes] = useState<string[]>([]);
  const current = useRef('');
  const [live, setLive] = useState('');
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          current.current = `M${e.nativeEvent.locationX.toFixed(1)},${e.nativeEvent.locationY.toFixed(1)}`;
          setLive(current.current);
        },
        onPanResponderMove: (e) => {
          current.current += `L${e.nativeEvent.locationX.toFixed(1)},${e.nativeEvent.locationY.toFixed(1)}`;
          setLive(current.current);
        },
        onPanResponderRelease: () => {
          const s = current.current;
          current.current = '';
          setLive('');
          if (s) setStrokes((all) => [...all, s]);
        },
      }),
    [],
  );
  return (
    <View>
      <View style={{ height, borderRadius: 16, overflow: 'hidden', backgroundColor: '#0d1119', borderWidth: 1, borderColor: colors.border }}>
        {background ? <View style={{ position: 'absolute', inset: 0 } as never} pointerEvents="none">{background}</View> : null}
        <View style={{ flex: 1 }} {...responder.panHandlers}>
          <Svg width="100%" height="100%">
            {strokes.map((d, i) => <Path key={i} d={d} stroke={colors.curve2} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
            {live ? <Path d={live} stroke={colors.curve2} strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
          </Svg>
        </View>
      </View>
      <Row style={{ marginTop: 8 }}>
        <Button small kind="secondary" title="Undo" onPress={() => setStrokes((s) => s.slice(0, -1))} />
        <Button small kind="secondary" title="Clear" onPress={() => setStrokes([])} />
        <Text style={{ color: colors.textFaint, flex: 1 }}>Scratch paper: draw with a finger or pencil.</Text>
      </Row>
    </View>
  );
}

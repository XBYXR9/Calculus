import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { proofById, moduleById } from '../../../content';
import { H1, H2, Row, Screen, StuckButton } from '../../components/ui';
import { ProofBuilder, ProofMode } from '../../components/ProofBuilder';

export default function ProofScreen() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const proof = proofById(String(id));
  if (!proof) return <Screen><H1>Proof not found</H1></Screen>;
  const m = moduleById(proof.moduleId);
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Proof builder' }} />
      <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
        <H2 style={{ flex: 1 }}>{proof.title}</H2>
        {m && <StuckButton visual={`The idea in one sentence: ${proof.idea}`} algebraic={m.stuck.algebraic} />}
      </Row>
      <ProofBuilder proof={proof} initialMode={(mode as ProofMode) ?? 'order'} />
    </Screen>
  );
}

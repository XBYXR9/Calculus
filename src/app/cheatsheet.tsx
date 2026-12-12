import React, { useState } from 'react';
import { Platform, Text } from 'react-native';
import { Stack } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { MODULES } from '../../content';
import { latexToUnicode, richToHtml, parseLatex, toHtml } from '../../lib/latex';
import { Button, Card, Dim, H2, Row, Screen, Section, StuckButton } from '../components/ui';
import { MathView, RichText } from '../components/Math';
import { colors, font } from '../theme';
import { useStore } from '../state/store';

function texHtml(tex: string) {
  try { return toHtml(parseLatex(tex)); } catch { return latexToUnicode(tex); }
}

/** Fills up as modules unlock. Theorems list their hypotheses. Exportable as a printable PDF. */
export default function CheatSheet() {
  const { state } = useStore();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const mods = MODULES.filter((m) => state.modulesUnlocked[m.id]);

  const exportPdf = async () => {
    setBusy(true);
    setMsg('');
    try {
      const html = `<!doctype html><html><head><meta charset="utf-8"><style>
        body{font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:10.5pt;color:#111;margin:18px}
        h1{font-size:16pt;margin:0 0 6px} h2{font-size:12pt;margin:14px 0 4px;border-bottom:1px solid #999}
        .card{margin:4px 0 6px;page-break-inside:avoid} .name{font-weight:700}
        .hyp{color:#444;font-size:9.5pt} .f{margin:2px 0}
        .math{font-family:'Times New Roman',serif;font-style:italic}
        .frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:90%}
        .frac>span:first-child{border-bottom:1px solid #111}
        sup,sub{font-size:75%}
      </style></head><body><h1>Calculus Gym cheat sheet</h1>
      ${mods.map((m) => `<h2>${m.number}. ${m.title} <small>(${m.lecture})</small></h2>
        ${m.flashcards.map((f) => `<div class="card"><span class="name">${f.name}:</span> ${richToHtml(f.statement)}${f.hypotheses?.length ? `<div class="hyp">Hypotheses: ${f.hypotheses.join('; ')}</div>` : ''}</div>`).join('')}
        ${m.formulas.map((f) => `<div class="f"><b>${f.title}:</b> <span class="math">${texHtml(f.latex)}</span></div>`).join('')}`).join('')}
      </body></html>`;
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
      else setMsg(`PDF saved at ${uri}`);
    } catch (e) {
      setMsg(`Could not create the PDF: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Cheat sheet' }} />
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>{mods.length} of {MODULES.length} modules unlocked</H2>
        <StuckButton visual="This page grows with you: every unlocked module adds its definitions, theorems and formulas." algebraic="Theorems list their hypotheses. In the exam, check every hypothesis before you apply a theorem." />
      </Row>
      <Button title={busy ? 'Creating PDF...' : 'Export as printable PDF'} onPress={exportPdf} disabled={busy} />
      {msg ? <Dim style={{ marginTop: 6 }}>{msg}</Dim> : null}
      {mods.map((m) => (
        <Section key={m.id} title={`${m.number}. ${m.title}`}>
          {m.flashcards.map((f) => (
            <Card key={f.id} style={{ paddingVertical: 10 }} accent={f.kind === 'theorem' ? colors.accent2 : colors.accent}>
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: font.body }}>{f.name}</Text>
              <RichText size={font.small + 1}>{f.statement}</RichText>
              {f.hypotheses?.length ? <Text style={{ color: colors.warn, fontSize: font.small }}>Hypotheses: {f.hypotheses.join('; ')}</Text> : null}
            </Card>
          ))}
          {m.formulas.map((f) => (
            <Card key={f.title} style={{ paddingVertical: 8 }}>
              <Dim>{f.title}</Dim>
              <MathView latex={f.latex} />
            </Card>
          ))}
        </Section>
      ))}
    </Screen>
  );
}

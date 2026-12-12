import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import type { Challenge } from '../../content/types';
import { gradeChallenge, GradeResult, Answer } from '../../content/grade';
import { proofById } from '../../content';
import { TEST_NAMES, SeriesTest, Verdict as SVerdict } from '../../lib/series';
import { checkSketch, SketchAnswer } from '../../lib/analysis';
import { checkDelta } from '../../lib/epsilonDelta';
import { checkN } from '../../lib/sequences';
import { findCounterexample } from '../../lib/counterexample';
import { tryParse } from '../../lib/expr/parser';
import { evaluate } from '../../lib/expr/evaluate';
import { RichText } from './Math';
import { MathInput } from './MathInput';
import { SketchInput } from './SketchInput';
import { Button, Card, Chip, Dim, H3, Row, Section, Verdict } from './ui';
import { colors, font, radius } from '../theme';
import { useStore } from '../state/store';
import { feedback } from '../state/feedback';
import { EpsDeltaWidget, EpsNWidget } from './Widgets';

type Mode = 'practice' | 'exam';

const TECHNIQUES = [
  { id: 'basic', label: 'Table / basic' },
  { id: 'substitution', label: 'Substitution' },
  { id: 'parts', label: 'Partial integration' },
  { id: 'partial-fractions', label: 'Partial fractions' },
];

/** Answer UI + grading + hint ladder + solution for every challenge type. */
export function ChallengeRunner({ moduleId, challenge: ch, mode = 'practice', onResult }: { moduleId: string; challenge: Challenge; mode?: Mode; onResult?: (ok: boolean, points: number) => void }) {
  const { state, markSolved, addMistake, spendStar } = useStore();
  const [text, setText] = useState('');
  const [choice, setChoice] = useState<number | null>(null);
  const [multi, setMulti] = useState<number[]>([]);
  const [tf, setTf] = useState<boolean | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [active, setActive] = useState<string>(ch.type === 'supinf' ? 'sup' : ch.type === 'radius' ? 'radius' : '');
  const [verdict, setVerdict] = useState<SVerdict | null>(null);
  const [test, setTest] = useState<SeriesTest | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [hints, setHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [epsIdx, setEpsIdx] = useState(0);
  const [locked, setLocked] = useState(false);

  const report = (g: GradeResult, wrongText: string) => {
    setResult(g);
    setAttempts((a) => a + 1);
    feedback(g.ok ? 'right' : 'wrong', state.settings);
    if (mode === 'exam') {
      setLocked(true);
      onResult?.(g.ok, g.ok ? ch.points ?? 2 : 0);
      if (!g.ok) addMistake({ moduleId, challengeId: ch.id, topic: ch.title, wrong: wrongText || '(empty)', correct: g.correctText, why: g.why });
      return;
    }
    if (g.ok) markSolved(moduleId, ch.id, showSolution);
    else addMistake({ moduleId, challengeId: ch.id, topic: ch.title, wrong: wrongText || '(empty)', correct: g.correctText, why: g.why });
    onResult?.(g.ok, g.ok ? ch.points ?? 2 : 0);
  };

  const submit = (ans: Answer, wrongText: string) => {
    try {
      report(gradeChallenge(ch, ans), wrongText);
    } catch (e) {
      setResult({ ok: false, message: `Something went wrong checking this: ${(e as Error).message}`, correctText: '', why: '' });
    }
  };

  const fieldInput = (keys: { id: string; label: string }[], modeKind: 'expr' | 'set' = 'expr') => (
    <View>
      <Row style={{ marginBottom: 8 }}>
        {keys.map((k) => (
          <Pressable key={k.id} onPress={() => setActive(k.id)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md, borderWidth: 1.5, borderColor: active === k.id ? colors.accent : colors.border, backgroundColor: colors.card, minWidth: 70 }}>
            <Text style={{ color: colors.textDim, fontSize: font.tiny }}>{k.label}</Text>
            <Text style={{ color: colors.text, fontSize: font.body, fontWeight: '700' }}>{fields[k.id] || ' '}</Text>
          </Pressable>
        ))}
      </Row>
      <MathInput
        key={active}
        value={fields[active] ?? ''}
        onChange={(v) => setFields({ ...fields, [active]: v })}
        mode={active === 'interval' ? 'set' : modeKind}
        placeholder={active === 'interval' ? 'e.g. [-1, 1)' : 'a number, or none'}
        showPreview={active !== 'interval'}
      />
    </View>
  );

  let body: React.ReactNode = null;
  switch (ch.type) {
    case 'expr':
    case 'number':
    case 'limit':
    case 'ode':
      body = (
        <View>
          {ch.type === 'expr' && ch.answerLabel && <Dim>{ch.answerLabel}</Dim>}
          <MathInput value={text} onChange={setText} onSubmit={() => submit(text, text)} placeholder={ch.type === 'limit' ? 'value, inf, -inf or dne' : ch.type === 'ode' ? 'y(x) = ...' : 'your answer'} />
          <Button title="Check" onPress={() => submit(text, text)} disabled={!text.trim() || locked} style={{ marginTop: 8 }} />
        </View>
      );
      break;
    case 'set':
      body = (
        <View>
          <MathInput value={text} onChange={setText} mode="set" placeholder="e.g. (-1, 2] u {5}" showPreview={false} />
          <Button title="Check" onPress={() => submit(text, text)} disabled={!text.trim() || locked} style={{ marginTop: 8 }} />
        </View>
      );
      break;
    case 'choice':
      body = (
        <View>
          {ch.options.map((o, i) => (
            <Card key={i} onPress={() => !locked && setChoice(i)} accent={choice === i ? colors.accent : undefined} style={{ paddingVertical: 12 }}>
              <RichText>{o}</RichText>
            </Card>
          ))}
          <Button title="Check" disabled={choice === null || locked} onPress={() => submit(choice!, ch.options[choice!])} />
        </View>
      );
      break;
    case 'multi':
      body = (
        <View>
          <Dim style={{ marginBottom: 6 }}>Select all that apply.</Dim>
          {ch.options.map((o, i) => (
            <Card key={i} onPress={() => !locked && setMulti(multi.includes(i) ? multi.filter((x) => x !== i) : [...multi, i])} accent={multi.includes(i) ? colors.accent : undefined} style={{ paddingVertical: 12 }}>
              <RichText>{`${multi.includes(i) ? '☑' : '☐'}  ${o}`}</RichText>
            </Card>
          ))}
          <Button title="Check" disabled={locked} onPress={() => submit(multi, multi.map((i) => ch.options[i]).join('; '))} />
        </View>
      );
      break;
    case 'truefalse':
      body = (
        <View>
          <Row>
            <Button title="True" kind={tf === true ? 'primary' : 'secondary'} onPress={() => setTf(true)} style={{ flex: 1 }} />
            <Button title="False" kind={tf === false ? 'primary' : 'secondary'} onPress={() => setTf(false)} style={{ flex: 1 }} />
          </Row>
          <Button title="Check" disabled={tf === null || locked} onPress={() => submit(tf!, tf ? 'true' : 'false')} style={{ marginTop: 8 }} />
          {result && ch.statementId && !ch.isTrue && (
            <Card style={{ marginTop: 8 }}>
              <H3>Counterexample finder</H3>
              <RichText size={font.small + 1}>{findCounterexample(ch.statementId).explanation}</RichText>
            </Card>
          )}
        </View>
      );
      break;
    case 'supinf':
      body = (
        <View>
          {fieldInput([{ id: 'sup', label: 'sup' }, { id: 'inf', label: 'inf' }, { id: 'max', label: 'max' }, { id: 'min', label: 'min' }])}
          <Button title="Check all four" disabled={locked} style={{ marginTop: 8 }} onPress={() => { const a = { sup: fields.sup ?? '', inf: fields.inf ?? '', max: fields.max ?? '', min: fields.min ?? '' }; submit(a, `sup ${a.sup}, inf ${a.inf}, max ${a.max}, min ${a.min}`); }} />
        </View>
      );
      break;
    case 'radius':
      body = (
        <View>
          {fieldInput([{ id: 'radius', label: 'radius r' }, { id: 'interval', label: 'interval' }])}
          <Button title="Check" disabled={locked} style={{ marginTop: 8 }} onPress={() => submit({ radius: fields.radius ?? '', interval: fields.interval ?? '' }, `r = ${fields.radius}, ${fields.interval}`)} />
        </View>
      );
      break;
    case 'series':
      body = (
        <View>
          <Text style={{ color: colors.textDim, fontWeight: '700', marginBottom: 4 }}>1. Verdict</Text>
          <Row>
            <Chip label="converges" active={verdict === 'convergent'} onPress={() => setVerdict('convergent')} />
            <Chip label="diverges" active={verdict === 'divergent'} onPress={() => setVerdict('divergent')} />
          </Row>
          <Text style={{ color: colors.textDim, fontWeight: '700', marginVertical: 6 }}>2. Test</Text>
          <Row>{(Object.keys(TEST_NAMES) as SeriesTest[]).map((t) => <Chip key={t} label={TEST_NAMES[t].split(' (')[0]} active={test === t} onPress={() => setTest(t)} />)}</Row>
          <Text style={{ color: colors.textDim, fontWeight: '700', marginVertical: 6 }}>3. {ch.detailLabel ?? 'Your reason (one line)'}</Text>
          {ch.detailAnswer ? (
            <MathInput value={text} onChange={setText} placeholder="the value" />
          ) : (
            <TextInput value={text} onChangeText={setText} placeholder="e.g. 1/n^2 is a convergent majorant" placeholderTextColor={colors.textFaint} style={inputStyle} />
          )}
          <Button title="Check" disabled={locked} style={{ marginTop: 8 }} onPress={() => submit({ verdict, test, detail: text }, `${verdict ?? '?'}, ${test ? TEST_NAMES[test] : '?'}, ${text}`)} />
        </View>
      );
      break;
    case 'technique':
      body = (
        <View>
          {TECHNIQUES.map((t) => (
            <Card key={t.id} onPress={() => !locked && submit(t.id, t.label)} style={{ paddingVertical: 12 }}>
              <Text style={{ color: colors.text, fontSize: font.body }}>{t.label}</Text>
            </Card>
          ))}
        </View>
      );
      break;
    case 'text':
      body = (
        <View>
          <TextInput value={text} onChangeText={setText} multiline placeholder="Write your argument" placeholderTextColor={colors.textFaint} autoCapitalize="none" style={[inputStyle, { minHeight: 140, textAlignVertical: 'top' }]} />
          <Button title="Check" disabled={!text.trim() || locked} style={{ marginTop: 8 }} onPress={() => submit(text, text)} />
        </View>
      );
      break;
    case 'proof':
      body = (
        <View>
          <Dim>Open the proof builder: order the steps, fill blanks, pick justifications, then write it yourself.</Dim>
          <Button title="Open proof builder" style={{ marginTop: 8 }} onPress={() => router.push({ pathname: '/proof/[id]', params: { id: ch.proofId } })} />
          {mode === 'exam' && !locked && (
            <Row style={{ marginTop: 8 }}>
              <Button title="I proved it" kind="good" onPress={() => { const done = !!state.proofsDone[ch.proofId]?.modes.includes('free'); report({ ok: done, message: done ? 'Proof completed in the builder.' : 'Finish the "Write it" step of the builder to get the points.', correctText: proofById(ch.proofId)?.examTemplate ?? '', why: 'proof' }, 'proof not finished'); }} />
            </Row>
          )}
        </View>
      );
      break;
    case 'epsdelta': {
      const eps = ch.eps[Math.min(epsIdx, ch.eps.length - 1)];
      body = (
        <View>
          {ch.mode === 'N' ? <EpsNWidget f={ch.f} L={ch.L} /> : <EpsDeltaWidget f={ch.f} a={ch.a} L={ch.L} />}
          <Section title={`Round ${Math.min(epsIdx + 1, ch.eps.length)} of ${ch.eps.length}: epsilon = ${eps}`}>
            <MathInput value={text} onChange={setText} placeholder={ch.mode === 'N' ? 'your N' : 'your delta'} />
            <Button title="Try it" disabled={!text.trim() || locked} style={{ marginTop: 8 }} onPress={() => {
              const p = tryParse(text.replace(/eps(ilon)?/g, `(${eps})`));
              const v = p.ok ? evaluate(p.node, {}) : NaN;
              const res = ch.mode === 'N' ? checkN(ch.f, ch.L, eps, Math.ceil(v)) : checkDelta(ch.f, ch.a, ch.L, eps, v);
              if (!res.ok) { report({ ok: false, message: res.message, correctText: richSolution(ch.solution), why: 'Find delta/N from the scratch-work inequality.' }, text); return; }
              if (epsIdx + 1 >= ch.eps.length) report({ ok: true, message: `You beat every epsilon. ${res.message}`, correctText: '', why: '' }, text);
              else { setEpsIdx(epsIdx + 1); setText(''); setResult({ ok: true, message: `Works. ${res.message} Next round: a smaller epsilon.`, correctText: '', why: '' }); feedback('right', state.settings); }
            }} />
          </Section>
        </View>
      );
      break;
    }
    case 'sketch':
      body = <SketchInput window={ch.window} onSubmit={(a: SketchAnswer) => {
        const fb = checkSketch(ch.f, a, ch.window[0], ch.window[1]);
        report({ ok: fb.ok, message: fb.ok ? `Your sketch matches: ${fb.correctCount} of ${fb.total} checks.` : `${fb.correctCount} of ${fb.total} checks right.\n\n${fb.issues.slice(0, 6).join('\n')}`, correctText: richSolution(ch.solution), why: fb.issues[0] ?? '' }, `${a.points.length} points marked`);
      }} />;
      break;
  }

  const canHint = mode === 'practice';
  return (
    <View>
      <RichText>{ch.prompt}</RichText>
      <View style={{ marginTop: 8 }}>{body}</View>
      {result && <Verdict ok={result.ok}>{result.message}</Verdict>}

      {canHint && (
        <Section title="Hints">
          {ch.hints.slice(0, hints).map((h, i) => (
            <Card key={i} accent={colors.warn} style={{ paddingVertical: 10 }}>
              <Text style={{ color: colors.warn, fontSize: font.tiny, fontWeight: '800' }}>HINT {i + 1}</Text>
              <RichText size={font.small + 1}>{h}</RichText>
            </Card>
          ))}
          <Row>
            {hints < 3 && <Button small kind="ghost" title={hints === 0 ? 'Give me a nudge' : hints === 1 ? 'Bigger hint' : 'Almost the answer'} onPress={() => setHints(hints + 1)} />}
            {!showSolution && (
              <Button small kind="ghost" title={`Show solution (costs 1 star, you have ${state.stars})`} onPress={() => { if (spendStar()) setShowSolution(true); }} disabled={state.stars <= 0} />
            )}
          </Row>
        </Section>
      )}

      {(showSolution || (mode === 'exam' && locked)) && (
        <Section title="Solution">
          <Card accent={colors.accent}><RichText size={font.small + 1}>{ch.solution}</RichText></Card>
        </Section>
      )}
      {(result?.ok || showSolution || attempts >= 2) && (
        <Section title="Exam tip">
          <Card accent={colors.accent2}><RichText size={font.small + 1}>{ch.examTip}</RichText></Card>
        </Section>
      )}
    </View>
  );
}

const richSolution = (s: string) => s.replace(/\$/g, '');

const inputStyle = { minHeight: 48, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, color: colors.text, paddingHorizontal: 12, paddingVertical: 10, fontSize: font.body, backgroundColor: colors.bgElevated } as const;

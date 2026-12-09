import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ImageBackground, Pressable, ScrollView, View } from 'react-native';

import { voltar } from '@/components/documento';
import { IconBack, IconSpeaker } from '@/components/icons';
import { IconButton, Label, Panel, PrimaryButton, Screen, Txt } from '@/components/ui';
import { Sound } from '@/lib/sound';
import { useStore, type SoundMode, type ThemeMode } from '@/lib/store';
import { comFundo, DARK, LIGHT, TEXTURES, useC, type Fundo } from '@/lib/theme';

const VERSAO = Constants.expoConfig?.version ?? '';

const SOM_TEXTO: Record<SoundMode, string> = {
  voice: 'Uma voz anuncia cada fase do treino, e os bipes marcam a troca.',
  beep: 'Só os bipes marcam a troca de fase, sem voz.',
  mute: 'O treino fica sem som. A tela continua mostrando o tempo.',
};

// Botões lado a lado em que só um fica marcado (Voz / Só bipes / Mudo...).
function Seg<T extends string | boolean>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  const C = useC();
  return (
    <View style={{ flexDirection: 'row', gap: 6, backgroundColor: C.dark ? DARK.ground : '#e6e2d8', borderRadius: 12, padding: 4 }}>
      {options.map(([k, t]) => (
        <Pressable key={String(k)} accessibilityRole="button" accessibilityState={{ selected: value === k }} onPress={() => onChange(k)}
          style={{ flex: 1, minHeight: 44, paddingVertical: 10, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: value === k ? C.line2 : 'transparent' }}>
          <Txt f="semi" size={16} color={value === k ? C.fg : C.muted} caps numberOfLines={1} adjustsFontSizeToFit>{t}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Label size={14}>{titulo}</Label>
      <Panel stitch style={{ gap: 10, borderRadius: 18 }}>{children}</Panel>
    </View>
  );
}

const Ajuda = ({ children }: { children: ReactNode }) => {
  const C = useC();
  return <Txt f="reg" size={15} color={C.soft}>{children}</Txt>;
};

// Miniatura do fundo (liso ou tecido) no tema atual.
function FundoOpcao({ fundo, atual, titulo, sub, onPress }: { fundo: Fundo; atual: Fundo; titulo: string; sub: string; onPress: () => void }) {
  const C = useC();
  const P = comFundo(C.dark ? DARK : LIGHT, fundo);
  const on = fundo === atual;
  const amostra = <View style={{ height: 26, borderRadius: 6, backgroundColor: P.panel }} />;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Fundo ${titulo}`} onPress={onPress}
      style={{ flex: 1, padding: 6, paddingBottom: 10, borderRadius: 14, gap: 8, borderWidth: on ? 2 : 1, borderColor: on ? C.fg : C.line2 }}>
      {P.tex
        ? <ImageBackground source={TEXTURES[P.tex]} resizeMode="cover" imageStyle={{ width: '100%', height: '100%', borderRadius: 9 }} style={{ height: 92, borderRadius: 9, padding: 8, justifyContent: 'flex-end', backgroundColor: P.ground }}>{amostra}</ImageBackground>
        : <View style={{ height: 92, borderRadius: 9, padding: 8, justifyContent: 'flex-end', backgroundColor: P.ground }}>{amostra}</View>}
      <View style={{ paddingHorizontal: 4 }}>
        <Txt f="bold" size={17} caps>{titulo}</Txt>
        <Txt f="med" size={14} color={C.muted}>{sub}</Txt>
      </View>
    </Pressable>
  );
}

function Linha({ titulo, direita, onPress, ultima }: { titulo: string; direita?: string; onPress?: () => void; ultima?: boolean }) {
  const C = useC();
  const conteudo = (
    <>
      <Txt f="semi" size={19} caps style={{ flex: 1 }}>{titulo}</Txt>
      {direita ? <Txt f="numMed" size={17} color={C.muted}>{direita}</Txt> : <Txt size={24} color={C.muted}>›</Txt>}
    </>
  );
  const style = { minHeight: 56, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, borderBottomWidth: ultima ? 0 : 1, borderColor: C.line };
  if (!onPress) return <View style={style}>{conteudo}</View>;
  return <Pressable accessibilityRole="link" onPress={onPress} style={({ pressed }) => [style, { opacity: pressed ? 0.6 : 1 }]}>{conteudo}</Pressable>;
}

export default function Configuracoes() {
  const st = useStore();
  const C = useC();
  const [testando, setTestando] = useState(false);
  const fim = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (fim.current) clearTimeout(fim.current); }, []);

  const testar = async () => {
    if (st.sound === 'mute') return;
    if (fim.current) clearTimeout(fim.current);
    setTestando(true);
    Sound.prime();
    await Sound.start();
    Sound.cue('work', st.sound);
    Sound.say('Teste de som. Oss!', st.sound);
    fim.current = setTimeout(() => { Sound.stop(); setTestando(false); }, 3500);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 40, gap: 22, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconButton label="Voltar" onPress={() => voltar()}><IconBack color={C.fg} /></IconButton>
          <Txt f="title" size={30} caps style={{ flex: 1 }} numberOfLines={1} adjustsFontSizeToFit>Configurações</Txt>
        </View>

        <Secao titulo="Som e voz">
          <Label size={13}>Avisos durante o treino</Label>
          <Seg value={st.sound} onChange={v => st.set({ sound: v })} options={[['voice', 'Voz'], ['beep', 'Só bipes'], ['mute', 'Mudo']]} />
          <Ajuda>{SOM_TEXTO[st.sound]}</Ajuda>
          {Sound.hasSilentSwitch && <>
            <View style={{ height: 1, backgroundColor: C.line, marginVertical: 6 }} />
            <Label size={13}>iPhone no silencioso</Label>
            <Seg value={st.silentPlay} onChange={v => st.set({ silentPlay: v })} options={[[false, 'Ficar mudo'], [true, 'Tocar']]} />
            <Ajuda>{st.silentPlay
              ? 'A voz e os bipes tocam mesmo no silencioso, mas a música de outros apps, como o Spotify, pausa durante o treino.'
              : 'Com a chave no silencioso o treino fica sem som. Fora dele, a voz e os bipes tocam por cima da música de outros apps, sem pausá-la.'}</Ajuda>
          </>}
          {!Sound.hasSilentSwitch && <Ajuda>A voz e os bipes tocam por cima da música de outros apps, como Spotify e YouTube, sem pausá-la.</Ajuda>}
          <View style={{ marginTop: 6 }}>
            {st.sound === 'mute'
              ? <Txt f="reg" size={15} color={C.muted} style={{ textAlign: 'center' }}>No modo Mudo não há som para testar.</Txt>
              : <PrimaryButton label={testando ? 'Tocando...' : 'Testar som'} height={48} light={false} icon={<IconSpeaker color={C.fg} />} onPress={testar} />}
          </View>
        </Secao>

        <Secao titulo="Aparência">
          <Label size={13}>Tema</Label>
          <Seg<ThemeMode> value={st.theme} onChange={v => st.set({ theme: v })} options={[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']]} />
          <Ajuda>Automático segue o tema claro ou escuro do celular.</Ajuda>
          <View style={{ marginTop: 8 }}><Label size={13}>Fundo</Label></View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <FundoOpcao fundo="liso" atual={st.fundo} titulo="Liso" sub="Cor lisa" onPress={() => st.set({ fundo: 'liso' })} />
            <FundoOpcao fundo="tecido" atual={st.fundo} titulo="Tecido" sub="Trama de kimono" onPress={() => st.set({ fundo: 'tecido' })} />
          </View>
          <Ajuda>O fundo vale para o tema claro e o escuro. A tela do treino continua escura, na cor da fase.</Ajuda>
        </Secao>

        <View style={{ gap: 8 }}>
          <Label size={14}>Sobre</Label>
          <View style={{ borderRadius: 18, paddingHorizontal: 18, paddingVertical: 4, backgroundColor: C.panel }}>
            <Linha titulo="Termos de uso" onPress={() => router.push('/termos')} />
            <Linha titulo="Política de privacidade" onPress={() => router.push('/privacidade')} />
            <Linha titulo="Versão" direita={VERSAO} ultima />
          </View>
        </View>

        <Txt f="reg" size={15} color={C.muted} style={{ textAlign: 'center' }}>Temporizador BJJ · feito para o tatame</Txt>
      </ScrollView>
    </Screen>
  );
}

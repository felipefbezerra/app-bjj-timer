import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { CONTATO, type Doc } from '@/lib/legal';
import { IconBack } from './icons';
import { IconButton, Label, Panel, Screen, Txt } from './ui';
import { useC } from '@/lib/theme';

// Volta para a tela anterior; aberta direto pelo link (versão web), vai para o destino indicado.
export function voltar(para: '/treinos' | '/configuracoes' = '/treinos') {
  if (router.canGoBack()) router.back();
  else router.replace(para);
}

// Termos de uso e política de privacidade: a mesma tela, com o texto de cada um.
// Na versão web também são as páginas públicas /termos e /privacidade, usadas no cadastro das lojas.
export function Documento({ doc }: { doc: Doc }) {
  const C = useC();
  const contato = CONTATO ? `Fale com a gente pelo e-mail ${CONTATO}.` : 'O e-mail de contato do app será publicado aqui em breve.';
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 40, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconButton label="Voltar" onPress={() => voltar('/configuracoes')}><IconBack color={C.fg} /></IconButton>
          <Txt f="title" size={28} caps style={{ flex: 1 }} accessibilityRole="header">{doc.titulo}</Txt>
        </View>
        <Label size={14}>Atualizada em {doc.data}</Label>
        <Txt f="reg" size={18} color={C.soft} style={{ lineHeight: 25 }}>{doc.resumo}</Txt>
        <Panel style={{ gap: 20, borderRadius: 18 }}>
          {doc.secoes.map(s => (
            <View key={s.t} style={{ gap: 6 }}>
              <Txt f="title" size={20} caps accessibilityRole="header">{s.t}</Txt>
              {s.p.map((p, i) => <Txt key={i} f="reg" size={17} color={C.soft} style={{ lineHeight: 24 }}>{p}</Txt>)}
            </View>
          ))}
          <View style={{ gap: 6 }}>
            <Txt f="title" size={20} caps accessibilityRole="header">Contato</Txt>
            <Txt f="reg" size={17} color={C.soft} style={{ lineHeight: 24 }}>{contato}</Txt>
          </View>
        </Panel>
      </ScrollView>
    </Screen>
  );
}

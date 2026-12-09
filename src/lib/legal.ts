// Textos dos Termos de uso e da Política de privacidade.
// Escritos a partir do que o app faz hoje (sem conta, tudo no aparelho). Se o app passar a
// guardar dados na nuvem, mostrar anúncios ou medir o uso, estes textos precisam mudar antes.
// Revisão de um advogado recomendada antes de publicar nas lojas.

// E-mail de contato do app. Enquanto estiver vazio, os textos dizem que ele sai em breve.
export const CONTATO = '';

export type Doc = { titulo: string; data: string; resumo: string; secoes: { t: string; p: string[] }[] };

const DATA = '9 de dezembro de 2026';

export const PRIVACIDADE: Doc = {
  titulo: 'Política de privacidade',
  data: DATA,
  resumo: 'O Temporizador BJJ não tem conta nem login e não envia seus treinos para nenhum servidor. Tudo o que você registra fica no seu aparelho.',
  secoes: [
    { t: 'Quem cuida do app', p: ['O Temporizador BJJ é feito e mantido por um desenvolvedor independente, que é o responsável por esta política.'] },
    { t: 'O que fica no seu aparelho', p: [
      'Seu perfil (nome, faixa, graus e meta da semana), os treinos que você faz ou registra, seus planos de treino, as posições que você cria e as configurações de som, tema e fundo.',
      'Esses dados ficam guardados no próprio celular, ou no navegador na versão web. Nós não temos acesso a eles.',
    ] },
    { t: 'Quando algo sai do aparelho', p: [
      'Só quando você pede. Ao compartilhar um plano de treino, o plano vai inteiro dentro do link, do arquivo ou do QR code, junto com o nome e a faixa de quem mandou. Ao gerar um PDF ou exportar um arquivo, ele vai para onde você escolher.',
      'Nesses casos, o conteúdo passa pelo app que você usar para enviar (WhatsApp, e-mail e outros) e segue as regras dele.',
    ] },
    { t: 'Serviços de terceiros', p: [
      'A versão web é hospedada na Vercel, que registra dados técnicos de acesso, como o endereço IP, para entregar o site e protegê-lo.',
      'Ao gerar o PDF de um plano, as fontes do texto são baixadas do Google Fonts. A voz do treino usa o leitor de voz do próprio celular ou navegador.',
    ] },
    { t: 'O que não fazemos', p: ['O app não mostra anúncios, não mede o seu uso e não vende nem repassa dados. Se isso mudar um dia, esta política será atualizada antes.'] },
    { t: 'Crianças e adolescentes', p: ['O app pode ser usado por menores de idade com o acompanhamento dos pais ou responsáveis. Como não coletamos dados pessoais, nenhum dado de menores fica conosco.'] },
    { t: 'Seus direitos', p: [
      'Você tem os direitos previstos na Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Como os dados ficam só com você, você mesmo pode consultá-los, corrigi-los e apagá-los a qualquer momento.',
      'Para apagar tudo, desinstale o app ou, na versão web, limpe os dados do site no navegador.',
    ] },
    { t: 'Mudanças nesta política', p: ['Quando esta política mudar, a data no topo será atualizada.'] },
  ],
};

export const TERMOS: Doc = {
  titulo: 'Termos de uso',
  data: DATA,
  resumo: 'Ao usar o Temporizador BJJ, você concorda com estes termos. Eles são curtos: leia antes de treinar.',
  secoes: [
    { t: 'O que é o app', p: ['Um temporizador para treinos de jiu-jitsu, com combates, circuitos, cronômetro, planos de treino e registro dos seus treinos. O uso é gratuito.'] },
    { t: 'Saúde e segurança', p: [
      'Treinar jiu-jitsu envolve esforço físico e risco de lesão. O app só marca o tempo e organiza o treino: ele não substitui um professor nem orientação médica.',
      'Respeite seus limites, treine com supervisão e procure um médico antes de começar ou se sentir qualquer desconforto.',
    ] },
    { t: 'Seu uso', p: [
      'O app é para uso pessoal e nas aulas. Você é responsável pelo que escreve nos seus planos e pelo que compartilha com outras pessoas.',
      'Não use o app para nada ilegal ou que prejudique outras pessoas.',
    ] },
    { t: 'Seus dados', p: [
      'Seus treinos ficam só no seu aparelho. Se o app for desinstalado ou o navegador apagar os dados do site, eles se perdem e não há como recuperá-los. Na versão web, instalar o app na tela de início ajuda a evitar que o navegador apague os dados.',
      'Os planos que você cria são seus.',
    ] },
    { t: 'Disponibilidade', p: ['O app é oferecido como está, sem garantia de funcionamento contínuo ou livre de falhas. Ele pode mudar, ganhar ou perder funções e, um dia, deixar de ser oferecido.'] },
    { t: 'Propriedade', p: ['O nome, o visual e o código do app pertencem ao responsável pelo app. Não copie nem redistribua o app sem autorização.'] },
    { t: 'Mudanças nos termos', p: ['Estes termos podem mudar. A data no topo mostra a versão em vigor.'] },
    { t: 'Lei aplicável', p: ['Estes termos seguem as leis do Brasil.'] },
  ],
};

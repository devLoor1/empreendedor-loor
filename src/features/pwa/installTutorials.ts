export type TutorialPlatform = "android" | "apple";

// Chapter offsets match the shared v2 video edits, in seconds.
export const installTutorials = {
  android: {
    title: "Android",
    file: "android-v2",
    chapters: [
      {
        start: 0,
        label: "Pelo botão do site",
        steps: [
          "Se a página mostrar “Instalar aplicativo”, toque no botão. Confira o nome e o ícone no diálogo do navegador e confirme em “Instalar”.",
          "Vá à tela inicial e toque no ícone criado para abrir o aplicativo.",
        ],
      },
      {
        start: 21,
        label: "Pelo menu do Chrome",
        steps: [
          "Se o botão não aparecer na página, toque nos três pontos (Mais), ao lado da barra de endereço do Chrome.",
          "Abra “Instalar e criar atalho”, escolha “Instalar” e confirme. Depois, abra o aplicativo pela tela inicial.",
        ],
      },
      {
        start: 53,
        label: "Pelo menu do Firefox",
        steps: [
          "Na página aberta no Firefox, toque nos três pontos ao lado da barra de endereço. A barra pode estar em cima ou embaixo.",
          "Toque em “Instalar”. No painel “Adicionar à tela”, toque em “Adicionar automaticamente” ou posicione o ícone na tela inicial. Toque nele para abrir o aplicativo.",
        ],
      },
      {
        start: 79,
        label: "Atalhos e outros navegadores",
        steps: [
          "No Chrome, “Criar atalho” abre a página no navegador. No Firefox, “Adicionar à tela do dispositivo” também pode ser a ação de criar um atalho. Nesse percurso, confirme o nome e toque em “Adicionar”.",
          "Se você abriu um link dentro de outro aplicativo e o menu de instalação não aparece, use “Abrir no navegador”. Se necessário, copie o endereço e abra no Chrome ou no Firefox.",
        ],
      },
    ],
  },
  apple: {
    title: "iPhone ou iPad",
    file: "ios-v2",
    chapters: [
      {
        start: 0,
        label: "Compartilhar no Safari",
        steps: [
          "No Safari, procure o quadrado com uma seta para cima. No iPhone, ele pode estar na barra de ferramentas ou dentro do menu da página. No iPad, procure também na barra superior.",
        ],
      },
      {
        start: 17,
        label: "Adicionar à Tela de Início",
        steps: [
          "Em Compartilhar, toque em “Adicionar à Tela de Início”. No iPad, a ação pode estar em “Ver Mais”. No iPhone, role a lista e procure “Editar Ações” se a opção faltar.",
        ],
      },
      {
        start: 27,
        label: "Abrir como app e confirmar",
        steps: [
          "Ative “Abrir como App da Web” quando essa opção aparecer. Confira o nome e toque em “Adicionar”.",
        ],
      },
      {
        start: 37,
        label: "Abrir pelo ícone",
        steps: ["Volte à tela de Início e toque no novo ícone para abrir o aplicativo."],
      },
    ],
  },
} as const;

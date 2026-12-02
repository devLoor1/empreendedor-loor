export type TutorialPlatform = "android" | "apple";

type Step = { instruction: string; image: string; alt: string };
const step = (instruction: string, image: string, alt: string): Step => ({
  instruction,
  image,
  alt,
});
const openEntrepreneur = step(
  "Ao abrir o aplicativo, você chega ao Empreendedor.",
  "entrepreneur-entry",
  "Entrada do Empreendedor, com as opções Entrar e Cadastrar startup.",
);
const androidIcon = step(
  "Vá à tela inicial e toque no ícone criado para abrir o aplicativo.",
  "android-icon",
  "Ícone ilustrativo na tela inicial do Android.",
);

export const installTutorials = {
  android: {
    title: "Android",
    file: "android-v2",
    chapters: [
      {
        start: 0,
        label: "Pelo botão do site",
        steps: [
          step(
            "Se a página mostrar “Instalar”, toque no botão. No vídeo, ele aparece como “Instalar aplicativo”.",
            "site-install",
            "Botão de instalação destacado na página.",
          ),
          step(
            "Confira o nome e o ícone no diálogo do navegador e confirme em “Instalar”.",
            "android-confirm",
            "Confirmação ilustrada do Android, com Instalar destacado.",
          ),
          androidIcon,
          openEntrepreneur,
        ],
      },
      {
        start: 21,
        label: "Pelo menu do Chrome",
        steps: [
          step(
            "Se o botão não aparecer na página, toque nos três pontos (Mais), ao lado da barra de endereço do Chrome.",
            "chrome-menu",
            "Três pontos na extremidade da barra de endereço do Chrome.",
          ),
          step(
            "Abra “Instalar e criar atalho”.",
            "chrome-install-menu",
            "Linha Instalar e criar atalho no menu do Chrome.",
          ),
          step("Escolha “Instalar”.", "chrome-install", "Opção Instalar no submenu do Chrome."),
          step(
            "Confira o aplicativo e confirme em “Instalar”.",
            "android-confirm",
            "Botão Instalar no diálogo ilustrado de confirmação.",
          ),
          androidIcon,
          openEntrepreneur,
        ],
      },
      {
        start: 53,
        label: "Pelo menu do Firefox",
        steps: [
          step(
            "Na página aberta no Firefox, toque nos três pontos ao lado da barra de endereço. A barra pode estar em cima ou embaixo.",
            "firefox-menu",
            "Menu de três pontos junto à barra do Firefox.",
          ),
          step("Toque em “Instalar”.", "firefox-install", "Opção Instalar no menu do Firefox."),
          step(
            "No painel “Adicionar à tela”, toque em “Adicionar automaticamente” ou posicione o ícone na tela inicial.",
            "firefox-confirm",
            "Painel com a opção Adicionar automaticamente.",
          ),
          androidIcon,
          openEntrepreneur,
        ],
      },
      {
        start: 79,
        label: "Atalhos e outros navegadores",
        steps: [
          step(
            "No Chrome, “Criar atalho” abre a página no navegador.",
            "chrome-install",
            "Menu do Chrome com Instalar e Criar atalho como opções distintas.",
          ),
          step(
            "No Firefox, “Adicionar à tela do dispositivo” também pode ser a ação de criar um atalho. Nesse percurso, confirme o nome e toque em “Adicionar”.",
            "firefox-shortcut",
            "Opção de atalho do Firefox para a tela do dispositivo.",
          ),
          step(
            "Se você abriu um link dentro de outro aplicativo e o menu de instalação não aparece, use “Abrir no navegador”. Se necessário, copie o endereço e abra no Chrome ou no Firefox.",
            "open-browser",
            "Exemplo da opção Abrir no navegador no menu do aplicativo.",
          ),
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
          step(
            "No Safari, procure o quadrado com uma seta para cima. No iPhone, ele pode estar na barra de ferramentas ou dentro do menu da página. No iPad, procure também na barra superior.",
            "safari-share",
            "Ícone Compartilhar do Safari, um quadrado com uma seta para cima.",
          ),
        ],
      },
      {
        start: 17,
        label: "Adicionar à Tela de Início",
        steps: [
          step(
            "Em Compartilhar, toque em “Adicionar à Tela de Início”. No iPad, a ação pode estar em “Ver Mais”. No iPhone, role a lista e procure “Editar Ações” se a opção faltar.",
            "safari-home",
            "Linha Adicionar à Tela de Início na lista de ações.",
          ),
        ],
      },
      {
        start: 27,
        label: "Abrir como app e confirmar",
        steps: [
          step(
            "Ative “Abrir como App da Web” quando essa opção aparecer.",
            "safari-webapp",
            "Controle Abrir como App da Web ativado.",
          ),
          step(
            "Confira o nome e toque em “Adicionar”.",
            "safari-add",
            "Botão Adicionar no canto do painel do Safari.",
          ),
        ],
      },
      {
        start: 37,
        label: "Abrir pelo ícone",
        steps: [
          step(
            "Volte à tela de Início e toque no novo ícone para abrir o aplicativo.",
            "ios-icon",
            "Ícone ilustrativo na tela de Início do iPhone.",
          ),
          openEntrepreneur,
        ],
      },
    ],
  },
};

export function androidTutorialPath(userAgent: string, offer: boolean): number {
  if (offer) return 0;
  if (/Firefox|Fennec/i.test(userAgent)) return 2;
  if (
    /Chrome/i.test(userAgent) &&
    !/; wv\)|FBAN|FBAV|Instagram|EdgA|SamsungBrowser|OPR\//i.test(userAgent)
  )
    return 1;
  return 3;
}

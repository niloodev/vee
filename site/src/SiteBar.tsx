import {
  Button,
  CommandPalette,
  type CommandItem,
  CopyIcon,
  Divider,
  ExternalLinkIcon,
  FileIcon,
  FolderIcon,
  IconButton,
  Kbd,
  Link,
  Logo,
  PaletteIcon,
  SearchIcon,
  SettingsIcon,
  Switch,
  Text,
  toast,
  useClipboard,
  VisuallyHidden,
} from "@niloodev/frog-ui";
import { useState } from "react";

import { NAMES, PHOSPHORS, useAppearance } from "./appearance";
import { say } from "./language";
import { Mark } from "./Mark";
import { Shell } from "./Shell";
import { goTo, INSTALLER, PLACES, REPO, VERSION } from "./site";

export const SiteBrand = () => (
  <a
    href={`#${PLACES.start}`}
    className="site-brand"
    aria-label={say("Vee, start", "Vee, início")}
  >
    <Logo name="VEE" size="sm" cursor={false} mark={<Mark />} />
  </a>
);

export function Tubes({ name }: { name: string }) {
  const { accent, paint } = useAppearance();
  return (
    <fieldset className="tubes">
      <legend>
        <VisuallyHidden>
          {say("Color of the page", "Cor da página")}
        </VisuallyHidden>
      </legend>
      {PHOSPHORS.map((color) => (
        <label
          key={color}
          className="tubes__tube"
          data-accent={color}
          title={NAMES[color]}
        >
          <input
            type="radio"
            name={name}
            value={color}
            checked={accent === color}
            onChange={() => paint(color)}
          />
          <VisuallyHidden>{NAMES[color]}</VisuallyHidden>
        </label>
      ))}
    </fieldset>
  );
}

function SiteSearch() {
  const [open, setOpen] = useState(false);
  const { accent, paint, domain, setDomain, scanlines, still, change } =
    useAppearance();
  const { copy } = useClipboard();
  const place = (
    id: string,
    label: string,
    keywords: string[] = [],
  ): CommandItem => ({
    id,
    label,
    group: say("Go to", "Ir para"),
    icon: <FolderIcon />,
    keywords,
    onSelect: () => setTimeout(() => goTo(id), 350),
  });
  const items: CommandItem[] = [
    place(PLACES.start, say("Start", "Início")),
    place(PLACES.night, say("A night with Vee", "Uma noite com o Vee"), [
      say("how it works", "como funciona"),
      "steam",
      "stremio",
    ]),
    place(PLACES.app, say("Try the app", "Testar o app"), [
      say("sample", "demonstração"),
      "demo",
    ]),
    place(
      PLACES.details,
      say("Privacy, covers and games", "Privacidade, capas e jogos"),
      ["internet", say("data", "dados"), say("ai", "ia")],
    ),
    place(PLACES.download, say("Download", "Baixar"), [
      say("install", "instalar"),
      "windows",
      say("warning", "aviso"),
    ]),
    place(PLACES.questions, say("Questions", "Perguntas"), [
      "mac",
      "linux",
      say("phone", "celular"),
      say("free", "grátis"),
    ]),
    {
      id: "github",
      label: "GitHub",
      group: say("Go to", "Ir para"),
      icon: <ExternalLinkIcon />,
      keywords: [say("code", "código")],
      href: REPO,
    },
    {
      id: "news",
      label: `${say("What is new in", "Novidades da")} ${VERSION}`,
      group: say("Go to", "Ir para"),
      icon: <FileIcon />,
      keywords: [say("version", "versão"), "changelog"],
      href: `${REPO}/releases/tag/v${VERSION}`,
    },
    {
      id: "copy",
      label: say(
        "Copy the link of the installer",
        "Copiar o link do instalador",
      ),
      group: say("Do", "Fazer"),
      icon: <CopyIcon />,
      onSelect: () =>
        void copy(INSTALLER).then((done) =>
          toast({
            tone: done ? "success" : "danger",
            title: done
              ? say("Link copied", "Link copiado")
              : say("Could not copy", "Não deu para copiar"),
            description: INSTALLER,
          }),
        ),
    },
    {
      id: "domain",
      label:
        domain === "media"
          ? say("Switch to Games", "Mudar para Jogos")
          : say("Switch to Media", "Mudar para Mídia"),
      group: say("Do", "Fazer"),
      icon: <SettingsIcon />,
      onSelect: () => setDomain(domain === "media" ? "games" : "media"),
    },
    {
      id: "lines",
      label: scanlines
        ? say("Turn the scanlines off", "Desligar as linhas da tela")
        : say("Turn the scanlines on", "Ligar as linhas da tela"),
      group: say("Do", "Fazer"),
      icon: <SettingsIcon />,
      keywords: ["scanlines"],
      onSelect: () => change({ scanlines: !scanlines }),
    },
    {
      id: "motion",
      label: still
        ? say("Turn motion on", "Ligar o movimento")
        : say("Pause motion", "Pausar o movimento"),
      group: say("Do", "Fazer"),
      icon: <SettingsIcon />,
      keywords: [say("animation", "animação"), say("stop", "parar")],
      onSelect: () => change({ still: !still }),
    },
    ...PHOSPHORS.filter((color) => color !== accent).map((color) => ({
      id: color,
      label: `${say("Change the screen to", "Mudar a tela para")} ${NAMES[color]}`,
      group: say("Do", "Fazer"),
      icon: <span data-accent={color} className="swatch" />,
      keywords: [say("color", "cor"), say("theme", "tema")],
      searchOnly: true,
      onSelect: () => paint(color),
    })),
  ];
  return (
    <CommandPalette
      label={say("Search the Vee site", "Buscar no site do Vee")}
      placeholder={say(
        "Type a place or a command",
        "Digite um lugar ou um comando",
      )}
      closeLabel={say("Close", "Fechar")}
      open={open}
      onOpenChange={setOpen}
      items={items}
      hints={{
        move: say("move", "mover"),
        choose: say("choose", "escolher"),
        close: say("close", "fechar"),
      }}
      emptyLabel={(query) => (
        <span className="nothing">
          <Mark size={40} />
          <span>
            {say("Not even the frog knows", "Nem o sapo conhece")}{" "}
            {`"${query}"`}.
          </span>
        </span>
      )}
      trigger={
        <Button
          size="sm"
          variant="secondary"
          icon={<SearchIcon />}
          className="site-search"
          aria-keyshortcuts="Control+K Meta+K"
        >
          <span className="site-search__name">{say("Search", "Buscar")}</span>
          <span aria-hidden="true" className="site-search__keys">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </span>
        </Button>
      }
    />
  );
}

/** The same page in the other language. */
const Other = () => (
  <Button
    href={say("/", "/en/")}
    variant="ghost"
    size="sm"
    lang={say("pt-BR", "en")}
    hrefLang={say("pt-BR", "en")}
    aria-label={say("PT, Português", "EN, English")}
  >
    {say("PT", "EN")}
  </Button>
);

export function SiteActions({ isPastHero }: { isPastHero: boolean }) {
  const { accent } = useAppearance();
  return (
    <>
      <SiteSearch />
      <Other />
      <nav aria-label="Site" className="site-links">
        <Link
          href={`#${PLACES.app}`}
          variant="quiet"
          lettering="pixel"
          className="site-links__wide"
        >
          {say("Try it", "Testar")}
        </Link>
        <Link
          href={REPO}
          variant="quiet"
          lettering="pixel"
          className="site-links__wide"
        >
          GitHub
        </Link>
        <Button
          href={`#${PLACES.download}`}
          className="site-links__get"
          size="sm"
          lettering="pixel"
          variant={isPastHero ? "primary" : "ghost"}
        >
          {say("Download", "Baixar")}
        </Button>
      </nav>
      <IconButton
        label={say("Change the color of the page", "Mudar a cor da página")}
        icon={<PaletteIcon />}
        variant="outline"
        size="sm"
        className="paint"
        popoverTarget="paint-box"
      />
      <div id="paint-box" popover="auto" className="paint__box">
        <p>
          {say("Screen color", "Cor da tela")}: {NAMES[accent]}
        </p>
        <Tubes name="pocket-phosphor" />
      </div>
      <div className="site-links__wide">
        <Tubes name="phosphor" />
      </div>
    </>
  );
}

export function SiteFooter() {
  const { terminal, scanlines, still, change } = useAppearance();
  return (
    <div className="site-footer">
      {terminal && <Shell />}
      <Divider variant="fade" />
      <div className="site-footer__row">
        <button
          type="button"
          className="site-footer__frog"
          aria-expanded={terminal}
          aria-label={say("Site terminal", "Terminal do site")}
          onClick={() => change({ terminal: !terminal })}
        >
          <Mark size={36} />
        </button>
        <Text size="sm">
          {say("Made by", "Feito por")}{" "}
          <Link
            href={say("https://www.niloo.dev/", "https://www.niloo.dev/pt")}
          >
            niloodev
          </Link>{" "}
          {say("with", "com o")}{" "}
          <Link href="https://frog-ui.niloo.dev/">frog-ui</Link>.{" "}
          {say("MIT license.", "Licença MIT.")}
        </Text>
        <nav aria-label={say("Project", "Projeto")} className="site-links">
          <Link href={REPO} variant="quiet" lettering="pixel">
            GitHub
          </Link>
          <Link href={`${REPO}/releases`} variant="quiet" lettering="pixel">
            {say("Releases", "Versões")}
          </Link>
          <Link href={`${REPO}/issues`} variant="quiet" lettering="pixel">
            {say("Report a bug", "Avisar um erro")}
          </Link>
        </nav>
      </div>
      <div className="site-footer__row">
        <Switch
          label={say("Motion", "Movimento")}
          checked={!still}
          onCheckedChange={(on) => change({ still: !on })}
        />
        <Switch
          label={say("Scanlines", "Linhas da tela")}
          checked={scanlines}
          onCheckedChange={(on) => change({ scanlines: on })}
        />
        <Text size="sm" color="dim">
          {say(
            "Vee is not affiliated with Steam, Stremio or the titles in the examples. The covers and the room are original drawings.",
            "O Vee não tem vínculo com a Steam, com o Stremio nem com os títulos dos exemplos. As capas e o quarto são desenhos próprios.",
          )}
        </Text>
      </div>
    </div>
  );
}

import { Button, Link, Text, toast } from "@niloodev/frog-ui";
import { Download, Send } from "lucide-react";

import { say } from "./language";
import { goTo, INSTALLER, isTouch, PLACES } from "./site";

async function sendToComputer() {
  const url = location.href.split("#")[0];
  if (navigator.share) {
    try {
      return await navigator.share({ title: "vee", url });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast({
      tone: "success",
      title: say("Link copied", "Link copiado"),
      description: say(
        "Open it on your Windows computer.",
        "Abra no seu computador com Windows.",
      ),
    });
  } catch {
    toast({
      tone: "danger",
      title: say("Could not copy", "Não deu para copiar"),
      description: url,
    });
  }
}

/** Downloads on a computer. On a phone, where the installer is of no use, sends the page to one. */
export function GetVee({ onStart }: { onStart: () => void }) {
  if (isTouch())
    return (
      <div className="get-vee">
        <Button
          size="lg"
          lettering="pixel"
          icon={<Send size="1em" />}
          onClick={() => void sendToComputer()}
        >
          {say("Send to my PC", "Mandar para o PC")}
        </Button>
        <Text size="sm">
          {say("vee is for Windows.", "O vee é para Windows.")}{" "}
          <Link href={INSTALLER}>
            {say("Download it here anyway", "Baixar aqui mesmo assim")}
          </Link>
        </Text>
      </div>
    );
  return (
    <Button
      href={INSTALLER}
      size="lg"
      lettering="pixel"
      icon={<Download size="1em" />}
      onClick={() => {
        onStart();
        setTimeout(() => goTo(PLACES.download), 300);
      }}
    >
      {say("Download vee", "Baixar o vee")}
    </Button>
  );
}

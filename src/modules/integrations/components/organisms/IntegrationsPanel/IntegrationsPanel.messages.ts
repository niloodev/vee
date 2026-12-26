import { message } from "@/shared/i18n";

export const messages = {
  about: message(
    "Vee only reads from these services. It never changes anything in your accounts and never asks for your password. Connections are saved right away; the cover keys, when you save.",
    "O Vee só lê esses serviços. Ele nunca muda nada nas suas contas e nunca pede sua senha. As conexões valem na hora; as chaves de capa, ao salvar.",
  ),
  loading: message("Loading your connections", "Carregando suas conexões"),
  retry: message("Try again", "Tentar de novo"),
};

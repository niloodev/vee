import { Button, Container, EmptyState } from "@niloodev/frog-ui";

import { Mark } from "./Mark";

/** What an address that does not exist shows, in both languages: the host has a single page for it. */
export const Lost = () => (
  <Container as="main" size="sm" className="lost">
    <EmptyState
      title="Esta página não existe."
      titleLevel={1}
      art={<Mark size={96} />}
      action={
        <div className="lost__ways">
          <Button href="/">Ir para o Vee</Button>
          <Button href="/en/" variant="outline" lang="en" hrefLang="en">
            Go to Vee in English
          </Button>
        </div>
      }
    >
      O endereço pode ter mudado ou ter sido digitado errado.{" "}
      <span lang="en">This page does not exist.</span>
    </EmptyState>
  </Container>
);

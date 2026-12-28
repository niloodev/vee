import { Button, Container, EmptyState } from "@niloodev/frog-ui";

import { Mark } from "./Mark";

/** What an address that does not exist shows, in both languages: the host has a single page for it. */
export const Lost = () => (
  <Container as="main" size="sm" className="lost">
    <EmptyState
      title="This page does not exist."
      titleLevel={1}
      art={<Mark size={96} />}
      action={
        <div className="lost__ways">
          <Button href="/">Go to vee</Button>
          <Button href="/pt/" variant="outline" lang="pt-BR" hrefLang="pt-BR">
            Em português
          </Button>
        </div>
      }
    >
      The address may have changed or been mistyped.{" "}
      <span lang="pt-BR">Esta página não existe.</span>
    </EmptyState>
  </Container>
);

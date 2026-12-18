'use client';

import { Alert, Button, Heading, Input, Stack, Text } from '@commercex/ui';
import { useState, type FormEvent } from 'react';
import type { HomepageNewsletterContent } from '../../data/homepage';
import styles from './Homepage.module.css';

const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidDemoEmail(value: string): boolean {
  return EMAIL_FORMAT_REGEX.test(value.trim());
}

export interface NewsletterSectionProps {
  readonly content: HomepageNewsletterContent;
}

export function NewsletterSection({ content }: NewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [demoValidated, setDemoValidated] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidDemoEmail(email)) {
      setDemoValidated(false);
      setError(content.invalidEmailMessage);
      return;
    }
    setError(undefined);
    setDemoValidated(true);
  };

  return (
    <section aria-labelledby="newsletter-heading">
      <div className={styles.newsletterPanel}>
        <Stack gap="sm">
          <span className={styles.eyebrowTerracotta}>{content.eyebrow}</span>
          <Heading level={2} size="h2" id="newsletter-heading">
            {content.headline}
          </Heading>
          <Text variant="muted">{content.description}</Text>
        </Stack>

        <form noValidate onSubmit={handleSubmit} className={styles.newsletterForm}>
          <div className={styles.newsletterInputRow}>
            <Input
              id="storefront-newsletter-email"
              type="email"
              label={content.emailLabel}
              placeholder={content.emailPlaceholder}
              hint={content.hint}
              error={error}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) {
                  setError(undefined);
                }
                if (demoValidated) {
                  setDemoValidated(false);
                }
              }}
              autoComplete="email"
            />
            <div className={styles.newsletterSubmitWrap}>
              <Button type="submit" variant="primary" size="md">
                {content.submitLabel}
              </Button>
            </div>
          </div>

          {demoValidated ? (
            <Alert tone="info" title={content.demoSuccessTitle}>
              {content.demoSuccessMessage}
            </Alert>
          ) : null}
        </form>
      </div>
    </section>
  );
}
